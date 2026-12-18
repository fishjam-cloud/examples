import type { RoomEvent } from '@deep-sea-stories/common';
import { useRoomEvents } from '@/contexts/RoomEvents';

type StorySelected = Extract<RoomEvent, { type: 'storySelected' }>;
type GameStarted = Extract<RoomEvent, { type: 'gameStarted' }>;
type AgentMuted = Extract<RoomEvent, { type: 'aiAgentMutedStatusChanged' }>;

// Where the current game stands, read from the room's events: the events since
// the last game ended tell whether a story is chosen and the game running.
export const useGameStatus = () => {
	const events = useRoomEvents();

	const reversedEvents = [...events].reverse();
	const lastGameEndedIndex = reversedEvents.findIndex(
		(event) => event.type === 'gameEnded',
	);
	const startIndex = (events.length - 1 - lastGameEndedIndex) % events.length;
	const currentGameEvents = events.slice(startIndex);
	const isStorySelected = currentGameEvents.some(
		(event) => event.type === 'storySelected',
	);
	const gameStarted = currentGameEvents.find(
		(event): event is GameStarted => event.type === 'gameStarted',
	);
	const isGameActive = gameStarted !== undefined;

	const story = currentGameEvents.findLast(
		(event): event is StorySelected => event.type === 'storySelected',
	);
	const lastMuted = currentGameEvents.findLast(
		(event): event is AgentMuted => event.type === 'aiAgentMutedStatusChanged',
	);
	const isAgentDeafened = lastMuted?.muted ?? false;
	// The server deafens it for the introduction, just before the game starts,
	// and lets it hear once the introduction has been told.
	const isIntroduction =
		isGameActive &&
		isAgentDeafened &&
		lastMuted !== undefined &&
		gameStarted !== undefined &&
		currentGameEvents.indexOf(lastMuted) <
			currentGameEvents.indexOf(gameStarted);

	return {
		isStorySelected,
		isGameActive,
		gameStartedAt: gameStarted?.timestamp ?? null,
		storyId: story?.storyId,
		storyTitle: story?.storyTitle,
		storyLanguage: story?.language,
		narrator: story?.narrator,
		isAgentDeafened,
		isIntroduction,
	};
};
