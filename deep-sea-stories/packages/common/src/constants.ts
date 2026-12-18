export const GAME_TIME_LIMIT_MINUTES = 30;

export const GAME_TIME_LIMIT_SECONDS = GAME_TIME_LIMIT_MINUTES * 60;

export const ROOM_PLAYERS_LIMIT = 4;

export const PLAYER_NAME_MAX_LENGTH = 64;

// The longest message a player can type in the Logbook.
export const MESSAGE_MAX_LENGTH = 300;

// The languages the game is played in: its pages, and the Storyteller with its
// stories (in the language of whoever chose the story).
export const LANGUAGES = ['en', 'pl'] as const;
export type Language = (typeof LANGUAGES)[number];

// Who tells the story: a voice, and a way of speaking (backend config.ts),
// chosen with the story.
export const NARRATORS = [
	'abyss',
	'old-salt',
	'keeper',
	'captain',
	'siren',
	'archivist',
] as const;
export type Narrator = (typeof NARRATORS)[number];
export const DEFAULT_NARRATOR: Narrator = 'abyss';

// Polish nouns after a number: 1 minuta, 2–4 minuty, 5 minut, 22 minuty…
export const polishPlural = (
	count: number,
	one: string,
	few: string,
	many: string,
) => {
	if (count === 1) return one;
	const units = count % 10;
	const tens = count % 100;
	return units >= 2 && units <= 4 && (tens < 12 || tens > 14) ? few : many;
};
