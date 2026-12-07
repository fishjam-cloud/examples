import assert from 'node:assert';
import { describe, test } from 'node:test';
import { LANGUAGES, type Language, NARRATORS } from '@deep-sea-stories/common';
import {
	AGENT_INSTRUCTIONS_TEMPLATES,
	configSchema,
	NARRATOR_SAMPLE_LINES,
	NARRATOR_VOICES,
	STORIES,
	stories,
} from '../src/config.js';

describe('Configuration', () => {
	test('stories should be loaded and be a valid array', () => {
		assert(Array.isArray(stories), 'Stories should be an array');
		assert(stories.length > 0, 'Stories array should not be empty');
	});

	test('each story should have valid front and back properties', () => {
		stories.forEach((story, index) => {
			assert(typeof story === 'object', `Story ${index} should be an object`);
			assert(story !== null, `Story ${index} should not be null`);

			assert(
				typeof story.front === 'string',
				`Story ${index} should have a front property of type string`,
			);
			assert(
				typeof story.back === 'string',
				`Story ${index} should have a back property of type string`,
			);

			assert(
				story.front.length > 0,
				`Story ${index} front should not be empty`,
			);
			assert(story.back.length > 0, `Story ${index} back should not be empty`);
			assert(
				typeof story.question === 'string' && story.question.trim().length > 0,
				`Story ${story.id} (${story.language}) should ask a question`,
			);
		});
	});

	test('every language has the same stories, by id', () => {
		const ids = (language: Language) =>
			STORIES[language].map((story) => story.id).join(',');
		for (const language of LANGUAGES) {
			assert(STORIES[language].length > 0, `No stories in ${language}`);
			assert.strictEqual(ids(language), ids('en'), `Stories in ${language}`);
			for (const story of STORIES[language]) {
				assert.strictEqual(story.language, language);
			}
		}
	});

	test('every narrator has a voice and a manner in every language', () => {
		for (const narrator of NARRATORS) {
			assert(NARRATOR_VOICES[narrator].voiceName.length > 0, narrator);
			for (const language of LANGUAGES) {
				assert(
					NARRATOR_VOICES[narrator].style[language].length > 0,
					`${narrator} in ${language}`,
				);
				assert(NARRATOR_SAMPLE_LINES[language].length > 0, language);
			}
		}
	});

	test('the instructions templates should be loaded and contain placeholders', () => {
		for (const language of LANGUAGES) {
			const template = AGENT_INSTRUCTIONS_TEMPLATES[language];
			assert(
				typeof template === 'string',
				'Instructions template should be a string',
			);
			assert(template.length > 0, 'Instructions template should not be empty');

			assert(
				template.includes('{{ FRONT }}'),
				`Template (${language}) should contain {{ FRONT }} placeholder`,
			);
			assert(
				template.includes('{{ BACK }}'),
				`Template (${language}) should contain {{ BACK }} placeholder`,
			);
			assert(
				template.includes('{{ QUESTION }}'),
				`Template (${language}) should contain {{ QUESTION }} placeholder`,
			);
		}
	});

	test('configSchema should validate required environment variables', () => {
		assert.throws(() => {
			configSchema.parse({});
		}, 'Should throw when required FISHJAM_ID is missing');

		assert.throws(() => {
			configSchema.parse({
				FISHJAM_ID: 'test-id',
			});
		}, 'Should throw when required FISHJAM_MANAGEMENT_TOKEN is missing');

		assert.doesNotThrow(() => {
			configSchema.parse({
				FISHJAM_ID: 'test-id',
				FISHJAM_MANAGEMENT_TOKEN: 'test-token',
				GEMINI_API_KEY: 'test-gemini-key',
			});
		}, 'Should not throw with all required fields');
	});

	test('configSchema should provide default PORT value', () => {
		const config = configSchema.parse({
			FISHJAM_ID: 'test-id',
			FISHJAM_MANAGEMENT_TOKEN: 'test-token',
			GEMINI_API_KEY: 'test-gemini-key',
		});

		assert.strictEqual(config.PORT, 8000, 'Should default PORT to 8000');
	});

	test('configSchema should accept custom PORT value', () => {
		const config = configSchema.parse({
			FISHJAM_ID: 'test-id',
			FISHJAM_MANAGEMENT_TOKEN: 'test-token',
			GEMINI_API_KEY: 'test-gemini-key',
			PORT: '3000',
		});

		assert.strictEqual(
			config.PORT,
			3000,
			'Should accept and convert custom PORT value',
		);
	});
});
