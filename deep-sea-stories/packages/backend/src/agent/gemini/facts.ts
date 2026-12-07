import type { Language } from '@deep-sea-stories/common';
import type { GoogleGenAI } from '@google/genai';
import { FACT_TEMPLATE } from '../../config.js';
import { renderPrompt } from '../../utils.js';
import type { FactRequest, FactWriter } from '../api.js';

const LANGUAGE_NAMES: Record<Language, string> = {
	en: 'English',
	pl: 'Polish',
};

// A fact that takes longer than this is not written: the game has moved on.
const TIMEOUT_MS = 8000;

// Writes the crew's facts with a Gemini text model: a call of its own for each
// yes or no, beside the Storyteller's live session, which it does not slow.
// It sees only what the players see of the story, so it cannot give the
// answer away.
export class GeminiFactWriter implements FactWriter {
	private genai: GoogleGenAI;
	private model: string;

	constructor(genai: GoogleGenAI, model: string) {
		this.genai = genai;
		this.model = model;
	}

	async write({ story, known, asked, answer }: FactRequest) {
		const prompt = renderPrompt(FACT_TEMPLATE, {
			FRONT: story.front,
			QUESTION: story.question,
			KNOWN: known,
			ASKED: asked,
			ANSWER: answer,
			LANGUAGE: LANGUAGE_NAMES[story.language],
		});

		const response = await this.genai.models.generateContent({
			model: this.model,
			contents: prompt,
			config: {
				temperature: 0,
				responseMimeType: 'application/json',
				responseJsonSchema: {
					type: 'object',
					properties: { fact: { type: ['string', 'null'] } },
					required: ['fact'],
				},
				abortSignal: AbortSignal.timeout(TIMEOUT_MS),
			},
		});

		const { fact } = JSON.parse(response.text ?? '{}') as {
			fact?: unknown;
		};
		return typeof fact === 'string' && fact.trim() ? fact.trim() : null;
	}
}
