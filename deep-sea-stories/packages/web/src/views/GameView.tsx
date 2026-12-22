import { usePeers } from '@fishjam-cloud/react-client';
import type { FC } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import EventNotifier from '@/components/EventNotifier';
import FactsPanel from '@/components/FactsPanel';
import PeerGrid from '@/components/PeerGrid';
import RoomTopBar from '@/components/RoomTopBar';
import StorytellerPanel from '@/components/StorytellerPanel';
import { RoomEventsProvider } from '@/contexts/RoomEvents';

export type GameViewProps = {
	roomId: string;
	peerToken: string;
};

// The game room fills the screen and does not scroll: the top bar, then the
// Storyteller beside the Logbook (one above the other on a phone), and from
// 1280px the crew's facts beside them, then the players. Below 32rem of
// height (a phone on its side) the page scrolls.
const GameView: FC<GameViewProps> = ({ roomId, peerToken }) => {
	const { remotePeers, localPeer } = usePeers<{ name: string }>();
	const agentAudioRef = useRef<HTMLAudioElement>(null);
	const [volume, setVolume] = useState(1);

	const displayedPeers = useMemo(
		() => remotePeers.filter((peer) => peer.metadata),
		[remotePeers],
	);

	const agentPeer = useMemo(
		() => remotePeers.find((peer) => !peer.metadata),
		[remotePeers],
	);

	useEffect(() => {
		if (!agentAudioRef.current) return;
		const audioStream = agentPeer?.tracks[0]?.stream;
		agentAudioRef.current.srcObject = audioStream ?? null;
	}, [agentPeer?.tracks[0]?.stream]);

	useEffect(() => {
		if (agentAudioRef.current) {
			agentAudioRef.current.volume = volume;
		}
	}, [volume]);

	const userName = localPeer?.metadata?.peer?.name ?? 'Unknown';
	const playerCount = (localPeer ? 1 : 0) + displayedPeers.length;

	return (
		<RoomEventsProvider roomId={roomId}>
			<div
				data-view="room"
				className="flex h-dvh min-h-[32rem] w-full flex-col gap-2 py-2 md:gap-3 md:py-4"
			>
				<RoomTopBar roomId={roomId} playerCount={playerCount} />

				<div className="flex flex-none flex-col gap-2 md:min-h-0 md:flex-1 md:flex-row md:gap-3">
					<StorytellerPanel
						roomId={roomId}
						userName={userName}
						localPeerId={localPeer?.id}
						agentStream={agentPeer?.tracks[0]?.stream}
						volume={volume}
						onVolumeChange={setVolume}
						className="md:w-64 lg:w-80"
					/>
					<EventNotifier
						roomId={roomId}
						localPeerId={localPeer?.id}
						peerToken={peerToken}
						className="h-[clamp(15rem,42dvh,24rem)] md:h-auto md:min-w-0 md:flex-1"
					/>
					<FactsPanel className="xl:w-72 2xl:w-80" />
				</div>

				<PeerGrid
					roomId={roomId}
					localPeer={localPeer}
					displayedPeers={displayedPeers}
					className="min-h-0 flex-1 md:h-[38dvh] md:flex-none lg:h-[clamp(12rem,36dvh,22rem)]"
				/>

				{/* biome-ignore lint/a11y/useMediaCaption: Peer audio feed from WebRTC doesn't have captions */}
				<audio ref={agentAudioRef} autoPlay playsInline title={'Agent audio'} />
			</div>
		</RoomEventsProvider>
	);
};
export default GameView;
