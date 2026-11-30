import type { LucideIcon } from "lucide-react";

import VideoPlayer from "./VideoPlayer";

type VideoFrameProps = {
  stream: MediaStream | null | undefined;
  emptyIcon: LucideIcon;
  emptyText: string;
};

// A 16:9 frame on a cream tint: the stream when there is one, a note when not.
export const VideoFrame = ({
  stream,
  emptyIcon: EmptyIcon,
  emptyText,
}: VideoFrameProps) => (
  <div className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg bg-fishjam-yellow-20">
    {stream ? (
      <VideoPlayer
        className="size-full bg-fishjam-almost-black object-contain"
        stream={stream}
      />
    ) : (
      <p className="flex flex-col items-center gap-2 text-sm text-soft">
        <EmptyIcon className="size-8" aria-hidden />
        {emptyText}
      </p>
    )}
  </div>
);
