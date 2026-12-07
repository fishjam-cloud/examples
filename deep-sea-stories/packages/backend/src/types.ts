import type { EventEmitter } from 'node:events';
import type { Language } from '@deep-sea-stories/common';

export interface Story {
	id: number;
	// The language it is written in, and the Storyteller speaks.
	language: Language;
	title: string;
	front: string;
	// What the players must explain.
	question: string;
	back: string;
}

export interface Conversation extends EventEmitter {
	sendAudio(audioBuffer: Buffer | Uint8Array): void;
	sendUserMessage(message: string): void;
	sendUserActivity(): void;
}
