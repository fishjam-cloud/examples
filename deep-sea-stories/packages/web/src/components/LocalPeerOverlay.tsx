import { Camera, CameraOff, Mic, MicOff } from 'lucide-react';
import type { FC } from 'react';
import { useI18n } from '@/contexts/Language';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

export type LocalPeerOverlayProps = {
	isMuted: boolean;
	toggleMute: () => void;
	isCameraOn: boolean;
	toggleCamera: () => void;
};

const round =
	'size-10 rounded-full border-glass-edge bg-fishjam-almost-black/70 text-foreground hover:bg-fishjam-blue-60/40';
const off =
	'border-transparent bg-destructive text-fishjam-almost-black hover:bg-destructive/85';

// Your own microphone and camera, as round buttons on your tile.
export const LocalPeerOverlay: FC<LocalPeerOverlayProps> = ({
	isMuted,
	toggleMute,
	isCameraOn,
	toggleCamera,
}) => {
	const { t } = useI18n();
	const MicIcon = isMuted ? MicOff : Mic;
	const CameraIcon = !isCameraOn ? CameraOff : Camera;

	return (
		<div className="absolute right-2 bottom-2 flex gap-2">
			<Button
				variant="outline"
				size="icon"
				className={cn(round, isMuted && off)}
				onClick={toggleMute}
				aria-label={t.room.microphone}
				aria-pressed={!isMuted}
			>
				<MicIcon className="size-5" />
			</Button>
			<Button
				variant="outline"
				size="icon"
				className={cn(round, !isCameraOn && off)}
				onClick={toggleCamera}
				aria-label={t.room.camera}
				aria-pressed={isCameraOn}
			>
				<CameraIcon className="size-5" />
			</Button>
		</div>
	);
};
