import {
  useConnection,
  useInitializeDevices,
} from "@fishjam-cloud/react-client";
import { useEffect } from "react";

import { FishjamNav } from "./FishjamNav";
import { MicrophoneSettings } from "./MicrophoneSettings";
import { PeerList } from "./PeerList";
import { RoomInfo } from "./RoomInfo";

function App() {
  const { initializeDevices } = useInitializeDevices();
  const { peerStatus } = useConnection();

  useEffect(() => {
    initializeDevices({ enableVideo: false });
  }, [initializeDevices]);

  return (
    <div className="demo-page">
      <header className="demo-header">
        <FishjamNav />
        <div className="demo-hero">
          <span className="fjx-tag fjx-tag--lg">React SDK example</span>
          <h1>Audio only chat example</h1>
          <p>
            A voice room with Fishjam: pick a microphone, join a room and see
            who is speaking.
          </p>
        </div>
      </header>

      <main className="demo-main">
        <section className="demo-card">
          <div className="demo-card-head">
            <span className="demo-step">1</span>
            <div>
              <h2>Microphone</h2>
              <p>Choose the input, and mute it at any time.</p>
            </div>
          </div>
          <MicrophoneSettings />
        </section>

        <section className="demo-card">
          <div className="demo-card-head">
            <span className="demo-step">2</span>
            <div>
              <h2>Room</h2>
              <p>Join an audio-only room from the sandbox.</p>
            </div>
          </div>
          <RoomInfo />
        </section>

        {peerStatus === "connected" && (
          <section className="demo-card">
            <div className="demo-card-head">
              <span className="demo-step">3</span>
              <div>
                <h2>Participants</h2>
                <p>Everyone else in the room.</p>
              </div>
            </div>
            <PeerList />
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
