import {
  useConnection,
  useDataChannel,
  useSandbox,
} from "@fishjam-cloud/react-client";
import { useCallback, useEffect, useRef, useState } from "react";

import { FishjamNav } from "./FishjamNav";

type ChatMessage = {
  timestamp: number;
  sender: string;
  payload: string;
};

export const App = () => {
  const [roomName, setRoomName] = useState("");
  const [username, setUsername] = useState("");
  const [currentUsername, setCurrentUsername] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { joinRoom, leaveRoom, peerStatus } = useConnection();
  const { getSandboxPeerToken } = useSandbox({
    sandboxApiUrl: import.meta.env.VITE_SANDBOX_API_URL,
  });
  const {
    publishData,
    subscribeData,
    initializeDataChannel,
    dataChannelReady,
    dataChannelLoading,
  } = useDataChannel();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (dataChannelLoading || !dataChannelReady) return;

    const unsubscribe = subscribeData(
      (data: Uint8Array) => {
        const message = new TextDecoder().decode(data);
        try {
          const parsed = JSON.parse(message) as ChatMessage;
          setMessages((prev) => [...prev, parsed]);
        } catch {
          console.error("Failed to parse message:", message);
        }
      },
      { reliable: true },
    );

    return () => {
      unsubscribe();
    };
  }, [dataChannelReady, dataChannelLoading, subscribeData]);

  const handleJoin = useCallback(async () => {
    if (!roomName || !username) return;
    const peerToken = await getSandboxPeerToken(
      roomName,
      username,
      "conference",
    );
    await joinRoom({ peerToken });
    setCurrentUsername(username);
  }, [roomName, username, getSandboxPeerToken, joinRoom]);

  useEffect(() => {
    if (peerStatus === "connected") {
      initializeDataChannel();
    }
  }, [peerStatus, initializeDataChannel]);

  const handleLeave = useCallback(() => {
    leaveRoom();
    setMessages([]);
    setCurrentUsername("");
  }, [leaveRoom]);

  const handleSend = useCallback(() => {
    if (!inputValue.trim() || dataChannelLoading || !dataChannelReady) return;

    const message: ChatMessage = {
      timestamp: Date.now(),
      sender: currentUsername,
      payload: inputValue.trim(),
    };

    const encoded = new TextEncoder().encode(JSON.stringify(message));
    publishData(encoded, { reliable: true });
    setMessages((prev) => [...prev, message]);
    setInputValue("");
  }, [
    inputValue,
    dataChannelLoading,
    dataChannelReady,
    currentUsername,
    publishData,
  ]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const page = (card: React.ReactNode) => (
    <div className="demo-page">
      <header className="demo-header">
        <FishjamNav />
        <div className="demo-hero">
          <span className="fjx-tag fjx-tag--lg">React SDK example</span>
          <h1>Fishjam Chat</h1>
          <p>Text messages between peers, sent over Fishjam data channels.</p>
        </div>
      </header>
      <main className="demo-main">{card}</main>
    </div>
  );

  if (peerStatus === "idle" || peerStatus === "error") {
    return page(
      <section className="demo-card">
        <div className="demo-card-head">
          <span className="demo-step">1</span>
          <div>
            <h2>Join a room</h2>
            <p>Everyone who joins the same room sees the same messages.</p>
          </div>
        </div>
        {peerStatus === "error" && (
          <p style={styles.error}>Failed to connect. Please try again.</p>
        )}
        <div className="demo-row">
          <input
            className="demo-input"
            style={{ flex: "1 1 200px" }}
            type="text"
            placeholder="Room name"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
          />
          <input
            className="demo-input"
            style={{ flex: "1 1 200px" }}
            type="text"
            placeholder="Your name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <button
            className="fjx-btn fjx-btn--primary"
            onClick={handleJoin}
            disabled={!roomName || !username}
          >
            Join Room
          </button>
        </div>
      </section>,
    );
  }

  if (peerStatus === "connecting") {
    return page(
      <section className="demo-card">
        <p className="demo-note">Connecting...</p>
      </section>,
    );
  }

  return page(
    <section className="demo-card">
      <div className="demo-card-head">
        <span className="demo-step">2</span>
        <div>
          <h2>Room: {roomName}</h2>
          <p>You are {currentUsername}</p>
        </div>
        <button
          className="fjx-btn fjx-btn--secondary demo-aside"
          onClick={handleLeave}
        >
          Leave
        </button>
      </div>

      <div style={styles.messagesContainer}>
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              ...styles.message,
              ...(msg.sender === currentUsername
                ? styles.ownMessage
                : styles.otherMessage),
            }}
          >
            <div style={styles.messageMeta}>
              <span style={styles.sender}>{msg.sender}</span>
              <span style={styles.time}>{formatTime(msg.timestamp)}</span>
            </div>
            <div style={styles.payload}>{msg.payload}</div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="demo-row">
        <input
          className="demo-input"
          style={{ flex: 1, minWidth: 0 }}
          type="text"
          placeholder="Type a message..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyPress}
          disabled={!dataChannelReady}
        />
        <button
          className="fjx-btn fjx-btn--primary"
          onClick={handleSend}
          disabled={!dataChannelReady || !inputValue.trim()}
        >
          Send
        </button>
      </div>
    </section>,
  );
};

const styles: Record<string, React.CSSProperties> = {
  error: {
    margin: 0,
    color: "var(--colors-state-error)",
  },
  messagesContainer: {
    height: "360px",
    overflowY: "auto",
    borderRadius: "var(--radii-xl)",
    padding: "12px",
    backgroundColor: "var(--colors-fishjam-yellow-20)",
  },
  message: {
    marginBottom: "12px",
    padding: "8px 12px",
    borderRadius: "var(--radii-lg)",
    maxWidth: "80%",
  },
  ownMessage: {
    backgroundColor: "var(--colors-bg-inverse)",
    color: "var(--colors-text-inverse)",
    marginLeft: "auto",
  },
  otherMessage: {
    backgroundColor: "var(--colors-fishjam-blue-30)",
    color: "var(--colors-text-default)",
    marginRight: "auto",
  },
  messageMeta: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "var(--font-sizes-xs)",
    marginBottom: "4px",
    opacity: 0.8,
  },
  sender: {
    fontWeight: "var(--font-weights-bold)",
  },
  time: {},
  payload: {
    wordBreak: "break-word",
  },
};
