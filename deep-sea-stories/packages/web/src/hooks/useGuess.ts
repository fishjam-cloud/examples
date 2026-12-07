import { isGuess } from '@deep-sea-stories/common';
import { useEffect, useState } from 'react';
import { useLive, useRoomEvents } from '@/contexts/RoomEvents';

// A Storyteller that has not answered a guess in this long has not heard it.
const WEIGHING_MAX_MS = 20_000;

export type Guess = {
	// Who guesses (null: a voice the room could not name).
	guesser: string | null;
	// 'guessing' while the guess is being said, 'weighing' from its last word
	// until the Storyteller starts to answer.
	phase: 'guessing' | 'weighing';
};

// A guess at the solution, from the moment a player says "I'm guessing now"
// (or types it) until the Storyteller's verdict begins.
export const useGuess = (): Guess | null => {
	const events = useRoomEvents();
	const { captions } = useLive();
	const [now, setNow] = useState(Date.now);

	const spoken = captions.findLast(
		(caption) => caption.speaker === 'player' && isGuess(caption.text),
	);
	const answering = captions.some(
		(caption) => caption.speaker === 'storyteller',
	);
	// The last word to or from the Storyteller.
	const last = events.findLast(
		(event) =>
			event.type === 'transcription' ||
			event.type === 'gameEnded' ||
			(event.type === 'playerMessage' && event.via !== 'crew'),
	);
	const asked =
		last?.type === 'playerMessage' && isGuess(last.text) ? last : undefined;
	const weighingUntil = asked ? asked.timestamp + WEIGHING_MAX_MS : 0;

	// Stop weighing a guess that was never answered.
	useEffect(() => {
		const left = weighingUntil - Date.now();
		if (left <= 0) return;
		const timer = setTimeout(() => setNow(Date.now()), left);
		return () => clearTimeout(timer);
	}, [weighingUntil]);

	if (spoken) return { guesser: spoken.name ?? null, phase: 'guessing' };
	if (asked && !answering && now < weighingUntil) {
		return { guesser: asked.name, phase: 'weighing' };
	}
	return null;
};
