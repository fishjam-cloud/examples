import { useState, type FC } from "react";
import { trpc } from "../trpc";
import {
  useConnection,
  useInitializeDevices,
} from "@fishjam-cloud/react-client";

interface LobbyProps {
  onJoined: (roomId: string, roomName: string) => void;
}

export const Lobby: FC<LobbyProps> = (props) => {
  const [roomName, setRoomName] = useState("");
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { joinRoom } = useConnection();
  const { initializeDevices } = useInitializeDevices();

  const canJoin = roomName.trim() && userName.trim() && !loading;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canJoin) return;
    setLoading("Joining...");
    setError(null);
    try {
      const trimmedPeerName = userName.trim();
      const trimmedRoomName = roomName.trim();

      const { roomId, peerToken } = await trpc.getPeerToken.mutate({
        roomName: trimmedRoomName,
        peerName: trimmedPeerName,
      });

      props.onJoined(roomId, roomName);
      await initializeDevices();
      await joinRoom({ peerToken, peerMetadata: { name: trimmedPeerName } });
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(null);
    }
  };

  // The frame of the small demos (demo.css): a cream header band, a light
  // blue page and a white card.
  return (
    <div className="demo-page">
      <header className="demo-header">
        <h1 className="demo-brand">
          <a
            href="https://fishjam.swmansion.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img src="/fishjam-logo.svg" alt="Fishjam" />
          </a>
          <span className="demo-brand-x" aria-hidden="true">
            ×
          </span>
          <img
            src="/gemini-logo.svg"
            alt="Gemini"
            className="demo-brand-gemini"
          />
        </h1>
        <p>Videoconference with a Gemini Live AI agent</p>
      </header>

      <main className="demo-main" style={styles.main}>
        <form className="demo-card" onSubmit={handleSubmit}>
          <div className="demo-card-head">
            <span className="demo-step">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
                <rect x="2" y="6" width="14" height="12" rx="2" />
              </svg>
            </span>
            <div>
              <h2>Join a call</h2>
              <p>
                Everyone in the same room is in one call. Invite the agent once
                you are in.
              </p>
            </div>
          </div>

          <label className="demo-field">
            Room name
            <input
              className="demo-input"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              autoFocus
            />
          </label>
          <label className="demo-field">
            Your name
            <input
              className="demo-input"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
            />
          </label>
          <button
            className="fjx-btn fjx-btn--primary"
            type="submit"
            disabled={!canJoin}
          >
            {loading || "Join"}
          </button>

          {error && (
            <p className="demo-note" style={styles.error}>
              Could not join. Is the backend running? ({error})
            </p>
          )}
        </form>
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  main: {
    width: "min(100% - 32px, 480px)",
  },
  error: {
    color: "var(--colors-state-error)",
  },
};
