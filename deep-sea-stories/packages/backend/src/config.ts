import * as fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Language } from '@deep-sea-stories/common';
import type { PeerOptions } from '@fishjam-cloud/js-server-sdk';
import dotenv from 'dotenv';
import z from 'zod';
import type { Story } from './types.js';

dotenv.config({ quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const configSchema = z.object({
	PORT: z.coerce.number().int().default(8000),
	FISHJAM_ID: z.string(),
	FISHJAM_MANAGEMENT_TOKEN: z.string(),
	GEMINI_API_KEY: z.string().optional(),
	GOOGLE_GENAI_USE_VERTEXAI: z
		.string()
		.transform((val) => val.toLowerCase() === 'true')
		.default(false),
	GOOGLE_CLOUD_PROJECT: z.string().optional(),
	GOOGLE_CLOUD_LOCATION: z.string().optional(),
	// Measured in December 2026 against gemini-4-live and
	// gemini-3.1-flash-live-preview, with this game's prompt: gemini-3.8-live
	// answered first (about 0.8 s after a question ends, against 1.0 to 1.1 s)
	// and kept to the verdict, where gemini-4-live added hints.
	GEMINI_MODEL: z.string().default('gemini-3.8-live'),
});

const readPrompt = (file: string) =>
	fs.readFileSync(join(__dirname, 'prompts', file), 'utf8');

const readStories = (file: string, language: Language): Story[] =>
	(JSON.parse(readPrompt(file)) as Omit<Story, 'language'>[]).map((story) => ({
		...story,
		language,
	}));

// The same stories, with the same ids, in each language of the game.
export const STORIES: Record<Language, Story[]> = {
	en: readStories('stories.json', 'en'),
	pl: readStories('stories.pl.json', 'pl'),
};

export const stories: Story[] = Object.values(STORIES).flat();

export const CONFIG = configSchema.parse(process.env);

export const GEMINI_MODEL = CONFIG.GEMINI_MODEL;

// How long a pause ends a question (Gemini's own end-of-speech detection, at
// high sensitivity). Measured: 500 ms answered in 0.87 s on average but now and
// then cut a question at a pause; 700 ms, 0.89 s, cut none. Gemini's defaults
// took 1.13 s.
export const GEMINI_END_OF_SPEECH_SILENCE_MS = 700;

// The Storyteller's instructions, written in the language it is to speak.
export const AGENT_INSTRUCTIONS_TEMPLATES: Record<Language, string> = {
	en: readPrompt('instructions-template.md'),
	pl: readPrompt('instructions-template.pl.md'),
};

// What the game itself tells the Storyteller, in the language it speaks: to
// introduce itself (the instructions say what to say then), and that time is up.
export const STORYTELLER_CUES: Record<
	Language,
	{ introduce: string; timeExpired: string }
> = {
	en: {
		introduce: 'introduce yourself',
		timeExpired:
			'IMPORTANT: The game time has expired. You must now: 1) Tell the players that time is up, 2) Evaluate how close they were to solving the riddle, 3) IMMEDIATELY call the endGame function to close the game session. Do not wait for player response - call endGame right after your message.',
	},
	pl: {
		introduce: 'przedstaw się',
		timeExpired:
			'WAŻNE: Czas gry minął. Teraz musisz: 1) powiedzieć graczom, że czas się skończył, 2) ocenić, jak blisko byli rozwiązania zagadki, 3) NATYCHMIAST wywołać funkcję endGame, żeby zamknąć sesję gry. Nie czekaj na odpowiedź graczy: wywołaj endGame zaraz po swojej wiadomości.',
	},
};

export const AGENT_CLIENT_TOOL_INSTRUCTIONS = readPrompt(
	'client-tool-instructions.md',
);

export const FISHJAM_AGENT_OPTIONS: PeerOptions = {
	output: {
		audioSampleRate: 16_000,
	},
};

// How long a player keeps the Storyteller's ear after they stop talking, so a
// pause mid-sentence does not hand it to someone else. Gemini decides when a
// question has ended: it hears the pause either way.
export const VAD_DEBOUNCE_MS = 800;

// How much of a player's audio from before they were heard is sent with it,
// so the first word of a question is not cut off.
export const PRE_ROLL_MS = 300;

export const AUDIO_QUEUE_INITIAL_DELAY_MS = 10000;
