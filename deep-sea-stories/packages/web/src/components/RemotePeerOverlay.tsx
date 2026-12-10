import { MicOff } from 'lucide-react';
import type { FC } from 'react';

export type RemotePeerOverlayProps = {
	isMuted: boolean;
};

export const RemotePeerOverlay: FC<RemotePeerOverlayProps> = ({ isMuted }) =>
	isMuted && (
		<div className="chip absolute top-2 right-2 p-1.5 text-destructive">
			<MicOff className="size-4" aria-label="Muted" />
		</div>
	);
