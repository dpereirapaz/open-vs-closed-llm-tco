import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { color, font, Orientation } from "../theme";

// 0:00-0:06 Hook. Mono ticker counts up "$60 /user /month". Beat. Headline slides in.
export const Scene1Hook: React.FC<{ orientation: Orientation }> = ({ orientation }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ticker counts 0 -> 60 over ~2s
  const count = Math.round(interpolate(frame, [10, 70], [0, 60], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  // headline springs in after the beat (~frame 95)
  const head = spring({ frame: frame - 95, fps, config: { damping: 200 } });
  const headY = interpolate(head, [0, 1], [40, 0]);

  const tickerSize = orientation === "portrait" ? 130 : 160;
  const headSize = orientation === "portrait" ? 76 : 96;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 80 }}>
      <div
        style={{
          fontFamily: font.mono,
          fontWeight: 600,
          fontSize: tickerSize,
          color: color.closed,
          fontVariantNumeric: "tabular-nums",
          opacity: interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        ${count}
        <span style={{ fontSize: tickerSize * 0.35, color: color.slate }}> /user /month</span>
      </div>
      <div
        style={{
          fontFamily: font.display,
          fontWeight: 700,
          fontSize: headSize,
          color: color.ink,
          textAlign: "center",
          maxWidth: orientation === "portrait" ? 900 : 1400,
          marginTop: 48,
          lineHeight: 1.1,
          transform: `translateY(${headY}px)`,
          opacity: head,
        }}
      >
        That&rsquo;s the part of the cost you can see.
      </div>
    </AbsoluteFill>
  );
};
