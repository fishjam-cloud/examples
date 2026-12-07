import type { Narrator } from '@deep-sea-stories/common';
import type { Story } from '../types.js';
import type { VoiceAgentSession } from './session.js';

export interface AgentConfig {
	story: Story;
	// Who tells it: the voice, and the way of speaking.
	narrator: Narrator;
	onEndGame: () => Promise<void>;
	gameTimeLimitSeconds: number;
	// The introduction has been heard to its end: players may speak.
	onReadyForPlayerInput?: () => void;
}

// What one exchange with the Storyteller establishes, written as a fact.
export interface FactRequest {
	story: Story;
	// The facts written so far, so the same one is not written twice.
	known: string[];
	// The player's question, and the Storyteller's answer to it.
	asked: string;
	answer: string;
}

export interface FactWriter {
	// The fact, or null when the exchange establishes nothing new.
	write: (request: FactRequest) => Promise<string | null>;
}

export interface VoiceAgentApi {
	createAgentSession: (config: AgentConfig) => Promise<VoiceAgentSession>;
	createFactWriter: () => FactWriter;
}
