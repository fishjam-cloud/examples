import { useConnection } from '@fishjam-cloud/react-client';
import { useState } from 'react';
import { useParams } from 'react-router';
import GameView from './GameView';
import JoinView from './JoinView';

export default function RoomView() {
	const { roomId } = useParams();
	const { peerStatus } = useConnection();
	const isConnected = peerStatus === 'connected';
	// What the player joined with: it also says who writes in the Logbook.
	const [peerToken, setPeerToken] = useState<string | null>(null);

	return isConnected && peerToken ? (
		<GameView roomId={roomId ?? ''} peerToken={peerToken} />
	) : (
		<JoinView roomId={roomId ?? ''} onJoin={setPeerToken} />
	);
}
