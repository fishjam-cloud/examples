// What the agent says and hears, as words: each callback gets the text of the
// current utterance so far, and final once the utterance is over.
export interface SpeechCallbacks {
	// The players' words, as the agent hears them.
	onPlayerSpeech: (text: string, final: boolean) => void;
	// The agent's words, each piece when its audio is played, not when it is
	// generated. Cut short with "…" when someone talks over the agent.
	onAgentSpeech: (text: string, final: boolean) => void;
	// An answer that has been played (or cut short), with the questions, spoken
	// and typed, that it answers.
	onAnswer: (asked: string, answer: string) => void;
	// The agent's voice started (true) or its last audio finished playing.
	onAgentSpeaking: (speaking: boolean) => void;
}

export interface VoiceAgentSession {
	sendAudio: (audio: Buffer) => void;
	// A question typed by a player, which the agent answers like a spoken one.
	ask: (name: string, question: string) => void;
	registerInterruptionCallback: (onInterrupt: () => void) => void;
	registerAgentAudioCallback: (onAgentAudio: (audio: Buffer) => void) => void;
	registerSpeechCallbacks: (callbacks: SpeechCallbacks) => void;
	announceTimeExpired: () => Promise<void>;
	close: (wait: boolean) => Promise<void>;
	open: () => Promise<void>;
}
