import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { color, font, REPO_URL, Orientation } from "../theme";

// 0:47-0:55 CTA. Logo-free closing card. Hold 4s.
export const Scene6Cta: React.FC<{ orientation: Orientation }> = ({ orientation }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const portrait = orientation === "portrait";

  const title = spring({ frame, fps, config: { damping: 200 } });
  const line2 = interpolate(frame, [25, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const url = interpolate(frame, [45, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 80 }}>
      <div
        style={{
          fontFamily: font.display,
          fontWeight: 700,
          fontSize: portrait ? 78 : 104,
          color: color.ink,
          textAlign: "center",
          maxWidth: portrait ? 900 : 1500,
          lineHeight: 1.05,
          opacity: title,
          transform: `translateY(${interpolate(title, [0, 1], [30, 0])}px)`,
        }}
      >
        The Real Cost of Your Model
      </div>

      <div style={{ fontFamily: font.display, fontSize: portrait ? 42 : 50, color: color.slate, marginTop: 28, opacity: line2 }}>
        Free. Open source. No tracking.
      </div>

      <div
        style={{
          fontFamily: font.mono,
          fontSize: portrait ? 30 : 36,
          color: color.closed,
          marginTop: 40,
          opacity: url,
        }}
      >
        {REPO_URL}
      </div>

      <div
        style={{
          marginTop: 26,
          opacity: url,
          fontFamily: font.mono,
          fontSize: 24,
          color: color.slate,
          border: `1px solid ${color.line}`,
          borderRadius: 4,
          padding: "8px 16px",
        }}
      >
        MIT licensed
      </div>
    </AbsoluteFill>
  );
};
