import {
  type RoomType,
  useConnection,
  useInitializeDevices,
  useSandbox,
} from "@fishjam-cloud/react-client";
import { Loader2, MessageCircleWarning, Users } from "lucide-react";
import type { FC } from "react";
import { useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { DEFAULT_FISHJAM_ID, DEFAULT_SANDBOX_API_URL } from "@/lib/consts";
import { getPersistedFormValues, persistFormValues } from "@/lib/utils";
import type { RoomForm } from "@/types";

import { CameraSettings, MicrophoneSettings } from "./DeviceSettings";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

type Props = React.HTMLAttributes<HTMLDivElement> & {
  onFishjamIdChange: (fishjamId: string) => void;
};

export const JoinRoomCard: FC<Props> = ({ onFishjamIdChange, ...props }) => {
  const { initializeDevices } = useInitializeDevices();

  const { joinRoom } = useConnection();

  const persistedValues = getPersistedFormValues();

  const defaultValues = {
    ...persistedValues,
    fishjamId: DEFAULT_FISHJAM_ID,
    sandboxApiUrl: DEFAULT_SANDBOX_API_URL,
  };

  const form = useForm<RoomForm>({
    defaultValues,
  });
  const formFishjamId = form.watch("fishjamId");

  useEffect(() => {
    onFishjamIdChange(formFishjamId);
  }, [formFishjamId, onFishjamIdChange]);

  const { getSandboxPeerToken } = useSandbox({
    sandboxApiUrl: form.watch("sandboxApiUrl"),
  });

  const initializeAndReport = useCallback(async () => {
    const { errors } = await initializeDevices({
      enableVideo: true,
      enableAudio: true,
    });
    if (!errors) return;

    const devices = [];
    if (errors.video) devices.push("camera");
    if (errors.audio) devices.push("microphone");

    toast.error(`Failed to initialize ${devices.join(" and ")}`, {
      icon: <MessageCircleWarning size={20} />,
      position: "top-center",
    });
  }, [initializeDevices]);

  useEffect(() => {
    initializeAndReport();
  }, [initializeAndReport]);

  const onJoinRoom = async ({
    roomName,
    peerName,
    roomType,
    fishjamId,
    sandboxApiUrl,
  }: RoomForm) => {
    const peerToken = await getSandboxPeerToken(roomName, peerName, roomType);

    persistFormValues({
      roomName,
      peerName,
      roomType,
      fishjamId,
      sandboxApiUrl,
    });

    await joinRoom({
      peerToken,
      peerMetadata: { displayName: peerName },
    });
  };

  const error = form.formState.errors.root?.message;

  return (
    <Card {...props}>
      <form
        onSubmit={form.handleSubmit(onJoinRoom)}
        className="flex flex-col gap-6"
      >
        <CardHeader className="flex items-center gap-4">
          {/* The light blue icon tile of the Fishjam site's product cards. */}
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-fishjam-blue-30">
            <Users className="size-6" aria-hidden />
          </span>
          <div className="space-y-1.5">
            <CardTitle>Fishjam Chat</CardTitle>
            <CardDescription>
              Fill out the form to join the call.
            </CardDescription>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid w-full items-center gap-4">
            <div className="flex flex-col space-y-1.5">
              <Label htmlFor="fishjamId">Fishjam ID</Label>

              <Input
                key="fishjamId"
                {...form.register("fishjamId")}
                placeholder="Fishjam ID"
              />
            </div>

            <div className="flex flex-col space-y-1.5">
              <Label htmlFor="sandboxApiUrl">Sandbox API URL</Label>

              <Input
                key="sandboxApiUrl"
                {...form.register("sandboxApiUrl")}
                placeholder="https://sandbox.fishjam.io/api/v1"
              />
            </div>

            <div className="flex flex-row space-x-2">
              <div className="flex flex-1 flex-col space-y-1.5">
                <Label htmlFor="roomName">Room name</Label>

                <Input
                  {...form.register("roomName")}
                  placeholder="Name of your room"
                />
              </div>

              <div className="flex flex-1 flex-col space-y-1.5">
                <Label htmlFor="peerName">User name</Label>

                <Input {...form.register("peerName")} placeholder="Your name" />
              </div>
            </div>

            <div className="flex flex-col space-y-1.5">
              <Label htmlFor="roomType">Room type</Label>

              <Select
                value={form.watch("roomType")}
                onValueChange={(value) =>
                  form.setValue("roomType", value as RoomType)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select room type" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="conference">Conference</SelectItem>
                  <SelectItem value="audio_only">Audio conference</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Accordion type="single" collapsible className="mt-4">
            <AccordionItem value="item-1">
              <AccordionTrigger>Camera settings</AccordionTrigger>
              <AccordionContent>
                <CameraSettings />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2">
              <AccordionTrigger>Microphone settings</AccordionTrigger>

              <AccordionContent>
                <MicrophoneSettings />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>

        <CardFooter className="flex justify-end">
          <Button
            disabled={form.formState.isSubmitting}
            type="submit"
            className="min-w-28"
          >
            {form.formState.isSubmitting ? (
              <Loader2 className="animate-spin" />
            ) : (
              <span>Join room</span>
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};
