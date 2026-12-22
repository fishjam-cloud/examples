import type { FactLearnedEvent } from '@deep-sea-stories/common';
import { useMemo } from 'react';
import { useRoomEvents } from '@/contexts/RoomEvents';

// The crew's facts about the story chosen last: they stay after the game ends,
// until another story is chosen.
export const useFacts = () => {
	const events = useRoomEvents();
	return useMemo(() => {
		const chosen = events.findLastIndex(
			(event) => event.type === 'storySelected',
		);
		return events
			.slice(chosen + 1)
			.filter(
				(event): event is FactLearnedEvent => event.type === 'factLearned',
			);
	}, [events]);
};
