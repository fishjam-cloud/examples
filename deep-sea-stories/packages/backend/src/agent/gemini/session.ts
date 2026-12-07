import {
	Behavior,
	EndSensitivity,
	type GoogleGenAI,
	type LiveConnectParameters,
	type LiveServerMessage,
	Modality,
	type Session,
} from '@google/genai';
import {
	GEMINI_END_OF_SPEECH_SILENCE_MS,
	GEMINI_MODEL,
	STORYTELLER_CUES,
} from '../../config.js';
import { getInstructionsForStory } from '../../utils.js';
import type { AgentConfig } from '../api.js';
import type { SpeechCallbacks, VoiceAgentSession } from '../session.js';
import { speechConfigFor } from './voice.js';

const AGENT_EXPIRATION_MAX_SECONDS = 15;

// Transcripts arrive on their own schedule: a player's last words can come just
// after the agent starts to answer. Their message waits this long for them.
const PLAYER_SPEECH_GRACE_MS = 800;

// The agent counts as silent once its audio has run out for this long.
const SPEAKING_TAIL_MS = 300;

// Now and then the model's reasoning comes through with the transcript of its
// speech, as lines of text ahead of it (speech has no line breaks). It is cut
// down to about as much text as the audio could hold: no one speaks faster
// than this.
const MAX_SPOKEN_CHARS_PER_SECOND = 25;

const spokenPart = (text: string, audioMs: number) => {
	if (!text.includes('\n')) return text;
	const limit = Math.max(40, (audioMs / 1000) * MAX_SPOKEN_CHARS_PER_SECOND);
	let rest = text.slice(text.lastIndexOf('\n') + 1);
	while (rest.length > limit) {
		const sentence = /^.*?[.!?]["”]?\s*/.exec(rest);
		if (!sentence || sentence[0].length >= rest.length) break;
		rest = rest.slice(sentence[0].length);
	}
	return rest.trim();
};

export class GeminiSession implements VoiceAgentSession {
	private onInterrupt: (() => void) | null = null;
	private onAgentAudio: ((audio: Buffer) => void) | null = null;
	private speech: SpeechCallbacks | null = null;
	private onTurnEnd: (() => void) | null = null;
	private session: Session | null = null;
	private genai: GoogleGenAI;
	private config: AgentConfig;
	private previousHandle: string | undefined = undefined;
	private closing = false;
	private opening = false;
	private reconnecting = false;
	private ending = false;
	private awaitingInitialGreeting = false;

	// How much of the agent's audio is still to be played, in ms.
	private talkingTimeLeft = 0;
	private talkingInterval: NodeJS.Timeout | null = null;
	private speaking = false;
	private silentForMs = 0;

	// Whether the agent is answering (from its first word or sound to the end
	// of its turn), and whether a player cut that answer short.
	private agentTurnOpen = false;
	private interrupted = false;

	// The players' words since the agent last answered.
	private playerText = '';
	private playerTextTimer: NodeJS.Timeout | null = null;
	// The agent's words in this turn: all of them, and those played so far;
	// and the length of its audio.
	private agentText = '';
	private agentTextPlayed = '';
	private agentAudioMs = 0;
	// Words waiting for their audio to play; a final text is flushed rather
	// than dropped when the agent is interrupted.
	private captionTimers = new Map<
		NodeJS.Timeout,
		{ final: boolean; run: () => void }
	>();

	constructor(genai: GoogleGenAI, config: AgentConfig) {
		this.genai = genai;
		this.config = config;
	}

	// What the game tells it, in the language of its story.
	private get cues() {
		return STORYTELLER_CUES[this.config.story.language];
	}

	sendAudio(audio: Buffer) {
		if (this.ending) return;
		this.session?.sendRealtimeInput({
			audio: {
				data: audio.toString('base64'),
				mimeType: 'audio/pcm;rate=16000',
			},
		});
	}

	sendText(text: string) {
		if (this.ending) return;
		this.session?.sendClientContent({
			turns: [{ text }],
			turnComplete: true,
		});
	}

	registerInterruptionCallback(onInterrupt: () => void) {
		this.onInterrupt = onInterrupt;
	}

	registerAgentAudioCallback(onAgentAudio: (audio: Buffer) => void) {
		this.onAgentAudio = onAgentAudio;
	}

	registerSpeechCallbacks(callbacks: SpeechCallbacks) {
		this.speech = callbacks;
	}

	async announceTimeExpired() {
		if (!this.session) return;
		this.ending = true;

		console.log('Sending time expired message to agent...');
		this.session.sendClientContent({
			turns: [{ text: this.cues.timeExpired }],
			turnComplete: true,
		});

		return new Promise<void>((resolve) => {
			const timeout = setTimeout(resolve, AGENT_EXPIRATION_MAX_SECONDS * 1000);
			this.onTurnEnd = () => {
				this.onTurnEnd = null;
				clearTimeout(timeout);
				resolve();
			};
		});
	}

	async waitUntilDone() {
		await new Promise((resolve) =>
			setTimeout(resolve, this.talkingTimeLeft + 2000),
		);
	}

	async open() {
		if (this.opening) return;
		this.opening = true;
		this.ending = false;

		const shouldRequestIntro =
			!this.previousHandle && !this.awaitingInitialGreeting;

		const params: LiveConnectParameters = {
			model: GEMINI_MODEL,
			config: {
				responseModalities: [Modality.AUDIO],
				systemInstruction: getInstructionsForStory(
					this.config.story,
					this.config.narrator,
				),
				speechConfig: speechConfigFor(
					this.config.narrator,
					this.config.story.language,
				),
				outputAudioTranscription: {},
				inputAudioTranscription: {},
				// The players' audio streams in without a break (silence between
				// questions), so Gemini hears a question end and answers at once.
				realtimeInputConfig: {
					automaticActivityDetection: {
						endOfSpeechSensitivity: EndSensitivity.END_SENSITIVITY_HIGH,
						silenceDurationMs: GEMINI_END_OF_SPEECH_SILENCE_MS,
					},
				},
				temperature: 0.5,
				tools: [
					{
						functionDeclarations: [
							{
								behavior: Behavior.BLOCKING,
								name: 'endGame',
								description:
									'Call this function to end the game session. You MUST call this when: 1) The players have correctly solved the riddle, 2) The game time has expired, 3) You are saying goodbye or ending the conversation. Always call this function after delivering your final message to players.',
							},
						],
					},
				],
				sessionResumption: { handle: this.previousHandle },
			},
			callbacks: {
				onmessage: (message) => this.onMessage(message),
				onerror: (e) => console.error('Gemini Error %o', e),
				onclose: (e) => {
					if (e.code !== 1000) {
						console.error('Gemini Close: code=%d reason=%s', e.code, e.reason);
						if (!this.closing && this.previousHandle) {
							console.log('Attempting auto-reconnect with resumption...');
							this.reconnect();
						}
					}
				},
			},
		};

		this.session = await this.genai.live.connect(params);

		if (shouldRequestIntro) {
			this.awaitingInitialGreeting = true;
			this.session.sendClientContent({
				turns: [{ text: this.cues.introduce }],
				turnComplete: true,
			});
		} else if (!this.awaitingInitialGreeting) {
			this.config.onReadyForPlayerInput?.();
		}

		if (this.talkingInterval) clearInterval(this.talkingInterval);
		this.talkingInterval = setInterval(() => {
			this.talkingTimeLeft = Math.max(this.talkingTimeLeft - 100, 0);
			if (this.talkingTimeLeft > 0) {
				this.silentForMs = 0;
				return;
			}
			this.silentForMs += 100;
			if (this.silentForMs >= SPEAKING_TAIL_MS) this.setSpeaking(false);
		}, 100);

		this.opening = false;
	}

	async close(wait: boolean) {
		this.closing = true;

		if (wait) {
			await this.waitUntilDone();
		}

		if (this.talkingInterval) {
			clearInterval(this.talkingInterval);
			this.talkingInterval = null;
		}
		if (this.playerTextTimer) {
			clearTimeout(this.playerTextTimer);
			this.playerTextTimer = null;
		}
		for (const timer of this.captionTimers.keys()) clearTimeout(timer);
		this.captionTimers.clear();

		this.session?.close();
		this.session = null;
		this.closing = false;
	}

	private async reconnect() {
		if (this.opening || this.reconnecting || this.closing) return;

		this.reconnecting = true;
		try {
			if (this.session) {
				this.session.close();
				this.session = null;
			}

			await new Promise((resolve) => setTimeout(resolve, 500));

			await this.open();

			this.sendContinuationPrompt();

			console.log('Session reconnected successfully');
		} catch (err) {
			console.error('Failed to reconnect:', err);
		} finally {
			this.reconnecting = false;
		}
	}

	private sendContinuationPrompt() {
		if (!this.session) return;
		this.session.sendClientContent({
			turns: [{ text: 'continue' }],
			turnComplete: true,
		});
	}

	private onMessage(message: LiveServerMessage) {
		const content = message.serverContent;

		const heard = content?.inputTranscription?.text;
		if (heard) this.onPlayerWords(heard);

		const said = content?.outputTranscription?.text;
		const base64 = message.data;

		// The first word or sound of an answer ends the player's turn. Not every
		// one: a player who talks over the agent is already in the next turn.
		if ((said || base64) && !this.agentTurnOpen) {
			this.agentTurnOpen = true;
			this.finishPlayerSpeechSoon();
		}

		if (said) this.onAgentWords(said);

		if (base64) {
			this.handleAgentAudio(Buffer.from(base64, 'base64'));
		}

		if (content?.interrupted) {
			this.interrupted = true;
			this.handleInterrupt();
		}

		if (content?.turnComplete) {
			this.agentTurnOpen = false;
			// After an interruption the player is still talking.
			if (!this.interrupted) this.finishPlayerSpeech();
			this.interrupted = false;
			this.finishAgentSpeech();
			if (this.awaitingInitialGreeting) {
				this.awaitingInitialGreeting = false;
				// Players may speak once the introduction has been heard, not
				// as soon as it has been generated.
				setTimeout(
					() => this.config.onReadyForPlayerInput?.(),
					this.talkingTimeLeft,
				);
			}
			this.onTurnEnd?.();
		}

		if (message.sessionResumptionUpdate?.newHandle) {
			this.previousHandle = message.sessionResumptionUpdate.newHandle;
		}

		message.toolCall?.functionCalls?.forEach((call) => {
			switch (call.name) {
				case 'endGame':
					console.log('Game ending tool called!');
					this.session?.sendToolResponse({
						functionResponses: [
							{
								id: call.id,
								name: call.name,
								response: { result: 'ok' },
							},
						],
					});
					this.config.onEndGame();
					break;
				default:
					console.warn('Gemini called unknown tool %o', call.name);
			}
		});
	}

	private onPlayerWords(text: string) {
		this.playerText += text;
		const soFar = this.playerText.trim();
		if (soFar) this.speech?.onPlayerSpeech(soFar, false);
	}

	// The player's turn is over once the agent answers, give or take the last
	// words of the transcript, which may come a moment later.
	private finishPlayerSpeechSoon() {
		if (!this.playerText.trim() || this.playerTextTimer) return;
		this.playerTextTimer = setTimeout(
			() => this.finishPlayerSpeech(),
			PLAYER_SPEECH_GRACE_MS,
		);
	}

	private finishPlayerSpeech() {
		if (this.playerTextTimer) {
			clearTimeout(this.playerTextTimer);
			this.playerTextTimer = null;
		}
		const text = this.playerText.trim();
		this.playerText = '';
		if (text) this.speech?.onPlayerSpeech(text, true);
	}

	private onAgentWords(text: string) {
		this.agentText += text;
		// Lines of reasoning, if any, are not shown while they come in.
		const soFar = this.agentText
			.slice(this.agentText.lastIndexOf('\n') + 1)
			.trim();
		if (!soFar) return;
		this.whenPlayed(false, () => {
			this.agentTextPlayed = soFar;
			this.speech?.onAgentSpeech(soFar, false);
		});
	}

	private finishAgentSpeech() {
		const text = spokenPart(this.agentText, this.agentAudioMs).trim();
		if (text !== this.agentText.trim()) {
			console.warn(
				'[Gemini] Dropped reasoning from the transcript: %o',
				this.agentText.slice(0, this.agentText.length - text.length),
			);
		}
		this.agentText = '';
		this.agentAudioMs = 0;
		if (!text) return;
		this.whenPlayed(true, () => {
			this.agentTextPlayed = '';
			this.speech?.onAgentSpeech(text, true);
		});
	}

	// Runs once the agent's audio received so far has been played.
	private whenPlayed(final: boolean, run: () => void) {
		const timer = setTimeout(() => {
			this.captionTimers.delete(timer);
			run();
		}, this.talkingTimeLeft);
		this.captionTimers.set(timer, { final, run });
	}

	private setSpeaking(speaking: boolean) {
		if (this.speaking === speaking) return;
		this.speaking = speaking;
		this.speech?.onAgentSpeaking(speaking);
	}

	private handleInterrupt() {
		// An earlier answer still waiting to be shown is shown whole; of this one,
		// only the words that were played, cut off.
		for (const [timer, caption] of this.captionTimers) {
			clearTimeout(timer);
			if (caption.final) caption.run();
		}
		this.captionTimers.clear();
		const played = this.agentTextPlayed;
		this.agentText = '';
		this.agentTextPlayed = '';
		this.agentAudioMs = 0;
		if (played) this.speech?.onAgentSpeech(`${played}…`, true);

		this.onInterrupt?.();
		this.talkingTimeLeft = 0;
		this.setSpeaking(false);
	}

	private handleAgentAudio(audio: Buffer) {
		if (this.closing || !this.onAgentAudio) return;

		this.onAgentAudio(audio);
		const ms = this.outputAudioLengthMs(audio);
		this.talkingTimeLeft += ms;
		this.agentAudioMs += ms;
		this.silentForMs = 0;
		this.setSpeaking(true);
	}

	private outputAudioLengthMs(audio: Buffer) {
		const bytes = audio.byteLength;
		const bytesPerSample = 2; // 16 bits
		const samplesPerMs = 24; // 24k Hz sample rate

		return bytes / (bytesPerSample * samplesPerMs);
	}
}
