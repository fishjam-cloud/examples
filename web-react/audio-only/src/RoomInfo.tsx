import { useConnection } from "@fishjam-cloud/react-client";
import { useState } from "react";

import { JoinRoomForm, type RoomManagerParams } from "./JoinRoomForm";

export const RoomInfo = () => {
  const [currentParams, setCurrentParams] = useState<RoomManagerParams | null>(
    null,
  );
  const { leaveRoom, peerStatus } = useConnection();

  const onDisconnect = () => {
    setCurrentParams(null);
    leaveRoom();
  };

  if (peerStatus === "error") {
    return <p className="demo-note">Failed to join the room</p>;
  }

  if (peerStatus === "connecting") {
    return <p className="demo-note">Connecting</p>;
  }

  if (peerStatus === "idle") {
    return <JoinRoomForm onJoinedRoom={setCurrentParams} />;
  }

  return (
    <div className="demo-row" style={{ alignItems: "center" }}>
      <span>
        Connected to "{currentParams?.roomName}" as "{currentParams?.peerName}".
      </span>
      <button className="fjx-btn fjx-btn--secondary" onClick={onDisconnect}>
        Disconnect
      </button>
    </div>
  );
};
