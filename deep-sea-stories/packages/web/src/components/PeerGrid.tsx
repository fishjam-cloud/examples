import {
	useCamera,
	useMicrophone,
	type usePeers,
} from '@fishjam-cloud/react-client';
import type { FC } from 'react';
import { useI18n } from '@/contexts/Language';
import { useLive } from '@/contexts/RoomEvents';
import { cn } from '@/lib/utils';
import InviteTile from './InviteTile';
import { LocalPeerOverlay } from './LocalPeerOverlay';
import { PeerTile } from './PeerTile';
import { RemotePeerOverlay } from './RemotePeerOverlay';

type PeerGridProps = {
	roomId: string;
	localPeer: ReturnType<typeof usePeers<{ name: string }>>['localPeer'];
	displayedPeers: ReturnType<typeof usePeers<{ name: string }>>['remotePeers'];
	className?: string;
};

// The players: two columns up to 1024px wide (two rows once there are more
// than two tiles), one centred row above that. Alone, you get an invite tile.
const PeerGrid: FC<PeerGridProps> = ({
	roomId,
	localPeer,
	displayedPeers,
	className,
}) => {
	const { t } = useI18n();
	const { isMicrophoneMuted, toggleMicrophoneMute } = useMicrophone();
	const { isCameraOn, toggleCamera } = useCamera();

	// The ring marks the player the Storyteller is hearing.
	const { floorPeerId: currentSpeaker } = useLive();

	const isAlone = displayedPeers.length === 0;
	const tiles = 1 + Math.max(displayedPeers.length, 1);
	const tile = 'min-h-0 lg:max-w-md lg:flex-1';

	return (
		<section
			aria-label={t.room.players}
			className={cn(
				'grid grid-cols-2 gap-2 md:gap-3 lg:flex lg:justify-center',
				tiles > 2 ? 'grid-rows-2' : 'grid-rows-1',
				className,
			)}
		>
			<PeerTile
				name={t.common.you}
				className={tile}
				stream={localPeer?.cameraTrack?.stream}
				videoPaused={localPeer?.cameraTrack?.metadata?.paused}
				isSpeaking={localPeer ? localPeer.id === currentSpeaker : false}
			>
				<LocalPeerOverlay
					isMuted={isMicrophoneMuted}
					toggleMute={toggleMicrophoneMute}
					isCameraOn={isCameraOn}
					toggleCamera={toggleCamera}
				/>
			</PeerTile>

			{displayedPeers.map((peer) => (
				<PeerTile
					className={tile}
					name={peer.metadata?.peer?.name ?? peer.id}
					key={peer.id}
					stream={peer.cameraTrack?.stream}
					audioStream={peer.microphoneTrack?.stream}
					isSpeaking={currentSpeaker === peer.id}
					videoPaused={peer?.cameraTrack?.metadata?.paused}
				>
					<RemotePeerOverlay
						isMuted={
							!peer.microphoneTrack?.stream ||
							!!peer.microphoneTrack.metadata?.paused
						}
					/>
				</PeerTile>
			))}

			{isAlone && (
				<div className={tile}>
					<InviteTile roomId={roomId} />
				</div>
			)}
		</section>
	);
};

export default PeerGrid;
