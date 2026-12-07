import assert from 'node:assert';
import { describe, test } from 'node:test';
import { LANGUAGES } from '@deep-sea-stories/common';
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
				back: 'Test back story',
			};

			const instructions = getInstructionsForStory(testStory);

			assert(!instructions.includes('{{'), 'Should replace every placeholder');

			assert(
				instructions.includes(testStory.front),
				'Should include front story content',
			);
			assert(
				instructions.includes(testStory.back),
				'Should include back story content',
			);

			assert(typeof instructions === 'string', 'Should return a string');
			assert(instructions.length > 0, 'Should return non-empty instructions');
		});
	}

	test('the Polish instructions give the time limit in Polish', () => {
		const instructions = getInstructionsForStory({
			id: 999,
			language: 'pl',
			title: 'Test',
			front: 'Front',
			back: 'Back',
		});
		assert(instructions.includes('Macie 30 minut.'));
	});
});
