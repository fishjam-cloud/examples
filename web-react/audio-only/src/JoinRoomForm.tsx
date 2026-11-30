import { useConnection, useSandbox } from "@fishjam-cloud/react-client";
import type { FC } from "react";
import { useCallback } from "react";

export type RoomManagerParams = {
  roomName: string;
  peerName: string;
};

type JoinRoomFormProps = {
  onJoinedRoom: (params: RoomManagerParams) => void;
};

export const JoinRoomForm: FC<JoinRoomFormProps> = ({ onJoinedRoom }) => {
  const { joinRoom } = useConnection();
  const { getSandboxPeerToken } = useSandbox({
    sandboxApiUrl: import.meta.env.VITE_SANDBOX_API_URL,
  });

  const onJoinRoom = useCallback(
    async (params: RoomManagerParams) => {
      const peerToken = await getSandboxPeerToken(
        params.roomName,
        params.peerName,
        "audio_only",
      );
      await joinRoom({
        peerToken,
      });
      onJoinedRoom(params);
    },
    [joinRoom, onJoinedRoom, getSandboxPeerToken],
  );

  return (
    <form
      className="demo-row"
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        onJoinRoom({
          roomName: formData.get("roomName") as string,
          peerName: formData.get("peerName") as string,
        });
      }}
    >
      <label className="demo-field">
        Room name
        <input
          className="demo-input"
          required
          name="roomName"
          placeholder="Room name"
        />
      </label>

      <label className="demo-field">
        Username
        <input
          className="demo-input"
          required
          name="peerName"
          placeholder="Username"
        />
      </label>

      <button className="fjx-btn fjx-btn--primary" type="submit">
        Join room
      </button>
    </form>
  );
};
