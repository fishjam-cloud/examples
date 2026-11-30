import { usePeers, useVAD } from "@fishjam-cloud/react-client";

import { AudioPlayer } from "./AudioPlayer";

export const PeerList = () => {
  const { remotePeers } = usePeers();
  const peersSpeaking = useVAD({ peerIds: remotePeers.map((p) => p.id) });

  if (!remotePeers.length) {
    return <p className="demo-note">You're alone in the room.</p>;
  }

  return (
    <ul className="demo-list">
      {remotePeers.map((peer) => (
        <li key={peer.id}>
          {`${peer.metadata?.server?.username}`}
          {peersSpeaking[peer.id] && (
            <span className="fjx-tag fjx-tag--blue">Speaking now</span>
          )}

          <AudioPlayer track={peer.microphoneTrack?.track} />
        </li>
      ))}
    </ul>
  );
};
