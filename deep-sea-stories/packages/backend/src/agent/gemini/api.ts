import { GoogleGenAI, type GoogleGenAIOptions } from '@google/genai';
import { NARRATOR_VOICES } from '../../config.js';
import type { AgentConfig, VoiceAgentApi } from '../api.js';
import type { VoiceAgentSession } from '../session.js';
import { GeminiSession } from './session.js';

export class GeminiApi implements VoiceAgentApi {
	private genai: GoogleGenAI;

	constructor(opts: GoogleGenAIOptions) {
		this.genai = new GoogleGenAI(opts);
	}

	async createAgentSession(config: AgentConfig): Promise<VoiceAgentSession> {
		const story = config.story;

		console.log(
			`Creating Gemini agent for story "${story.title}" (ID: ${story.id}), told by ${config.narrator} (${NARRATOR_VOICES[config.narrator].voiceName})`,
		);

		return new GeminiSession(this.genai, config);
	}
}
