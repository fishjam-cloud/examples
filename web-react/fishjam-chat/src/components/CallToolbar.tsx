import {
  useCamera,
  useConnection,
  useMicrophone,
  useScreenShare,
} from "@fishjam-cloud/react-client";
import {
  Mic,
  MicOff,
  MonitorOff,
  MonitorUp,
  PhoneOff,
  Settings,
  Video,
  VideoOff,
} from "lucide-react";

import { SettingsSheet } from "./SettingsSheet";
import { Button } from "./ui/button";

export const CallToolbar = () => {
  const { leaveRoom } = useConnection();

  const {
    startStreaming,
    stream: screenStream,
    stopStreaming,
  } = useScreenShare();

  const { toggleCamera, isCameraOn } = useCamera();

  const {
    toggleMicrophoneMute,
    isMicrophoneMuted,
    toggleMicrophone,
    isMicrophoneOn,
  } = useMicrophone();

  const toggleMicrophoneState = () => {
    if (isMicrophoneOn) {
      toggleMicrophoneMute();
    } else {
      toggleMicrophone();
    }
  };

  const onHangUp = async () => {
    leaveRoom();
  };

  const isMicrophoneLive = !isMicrophoneMuted && isMicrophoneOn;
  // The icons show the state, like the button's fill: crossed out when off.
  const MicIcon = isMicrophoneLive ? Mic : MicOff;
  const CameraIcon = isCameraOn ? Video : VideoOff;
  const ScreenshareIcon = screenStream ? MonitorUp : MonitorOff;

  const toggleScreenShare = async () => {
    if (screenStream) return stopStreaming();
    try {
      await startStreaming();
    } catch (error) {
      if (error instanceof Error && error.name === "NotAllowedError") return;
      console.error(error);
    }
  };

  // The button sets icons to 16px unless they carry a size class; at 20px the
  // icons keep lucide's own stroke, so they stay sharp.
  return (
    <footer className="flex h-24 items-center justify-center gap-4 bg-card sm:gap-8">
      <SettingsSheet>
        <Button className="sm:mr-4" size="icon" asChild>
          <div>
            <Settings className="size-5" />
            <span className="sr-only">Settings</span>
          </div>
        </Button>
      </SettingsSheet>

      <Button
        size="icon"
        variant={isMicrophoneLive ? "default" : "outline"}
        onClick={toggleMicrophoneState}
        aria-label="Microphone"
        aria-pressed={isMicrophoneLive}
      >
        <MicIcon className="size-5" />
      </Button>

      <Button
        size="icon"
        variant={isCameraOn ? "default" : "outline"}
        onClick={toggleCamera}
        aria-label="Camera"
        aria-pressed={isCameraOn}
      >
        <CameraIcon className="size-5" />
      </Button>

      <Button
        size="icon"
        variant={screenStream ? "default" : "outline"}
        onClick={toggleScreenShare}
        aria-label="Share screen"
        aria-pressed={!!screenStream}
      >
        <ScreenshareIcon className="size-5" />
      </Button>

      {/* On a phone the label goes and the icon stays, so the bar fits. */}
      <Button
        className="sm:ml-4"
        variant="destructive"
        onClick={onHangUp}
        aria-label="Hang up"
      >
        <PhoneOff className="size-5" />
        <span className="hidden sm:inline">Hang up</span>
      </Button>
    </footer>
  );
};
