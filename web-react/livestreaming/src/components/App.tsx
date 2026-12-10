import { useState } from "react";

import { FishjamCtxProvider } from "./FishjamContext";
import { FishjamNav } from "./FishjamNav";
import { Header } from "./Header";
import LivestreamStreamer from "./LivestreamStreamer";
import LivestreamViewer from "./LivestreamViewer";

export const App = () => {
  const [roomName, setRoomName] = useState<string>("example-livestream");

  return (
    <FishjamCtxProvider>
      {/* Bands of the Fishjam site: cream behind the header, light blue behind
          the cards, which drop their border on a tint. */}
      <div className="min-h-screen bg-fishjam-blue-20">
        <header className="bg-fishjam-yellow-20 pb-12">
          {/* The bar lines up with the cards: the same width and padding. */}
          <FishjamNav className="mx-auto max-w-7xl px-4 sm:px-8" />
          <Header />
        </header>

        <main className="mx-auto max-w-7xl p-4 sm:p-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <LivestreamStreamer roomName={roomName} setRoomName={setRoomName} />

            <LivestreamViewer roomName={roomName} />
          </div>
        </main>
      </div>
    </FishjamCtxProvider>
  );
};
