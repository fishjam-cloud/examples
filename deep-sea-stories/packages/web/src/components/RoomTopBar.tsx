import { Check, CircleHelp, Info } from 'lucide-react';
import type { FC } from 'react';
import { useI18n } from '@/contexts/Language';
import { cn, roomUrl } from '@/lib/utils';
import CopyButton from './CopyButton';
import { DeepSeaLogo } from './DeepSeaLogo';
import HowItWorks from './HowItWorks';
import HowToPlay from './HowToPlay';
import LanguageSwitch from './LanguageSwitch';
import { PlayerCountIndicator } from './PlayerCountIndicator';
import { waterButton } from './styles';
import { toast } from './toast';

type RoomTopBarProps = {
	roomId: string;
	playerCount: number;
};

// Above the game: the title and the crew on the left, the language, help and
// the room link on the right (icons only on a narrow screen; on a phone the
// language is chosen before entering the room).
const RoomTopBar: FC<RoomTopBarProps> = ({ roomId, playerCount }) => {
	const { t } = useI18n();
	const iconOnNarrow = cn(waterButton, 'max-lg:w-9 max-lg:px-0');

	return (
		<header className="flex h-10 flex-none items-center justify-between gap-2 md:h-12">
			<div className="flex min-w-0 items-center gap-3">
				<DeepSeaLogo className="text-glow truncate text-left text-xl md:text-3xl" />
				<PlayerCountIndicator count={playerCount} />
			</div>

			<nav
				aria-label={t.room.nav}
				className="flex flex-none items-center gap-2"
			>
				<LanguageSwitch className="hidden sm:flex" />
				<HowToPlay
					size="sm"
					className={iconOnNarrow}
					aria-label={t.common.help}
				>
					<CircleHelp />
					<span className="hidden lg:inline">{t.common.help}</span>
				</HowToPlay>
				<HowItWorks
					size="sm"
					className={iconOnNarrow}
					aria-label={t.common.howDoesItWork}
				>
					<Info />
					<span className="hidden lg:inline">{t.common.howItWorks}</span>
				</HowItWorks>
				<CopyButton
					variant="outline"
					size="sm"
					className={cn(waterButton, 'max-sm:w-9 max-sm:px-0')}
					aria-label={t.common.copyRoomLink}
					value={roomUrl(roomId)}
					onCopy={() => toast(t.common.linkCopied, Check)}
				>
					<span className="hidden sm:inline">{t.common.copyRoomLink}</span>
				</CopyButton>
			</nav>
		</header>
	);
};

export default RoomTopBar;
