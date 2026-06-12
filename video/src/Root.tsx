import React from "react";
import { Composition } from "remotion";
import { Tco } from "./Tco";

// 30fps, 55 seconds = 1650 frames.
const FPS = 30;
const DURATION = 55 * FPS;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Master"
        component={Tco}
        durationInFrames={DURATION}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ orientation: "landscape" as const }}
      />
      <Composition
        id="Vertical"
        component={Tco}
        durationInFrames={DURATION}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ orientation: "portrait" as const }}
      />
    </>
  );
};
