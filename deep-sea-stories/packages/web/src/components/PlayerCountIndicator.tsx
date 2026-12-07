import { ROOM_PLAYERS_LIMIT } from '@deep-sea-stories/common';
import { Users } from 'lucide-react';
import type { FC } from 'react';
import { useI18n } from '@/contexts/Language';

type PlayerCountIndicatorProps = {
	count: number;
};

export const PlayerCountIndicator: FC<PlayerCountIndicatorProps> = ({
	count,
}) => {
	const { t } = useI18n();

	return (
		<div className="chip font-display" title={t.common.playerCount(count)}>
			<Users className="size-4 text-biolume" aria-hidden />
			{count}/{ROOM_PLAYERS_LIMIT}
		</div>
	);
};
