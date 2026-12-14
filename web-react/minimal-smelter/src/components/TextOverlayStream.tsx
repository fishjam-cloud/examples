import type { Transition } from "@swmansion/smelter";
import {
  Image,
  InputStream,
  Rescaler,
  Shader,
  Text,
  useCurrentTimestamp,
  View,
} from "@swmansion/smelter";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

import { FADE_SHADER_ID, FISHJAM_LOGO_ID, FONT_FAMILY } from "../config";

// Colours of the Fishjam design system. Smelter takes "#RRGGBB" or "#RRGGBBAA".
const CREAM = "#FCF6E7"; // fishjam-yellow-20
const LIGHT_BLUE = "#ADE2FF"; // fishjam-blue-30
const BLUE = "#38B5DC"; // fishjam-blue-40
const CORAL = "#F5B2A3"; // fishjam-orange-30
const RED = "#ED716D"; // fishjam-orange-60
const INK = "#221F1C"; // fishjam-grey-100
const INK_SOFT = "#3E3D3C"; // fishjam-grey-80
const GREY = "#6E6E6E"; // fishjam-grey-70
const DIVIDER = "#E9E9E8"; // fishjam-grey-30
const WHITE = "#FFFFFFEE";

const SHADOW = [{ offset_y: 8, blur_radius: 32, color: "#221F1C33" }];

// Smelter animates a component between two scenes when it keeps its id.
const MOVE: Transition = {
  durationMs: 900,
  easingFunction: { functionName: "cubic_bezier", points: [0.22, 1, 0.36, 1] },
};
const DRIFT: Transition = {
  durationMs: 5000,
  easingFunction: { functionName: "cubic_bezier", points: [0.45, 0, 0.55, 1] },
};

// The scene changes every SCENE_MS: two scenes with the camera in full and a
// name strip, then one with the camera on the left and a panel on the right.
const SCENE_MS = 5000;
const SUBTITLES = [
  "Composed live in your browser by Smelter",
  "Sent to the room as one video track",
];

// The gap around the camera, and the inset of the labels from the camera's edge.
const MARGIN = 40;
const INSET = MARGIN + 28;
const SPLIT_CAMERA_WIDTH = 800;
const PILL_HEIGHT = 48;

// A counter that goes up every intervalMs.
const useTicker = (intervalMs: number) => {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), intervalMs);
    return () => clearInterval(interval);
  }, [intervalMs]);

  return tick;
};

const Label = ({
  top,
  left,
  width,
  size,
  bold,
  color = INK,
  align,
  children,
}: {
  top: number;
  left: number;
  width: number;
  size: number;
  bold?: boolean;
  color?: string;
  align?: "left" | "center";
  children: string;
}) => (
  <View style={{ top, left, width, height: Math.round(size * 1.4) }}>
    <Text
      style={{
        width,
        fontSize: size,
        lineHeight: Math.round(size * 1.4),
        fontFamily: FONT_FAMILY,
        fontWeight: bold ? "bold" : "normal",
        color,
        align,
      }}
    >
      {children}
    </Text>
  </View>
);

// Two colour spots behind the camera, drifting slowly.
const Backdrop = ({ tick }: { tick: number }) => {
  const shift = tick % 2 === 0 ? 0 : 1;
  return (
    <>
      <View
        id="spot-blue"
        style={{
          top: -220 + shift * 60,
          right: -180 - shift * 70,
          width: 560,
          height: 560,
          borderRadius: 280,
          backgroundColor: LIGHT_BLUE,
        }}
        transition={DRIFT}
      />
      <View
        id="spot-coral"
        style={{
          bottom: -200 - shift * 50,
          left: -160 + shift * 80,
          width: 440,
          height: 440,
          borderRadius: 220,
          backgroundColor: CORAL,
        }}
        transition={DRIFT}
      />
    </>
  );
};

const LivePill = () => {
  const isDotOn = useTicker(800) % 2 === 0;
  return (
    <View
      style={{
        top: INSET,
        left: INSET,
        width: 128,
        height: PILL_HEIGHT,
        borderRadius: PILL_HEIGHT / 2,
        backgroundColor: "#221F1CDD",
      }}
    >
      <View
        style={{
          top: 17,
          left: 22,
          width: 14,
          height: 14,
          borderRadius: 7,
          backgroundColor: isDotOn ? RED : "#ED716D33",
        }}
      />
      <Label top={10} left={48} width={64} size={20} bold color="#FFFFFF">
        LIVE
      </Label>
    </View>
  );
};

const Clock = ({ right }: { right: number }) => {
  useTicker(1000);
  return (
    <View
      id="clock"
      style={{
        top: INSET,
        right,
        width: 136,
        height: PILL_HEIGHT,
        borderRadius: PILL_HEIGHT / 2,
        backgroundColor: WHITE,
      }}
      transition={MOVE}
    >
      {/* A fixed width keeps the pill still while the digits change. */}
      <Label top={9} left={0} width={136} size={21} align="center">
        {new Date().toLocaleTimeString("en-GB")}
      </Label>
    </View>
  );
};

const FADE_MS = 500;
// Room around the faded box for its shadow, which the shader has to draw too.
const FADE_PAD = 48;

// Fades its children in and out with the fade shader (src/shaders/fade.wgsl).
// The shader works the opacity out from the frame's time, so the scene changes
// once when a fade starts and the GPU does the rest.
const Fade = ({
  isVisible,
  left,
  bottom,
  width,
  height,
  children,
}: {
  isVisible: boolean;
  left: number;
  bottom: number;
  width: number;
  height: number;
  children: ReactNode;
}) => {
  const now = useCurrentTimestamp();
  // When the fade started, on Smelter's clock, the one the shader gets.
  const [fade, setFade] = useState({ isVisible, startMs: 0 });
  if (fade.isVisible !== isVisible) setFade({ isVisible, startMs: now });

  const resolution = {
    width: width + 2 * FADE_PAD,
    height: height + 2 * FADE_PAD,
  };
  return (
    <View
      style={{
        left: left - FADE_PAD,
        bottom: bottom - FADE_PAD,
        ...resolution,
      }}
    >
      <Shader
        shaderId={FADE_SHADER_ID}
        resolution={resolution}
        shaderParam={{
          type: "struct",
          value: [
            { type: "f32", fieldName: "start", value: fade.startMs / 1000 },
            { type: "f32", fieldName: "duration", value: FADE_MS / 1000 },
            { type: "f32", fieldName: "visible", value: isVisible ? 1 : 0 },
            { type: "f32", fieldName: "unused", value: 0 },
          ],
        }}
      >
        <View style={resolution}>
          <View style={{ top: FADE_PAD, left: FADE_PAD, width, height }}>
            {children}
          </View>
        </View>
      </Shader>
    </View>
  );
};

// The name strip. When the subtitle changes it fades out, swaps the line and
// fades back in; without a subtitle it stays hidden.
const LowerThird = ({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) => {
  const [shown, setShown] = useState<string>();

  useEffect(() => {
    if (!subtitle) return;
    const timeout = setTimeout(() => setShown(subtitle), FADE_MS);
    return () => clearTimeout(timeout);
  }, [subtitle]);

  return (
    <Fade
      isVisible={!!subtitle && shown === subtitle}
      left={INSET}
      bottom={INSET}
      width={600}
      height={112}
    >
      <View
        style={{
          width: 600,
          height: 112,
          borderRadius: 24,
          backgroundColor: WHITE,
          boxShadow: SHADOW,
        }}
      >
        <View
          style={{
            top: 24,
            left: 24,
            width: 6,
            height: 64,
            borderRadius: 3,
            backgroundColor: BLUE,
          }}
        />
        <Label top={16} left={50} width={520} size={34} bold>
          {title}
        </Label>
        <Label top={64} left={50} width={520} size={20} color={INK_SOFT}>
          {shown ?? subtitle ?? ""}
        </Label>
      </View>
    </Fade>
  );
};

const PANEL_LEFT = MARGIN + SPLIT_CAMERA_WIDTH + 24;
const PANEL_STEPS = [
  "Your camera goes into Smelter",
  "React components draw the scene",
  "Fishjam sends it to the room",
];

// The panel that comes in from the right while the camera is on the left.
const InfoPanel = ({
  isIn,
  width,
  height,
}: {
  isIn: boolean;
  width: number;
  height: number;
}) => (
  <View
    id="info-panel"
    style={{
      top: MARGIN,
      left: isIn ? PANEL_LEFT : width + MARGIN,
      width: width - MARGIN - PANEL_LEFT,
      height: height - 2 * MARGIN,
      borderRadius: 32,
      backgroundColor: WHITE,
      boxShadow: SHADOW,
    }}
    transition={MOVE}
  >
    <Label top={40} left={36} width={300} size={30} bold>
      How it works
    </Label>
    {PANEL_STEPS.map((step, i) => (
      <View
        key={step}
        style={{ top: 128 + i * 120, left: 36, width: 310, height: 96 }}
      >
        <View
          style={{
            top: 0,
            left: 0,
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: LIGHT_BLUE,
          }}
        >
          <Label top={7} left={0} width={44} size={21} bold align="center">
            {String(i + 1)}
          </Label>
        </View>
        <View style={{ top: 4, left: 64, width: 246, height: 92 }}>
          <Text
            style={{
              width: 246,
              fontSize: 22,
              lineHeight: 30,
              fontFamily: FONT_FAMILY,
              color: INK_SOFT,
              wrap: "word",
            }}
          >
            {step}
          </Text>
        </View>
      </View>
    ))}
    <View
      style={{
        bottom: 116,
        left: 36,
        width: 304,
        height: 1,
        backgroundColor: DIVIDER,
      }}
    />
    <View style={{ bottom: 36, left: 36, width: 304, height: 56 }}>
      <Text
        style={{
          width: 304,
          fontSize: 17,
          lineHeight: 26,
          fontFamily: FONT_FAMILY,
          color: GREY,
          wrap: "word",
        }}
      >
        Built with @swmansion/smelter and @fishjam-cloud/react-client
      </Text>
    </View>
  </View>
);

const FishjamBadge = ({ right }: { right: number }) => (
  <View
    id="fishjam-badge"
    style={{
      right,
      bottom: INSET,
      width: 168,
      height: 56,
      borderRadius: 28,
      backgroundColor: WHITE,
      boxShadow: SHADOW,
    }}
    transition={MOVE}
  >
    <Rescaler style={{ top: 13, left: 26, width: 116, height: 32 }}>
      <Image imageId={FISHJAM_LOGO_ID} />
    </Rescaler>
  </View>
);

type TextOverlayInputStreamProps = {
  text: string;
  inputId: string;
  width: number;
  height: number;
};

// The camera in a rounded frame on a cream backdrop with the colour spots of the
// Fishjam site, a blinking LIVE pill, a clock and the Fishjam logo. Every few
// seconds the scene changes: the name strip swaps its line, or the camera moves
// aside for a panel that says how the stream is made.
export const TextOverlayStream = ({
  text,
  width,
  height,
  inputId,
}: TextOverlayInputStreamProps) => {
  const tick = useTicker(SCENE_MS);
  const isSplit = tick % 3 === 2;
  const cameraWidth = isSplit ? SPLIT_CAMERA_WIDTH : width - 2 * MARGIN;
  // The clock and the logo stay at the camera's right edge.
  const labelRight = width - MARGIN - cameraWidth + 28;

  return (
    <View style={{ width, height, backgroundColor: CREAM }}>
      <Backdrop tick={tick} />

      <Rescaler
        id="camera"
        style={{
          top: MARGIN,
          left: MARGIN,
          width: cameraWidth,
          height: height - 2 * MARGIN,
          rescaleMode: "fill",
          borderRadius: 32,
          boxShadow: SHADOW,
        }}
        transition={MOVE}
      >
        <InputStream inputId={inputId} />
      </Rescaler>

      <InfoPanel isIn={isSplit} width={width} height={height} />
      <LivePill />
      <Clock right={labelRight} />
      <LowerThird
        title={text}
        subtitle={isSplit ? undefined : SUBTITLES[tick % 3]}
      />
      <FishjamBadge right={labelRight} />
    </View>
  );
};
