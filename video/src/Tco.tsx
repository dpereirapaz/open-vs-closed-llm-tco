import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { color, Orientation } from "./theme";
import { Scene1Hook } from "./scenes/Scene1Hook";
import { Scene2Iceberg } from "./scenes/Scene2Iceberg";
import { Scene3OpenCheap } from "./scenes/Scene3OpenCheap";
import { Scene4Toggle } from "./scenes/Scene4Toggle";
import { Scene5Breakeven } from "./scenes/Scene5Breakeven";
import { Scene6Cta } from "./scenes/Scene6Cta";

export const Tco: React.FC<{ orientation: Orientation }> = ({ orientation }) => {
  // Six sequences. Durations in frames at 30fps: 6s,10s,12s,10s,9s,8s = 55s.
  const D = { hook: 180, iceberg: 300, open: 360, toggle: 300, breakeven: 270, cta: 240 };
  let from = 0;
  const at = (n: number) => {
    const f = from;
    from += n;
    return f;
  };
  return (
    <AbsoluteFill style={{ backgroundColor: color.paper }}>
      <Sequence from={at(0)} durationInFrames={D.hook}>
        <Scene1Hook orientation={orientation} />
      </Sequence>
      <Sequence from={at(D.hook)} durationInFrames={D.iceberg}>
        <Scene2Iceberg orientation={orientation} />
      </Sequence>
      <Sequence from={at(D.iceberg)} durationInFrames={D.open}>
        <Scene3OpenCheap orientation={orientation} />
      </Sequence>
      <Sequence from={at(D.open)} durationInFrames={D.toggle}>
        <Scene4Toggle orientation={orientation} />
      </Sequence>
      <Sequence from={at(D.toggle)} durationInFrames={D.breakeven}>
        <Scene5Breakeven orientation={orientation} />
      </Sequence>
      <Sequence from={at(D.breakeven)} durationInFrames={D.cta}>
        <Scene6Cta orientation={orientation} />
      </Sequence>
    </AbsoluteFill>
  );
};
