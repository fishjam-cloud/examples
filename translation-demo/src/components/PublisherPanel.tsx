import { QRCodeSVG } from "qrcode.react";
import { Copy, Loader2, Radio, Video } from "lucide-react";
import { toast } from "sonner";

import { BrandHeader } from "@/components/BrandHeader";
import { CardIcon } from "@/components/CardIcon";
import { DeviceSelect } from "@/components/DeviceSelect";
import VideoPlayer from "@/components/VideoPlayer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";

import { usePublisher } from "@/hooks/usePublisher";

const statusLabel = {
  connected: "Live",
  connecting: "Connecting",
  disconnected: "Offline",
} as const;

export const PublisherPanel = () => {
  const {
    shareUrl,
    connectionStatus,
    cameraDevices,
    microphoneDevices,
    selectedCameraId,
    selectedMicrophoneId,
    previewStream,
    selectCamera,
    selectMicrophone,
    start,
    stop,
  } = usePublisher();

  const cameraPreview = previewStream && (
    <VideoPlayer
      className="aspect-video w-full scale-x-[-1] rounded-lg bg-inverse object-cover"
      stream={previewStream}
    />
  );

  return (
    // The bands of the Fishjam site: cream behind the header (the layout's own
    // background), light blue behind the card, which has no border on a tint.
    <div className="flex h-full w-full flex-col overflow-auto">
      <header className="px-4 py-8 md:pt-16">
        <BrandHeader />
      </header>

      <div className="flex grow justify-center bg-fishjam-blue-20 px-4 py-8 md:py-12">
        {shareUrl ? (
          <Card className="h-fit w-full max-w-lg border-0">
            <CardHeader className="flex items-center gap-4">
              <CardIcon icon={Radio} />
              <div className="space-y-1.5">
                <CardTitle>You are live</CardTitle>
                <CardDescription>
                  Share the QR code or link so others can watch this stream.
                </CardDescription>
              </div>
              {connectionStatus === "connected" ? (
                <span className="ml-auto inline-flex shrink-0 items-center gap-2 rounded-full bg-fishjam-orange-20 px-3 py-1 text-sm font-medium">
                  <span
                    className="size-2 animate-pulse rounded-full bg-fishjam-red-60"
                    aria-hidden
                  />
                  {statusLabel.connected}
                </span>
              ) : (
                <Badge className="ml-auto" variant="outline">
                  {statusLabel[connectionStatus]}
                </Badge>
              )}
            </CardHeader>

            <CardContent className="flex flex-col items-center gap-6">
              {cameraPreview}

              <div className="rounded-lg bg-background p-3">
                <QRCodeSVG value={shareUrl} size={180} />
              </div>

              <div className="flex w-full items-center gap-2">
                <code className="flex-1 truncate rounded-md bg-muted px-3 py-2 text-xs">
                  {shareUrl}
                </code>
                <Button
                  variant="outline"
                  size="icon"
                  title="Copy link"
                  onClick={() => {
                    navigator.clipboard.writeText(shareUrl);
                    toast("Viewer link copied to clipboard", {
                      position: "top-center",
                      duration: 1500,
                    });
                  }}
                >
                  <Copy size={16} />
                </Button>
              </div>
            </CardContent>

            <CardFooter className="justify-end">
              <Button variant="destructive" onClick={stop}>
                Stop streaming
              </Button>
            </CardFooter>
          </Card>
        ) : (
          <Card className="h-fit w-full max-w-lg border-0">
            <CardHeader className="flex items-center gap-4">
              <CardIcon icon={Video} />
              <div className="space-y-1.5">
                <CardTitle>Start a stream</CardTitle>
                <CardDescription>
                  Pick your camera and microphone, then go live!
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-4">
              {cameraPreview}

              <div className="flex flex-col space-y-1.5">
                <Label>Camera</Label>
                <DeviceSelect
                  devices={cameraDevices}
                  onSelectDevice={selectCamera}
                  selectedDeviceId={selectedCameraId}
                />
              </div>

              <div className="flex flex-col space-y-1.5">
                <Label>Microphone</Label>
                <DeviceSelect
                  devices={microphoneDevices}
                  onSelectDevice={selectMicrophone}
                  selectedDeviceId={selectedMicrophoneId}
                />
              </div>
            </CardContent>

            <CardFooter className="justify-end">
              <Button
                className="gap-2"
                onClick={start}
                disabled={!previewStream}
              >
                {previewStream ? (
                  <Radio size={16} />
                ) : (
                  <Loader2 className="animate-spin" size={16} />
                )}
                <span>Start streaming</span>
              </Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </div>
  );
};
