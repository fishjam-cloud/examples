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

// Transcripts arrive on their own schedule: a player's last words, or all of
// them, can come just after the agent starts to answer. Their message waits this
// long for them.
const PLAYER_SPEECH_GRACE_MS = 800;

// The agent counts as silent once its audio has run out for this long.
const SPEAKING_TAIL_MS = 300;

// Now and then the model's reasoning, which gives the story away, comes through
// with the transcript of its speech: ahead of it, mostly as lines of their own
// (speech has no line breaks), and with no audio. So only as much text is shown
// as the audio could hold: no one speaks faster than this.
const MAX_SPOKEN_CHARS_PER_SECOND = 25;

const lastLine = (text: string) => text.slice(text.lastIndexOf('\n') + 1);

const spokenPart = (text: string, audioMs: number) => {
	if (audioMs === 0) return '';
	const limit = Math.max(40, (audioMs / 1000) * MAX_SPOKEN_CHARS_PER_SECOND);
	let rest = lastLine(text);
	while (rest.length > limit) {
		const sentence = /^.*?[.!?]["”]?\s*/.exec(rest);
		// A single sentence the audio could not hold was not spoken either.
		if (!sentence || sentence[0].length >= rest.length) return '';
		rest = rest.slice(sentence[0].length);
	}
	return rest.trim();
};

// Transcripts come in pieces, with the spaces between their words; a new
// sentence may come without one before it.
const join = (text: string, piece: string) =>
	/[.?!]$/.test(text) && /^\S/.test(piece) ? `${text} ${piece}` : text + piece;

// One answer of the agent, from its first word or sound.
interface Answer {
	// The players' questions it answers.
	asked: string[];
	// Its words so far, and the length of its audio.
	text: string;
	audioMs: number;
	// How much audio there was when its latest words came, until they get a
	// caption.
	uncaptionedFrom?: number;
	// All it says, once its turn is over.
	whole?: string;
	// Its message is out: a caption that comes late is not shown.
	shown?: boolean;
}

const newAnswer = (asked: string[] = []): Answer => ({
	asked,
	text: '',
	audioMs: 0,
});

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
	private greetingTimer: NodeJS.Timeout | null = null;

	// How much of the agent's audio is still to be played, in ms.
	private talkingTimeLeft = 0;
	private talkingInterval: NodeJS.Timeout | null = null;
	private speaking = false;
	private silentForMs = 0;

	// The answer being generated (to the end of the agent's turn), and whether
	// a player cut it short.
	private answer: Answer | null = null;
	private interrupted = false;
	// The answer being played, which can be an earlier one, and its words
	// played so far.
	private playing: { answer: Answer; text: string } | null = null;

	// The players' words since the agent last answered.
	private playerText = '';
	private playerTextTimer: NodeJS.Timeout | null = null;
	// Questions typed while the connection was lost, for when it is back.
	private unasked: [name: string, question: string][] = [];
	// Questions the agent has not begun to answer.
	private waiting: string[] = [];
	// Words waiting for their audio to play.
	private captionTimers = new Set<NodeJS.Timeout>();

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

	ask(name: string, question: string) {
		if (this.ending) return;
		if (!this.session) {
			if (this.reconnecting) this.unasked.push([name, question]);
			return;
		}
		this.waiting.push(question);
		this.session.sendClientContent({
			turns: [{ text: `${name}: ${question}` }],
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

		const session = await this.genai.live.connect(params);
		// The game may have ended while the connection was being made.
		if (this.closing) {
			session.close();
			this.opening = false;
			return;
		}
		this.session = session;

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
		if (this.greetingTimer) {
			clearTimeout(this.greetingTimer);
			this.greetingTimer = null;
		}
		// The end of the agent's last turn may not have come yet.
		this.endPlaying(this.talkingTimeLeft === 0);

		// It stays "closing": a closed session does not reconnect.
		this.session?.close();
		this.session = null;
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
			// The game may have ended meanwhile.
			if (this.closing || this.ending) return;

			await this.open();
			// Or while the connection was being made.
			if (!this.session) return;

			this.sendContinuationPrompt();
			for (const [name, question] of this.unasked.splice(0)) {
				this.ask(name, question);
			}

			console.log('Session reconnected successfully');
		} catch (err) {
			console.error('Failed to reconnect:', err);
		} finally {
			this.reconnecting = false;
			this.unasked = [];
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
		// Still on its way when the session was closed.
		if (this.closing && !this.session) return;

		const content = message.serverContent;

		const heard = content?.inputTranscription?.text;
		if (heard) this.onPlayerWords(heard);

		const said = content?.outputTranscription?.text;
		const base64 = message.data;

		// The first word or sound of an answer ends the player's turn. Not every
		// one: a player who talks over the agent is already in the next turn.
		if ((said || base64) && !this.answer) {
			this.answer = newAnswer(this.waiting);
			this.waiting = [];
			this.interrupted = false;
			this.finishPlayerSpeechSoon();
		}

		if (said) this.onAgentWords(said);

		if (base64) {
			this.handleAgentAudio(Buffer.from(base64, 'base64'));
		}

		if (content?.interrupted) {
			// Cut short this soon, the answer keeps its question. What the player
			// says from here on is the next one.
			if (this.playerTextTimer) this.finishPlayerSpeech();
			this.interrupted = true;
			this.handleInterrupt();
		}

		if (content?.turnComplete) {
			// After an interruption the player is still talking.
			if (!this.interrupted) this.finishPlayerSpeech();
			this.interrupted = false;
			this.finishAgentSpeech();
			if (this.awaitingInitialGreeting) {
				this.awaitingInitialGreeting = false;
				// Players may speak once the introduction has been heard, not
				// as soon as it has been generated.
				this.greetingTimer = setTimeout(() => {
					this.greetingTimer = null;
					this.config.onReadyForPlayerInput?.();
				}, this.talkingTimeLeft);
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
		this.playerText = join(this.playerText, text);
		const soFar = this.playerText.trim();
		if (soFar) this.speech?.onPlayerSpeech(soFar, false);
	}

	// The player's turn is over once the agent answers, give or take the last
	// words of the transcript, which may come a moment later.
	private finishPlayerSpeechSoon() {
		if (this.playerTextTimer) return;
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
		if (!text) return;
		// Said to an answer that was cut short, they wait for the next one.
		const questions =
			this.answer && !this.interrupted ? this.answer.asked : this.waiting;
		questions.push(text);
		this.speech?.onPlayerSpeech(text, true);
	}

	private onAgentWords(text: string) {
		const answer = this.answer;
		// What comes while the game is closing is not played: no words for it.
		if (!answer || this.closing) return;
		answer.text = join(answer.text, text);
		answer.uncaptionedFrom = answer.audioMs;
		this.captionSpokenWords(answer);
	}

	// Words come just ahead of the audio they are spoken in. Until there is
	// enough of it for them, they may be reasoning, and get no caption.
	private captionSpokenWords(answer: Answer) {
		if (answer.uncaptionedFrom === undefined) return;
		const soFar = lastLine(answer.text).trim();
		const canHold = (answer.audioMs / 1000) * MAX_SPOKEN_CHARS_PER_SECOND;
		if (!soFar || soFar.length > canHold) return;

		const audioSince = answer.audioMs - answer.uncaptionedFrom;
		answer.uncaptionedFrom = undefined;
		this.whenPlayed(() => {
			if (answer.shown) return;
			this.playing = { answer, text: soFar };
			this.speech?.onAgentSpeech(soFar, false);
		}, audioSince);
	}

	private finishAgentSpeech() {
		const answer = this.answer;
		this.answer = null;
		if (!answer) return;
		const text = spokenPart(answer.text, answer.audioMs).trim();
		if (text !== answer.text.trim()) {
			console.warn(
				'[Gemini] Dropped reasoning from the transcript: %o',
				answer.text.slice(0, answer.text.length - text.length),
			);
		}
		if (text) answer.whole = text;
		this.whenPlayed(() => {
			// With nothing left of its last line, it ends at the caption it had.
			const caption = this.playing?.answer === answer ? this.playing.text : '';
			if (text || caption) this.answerPlayed(answer, text || caption);
		});
	}

	private answerPlayed(answer: Answer, text: string) {
		this.playing = null;
		answer.shown = true;
		this.speech?.onAgentSpeech(text, true);
		this.speech?.onAnswer(answer.asked.join(' '), text);
	}

	// Runs once the agent's audio received so far has been played, but for the
	// last of it.
	private whenPlayed(run: () => void, butForMs = 0) {
		const timer = setTimeout(
			() => {
				this.captionTimers.delete(timer);
				run();
			},
			Math.max(this.talkingTimeLeft - butForMs, 0),
		);
		this.captionTimers.add(timer);
	}

	private dropCaptions() {
		for (const timer of this.captionTimers) clearTimeout(timer);
		this.captionTimers.clear();
	}

	// The audio that has not been played never will be: of the answer being
	// played, the words heard so far are shown, cut off unless they were the
	// last; of a later one, none.
	private endPlaying(allPlayed = false) {
		this.dropCaptions();
		if (!this.playing) return;
		const { answer, text } = this.playing;
		const whole = allPlayed || text === answer.whole;
		this.answerPlayed(answer, whole ? text : `${text}…`);
	}

	private setSpeaking(speaking: boolean) {
		if (this.speaking === speaking) return;
		this.speaking = speaking;
		this.speech?.onAgentSpeaking(speaking);
	}

	private handleInterrupt() {
		this.endPlaying();
		if (this.answer) this.answer = newAnswer();

		this.onInterrupt?.();
		this.talkingTimeLeft = 0;
		this.setSpeaking(false);
	}

	private handleAgentAudio(audio: Buffer) {
		// Audio that is not played does not count as spoken.
		if (this.closing || !this.onAgentAudio) return;

		const ms = this.outputAudioLengthMs(audio);
		if (this.answer) this.answer.audioMs += ms;
		this.onAgentAudio(audio);
		this.talkingTimeLeft += ms;
		if (this.answer) this.captionSpokenWords(this.answer);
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
