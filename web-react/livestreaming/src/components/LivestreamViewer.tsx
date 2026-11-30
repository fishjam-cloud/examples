import { useLivestreamViewer, useSandbox } from "@fishjam-cloud/react-client";
import { AlertCircleIcon, MonitorPlay } from "lucide-react";
import type { FC } from "react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { useFishjamId } from "@/lib/fishjamContext";

import { CardIcon } from "./CardIcon";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { VideoFrame } from "./VideoFrame";

type LivestreamViewerProps = {
  roomName: string;
};

const LivestreamViewer: FC<LivestreamViewerProps> = ({
  roomName: streamerRoomName,
}) => {
  const { connect, disconnect, stream, error } = useLivestreamViewer();
  const { sandboxApiUrl } = useFishjamId();

  const { getSandboxViewerToken } = useSandbox({ sandboxApiUrl });
  const [nameOverridden, setNameOverridden] = useState(false);
  const [roomName, setRoomName] = useState(streamerRoomName);

  useEffect(() => {
    if (!nameOverridden && roomName != streamerRoomName)
      setRoomName(streamerRoomName);
  }, [nameOverridden, roomName, streamerRoomName]);

  const handleConnect = async () => {
    if (!roomName) {
      toast.error("Please fill in all fields");
      return;
    }
    const token = await getSandboxViewerToken(roomName);
    await connect({ token });
  };

  const handleDisconnect = () => {
    disconnect();
    toast.success("Disconnected from livestream");
  };

  return (
    <Card className="w-full border-0">
      <CardHeader className="flex items-center gap-4">
        <CardIcon icon={MonitorPlay} />
        <div className="space-y-1.5">
          <CardTitle>Livestream Viewer</CardTitle>
          <CardDescription>Watch the live stream</CardDescription>
        </div>
      </CardHeader>
      {/* The card's own gap does not reach inside this wrapper. */}
      <div className="flex flex-1 flex-col justify-between gap-6">
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="viewer-room-name">Room Name</Label>
            <Input
              id="viewer-room-name"
              value={roomName}
              onChange={(e) => {
                setNameOverridden(true);
                setRoomName(e.target.value);
              }}
              placeholder="Stream you want to watch"
              disabled={!!stream}
            />
            {error && (
              <Alert variant="destructive">
                <AlertCircleIcon />
                <AlertTitle>Failed to view the stream</AlertTitle>
                <AlertDescription>
                  <p className="text-muted-foreground">
                    Reason: <span className="font-semibold">{error}</span>
                  </p>
                </AlertDescription>
              </Alert>
            )}
          </div>
          <div className="space-y-2">
            <Label>Livestream</Label>
            <VideoFrame
              stream={stream}
              emptyIcon={MonitorPlay}
              emptyText="The livestream will appear here"
            />
          </div>
        </CardContent>
        <CardFooter>
          {!stream ? (
            <Button
              onClick={handleConnect}
              disabled={!roomName}
              className="w-full"
            >
              Connect to stream
            </Button>
          ) : (
            <Button
              onClick={handleDisconnect}
              variant="destructive"
              className="w-full"
            >
              Disconnect
            </Button>
          )}
        </CardFooter>
      </div>
    </Card>
  );
};

export default LivestreamViewer;
