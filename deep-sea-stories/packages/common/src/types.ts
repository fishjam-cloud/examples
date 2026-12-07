import type { Language } from './constants.js';

export interface StoryData {
	id: number;
	language: Language;
	title: string;
	front: string;
	// What the players must explain.
	question: string;
}
