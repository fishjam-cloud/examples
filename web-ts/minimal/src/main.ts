import "@fishjam-cloud/design-system/fonts.css";
import "@fishjam-cloud/design-system/tokens.css";
import "@fishjam-cloud/design-system/base.css";
import "@fishjam-cloud/design-system/primitives.css";
import "./demo.css";

import { FishjamClient } from "@fishjam-cloud/ts-client";

/* eslint-disable no-console */

const SCREEN_SHARING_MEDIA_CONSTRAINTS = {
  video: {
    frameRate: { ideal: 20, max: 25 },
    width: { max: 1920, ideal: 1920 },
    height: { max: 1080, ideal: 1080 },
  },
};

// The Fishjam to connect to: yours when .env sets VITE_FISHJAM_ID, otherwise
// one running on this machine.
const FISHJAM_ID = import.meta.env.VITE_FISHJAM_ID;
const FISHJAM_URL = FISHJAM_ID
  ? `wss://fishjam.io/api/v1/connect/${FISHJAM_ID}`
  : "ws://localhost:5002";

// Example metadata types for peer and track
// You can define your own metadata types just make sure they are serializable
type PeerMetadata = {
  name: string;
};

// The page's elements, from index.html
const element = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const joinForm = element<HTMLFormElement>("join-form");
const peerTokenInput = element<HTMLInputElement>("peer-token");
const connectButton = element<HTMLButtonElement>("connect");
const statusTag = element<HTMLSpanElement>("status");
const localScreen = element<HTMLVideoElement>("local-screen");
const localPreview = element<HTMLDivElement>("local-preview");
const localNote = element<HTMLParagraphElement>("local-note");
const remoteVideos = element<HTMLDivElement>("remote-videos");
const remoteNote = element<HTMLParagraphElement>("remote-note");

element("fishjam-url").textContent = `Fishjam: ${FISHJAM_URL}`;

const setStatus = (status: string) => {
  statusTag.textContent = `Status: ${status}`;
  statusTag.classList.toggle("fjx-tag--blue", status === "connected");
  statusTag.classList.toggle("fjx-tag--sand", status !== "connected");
  connectButton.disabled = status === "connecting" || status === "connected";
};

const updateRemoteNote = () => {
  remoteNote.hidden = remoteVideos.childElementCount > 0;
};

// Creates a new FishjamClient object to interact with Fishjam
const client = new FishjamClient<PeerMetadata>();

joinForm.addEventListener("submit", (event) => {
  event.preventDefault();
  setStatus("connecting");

  // Start the peer connection
  client.connect({
    peerMetadata: { name: "peer" },
    token: peerTokenInput.value,
    url: FISHJAM_URL,
  });
});

// You can listen to events emitted by the client
client.on("joined", (peerId, peersInRoom) => {
  console.log("join success");
  console.log("peerId", peerId);
  console.log("peersInRoom", peersInRoom);
  setStatus("connected");

  // To start broadcasting your media you will need source of MediaStream like camera, microphone or screen
  // In this example we will use screen sharing
  startScreenSharing();
});

client.on("joinError", (reason) => {
  console.error("join error", reason);
  setStatus("join error");
});

client.on("authError", (reason) => {
  console.error("auth error", reason);
  setStatus(`auth error: ${reason}`);
});

client.on("socketError", () => setStatus("connection error"));
client.on("disconnected", () => setStatus("disconnected"));

// To receive media from other peers you need to listen to onTrackReady event
client.on("trackReady", (ctx) => {
  console.log("On track ready");
  // todo change TrackContext to new type with endpoint field
  const peerId = ctx.endpoint.id;

  document.getElementById(peerId)?.remove(); // remove previous video element if it exists

  // Create a new video element to display the media
  const videoPlayer = document.createElement("video");
  videoPlayer.id = peerId;
  videoPlayer.oncanplaythrough = function () {
    // Chrome blocks autoplay of unmuted video
    videoPlayer.muted = true;
    videoPlayer.play();
  };
  remoteVideos.appendChild(videoPlayer);
  updateRemoteNote();

  videoPlayer.srcObject = ctx.stream; // assign MediaStream to video element
});

// Cleanup video element when track is removed
client.on("trackRemoved", (ctx) => {
  console.log("On track removed");
  const peerId = ctx.endpoint.id;
  document.getElementById(peerId)?.remove(); // remove video element
  updateRemoteNote();
});

async function startScreenSharing() {
  // Get screen sharing MediaStream
  let screenStream: MediaStream;
  try {
    screenStream = await navigator.mediaDevices.getDisplayMedia(
      SCREEN_SHARING_MEDIA_CONSTRAINTS,
    );
  } catch (error) {
    console.warn("Screen sharing did not start", error);
    localNote.textContent = "Screen sharing was cancelled or blocked.";
    return;
  }

  // Show what you share
  localScreen.srcObject = screenStream;
  localPreview.hidden = false;
  localNote.hidden = true;

  // Add local MediaStream to the client
  screenStream
    .getTracks()
    .forEach((track) =>
      client.addTrack(track, { type: "screenShareVideo", paused: false }),
    );
}
