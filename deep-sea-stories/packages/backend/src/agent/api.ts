import type { Story } from '../types.js';
import type { VoiceAgentSession } from './session.js';

export interface AgentConfig {
	story: Story;
	onEndGame: () => Promise<void>;
	gameTimeLimitSeconds: number;
	// The introduction has been heard to its end: players may speak.
	onReadyForPlayerInput?: () => void;
}

export interface VoiceAgentApi {
	createAgentSession: (config: AgentConfig) => Promise<VoiceAgentSession>;
}
