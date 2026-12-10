export function Toolbar({
  roomName,
  agentActive,
  onAddAgent,
  onLeave,
}: {
  roomName: string;
  agentActive: boolean;
  onAddAgent: () => void;
  onLeave: () => void;
}) {
  return (
    <div style={styles.bar}>
      <div>
        <div className="demo-brand demo-brand--small" style={styles.header}>
          <img src="/fishjam-logo.svg" alt="Fishjam" />
          <span className="demo-brand-x" aria-hidden="true">
            ×
          </span>
          <img
            src="/gemini-logo.svg"
            alt="Gemini"
            className="demo-brand-gemini"
          />
        </div>
        <span style={styles.roomLabel}>Room: {roomName}</span>
      </div>
      <div style={styles.actions}>
        {!agentActive && (
          <button className="fjx-btn fjx-btn--primary" onClick={onAddAgent}>
            Add Agent
          </button>
        )}
        <button className="fjx-btn fjx-btn--secondary" onClick={onLeave}>
          Leave
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  bar: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: "16px 24px",
    background: "var(--colors-fishjam-yellow-20)",
  },
  header: {
    marginBottom: 6,
  },
  roomLabel: {
    fontSize: "var(--font-sizes-sm)",
    color: "var(--colors-text-soft)",
  },
  actions: {
    display: "flex",
    gap: 8,
  },
};
