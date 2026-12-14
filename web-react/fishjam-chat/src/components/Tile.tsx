import { type PeerId, type Track, useVAD } from "@fishjam-cloud/react-client";
import { Mic, MicOff } from "lucide-react";

import { cn } from "@/lib/utils";

import AudioPlayer from "./AudioPlayer";
import { Badge } from "./ui/badge";
import VideoPlayer from "./VideoPlayer";

type Props = {
  id: PeerId;
  name: string;
  videoTrack?: Track;
  audioTrack?: Track;
  // For your own tile, which gets no audio track so that you do not hear
  // yourself: the state of your microphone.
  isMuted?: boolean;
};

export function Tile({ videoTrack, audioTrack, name, id, ...props }: Props) {
  const isMuted = props.isMuted ?? (!audioTrack || audioTrack.metadata?.paused);
  const { [id]: isSpeaking } = useVAD({ peerIds: [id] });
  const hasVideo = videoTrack && !videoTrack.metadata?.paused;

  return (
    // A dark stage for the picture, so a video of any shape sits whole in it;
    // the outline in Fishjam blue marks who is speaking.
    <div
      className={cn(
        "relative grid h-full w-full place-items-center overflow-hidden rounded-2xl bg-fishjam-grey-100",
        isSpeaking && "outline-4 outline-fishjam-blue-40",
      )}
    >
      {hasVideo ? (
        <VideoPlayer
          className="absolute inset-0 size-full object-contain"
          stream={videoTrack.stream}
          peerId={id}
        />
      ) : (
        <span
          className="flex size-20 items-center justify-center rounded-full bg-fishjam-blue-30 text-3xl font-semibold text-fishjam-almost-black"
          aria-hidden
        >
          {name.charAt(0).toUpperCase()}
        </span>
      )}

      <AudioPlayer stream={audioTrack?.stream} />

      <Badge className="absolute bottom-3 left-3 gap-2 bg-card py-1 text-sm font-medium text-foreground">
        {isMuted ? (
          <MicOff className="size-4 text-destructive" aria-label="Muted" />
        ) : (
          <Mic className="size-4" aria-label="Unmuted" />
        )}
        {name}
        {isSpeaking && <span className="sr-only">(speaking)</span>}
      </Badge>
    </div>
  );
}
