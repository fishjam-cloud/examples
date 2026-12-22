import { randomUUID } from 'node:crypto';
import type { StorytellerState } from '@deep-sea-stories/common';
import type {
	AgentTrack,
	FishjamAgent,
	PeerId,
	RoomId,
} from '@fishjam-cloud/js-server-sdk';
import VAD, { type VADData } from 'node-vad';
import type { VoiceAgentSession } from '../agent/session.js';
import { PRE_ROLL_MS, VAD_DEBOUNCE_MS } from '../config.js';
import type { NotifierService } from './notifier.js';

// Players' audio: 16 kHz, 16-bit mono.
const BYTES_PER_MS = (16_000 * 2) / 1000;

// Between questions the Storyteller hears silence, never a cut-off stream:
// Gemini knows a question is over only by the pause after it.
const SILENCE_INTERVAL_MS = 100;
const SILENCE = Buffer.alloc(SILENCE_INTERVAL_MS * BYTES_PER_MS);

// A question is over for the "thinking" sign after this much quiet, once the
// player has talked for at least MIN_QUESTION_MS (a cough is not a question).
// Gemini itself waits a little longer (GEMINI_END_OF_SPEECH_SILENCE_MS).
const QUESTION_PAUSE_MS = 300;
const MIN_QUESTION_MS = 300;
// Louder than this (RMS of 16-bit samples, about -40 dBFS) is a voice.
const VOICE_RMS = 330;
// Gemini transcribes what a player said 0.4 to 1 s after their voice ends
// (measured in December 2026), when another player may already be heard. A
// player heard after them has no transcript of their own sooner than this.
const TRANSCRIPT_DELAY_MS = 1500;
// The Storyteller stops "thinking" after this long without an answer.
const THINKING_TIMEOUT_MS = 5000;

const rms = (audio: Buffer) => {
	let sum = 0;
	const samples = Math.floor(audio.length / 2);
	for (let i = 0; i < samples; i++) {
		const sample = audio.readInt16LE(i * 2);
		sum += sample * sample;
	}
	return samples ? Math.sqrt(sum / samples) : 0;
};

// Who else follows the conversation: what the players asked the Storyteller
// (said or typed), and what it answered.
export type AnswerListener = (asked: string, answer: string) => void;

// Between the players and the Storyteller. Of the players talking at once, the
// first one to speak has the Storyteller's ear until they stop; the others are
// not heard. It sends the Storyteller's voice back into the room, and tells the
// room what is being said and what the Storyteller is doing.
export class AudioStreamingOrchestrator {
	readonly voiceAgentSession: VoiceAgentSession;
	private fishjamAgent: FishjamAgent;
	private fishjamTrack: AgentTrack;
	private vadStreams: Map<PeerId, NodeJS.ReadWriteStream>;
	private activeSpeaker: PeerId | null;
	private silenceInterval: NodeJS.Timeout | null = null;
	private isInputMuted: boolean = false;
	private roomId: RoomId;
	private notifierService: NotifierService;
	private getPlayerName: (peerId: PeerId) => string | undefined;
	private onAnswer: AnswerListener | undefined;
	private vadTimeout: NodeJS.Timeout | null = null;

	// Each player's latest audio, sent ahead of them when they are heard, and
	// when the last of it came.
	private preRoll = new Map<PeerId, { chunks: Buffer[]; lastAt: number }>();
	// The player heard last, and whether they have said anything that Gemini has
	// not transcribed yet.
	private lastSpeaker: PeerId | null = null;
	private awaitsWords = false;
	// The player heard before them, when their words were still to come, and when
	// their voice ended.
	private previousSpeaker: { peerId: PeerId; endedAt: number } | null = null;

	// The player with the ear, by loudness: when this stretch of talk began and
	// when they last made a sound.
	private voiceStartedAt: number | null = null;
	private voiceLastAt = 0;
	// When the last question ended, to log how long the answer took.
	private questionEndedAt: number | null = null;

	private state: StorytellerState = 'listening';
	private thinkingTimer: NodeJS.Timeout | null = null;

	// The utterances being captioned now: a player's and the Storyteller's.
	private playerCaption: {
		id: string;
		name: string;
		peerId: PeerId | null;
	} | null = null;
	private agentCaptionId: string | null = null;

	constructor(
		voiceAgentSession: VoiceAgentSession,
		fishjamAgent: FishjamAgent,
		notifierService: NotifierService,
		roomId: RoomId,
		getPlayerName: (peerId: PeerId) => string | undefined,
		onAnswer?: AnswerListener,
	) {
		this.voiceAgentSession = voiceAgentSession;
		this.fishjamAgent = fishjamAgent;
		this.vadStreams = new Map();
		this.activeSpeaker = null;
		this.roomId = roomId;
		this.notifierService = notifierService;
		this.getPlayerName = getPlayerName;
		this.onAnswer = onAnswer;

		this.fishjamTrack = fishjamAgent.createTrack({
			channels: 1,
			sampleRate: 24000,
			encoding: 'pcm16',
		});

		this.setupAudioPipelines();
		this.setupSpeechCaptions();
	}

	addPeer(peerId: PeerId) {
		if (this.vadStreams.has(peerId)) return;
		this.vadStreams.set(peerId, this.initializeVADStream(peerId));
		console.log(`[Orchestrator] Initialized VAD stream for new peer ${peerId}`);
	}

	removePeer(peerId: PeerId): void {
		const vadStream = this.vadStreams.get(peerId);

		if (vadStream) {
			vadStream.unpipe();
			this.vadStreams.delete(peerId);
		}
		this.preRoll.delete(peerId);

		if (this.activeSpeaker === peerId) {
			console.log(
				`[Orchestrator] Active speaker ${peerId} left, releasing floor`,
			);
			this.releaseFloor();
		}
	}

	setMuted(muted: boolean): void {
		this.isInputMuted = muted;
		if (muted) this.preRoll.clear();
		// Nobody is heard while it is deaf, so nobody holds the floor.
		if (muted && this.activeSpeaker) {
			if (this.vadTimeout) {
				clearTimeout(this.vadTimeout);
				this.vadTimeout = null;
			}
			this.releaseFloor();
		}
		console.log(
			`[Orchestrator] User audio input to AI is now ${muted ? 'blocked' : 'enabled'}`,
		);
	}

	// A message typed by a player, for the Storyteller to answer.
	askStoryteller(name: string, text: string) {
		this.voiceAgentSession.ask(name, text);
		this.questionEndedAt = Date.now();
		this.startThinking();
	}

	async start() {
		await this.voiceAgentSession.open();
		this.silenceInterval = setInterval(
			() => this.onSilenceTick(),
			SILENCE_INTERVAL_MS,
		);
	}

	async shutdown(wait: boolean = false) {
		if (this.silenceInterval) {
			clearInterval(this.silenceInterval);
			this.silenceInterval = null;
		}

		await this.voiceAgentSession.close(wait);

		for (const vadStream of this.vadStreams.values()) {
			vadStream.unpipe();
		}
		this.vadStreams.clear();
		this.preRoll.clear();

		if (this.fishjamAgent) {
			this.fishjamAgent.removeAllListeners('trackData');
			this.fishjamAgent.deleteTrack(this.fishjamTrack.id);
		}

		if (this.vadTimeout) {
			clearTimeout(this.vadTimeout);
			this.vadTimeout = null;
		}
		if (this.activeSpeaker) this.releaseFloor();
		this.setState('listening');

		console.log('[Orchestrator] Cleaned up all resources');
	}

	private initializeVADStream(peerId: PeerId) {
		const vadStream = VAD.createStream({
			mode: VAD.Mode.VERY_AGGRESSIVE,
			audioFrequency: 16000,
			debounceTime: VAD_DEBOUNCE_MS,
		});

		vadStream.on('data', (vadData: VADData) => {
			const { speech, audioData } = vadData;

			if (speech.state && this.activeSpeaker === null && !this.isInputMuted) {
				this.takeFloor(peerId);
				console.log(
					`[Orchestrator] Active speaker set to peer ${peerId} (speech started)`,
				);
			}

			if (this.activeSpeaker !== peerId) {
				// What is said while the Storyteller is deafened is not for it, not
				// even once it listens again.
				if (!this.isInputMuted) this.remember(peerId, audioData);
				return;
			}

			if (this.vadTimeout) {
				clearTimeout(this.vadTimeout);
				this.vadTimeout = null;
			}

			this.sendToAgent(audioData);
			this.followVoice(audioData);

			if (!speech.state) {
				console.log(
					`[Orchestrator] Active speaker ${peerId} is now silent (speech ended after ${speech.duration}ms), releasing floor`,
				);
				this.releaseFloor();
				return;
			}

			if (speech.end) return;

			// Their audio stopped arriving altogether (a muted microphone).
			this.vadTimeout = setTimeout(() => {
				this.vadTimeout = null;
				if (this.activeSpeaker === peerId) this.releaseFloor();
			}, VAD_DEBOUNCE_MS);
		});

		return vadStream;
	}

	private setupAudioPipelines(): void {
		this.setupIncomingAudioPipeline();
		this.setupOutgoingAudioPipeline();
	}

	private setupIncomingAudioPipeline(): void {
		this.fishjamAgent.on('trackData', ({ peerId, data }) => {
			this.vadStreams.get(peerId)?.write(data);
		});
	}

	private sendToAgent(audio: Buffer) {
		if (this.isInputMuted) return;
		try {
			this.voiceAgentSession.sendAudio(audio);
		} catch (error) {
			console.error(
				'[Orchestrator] Error sending audio to AI voice agent:',
				error,
			);
		}
	}

	private onSilenceTick() {
		this.checkQuestionEnded();
		if (this.activeSpeaker !== null || this.vadStreams.size === 0) return;
		this.sendToAgent(SILENCE);
	}

	// What a player said just before now. When their audio stopped for a while
	// (a muted microphone), what came before the break is not part of it.
	private recentAudio(peerId: PeerId): Buffer[] {
		const kept = this.preRoll.get(peerId);
		return kept && Date.now() - kept.lastAt <= PRE_ROLL_MS ? kept.chunks : [];
	}

	private remember(peerId: PeerId, audio: Buffer) {
		const chunks = this.recentAudio(peerId);
		chunks.push(audio);
		let bytes = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
		while (
			chunks.length > 1 &&
			bytes - chunks[0].length >= PRE_ROLL_MS * BYTES_PER_MS
		) {
			bytes -= chunks[0].length;
			chunks.shift();
		}
		this.preRoll.set(peerId, { chunks, lastAt: Date.now() });
	}

	private takeFloor(peerId: PeerId) {
		if (this.lastSpeaker && this.lastSpeaker !== peerId) {
			this.previousSpeaker = this.awaitsWords
				? { peerId: this.lastSpeaker, endedAt: this.voiceLastAt }
				: null;
			this.awaitsWords = false;
		}
		this.activeSpeaker = peerId;
		this.lastSpeaker = peerId;
		this.voiceStartedAt = null;

		// What they said just before they were heard: the start of the question.
		for (const chunk of this.recentAudio(peerId)) this.sendToAgent(chunk);
		this.preRoll.delete(peerId);

		this.notifierService.emitLive(this.roomId, {
			type: 'VAD',
			peerId: peerId,
			timestamp: Date.now(),
		});
	}

	private releaseFloor() {
		this.checkQuestionEnded(true);
		this.activeSpeaker = null;
		this.notifierService.emitLive(this.roomId, {
			type: 'VAD',
			peerId: null,
			timestamp: Date.now(),
		});
	}

	// Follows the voice of the player with the ear: talking again after the
	// Storyteller started "thinking" means the question was not over.
	private followVoice(audio: Buffer) {
		if (rms(audio) < VOICE_RMS) {
			this.checkQuestionEnded();
			return;
		}
		const now = Date.now();
		this.voiceStartedAt ??= now;
		this.voiceLastAt = now;
		this.awaitsWords = true;
		if (this.state === 'thinking') this.setState('listening');
	}

	private checkQuestionEnded(force = false) {
		if (this.voiceStartedAt === null) return;
		const quietFor = Date.now() - this.voiceLastAt;
		if (!force && quietFor < QUESTION_PAUSE_MS) return;

		const spokeFor = this.voiceLastAt - this.voiceStartedAt;
		this.voiceStartedAt = null;
		if (spokeFor < MIN_QUESTION_MS || this.isInputMuted) return;

		this.questionEndedAt = this.voiceLastAt;
		this.startThinking();
	}

	private startThinking() {
		if (this.state === 'speaking') return;
		this.setState('thinking');
		// A question that comes while it thinks gets the whole time again.
		if (this.thinkingTimer) clearTimeout(this.thinkingTimer);
		this.thinkingTimer = setTimeout(() => {
			this.thinkingTimer = null;
			if (this.state === 'thinking') this.setState('listening');
		}, THINKING_TIMEOUT_MS);
	}

	private setState(state: StorytellerState) {
		if (this.thinkingTimer && state !== 'thinking') {
			clearTimeout(this.thinkingTimer);
			this.thinkingTimer = null;
		}
		if (this.state === state) return;
		this.state = state;
		this.notifierService.emitLive(this.roomId, {
			type: 'storytellerState',
			state,
			timestamp: Date.now(),
		});
	}

	// Whose words Gemini has just begun to transcribe.
	private speakerOfWords(): PeerId | null {
		const previous = this.previousSpeaker;
		return previous && Date.now() - previous.endedAt < TRANSCRIPT_DELAY_MS
			? previous.peerId
			: this.lastSpeaker;
	}

	private setupSpeechCaptions(): void {
		this.voiceAgentSession.registerSpeechCallbacks({
			onPlayerSpeech: (text, final) => {
				// The words of one utterance stay with the player who began it.
				if (!this.playerCaption) {
					const peerId = this.speakerOfWords();
					const name = (peerId && this.getPlayerName(peerId)) ?? 'A player';
					this.playerCaption = { id: randomUUID(), name, peerId };
				}
				const caption = this.playerCaption;

				if (final) {
					this.playerCaption = null;
					this.notifierService.emitNotification(this.roomId, {
						type: 'playerMessage',
						peerId: caption.peerId,
						name: caption.name,
						text,
						via: 'voice',
						captionId: caption.id,
						timestamp: Date.now(),
					});
					return;
				}

				if (caption.peerId === this.lastSpeaker) this.awaitsWords = false;
				else this.previousSpeaker = null;
				this.notifierService.emitLive(this.roomId, {
					type: 'caption',
					id: caption.id,
					speaker: 'player',
					peerId: caption.peerId,
					name: caption.name,
					text,
					timestamp: Date.now(),
				});
			},
			onAgentSpeech: (text, final) => {
				this.agentCaptionId ??= randomUUID();
				const id = this.agentCaptionId;

				if (final) {
					this.agentCaptionId = null;
					this.notifierService.emitNotification(this.roomId, {
						type: 'transcription',
						text,
						captionId: id,
						timestamp: Date.now(),
					});
					return;
				}
				this.notifierService.emitLive(this.roomId, {
					type: 'caption',
					id,
					speaker: 'storyteller',
					text,
					timestamp: Date.now(),
				});
			},
			onAnswer: (asked, answer) => this.onAnswer?.(asked, answer),
			onAgentSpeaking: (speaking) => {
				if (speaking && this.questionEndedAt !== null) {
					console.log(
						`[Latency] The Storyteller answered ${Date.now() - this.questionEndedAt} ms after the question ended`,
					);
					this.questionEndedAt = null;
				}
				this.setState(speaking ? 'speaking' : 'listening');
			},
		});
	}

	private setupOutgoingAudioPipeline(): void {
		this.voiceAgentSession.registerInterruptionCallback(() => {
			console.log('[Orchestrator] Clearing audio queue due to interruption');

			this.fishjamAgent.interruptTrack(this.fishjamTrack.id);
		});

		this.voiceAgentSession.registerAgentAudioCallback((audio) => {
			this.fishjamAgent.sendData(this.fishjamTrack.id, audio);
		});
	}
}
