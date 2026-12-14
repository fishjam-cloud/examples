import {
  useCamera,
  useMicrophone,
  usePeers,
} from "@fishjam-cloud/react-client";
import { useMemo, useState } from "react";
import { trpc } from "../trpc";
import { PeerTile } from "./PeerTile";
import { AgentTile } from "./AgentTile";
import { Toolbar } from "./Toolbar";
import { SystemPromptModal } from "./SystemPromptModal";

interface CallViewProps {
  roomId: string;
  roomName: string;
  onLeave: () => void;
}

export function CallView({ roomId, roomName, onLeave }: CallViewProps) {
  const [showPromptModal, setShowPromptModal] = useState(false);

  const { isCameraOn, toggleCamera, cameraStream } = useCamera();
  const { isMicrophoneMuted, toggleMicrophoneMute } = useMicrophone();

  const { remotePeers } = usePeers<{ name: string }>();

  const agentPeer = useMemo(
    () => remotePeers.find((p) => !p.metadata),
    [remotePeers],
  );
  const humanPeers = useMemo(
    () => remotePeers.filter((p) => p.metadata),
    [remotePeers],
  );

  const handleStartAgent = async (systemPrompt: string) => {
    setShowPromptModal(false);
    await trpc.createAgent.mutate({ roomId, systemPrompt });
  };

  const handleLeave = async () => {
    onLeave();
  };

  return (
    <div style={styles.container}>
      <Toolbar
        roomName={roomName}
        agentActive={!!agentPeer}
        onAddAgent={() => setShowPromptModal(true)}
        onLeave={handleLeave}
      />

      <div style={styles.peerGrid}>
        <PeerTile
          name="You"
          stream={cameraStream}
          controls={
            <div style={styles.controls}>
              <button
                className="fjx-toggle-pill"
                aria-pressed={!isMicrophoneMuted}
                onClick={toggleMicrophoneMute}
              >
                Microphone
              </button>
              <button
                className="fjx-toggle-pill"
                aria-pressed={isCameraOn}
                onClick={toggleCamera}
              >
                Camera
              </button>
            </div>
          }
        />

        {humanPeers.map((peer) => (
          <PeerTile
            key={peer.id}
            name={peer.metadata?.peer?.name ?? peer.id}
            stream={peer.cameraTrack?.stream}
            audioStream={peer.microphoneTrack?.stream}
          />
        ))}

        <AgentTile agentPeer={agentPeer} />
      </div>

      {showPromptModal && (
        <SystemPromptModal
          onStart={handleStartAgent}
          onClose={() => setShowPromptModal(false)}
        />
      )}
    </div>
  );
}

// The look of the Fishjam site: the toolbar on a cream band, the tiles on a
// light blue one. The grid scrolls when the tiles do not fit, as on a phone.
const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    height: "100dvh",
    background: "var(--colors-fishjam-blue-20)",
  },
  peerGrid: {
    flex: 1,
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 480px), 1fr))",
    gap: 24,
    padding: "clamp(16px, 4vw, 32px)",
    overflow: "auto",
    alignContent: "safe center",
    maxWidth: 1300,
    width: "100%",
    margin: "0 auto",
  },
  controls: {
    position: "absolute",
    bottom: 8,
    right: 10,
    display: "flex",
    gap: 6,
  },
};
