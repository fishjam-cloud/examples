import { GAME_TIME_LIMIT_SECONDS } from '@deep-sea-stories/common';
import { Clock } from 'lucide-react';
import { type FC, useEffect, useState } from 'react';
import { useAgentEvents } from '@/hooks/useAgentEvents';
import { cn } from '@/lib/utils';

type GameTimerProps = {
	roomId: string;
};

const formatDuration = (seconds: number): string => {
	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);
	const secs = seconds % 60;

	if (hours > 0) {
		return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
	}
	return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

const GameTimer: FC<GameTimerProps> = ({ roomId }) => {
	const events = useAgentEvents(roomId);
	const [gameStartTime, setGameStartTime] = useState<number | null>(null);
	const [remainingTime, setRemainingTime] = useState(GAME_TIME_LIMIT_SECONDS);

	useEffect(() => {
		const reversedEvents = [...events].reverse();
		const lastGameEndedIndex = reversedEvents.findIndex(
			(event) => event.type === 'gameEnded',
		);

		if (lastGameEndedIndex !== -1) {
			const startIndex = events.length - lastGameEndedIndex;
			const currentGameEvents = events.slice(startIndex);
			const gameStartEvent = currentGameEvents.find(
				(event) => event.type === 'gameStarted',
			);

			if (!gameStartEvent) {
				setGameStartTime(null);
				setRemainingTime(GAME_TIME_LIMIT_SECONDS);
				return;
			}
		}

		const startIndex =
			lastGameEndedIndex === -1 ? 0 : events.length - lastGameEndedIndex;
		const currentGameEvents = events.slice(startIndex);
		const gameStartEvent = currentGameEvents.find(
			(event) => event.type === 'gameStarted',
		);

		if (gameStartEvent && !gameStartTime) {
			setGameStartTime(gameStartEvent.timestamp);
		}
	}, [events, gameStartTime]);

	useEffect(() => {
		if (!gameStartTime) return;

		const interval = setInterval(() => {
			const elapsed = Math.floor((Date.now() - gameStartTime) / 1000);
			const remaining = Math.max(GAME_TIME_LIMIT_SECONDS - elapsed, 0);
			setRemainingTime(remaining);
		}, 1000);

		return () => clearInterval(interval);
	}, [gameStartTime]);

	if (!gameStartTime) return null;

	// The last minute burns coral.
	return (
		<div
			className={cn(
				'chip border-lure/40 font-semibold text-lure tabular-nums',
				remainingTime <= 60 && 'border-destructive/60 text-destructive',
			)}
			title="Time left"
		>
			<Clock className="size-4" aria-hidden />
			{formatDuration(remainingTime)}
		</div>
	);
};

export default GameTimer;
