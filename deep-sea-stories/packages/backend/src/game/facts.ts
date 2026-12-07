import { isGuess, verdictOf } from '@deep-sea-stories/common';
import type { FactWriter } from '../agent/api.js';
import type { Story } from '../types.js';

// The crew's facts: each yes or no of the Storyteller, written as a fact by
// the FactWriter, one at a time and in order, so that it sees every fact
// before it and does not write one twice. A guess, an irrelevant question and
// a reply with no verdict (the introduction, "Ask again") give none.
export class FactLog {
	private story: Story;
	private writer: FactWriter;
	private onFact: (fact: string, verdict: 'yes' | 'no') => void;

	// What the players have said since the Storyteller last answered.
	private asked: string[] = [];
	private known: string[] = [];
	private writing: Promise<void> = Promise.resolve();
	private closed = false;

	constructor(
		story: Story,
		writer: FactWriter,
		onFact: (fact: string, verdict: 'yes' | 'no') => void,
	) {
		this.story = story;
		this.writer = writer;
		this.onFact = onFact;
	}

	playerSaid(text: string) {
		if (this.closed) return;
		this.asked.push(text);
	}

	storytellerSaid(answer: string) {
		const asked = this.asked.join(' ').trim();
		this.asked = [];
		const verdict = verdictOf(answer);
		if (this.closed || !asked || isGuess(asked)) return;
		if (verdict !== 'yes' && verdict !== 'no') return;

		this.writing = this.writing.then(async () => {
			if (this.closed) return;
			const fact = await this.writer
				.write({ story: this.story, known: [...this.known], asked, answer })
				.catch((error) => {
					console.warn('[Facts] Could not write a fact: %o', error);
					return null;
				});
			if (!fact || this.closed) return;
			this.known.push(fact);
			this.onFact(fact, verdict);
		});
	}

	// The game is over: facts still being written are dropped.
	close() {
		this.closed = true;
		this.asked = [];
	}

	// Resolves once every fact asked for so far is written (for tests).
	settled() {
		return this.writing;
	}
}
