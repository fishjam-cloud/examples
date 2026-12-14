import { ROOM_PLAYERS_LIMIT } from '@deep-sea-stories/common';
import { Users } from 'lucide-react';
import type { FC } from 'react';

type PlayerCountIndicatorProps = {
	count: number;
};

export const PlayerCountIndicator: FC<PlayerCountIndicatorProps> = ({
	count,
}) => {
	return (
		<div
			className="chip font-display"
			title={`${count} of ${ROOM_PLAYERS_LIMIT} players`}
		>
			<Users className="size-4 text-biolume" aria-hidden />
			{count}/{ROOM_PLAYERS_LIMIT}
		</div>
	);
};
