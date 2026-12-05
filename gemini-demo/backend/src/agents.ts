import { LiveServerMessage, Modality } from "@google/genai";
import * as FishjamGemini from "@fishjam-cloud/js-server-sdk/gemini";
import { type TrackId, type RoomId } from "@fishjam-cloud/js-server-sdk";

import { fishjam, genai } from "./clients.js";

export const createAgent = async (
  roomId: RoomId,
  systemInstruction: string,
) => {
  const { agent: fishjamAgent } = await fishjam.createAgent(roomId, {
    output: FishjamGemini.geminiInputAudioSettings,
  });

  const agentTrack = fishjamAgent.createTrack(
    FishjamGemini.geminiOutputAudioSettings,
  );

  let cleanup: CallableFunction | undefined;

  const session = await genai.live.connect({
    model: "gemini-3.1-flash-live-preview",
    config: {
      responseModalities: [Modality.AUDIO],
      systemInstruction,
      tools: [
        { googleSearch: {} },
        {
          functionDeclarations: [
            {
              name: "disconnect",
              description: `Disconnect yourself from the room. 
                            Use this when the user asks you to disconnect.`,
            },
          ],
        },
      ],
    },
    callbacks: {
      onmessage: async (message: LiveServerMessage) => {
        if (message.data) {
          const audio = Buffer.from(message.data, "base64");
          fishjamAgent.sendData(agentTrack.id, audio);
        }

        if (message.serverContent?.interrupted) {
          fishjamAgent.interruptTrack(agentTrack.id);
        }

        message.toolCall?.functionCalls?.forEach((call) => {
          if (call.name === "disconnect") {
            cleanup?.();
          }
        });
      },
      // When the Gemini session ends (on a quota error, say), the agent leaves
      // the room rather than stay in it silent.
      onerror: (event) => console.error("Gemini Live error:", event.message),
      onclose: (event) => {
        console.log(`Gemini Live closed (${event.code}) ${event.reason}`);
        cleanup?.();
      },
    },
  });

  // Every 10 seconds, a frame from someone's camera goes to Gemini. The room is
  // read afresh each time, as people come and go and turn their cameras on and
  // off. A frame that cannot be had is skipped: an error thrown here would
  // bring down the whole server.
  const interval = setInterval(async () => {
    try {
      const room = await fishjam.getRoom(roomId);
      const humanPeerVideoTrack = room.peers
        .filter(({ type }) => type === "webrtc")
        .flatMap(({ tracks }) => tracks)
        .find(({ type }) => type === "video");

      if (!humanPeerVideoTrack?.id) return;

      const image = await fishjamAgent.captureImage(
        humanPeerVideoTrack.id as TrackId,
      );

      session.sendRealtimeInput({
        video: {
          data: Buffer.from(image.data).toString("base64"),
          mimeType: image.contentType,
        },
      });
    } catch (error) {
      console.warn("No camera frame for Gemini this time:", error);
    }
  }, 10000);

  fishjamAgent.on("trackData", ({ data }) => {
    session.sendRealtimeInput({
      audio: {
        data: Buffer.from(data).toString("base64"),
        mimeType: FishjamGemini.inputMimeType,
      },
    });
  });

  let cleanedUp = false;
  cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    clearInterval(interval);
    session.close();
    fishjamAgent.deleteTrack(agentTrack.id);
    fishjamAgent.removeAllListeners("trackData");
    fishjamAgent.disconnect();
  };
};
