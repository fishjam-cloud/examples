import assert from 'node:assert';
import { describe, test } from 'node:test';
import { isGuess, verdictOf } from '@deep-sea-stories/common';
import type { FactRequest, FactWriter } from '../src/agent/api.js';
import { FactLog } from '../src/game/facts.js';
import type { Story } from '../src/types.js';

describe('What is said', () => {
	test('verdictOf reads the verdict an answer starts with', () => {
		const cases: [string, ReturnType<typeof verdictOf>][] = [
			['Yes.', 'yes'],
			['No. Not on a ship.', 'no'],
			['Irrelevant.', 'irrelevant'],
			['Correct. Well done, crew!', 'correct'],
			['Close. What about the light?', 'close'],
			['Wrong. Nobody was murdered.', 'wrong'],
			['Tak.', 'yes'],
			['Nie, nie w ten sposób.', 'no'],
			['Bez znaczenia.', 'irrelevant'],
			['Zgadza się. Brawo!', 'correct'],
			['Blisko. A co z kartami?', 'close'],
			['Pudło. Nikt go nie zabił.', 'wrong'],
			['Witajcie w Deep Sea Stories.', undefined],
			['Nobody knows.', undefined],
			['Takie rzeczy się zdarzają.', undefined],
		];
		for (const [text, verdict] of cases) {
			assert.strictEqual(verdictOf(text), verdict, text);
		}
	});

	test('isGuess tells a guess from a question', () => {
		for (const guess of [
			"I'm guessing now: he was a lighthouse keeper.",
			'Okay, we are guessing. A plane scooped him up.',
			'My guess is a submarine.',
			'Zgaduję: był latarnikiem.',
			'Dobra, zgaduje, że to był samolot gaśniczy.',
			'Zgadujemy! Piranie.',
		]) {
			assert(isGuess(guess), guess);
		}
		for (const question of [
			'Czy mogę zgadywać?',
			'Was he guessing the card?',
			'Czy on coś zgadywał?',
			'Was there a storm?',
		]) {
			assert(!isGuess(question), question);
		}
	});
});

const story: Story = {
	id: 2,
	language: 'pl',
	title: 'Wyłącznik światła',
	front: 'Mężczyzna zgasił światło i poszedł spać.',
	question: 'Co się stało?',
	back: 'Był latarnikiem.',
};

// Writes "fact <n>: <question>", and answers in the order it is asked, after
// a delay that is longest for the first, to show the order is kept.
const fakeWriter = (delays: number[] = []) => {
	const requests: FactRequest[] = [];
	const writer: FactWriter = {
		write: async (request) => {
			requests.push(request);
			const n = requests.length;
			await new Promise((resolve) => setTimeout(resolve, delays[n - 1] ?? 0));
			return request.asked === 'null' ? null : `fact ${n}: ${request.asked}`;
		},
	};
	return { writer, requests };
};

describe('FactLog', () => {
	test('a yes or a no becomes a fact, in order, with the facts before it', async () => {
		const { writer, requests } = fakeWriter([30, 0]);
		const facts: [string, string][] = [];
		const log = new FactLog(story, writer, (fact, verdict) =>
			facts.push([fact, verdict]),
		);

		log.playerSaid('Czy był');
		log.playerSaid('latarnikiem?');
		log.storytellerSaid('Tak.');
		log.playerSaid('Czy kogoś zabił?');
		log.storytellerSaid('Nie. Nie celowo.');
		await log.settled();

		assert.deepStrictEqual(facts, [
			['fact 1: Czy był latarnikiem?', 'yes'],
			['fact 2: Czy kogoś zabił?', 'no'],
		]);
		assert.deepStrictEqual(requests[1].known, ['fact 1: Czy był latarnikiem?']);
		assert.strictEqual(requests[1].answer, 'Nie. Nie celowo.');
	});

	test('no fact from the introduction, an irrelevant question, a guess, or no verdict', async () => {
		const { writer, requests } = fakeWriter();
		const facts: string[] = [];
		const log = new FactLog(story, writer, (fact) => facts.push(fact));

		log.storytellerSaid('Tak, witajcie w Deep Sea Stories.');
		log.playerSaid('Czy padał deszcz?');
		log.storytellerSaid('Bez znaczenia.');
		log.playerSaid('Zgaduję: był latarnikiem.');
		log.storytellerSaid('Pudło. Nie tylko o to chodzi.');
		log.playerSaid('Kim on był?');
		log.storytellerSaid('Odpowiadam tylko: tak, nie albo bez znaczenia.');
		log.playerSaid('null');
		log.storytellerSaid('Tak.');
		await log.settled();

		assert.deepStrictEqual(facts, []);
		assert.strictEqual(requests.length, 1, 'Only the yes is written');
	});

	test('a writer that fails gives no fact, and the next one still comes', async () => {
		let calls = 0;
		const facts: string[] = [];
		const log = new FactLog(
			story,
			{
				write: async ({ asked }) => {
					calls++;
					if (calls === 1) throw new Error('timeout');
					return asked;
				},
			},
			(fact) => facts.push(fact),
		);

		log.playerSaid('Czy był sztorm?');
		log.storytellerSaid('Tak.');
		log.playerSaid('Czy był latarnikiem?');
		log.storytellerSaid('Tak.');
		await log.settled();

		assert.deepStrictEqual(facts, ['Czy był latarnikiem?']);
	});

	test('once the game is over, no more facts', async () => {
		const { writer } = fakeWriter([20]);
		const facts: string[] = [];
		const log = new FactLog(story, writer, (fact) => facts.push(fact));

		log.playerSaid('Czy był latarnikiem?');
		log.storytellerSaid('Tak.');
		log.close();
		log.playerSaid('Czy był sztorm?');
		log.storytellerSaid('Tak.');
		await log.settled();

		assert.deepStrictEqual(facts, []);
	});
});
