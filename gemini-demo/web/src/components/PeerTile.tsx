import { useEffect, useRef } from "react";

export function PeerTile({
  name,
  stream,
  audioStream,
  controls,
}: {
  name: string;
  stream?: MediaStream | null;
  audioStream?: MediaStream | null;
  controls?: React.ReactNode;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream ?? null;
    }
  }, [stream]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.srcObject = audioStream ?? null;
    }
  }, [audioStream]);

  return (
    <div style={styles.peerTile}>
      {stream ? (
        <video ref={videoRef} autoPlay muted playsInline style={styles.video} />
      ) : (
        <div style={styles.noVideo} aria-label="Camera off">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196" />
            <path d="M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2" />
            <path d="m2 2 20 20" />
          </svg>
        </div>
      )}
      <div className="fjx-tag" style={styles.peerName}>
        {name}
      </div>
      {controls}

      {audioStream && <audio ref={audioRef} autoPlay playsInline />}
    </div>
  );
}

// A cream frame while there is no video, with a camera-off sign on a blue disc.
const styles: Record<string, React.CSSProperties> = {
  peerTile: {
    position: "relative",
    background: "var(--colors-fishjam-yellow-20)",
    borderRadius: "var(--radii-2xl)",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    aspectRatio: "4 / 3",
  },
  video: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  noVideo: {
    display: "grid",
    width: 96,
    height: 96,
    placeItems: "center",
    borderRadius: "var(--radii-full)",
    background: "var(--colors-fishjam-blue-30)",
  },
  peerName: {
    position: "absolute",
    bottom: 8,
    left: 10,
  },
};
