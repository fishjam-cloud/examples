import {
  useConnection,
  useCustomSource,
  usePeers,
} from "@fishjam-cloud/react-client";
import { useState } from "react";

import { CAMERA_INPUT_ID } from "../config";
import { useSmelter } from "../hooks/useSmelter";
import { FishjamNav } from "./FishjamNav";
import { TextOverlayStream } from "./TextOverlayStream";
import VideoPlayer from "./VideoPlayer";

const CAMERA_OUTPUT_ID = "camera";
const WIDTH = 1280;
const HEIGHT = 720;

// Smelter reads camera frames with MediaStreamTrackProcessor, which only
// Chromium browsers have so far.
const isBrowserSupported = "MediaStreamTrackProcessor" in window;

export const App = () => {
  const [peerToken, setPeerToken] = useState("");
  const { joinRoom, leaveRoom, peerStatus } = useConnection();
  const { remotePeers } = usePeers();
  const { smelter, error: smelterError } = useSmelter();
  const [cameraError, setCameraError] = useState<string>();
  const { setStream, stream } = useCustomSource("text-camera");
  const isConnected = peerStatus === "connected";
  // Browsers give the camera and audio worklets only to https:// pages and
  // localhost, so Smelter fails on a plain http:// network address.
  const error = !window.isSecureContext
    ? "open this page on localhost or over https://."
    : !isBrowserSupported
      ? "this browser cannot pass the camera to Smelter yet. Open the page in Chrome or another Chromium browser."
      : (smelterError ?? cameraError);

  const startCustomCamera = async () => {
    setCameraError(undefined);
    try {
      await smelter?.registerInput(CAMERA_INPUT_ID, {
        type: "camera",
      });
      const output = await smelter?.registerOutput(
        CAMERA_OUTPUT_ID,
        <TextOverlayStream
          text="Smelter demo"
          width={WIDTH}
          height={HEIGHT}
          inputId={CAMERA_INPUT_ID}
        />,
        {
          type: "stream",
          video: {
            resolution: { width: WIDTH, height: HEIGHT },
          },
        },
      );

      const outputStream = output?.stream;
      if (outputStream) setStream(outputStream);
    } catch (e) {
      console.error(e);
      setCameraError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="demo-page">
      <header className="demo-header">
        <FishjamNav />
        <div className="demo-hero">
          <span className="fjx-tag fjx-tag--lg">React SDK example</span>
          <h1>Smelter example</h1>
          <p>
            Send a custom stream to Fishjam: your camera with live graphics
            around it, composed in the browser by Smelter.
          </p>
        </div>
      </header>

      <main className="demo-main">
        <section className="demo-card">
          <div className="demo-card-head">
            <span className="demo-step">1</span>
            <div>
              <h2>Camera with an overlay</h2>
              <p>
                Smelter adds live graphics and changes the layout every few
                seconds. It runs in Chrome and other Chromium browsers.
              </p>
            </div>
          </div>

          <div className="demo-row">
            <button
              className="fjx-btn fjx-btn--secondary"
              disabled={!smelter || !!stream || !isBrowserSupported}
              onClick={() => startCustomCamera()}
            >
              Start camera
            </button>
          </div>

          {error ? (
            <p
              className="demo-note"
              style={{ color: "var(--colors-state-error)" }}
            >
              The camera cannot start: {error}
            </p>
          ) : (
            !smelter && <p className="demo-note">Starting Smelter…</p>
          )}

          {stream && (
            <div className="demo-videos" style={{ gridTemplateColumns: "1fr" }}>
              <VideoPlayer stream={stream} />
            </div>
          )}
        </section>

        <section className="demo-card">
          <div className="demo-card-head">
            <span className="demo-step">2</span>
            <div>
              <h2>Connect</h2>
              <p>Paste a peer token to send the stream to a room.</p>
            </div>
            <span
              className={`fjx-tag demo-aside ${isConnected ? "fjx-tag--blue" : "fjx-tag--sand"}`}
            >
              Status: {peerStatus}
            </span>
          </div>

          <div className="demo-row">
            <input
              className="demo-input"
              style={{ flex: "1 1 240px" }}
              value={peerToken}
              onChange={(e) => setPeerToken(() => e?.target?.value)}
              placeholder="Peer token"
            />
            <button
              className="fjx-btn fjx-btn--primary"
              disabled={!peerToken || isConnected}
              onClick={() => {
                joinRoom({
                  peerToken,
                });
              }}
            >
              Connect
            </button>
            <button
              className="fjx-btn fjx-btn--secondary"
              disabled={!isConnected}
              onClick={() => {
                leaveRoom();
              }}
            >
              Disconnect
            </button>
          </div>
        </section>

        <section className="demo-card">
          <div className="demo-card-head">
            <span className="demo-step">3</span>
            <div>
              <h2>Remote peers</h2>
              <p>Custom streams from everyone else in the room.</p>
            </div>
          </div>

          {/* Render the video remote tracks from other peers*/}
          <div className="demo-videos">
            {remotePeers.map(({ id, customVideoTracks }) => {
              const remoteStream = customVideoTracks?.[0]?.stream;
              return (
                remoteStream && <VideoPlayer key={id} stream={remoteStream} />
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
