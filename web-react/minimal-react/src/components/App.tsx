import {
  useCamera,
  useConnection,
  useMicrophone,
  usePeers,
  useScreenShare,
} from "@fishjam-cloud/react-client";
import { useStatistics } from "@fishjam-cloud/react-client/debug";
import { Fragment, useState } from "react";

import AudioPlayer from "./AudioPlayer";
import { FishjamNav } from "./FishjamNav";
import VideoPlayer from "./VideoPlayer";

export const App = () => {
  const [token, setToken] = useState("");

  const { joinRoom, leaveRoom, peerStatus } = useConnection();

  const { remotePeers } = usePeers();
  const screenShare = useScreenShare();
  const { isCameraOn, toggleCamera } = useCamera();
  const { isMicrophoneOn, toggleMicrophone } = useMicrophone();
  const { getStatistics } = useStatistics();

  {
    // for e2e test
    (window as unknown as Record<string, unknown>).getStatistics =
      getStatistics;
  }

  const hasRemoteVideo = remotePeers.some(
    ({ cameraTrack, screenShareVideoTrack }) =>
      cameraTrack?.stream || screenShareVideoTrack?.stream,
  );

  return (
    <div className="demo-page">
      <header className="demo-header">
        <FishjamNav />
        <div className="demo-hero">
          <span className="fjx-tag fjx-tag--lg">React SDK example</span>
          <h1>Minimal React example</h1>
          <p>
            The smallest Fishjam app: connect with a peer token, then publish
            your camera, microphone or screen.
          </p>
        </div>
      </header>

      <main className="demo-main">
        <section className="demo-card">
          <div className="demo-card-head">
            <span className="demo-step">1</span>
            <div>
              <h2>Connect</h2>
              <p>Paste a peer token from your backend or the sandbox.</p>
            </div>
            <span
              className={`fjx-tag demo-aside ${peerStatus === "connected" ? "fjx-tag--blue" : "fjx-tag--sand"}`}
            >
              Status: {peerStatus}
            </span>
          </div>

          <div className="demo-row">
            <input
              className="demo-input"
              style={{ flex: "1 1 240px" }}
              value={token}
              onChange={(e) => setToken(() => e?.target?.value)}
              placeholder="token"
            />

            <button
              className="fjx-btn fjx-btn--primary"
              disabled={token === "" || peerStatus === "connected"}
              onClick={() => {
                if (!token) throw Error("Token is empty");
                joinRoom({
                  peerToken: token,
                });
              }}
            >
              Connect
            </button>

            <button
              className="fjx-btn fjx-btn--secondary"
              disabled={peerStatus !== "connected"}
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
            <span className="demo-step">2</span>
            <div>
              <h2>Publish</h2>
              <p>Send your devices to the room once you are connected.</p>
            </div>
          </div>

          <div className="demo-row">
            <button
              className="fjx-btn fjx-btn--secondary"
              disabled={peerStatus !== "connected"}
              onClick={async () => {
                // stream video only
                screenShare.startStreaming({ audioConstraints: false });
              }}
            >
              Start screen share
            </button>

            <button
              className="fjx-btn fjx-btn--secondary"
              disabled={isCameraOn || peerStatus !== "connected"}
              onClick={toggleCamera}
            >
              Start camera
            </button>

            <button
              className="fjx-btn fjx-btn--secondary"
              disabled={isMicrophoneOn || peerStatus !== "connected"}
              onClick={toggleMicrophone}
            >
              Start microphone
            </button>
          </div>
        </section>

        <section className="demo-card">
          <div className="demo-card-head">
            <span className="demo-step">3</span>
            <div>
              <h2>Remote peers</h2>
              <p>Video and sound from everyone else in the room.</p>
            </div>
          </div>

          {!hasRemoteVideo && (
            <p className="demo-note">Nobody else is sending video yet.</p>
          )}

          <div className="demo-videos">
            {/* Render the video remote tracks from other peers*/}
            {remotePeers.map(
              ({ id, cameraTrack, microphoneTrack, screenShareVideoTrack }) => {
                const cameraStream = cameraTrack?.stream;
                const microphoneStream = microphoneTrack?.stream;
                const screenShareStream = screenShareVideoTrack?.stream;

                return (
                  <Fragment key={id}>
                    {cameraStream && (
                      <VideoPlayer stream={cameraStream} peerId={id} />
                    )}
                    {microphoneStream && (
                      <AudioPlayer stream={microphoneStream} />
                    )}
                    {screenShareStream && (
                      <VideoPlayer stream={screenShareStream} peerId={id} />
                    )}
                  </Fragment>
                );
              },
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
