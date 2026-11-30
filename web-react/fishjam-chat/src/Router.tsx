import { useConnection } from "@fishjam-cloud/react-client";

import { JoinRoomCard } from "./components/JoinRoomCard";
import { RoomView } from "./components/RoomView";

type Props = {
  onFishjamIdChange: (fishjamId: string) => void;
};

function Router({ onFishjamIdChange }: Props) {
  const { peerStatus } = useConnection();
  const isConnected = peerStatus === "connected";

  // The tints of the Fishjam site: cream before the call, light blue during it.
  return isConnected ? (
    <main className="flex h-screen w-screen bg-fishjam-blue-20">
      <RoomView />
    </main>
  ) : (
    <main className="flex min-h-screen w-full bg-fishjam-yellow-20 px-4 py-8">
      <JoinRoomCard
        className="m-auto w-full max-w-lg border-0"
        onFishjamIdChange={onFishjamIdChange}
      />
    </main>
  );
}

export default Router;
