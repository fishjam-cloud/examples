import { useConnection } from "@fishjam-cloud/react-client";

import { FishjamNav } from "./components/FishjamNav";
import { JoinRoomCard } from "./components/JoinRoomCard";
import { RoomView } from "./components/RoomView";

type Props = {
  onFishjamIdChange: (fishjamId: string) => void;
};

function Router({ onFishjamIdChange }: Props) {
  const { peerStatus } = useConnection();
  const isConnected = peerStatus === "connected";

  // The tints of the Fishjam site: cream before the call, light blue during it.
  // Before the call, the site's top bar sits over the card, as wide as it.
  return isConnected ? (
    <main className="flex h-screen w-screen bg-fishjam-blue-20">
      <RoomView />
    </main>
  ) : (
    <main className="flex min-h-screen w-full flex-col bg-fishjam-yellow-20 px-4 pb-8">
      <FishjamNav className="mx-auto w-full max-w-lg" />
      <JoinRoomCard
        className="m-auto w-full max-w-lg border-0"
        onFishjamIdChange={onFishjamIdChange}
      />
    </main>
  );
}

export default Router;
