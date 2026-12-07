import assert from 'node:assert';
import { describe, test } from 'node:test';
import { LANGUAGES, NARRATORS } from '@deep-sea-stories/common';
import { NARRATOR_VOICES } from '../src/config.js';
import type { Story } from '../src/types.js';
import { getInstructionsForStory } from '../src/utils.js';

describe('Stories Service', () => {
	for (const language of LANGUAGES) {
		test(`getInstructionsForStory should replace template placeholders (${language})`, () => {
			const testStory: Story = {
				id: 999,
				language,
				title: 'Test Story',
				front: 'Test front story',
				question: 'Test question',
				back: 'Test back story',
			};

			const instructions = getInstructionsForStory(testStory);

			assert(!instructions.includes('{{'), 'Should replace every placeholder');

			assert(
				instructions.includes(testStory.front),
				'Should include front story content',
			);
			assert(
				instructions.includes(testStory.question),
				'Should include the question',
			);
			assert(
				instructions.includes(testStory.back),
				'Should include back story content',
			);

			assert(typeof instructions === 'string', 'Should return a string');
			assert(instructions.length > 0, 'Should return non-empty instructions');
		});
	}

	for (const narrator of NARRATORS) {
		test(`the instructions carry the manner of ${narrator}`, () => {
			for (const language of LANGUAGES) {
				const instructions = getInstructionsForStory(
					{ id: 1, language, title: 'T', front: 'F', question: 'Q', back: 'B' },
					narrator,
				);
				assert(
					instructions.includes(NARRATOR_VOICES[narrator].style[language]),
					`The ${language} instructions should carry the style`,
				);
				assert(
					!instructions.includes('{{'),
					'Should replace every placeholder',
				);
			}
		});
	}

	test('the Polish instructions give the time limit in Polish', () => {
		const instructions = getInstructionsForStory({
			id: 999,
			language: 'pl',
			title: 'Test',
			front: 'Front',
			question: 'Pytanie',
			back: 'Back',
		});
		assert(instructions.includes('Macie 30 minut.'));
	});

	test('a story goes into the instructions as written, not HTML-escaped', () => {
		const back = `He hadn't eaten "albatross" & <knew> it.`;
		const instructions = getInstructionsForStory({
			id: 999,
			language: 'en',
			title: 'Test',
			front: 'Front',
			question: 'Why?',
			back,
		});
		assert(instructions.includes(back));
	});
});
