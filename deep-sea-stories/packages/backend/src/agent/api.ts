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

export interface VoiceAgentApi {
	createAgentSession: (config: AgentConfig) => Promise<VoiceAgentSession>;
}
