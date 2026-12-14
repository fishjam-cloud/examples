import { Check, CircleHelp, Info } from 'lucide-react';
import type { FC } from 'react';
import { cn, roomUrl } from '@/lib/utils';
import CopyButton from './CopyButton';
import { DeepSeaLogo } from './DeepSeaLogo';
import HowItWorks from './HowItWorks';
import HowToPlay from './HowToPlay';
import { PlayerCountIndicator } from './PlayerCountIndicator';
import { waterButton } from './styles';
import { toast } from './toast';

type RoomTopBarProps = {
	roomId: string;
	playerCount: number;
};

// Above the game: the title and the crew on the left, help and the room link
// on the right (icons only on a narrow screen).
const RoomTopBar: FC<RoomTopBarProps> = ({ roomId, playerCount }) => {
	const iconOnNarrow = cn(waterButton, 'max-lg:w-9 max-lg:px-0');

	return (
		<header className="flex h-10 flex-none items-center justify-between gap-2 md:h-12">
			<div className="flex min-w-0 items-center gap-3">
				<DeepSeaLogo className="text-glow truncate text-left text-xl md:text-3xl" />
				<PlayerCountIndicator count={playerCount} />
			</div>

			<nav aria-label="Room" className="flex flex-none items-center gap-2">
				<HowToPlay size="sm" className={iconOnNarrow} aria-label="Help">
					<CircleHelp />
					<span className="hidden lg:inline">Help</span>
				</HowToPlay>
				<HowItWorks
					size="sm"
					className={iconOnNarrow}
					aria-label="How does it work?"
				>
					<Info />
					<span className="hidden lg:inline">How it works</span>
				</HowItWorks>
				<CopyButton
					variant="outline"
					size="sm"
					className={cn(waterButton, 'max-sm:w-9 max-sm:px-0')}
					aria-label="Copy room link"
					value={roomUrl(roomId)}
					onCopy={() => toast('Gameroom link copied to clipboard', Check)}
				>
					<span className="hidden sm:inline">Copy room link</span>
				</CopyButton>
			</nav>
		</header>
	);
};

export default RoomTopBar;
