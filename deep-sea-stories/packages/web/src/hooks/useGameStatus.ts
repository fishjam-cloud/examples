import type { AgentEvent } from '@deep-sea-stories/common';
import { useAgentEvents } from './useAgentEvents';

type StorySelected = Extract<AgentEvent, { type: 'storySelected' }>;
type AgentMuted = Extract<AgentEvent, { type: 'aiAgentMutedStatusChanged' }>;

// Where the current game stands, read from the room's events: the events since
// the last game ended tell whether a story is chosen and the game running.
export const useGameStatus = (roomId: string) => {
	const events = useAgentEvents(roomId);

	const reversedEvents = [...events].reverse();
	const lastGameEndedIndex = reversedEvents.findIndex(
		(event) => event.type === 'gameEnded',
	);
	const startIndex = (events.length - 1 - lastGameEndedIndex) % events.length;
	const currentGameEvents = events.slice(startIndex);
	const isStorySelected = currentGameEvents.some(
		(event) => event.type === 'storySelected',
	);
	const isGameActive = currentGameEvents.some(
		(event) => event.type === 'gameStarted',
	);

	const storyTitle = currentGameEvents.findLast(
		(event): event is StorySelected => event.type === 'storySelected',
	)?.storyTitle;
	const isAgentDeafened =
		events.findLast(
			(event): event is AgentMuted =>
				event.type === 'aiAgentMutedStatusChanged',
		)?.muted ?? false;

	return { isStorySelected, isGameActive, storyTitle, isAgentDeafened };
};
