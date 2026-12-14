import { VideoOff } from 'lucide-react';
import {
	type FC,
	type HTMLAttributes,
	type PropsWithChildren,
	useEffect,
	useRef,
} from 'react';
import { cn } from '@/lib/utils';

export type PeerTileProps = {
	stream?: MediaStream | null;
	audioStream?: MediaStream | null;
	name: string;
	isSpeaking: boolean;
	videoPaused?: boolean | null;
} & HTMLAttributes<HTMLDivElement>;

const isStreamerMode = window.location.hash === '#streaming';

// A player: the video fills the tile, the name sits on a tag, and whoever is
// speaking is ringed in the lure's light (a ring, so the video does not move).
export const PeerTile: FC<PropsWithChildren<PeerTileProps>> = ({
	stream,
	audioStream,
	name,
	className,
	isSpeaking,
	videoPaused,
	children,
	...props
}) => {
	const videoRef = useRef<HTMLVideoElement>(null);
	const audioRef = useRef<HTMLAudioElement>(null);

	useEffect(() => {
		if (!videoRef.current || videoPaused) return;
		videoRef.current.srcObject = stream ?? null;
	}, [stream, videoPaused]);

	useEffect(() => {
		if (!audioRef.current || isStreamerMode) return;
		audioRef.current.srcObject = audioStream ?? null;
	}, [audioStream]);

	return (
		<div
			className={cn(
				'relative h-full w-full overflow-hidden rounded-2xl border border-glass-edge bg-fishjam-almost-black/50 transition-shadow duration-300',
				isSpeaking &&
					'shadow-[0_0_0_2px_var(--voice),0_0_32px_-4px_var(--voice)]',
				className,
			)}
			{...props}
		>
			{stream && !videoPaused ? (
				<video
					className="absolute inset-0 size-full object-cover"
					autoPlay
					muted
					disablePictureInPicture
					playsInline
					ref={videoRef}
				/>
			) : (
				<div className="absolute inset-0 grid place-items-center">
					<div className="grid size-14 place-items-center rounded-full border border-glass-edge bg-fishjam-blue-60/10 text-muted-foreground md:size-16">
						<VideoOff className="size-6" aria-label="Camera off" />
					</div>
				</div>
			)}
			{/* biome-ignore lint/a11y/useMediaCaption: Peer audio feed from WebRTC doesn't have captions */}
			<audio ref={audioRef} autoPlay playsInline title={`Audio from ${name}`} />
			{name && (
				<span className="chip absolute bottom-2 left-2 max-w-[calc(100%-1rem)] truncate font-display">
					{name}
				</span>
			)}
			{children}
		</div>
	);
};
