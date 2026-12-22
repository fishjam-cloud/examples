import assert from 'node:assert';
import { afterEach, beforeEach, describe, mock, test } from 'node:test';
import type {
	GoogleGenAI,
	LiveConnectParameters,
	LiveServerMessage,
} from '@google/genai';
import { GeminiSession } from '../src/agent/gemini/session.js';
import type { Story } from '../src/types.js';

const story: Story = {
	id: 2,
	language: 'en',
	title: 'The light switch',
	front: 'A man turned off the light and went to bed.',
	question: 'What happened?',
	back: 'He was a lighthouse keeper.',
};

// A session with a fake Gemini, whose messages the test sends itself.
const openSession = async () => {
	let params: LiveConnectParameters | undefined;
	let connections = 0;
	let closed = 0;
	// What the next connection waits for, when a test holds it back.
	let held: Promise<void> | undefined;
	// The text the session sends to Gemini.
	const sent: string[] = [];
	const genai = {
		live: {
			connect: async (given: LiveConnectParameters) => {
				params = given;
				connections++;
				await held;
				return {
					sendClientContent: (content: { turns: { text: string }[] }) =>
						sent.push(content.turns[0].text),
					sendRealtimeInput: () => {},
					sendToolResponse: () => {},
					close: () => closed++,
				};
			},
		},
	} as unknown as GoogleGenAI;

	const onReadyForPlayerInput = mock.fn();
	const session = new GeminiSession(genai, {
		story,
		narrator: 'abyss',
		onEndGame: async () => {},
		gameTimeLimitSeconds: 60,
		onReadyForPlayerInput,
	});

	// The Storyteller's finished messages, and what each of them answers.
	const said: string[] = [];
	const captions: string[] = [];
	const answers: [string, string][] = [];
	// The players' finished messages.
	const heard: string[] = [];
	session.registerAgentAudioCallback(() => {});
	session.registerSpeechCallbacks({
		onPlayerSpeech: (text, final) => {
			if (final) heard.push(text);
		},
		onAgentSpeech: (text, final) => {
			if (final) said.push(text);
			captions.push(final ? `${text} [final]` : text);
		},
		onAgentSpeaking: () => {},
		onAnswer: (asked, answer) => answers.push([asked, answer]),
	});
	await session.open();

	const send = (message: object) =>
		params?.callbacks.onmessage(message as LiveServerMessage);
	return {
		session,
		said,
		captions,
		answers,
		heard,
		onReadyForPlayerInput,
		sent,
		connections: () => connections,
		closed: () => closed,
		// The next connection is not made until the returned function is called.
		holdConnection: () => {
			let release = () => {};
			held = new Promise((resolve) => {
				release = resolve;
			});
			return release;
		},
		connectionLost: () => {
			send({ sessionResumptionUpdate: { newHandle: 'handle' } });
			params?.callbacks.onclose?.({ code: 1011, reason: '' } as CloseEvent);
		},
		hears: (text: string) =>
			send({ serverContent: { inputTranscription: { text } } }),
		// A piece of an answer: its words, then the audio they are spoken in.
		says: (text: string, ms: number) => {
			send({ serverContent: { outputTranscription: { text } } });
			send({ data: Buffer.alloc(ms * 48).toString('base64') });
		},
		turnComplete: () => send({ serverContent: { turnComplete: true } }),
		interrupted: () => send({ serverContent: { interrupted: true } }),
	};
};

// Lets what waits for a connection go on.
const settle = () => new Promise((resolve) => setImmediate(resolve));

// Time passes in the steps of the session's own clock.
const pass = (ms: number) => {
	for (let left = ms; left > 0; left -= 100) mock.timers.tick(100);
};

describe('GeminiSession', () => {
	beforeEach(() => mock.timers.enable({ apis: ['setTimeout', 'setInterval'] }));
	afterEach(() => mock.timers.reset());

	test('players may speak once the introduction has been heard', async () => {
		const { says, turnComplete, onReadyForPlayerInput } = await openSession();

		says('Welcome to Deep Sea Stories.', 2000);
		turnComplete();
		pass(1900);
		assert.strictEqual(onReadyForPlayerInput.mock.callCount(), 0);
		pass(100);
		assert.strictEqual(onReadyForPlayerInput.mock.callCount(), 1);
	});

	test('a session closed during its introduction does not let players speak', async () => {
		const { session, says, turnComplete, onReadyForPlayerInput } =
			await openSession();

		says('Welcome to Deep Sea Stories.', 2000);
		turnComplete();
		await session.close(false);
		pass(5000);

		assert.strictEqual(onReadyForPlayerInput.mock.callCount(), 0);
	});

	test('what arrives after the session is closed is ignored', async () => {
		const { session, says, turnComplete, said, onReadyForPlayerInput } =
			await openSession();

		await session.close(false);
		says('Welcome to Deep Sea Stories.', 2000);
		turnComplete();
		pass(5000);

		assert.strictEqual(onReadyForPlayerInput.mock.callCount(), 0);
		assert.deepStrictEqual(said, []);
	});

	test('a lost connection is opened again, unless the game has ended', async () => {
		const lost = await openSession();
		lost.connectionLost();
		pass(500);
		await settle();
		assert.strictEqual(lost.connections(), 2);

		const ended = await openSession();
		ended.connectionLost();
		await ended.session.close(false);
		pass(500);
		await settle();
		assert.strictEqual(ended.connections(), 1);
	});

	test('a connection made after the game has ended is closed at once', async () => {
		const { session, connectionLost, holdConnection, connections, closed } =
			await openSession();

		const connect = holdConnection();
		connectionLost();
		pass(500);
		await settle();
		// The game ends while the new connection is being made.
		await session.close(false);
		connect();
		await settle();

		assert.strictEqual(connections(), 2);
		assert.strictEqual(closed(), 2);
	});

	test('a question typed while the connection is lost is asked when it is back', async () => {
		const { session, connectionLost, sent, says, turnComplete, answers } =
			await openSession();

		connectionLost();
		session.ask('Ala', 'Was it night?');
		pass(500);
		await settle();
		assert.deepStrictEqual(sent.slice(-2), ['continue', 'Ala: Was it night?']);

		says('Yes.', 1000);
		turnComplete();
		pass(1500);
		assert.deepStrictEqual(answers, [['Was it night?', 'Yes.']]);
	});

	test('an answer cut short ends at the words that were played', async () => {
		const { says, turnComplete, interrupted, said } = await openSession();

		// Generated to its end, but only its first second has been played.
		says('No.', 1000);
		says(' He was not alone', 1000);
		says(' on the island.', 1000);
		turnComplete();
		pass(1500);
		interrupted();
		pass(5000);

		assert.deepStrictEqual(said, ['No. He was not alone…']);
	});

	test('reasoning in the transcript is cut down to what the audio could hold', async () => {
		const { says, turnComplete, said } = await openSession();

		says('The player asks about the night.\n', 0);
		says('It was night in the story, so I say yes. Yes.', 1000);
		turnComplete();
		pass(1500);
		// Four seconds of audio hold both sentences.
		says('The player asks about the keeper.\n', 0);
		says('No. He did not know that the light was his to keep.', 4000);
		turnComplete();
		pass(4500);

		assert.deepStrictEqual(said, [
			'Yes.',
			'No. He did not know that the light was his to keep.',
		]);
	});

	test('the last words stay when the game ends before their turn does', async () => {
		const { session, says, said } = await openSession();

		says('Correct. He was the keeper.', 2000);
		says(' Thank you for playing.', 1000);
		pass(500);
		const closed = session.close(true);
		pass(5000);
		await closed;

		assert.deepStrictEqual(said, [
			'Correct. He was the keeper. Thank you for playing.',
		]);
	});

	test('what comes once the game is ending is not played, and not shown', async () => {
		const { session, says, turnComplete, said } = await openSession();

		says('Correct. He was the keeper.', 2000);
		pass(500);
		const closed = session.close(true);
		says(' Thank you for playing.', 1000);
		turnComplete();
		pass(5000);
		await closed;

		assert.deepStrictEqual(said, ['Correct. He was the keeper.']);
	});

	test('so do the words heard before the game was cancelled', async () => {
		const { session, says, said } = await openSession();

		says('Yes.', 1000);
		says(' It was his duty.', 1000);
		pass(500);
		await session.close(false);
		pass(5000);

		assert.deepStrictEqual(said, ['Yes.…']);
	});

	test('reasoning is never shown, not even while it comes in', async () => {
		const { says, turnComplete, captions } = await openSession();

		// In pieces, the end of the line last, and all of it ahead of the audio.
		says('He was the keeper', 0);
		pass(300);
		says(' of the lighthouse, so yes.', 0);
		pass(300);
		says('\n', 0);
		says('Yes.', 600);
		says(' It was his duty.', 1000);
		turnComplete();
		pass(2000);

		assert.deepStrictEqual(captions, [
			'Yes.',
			'Yes. It was his duty.',
			'Yes. It was his duty. [final]',
		]);
	});

	test('nor is reasoning that is not on a line of its own, or never spoken', async () => {
		const { says, turnComplete, captions } = await openSession();

		says(
			'He was the keeper of the lighthouse, so the answer is yes. Yes.',
			600,
		);
		turnComplete();
		pass(1000);
		says('They have solved it: he was the keeper.', 0);
		turnComplete();
		pass(1000);

		assert.deepStrictEqual(captions, ['Yes. [final]']);
	});

	test('a sentence too long for its audio is left out, whatever came before it', async () => {
		const { says, turnComplete, captions } = await openSession();

		// With no full stop to cut it at.
		says('They have solved it since he was the keeper of the lighthouse', 600);
		turnComplete();
		pass(1000);
		assert.deepStrictEqual(captions, []);

		says('Yes.', 600);
		says(' They have solved it since he was the keeper of the lighthouse', 0);
		turnComplete();
		pass(1000);
		assert.deepStrictEqual(captions, ['Yes.', 'Yes. [final]']);
	});

	test('a caption comes when its words are played', async () => {
		const { says, captions } = await openSession();

		says('Yes.', 1000);
		says(' It was his duty.', 1000);
		pass(900);
		assert.deepStrictEqual(captions, ['Yes.']);
		pass(200);
		assert.deepStrictEqual(captions, ['Yes.', 'Yes. It was his duty.']);
	});

	test('no caption comes after the message it belongs to', async () => {
		const { says, turnComplete, said, captions } = await openSession();

		says('Yes.', 1000);
		mock.timers.tick(90);
		// The last words come after their audio, just before the turn is over.
		says(' He was.', 0);
		mock.timers.tick(10);
		turnComplete();
		pass(1500);

		assert.deepStrictEqual(said, ['Yes. He was.']);
		assert.deepStrictEqual(captions.at(-1), 'Yes. He was. [final]');
	});

	test('an answer nobody heard is not shown', async () => {
		const { session, says, turnComplete, interrupted, said, answers } =
			await openSession();

		session.ask('Ala', 'Was it night?');
		says('Yes.', 1000);
		turnComplete();
		session.ask('Ola', 'Was he alone?');
		says('No.', 1000);
		turnComplete();
		pass(500);
		interrupted();
		pass(5000);

		assert.deepStrictEqual(said, ['Yes.']);
		assert.deepStrictEqual(answers, [['Was it night?', 'Yes.']]);
	});

	test('a question typed during an answer waits for its own', async () => {
		const { session, says, turnComplete, answers } = await openSession();

		session.ask('Ala', 'Was it night?');
		says('Yes.', 1000);
		turnComplete();
		pass(300);
		// The first answer is still playing.
		session.ask('Ola', 'Was he alone?');
		pass(1000);
		says('No.', 1000);
		turnComplete();
		pass(1500);

		assert.deepStrictEqual(answers, [
			['Was it night?', 'Yes.'],
			['Was he alone?', 'No.'],
		]);
	});

	test('a typed question that interrupts an answer waits for its own', async () => {
		const { session, says, turnComplete, interrupted, answers } =
			await openSession();

		session.ask('Ala', 'Was it night?');
		says('Yes.', 1000);
		pass(300);
		session.ask('Ola', 'Was he alone?');
		interrupted();
		turnComplete();
		says('No.', 1000);
		turnComplete();
		pass(1500);

		assert.deepStrictEqual(answers, [
			['Was it night?', 'Yes.…'],
			['Was he alone?', 'No.'],
		]);
	});

	test('two questions in one turn are kept apart', async () => {
		const { hears, says, heard } = await openSession();

		hears('Was it');
		hears(' night?');
		hears('Was he alone?');
		says('Yes.', 600);
		pass(1000);

		assert.deepStrictEqual(heard, ['Was it night? Was he alone?']);
	});

	test('spoken words belong to the answer they bring', async () => {
		const { hears, says, turnComplete, interrupted, answers } =
			await openSession();

		hears('Was it');
		says('Yes.', 600);
		// The last word of the transcript comes after the answer has begun.
		hears(' night?');
		turnComplete();
		pass(300);
		// Talks over the rest of the answer.
		hears('Was he alone?');
		interrupted();
		says('No.', 600);
		turnComplete();
		pass(1500);

		assert.deepStrictEqual(answers, [
			['Was it night?', 'Yes.'],
			['Was he alone?', 'No.'],
		]);
	});

	test('a spoken question keeps its answer, however soon that is cut short', async () => {
		const { hears, says, turnComplete, interrupted, answers, heard } =
			await openSession();

		hears('Was it night?');
		says('Yes.', 1000);
		pass(300);
		interrupted();
		turnComplete();
		hears('Was he alone?');
		says('No.', 1000);
		turnComplete();
		pass(1500);

		assert.deepStrictEqual(answers, [
			['Was it night?', 'Yes.…'],
			['Was he alone?', 'No.'],
		]);
		assert.deepStrictEqual(heard, ['Was it night?', 'Was he alone?']);
	});

	test('so does one whose transcript comes after the answer has begun', async () => {
		const { hears, says, turnComplete, interrupted, answers, heard } =
			await openSession();

		says('Yes.', 2000);
		hears('Was it night?');
		pass(1200);
		// Talks over the answer, which is still being generated.
		hears('Was he');
		interrupted();
		turnComplete();
		hears(' alone?');
		says('No.', 1000);
		turnComplete();
		pass(1500);

		assert.deepStrictEqual(answers, [
			['Was it night?', 'Yes.…'],
			['Was he alone?', 'No.'],
		]);
		assert.deepStrictEqual(heard, ['Was it night?', 'Was he alone?']);
	});
});
