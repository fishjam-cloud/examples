import { GAME_TIME_LIMIT_SECONDS } from '@deep-sea-stories/common';
import { Clock } from 'lucide-react';
import { type FC, useEffect, useState } from 'react';
import { useI18n } from '@/contexts/Language';
import { useGameStatus } from '@/hooks/useGameStatus';
import { cn } from '@/lib/utils';

const formatDuration = (seconds: number): string => {
	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);
	const secs = seconds % 60;

	if (hours > 0) {
		return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
	}
	return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

const remainingSince = (startedAt: number) =>
	Math.max(
		GAME_TIME_LIMIT_SECONDS - Math.floor((Date.now() - startedAt) / 1000),
		0,
	);

// Time left in the running game; nothing between games.
const GameTimer: FC = () => {
	const { t } = useI18n();
	const { gameStartedAt } = useGameStatus();
	const [remainingTime, setRemainingTime] = useState(GAME_TIME_LIMIT_SECONDS);

	useEffect(() => {
		if (!gameStartedAt) return;

		setRemainingTime(remainingSince(gameStartedAt));
		const interval = setInterval(
			() => setRemainingTime(remainingSince(gameStartedAt)),
			1000,
		);

		return () => clearInterval(interval);
	}, [gameStartedAt]);

	if (!gameStartedAt) return null;

	// The last minute burns coral.
	return (
		<div
			className={cn(
				'chip border-lure/40 font-semibold text-lure tabular-nums',
				remainingTime <= 60 && 'border-destructive/60 text-destructive',
			)}
			title={t.storyteller.timeLeft}
		>
			<Clock className="size-4" aria-hidden />
			{formatDuration(remainingTime)}
		</div>
	);
};

export default GameTimer;
