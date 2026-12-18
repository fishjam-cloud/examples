// What the Storyteller's words and the players' words mean to the game, read
// from the text in either language of the game.

// The Storyteller starts every answer with a verdict: to a question, yes, no
// or irrelevant; to a guess, correct, close or wrong.
export const VERDICTS = [
	'yes',
	'no',
	'irrelevant',
	'correct',
	'close',
	'wrong',
] as const;
export type Verdict = (typeof VERDICTS)[number];

const verdictWords: Record<string, Verdict> = {
	yes: 'yes',
	no: 'no',
	irrelevant: 'irrelevant',
	correct: 'correct',
	close: 'close',
	wrong: 'wrong',
	tak: 'yes',
	nie: 'no',
	'bez znaczenia': 'irrelevant',
	'zgadza się': 'correct',
	blisko: 'close',
	pudło: 'wrong',
};

const VERDICT =
	/^[^\p{L}]*(yes|no|irrelevant|correct|close|wrong|tak|nie|bez znaczenia|zgadza się|blisko|pudło)(?!\p{L})/iu;

// The verdict the Storyteller's answer starts with, if any.
export const verdictOf = (text: string): Verdict | undefined => {
	const match = VERDICT.exec(text);
	return match ? verdictWords[match[1].toLowerCase()] : undefined;
};

// A player makes a guess by saying so: "I'm guessing now…", "Zgaduję…".
// Transcripts sometimes drop the Polish accents ("zgaduje").
const GUESS =
	/(?<!\p{L})(?:(?:i'?m|i am|we'?re|we are) guessing|my guess|our guess|zgaduj(?:ę|e|emy))(?!\p{L})/iu;

export const isGuess = (text: string) => GUESS.test(text);
