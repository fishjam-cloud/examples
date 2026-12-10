import { useMicrophone, usePeers } from "@fishjam-cloud/react-client";
import { Fragment } from "react";

import { nonNullablePredicate } from "@/lib/utils";

import { CallToolbar } from "./CallToolbar";
import { Tile } from "./Tile";

export const RoomView = () => {
  const { localPeer, remotePeers } = usePeers<{ displayName: string }>();
  const { isMicrophoneOn, isMicrophoneMuted } = useMicrophone();

  // Every peer gets a tile, camera or not, and every screen share one more.
  const tileCount = [localPeer, ...remotePeers]
    .filter(nonNullablePredicate)
    .reduce((acc, curr) => acc + (curr.screenShareVideoTrack ? 2 : 1), 0);

  const columns = Math.max(1, Math.ceil(Math.sqrt(tileCount)));
  // Only as many rows as there are tiles to fill, so two tiles take the full height.
  const rows = Math.max(1, Math.ceil(tileCount / columns));

  return (
    <div className="flex w-full flex-col justify-between">
      <section className="flex-1 overflow-y-auto">
        <div
          className="grid h-full w-full grid-flow-row gap-4 p-4"
          style={{
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          }}
        >
          {localPeer && (
            <>
              <Tile
                id={localPeer.id}
                name="You"
                videoTrack={localPeer.cameraTrack}
                isMuted={!isMicrophoneOn || isMicrophoneMuted}
              />
              {localPeer.screenShareVideoTrack && (
                <Tile
                  id={localPeer.id}
                  name="Your screen share"
                  videoTrack={localPeer.screenShareVideoTrack}
                  audioTrack={localPeer.screenShareAudioTrack}
                />
              )}
            </>
          )}

          {remotePeers.map(
            ({
              id,
              cameraTrack,
              microphoneTrack,
              screenShareVideoTrack,
              screenShareAudioTrack,
              metadata,
            }) => {
              const label = metadata?.peer?.displayName ?? id;

              return (
                <Fragment key={id}>
                  <Tile
                    id={id}
                    name={label}
                    videoTrack={cameraTrack}
                    audioTrack={microphoneTrack}
                  />

                  {screenShareVideoTrack && (
                    <Tile
                      id={id}
                      name={`Screen share: ${label}`}
                      videoTrack={screenShareVideoTrack}
                      audioTrack={screenShareAudioTrack}
                    />
                  )}
                </Fragment>
              );
            },
          )}
        </div>
      </section>

      <CallToolbar />
    </div>
  );
};
