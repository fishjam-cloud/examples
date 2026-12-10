import { ROOM_PLAYERS_LIMIT } from '@deep-sea-stories/common';
import { Check, Users } from 'lucide-react';
import type { FC } from 'react';
import { roomUrl } from '@/lib/utils';
import CopyButton from './CopyButton';
import { waterButton } from './styles';
import { toast } from './toast';

// The empty seat beside you while you are alone in the room.
const InviteTile: FC<{ roomId: string }> = ({ roomId }) => (
	<div className="grid h-full w-full place-items-center overflow-hidden rounded-2xl border border-dashed border-fishjam-blue-30/25 bg-fishjam-almost-black/30 p-3 text-center">
		<div className="flex flex-col items-center gap-2 md:gap-3">
			<div className="hidden size-12 place-items-center rounded-full border border-glass-edge bg-fishjam-blue-60/10 text-biolume sm:grid">
				<Users className="size-5" aria-hidden />
			</div>
			<p className="font-display text-base md:text-lg">Waiting for your crew</p>
			<p className="hidden text-sm text-muted-foreground md:block">
				Send the link to up to {ROOM_PLAYERS_LIMIT - 1} friends.
			</p>
			<CopyButton
				variant="outline"
				size="sm"
				className={waterButton}
				value={roomUrl(roomId)}
				onCopy={() => toast('Gameroom link copied to clipboard', Check)}
			>
				Copy link
			</CopyButton>
		</div>
	</div>
);

export default InviteTile;
