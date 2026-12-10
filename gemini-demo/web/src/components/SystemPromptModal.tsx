import { useState } from "react";

const DEFAULT_SYSTEM_PROMPT = `You are a helpful voice assistant in a video call.
Keep your responses concise and conversational.
You can use Google Search to look up current information when asked.`;

export function SystemPromptModal({
  onStart,
  onClose,
}: {
  onStart: (prompt: string) => void;
  onClose: () => void;
}) {
  const [prompt, setPrompt] = useState(DEFAULT_SYSTEM_PROMPT);

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 style={styles.title}>Agent System Prompt</h3>
        <textarea
          style={styles.textarea}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={6}
          placeholder="System prompt for the AI agent..."
          autoFocus
        />
        <div style={styles.actions}>
          <button className="fjx-btn fjx-btn--secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            className="fjx-btn fjx-btn--primary"
            onClick={() => onStart(prompt)}
            disabled={!prompt.trim()}
          >
            Start Agent
          </button>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "color-mix(in srgb, var(--colors-bg-inverse) 40%, transparent)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
  },
  modal: {
    background: "var(--colors-bg-surface)",
    borderRadius: "var(--radii-2xl)",
    padding: 24,
    width: 480,
    maxWidth: "90vw",
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  title: {
    margin: 0,
    fontSize: "var(--font-sizes-lg)",
    fontWeight: "var(--font-weights-semibold)",
  },
  textarea: {
    padding: "12px 16px",
    fontSize: "var(--font-sizes-sm)",
    border: "1px solid var(--colors-border-emphasis)",
    borderRadius: "var(--radii-lg)",
    background: "transparent",
    color: "inherit",
    resize: "vertical",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 8,
  },
};
