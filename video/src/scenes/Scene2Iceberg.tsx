import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { color, font, Orientation } from "../theme";

const SUBMERGED = ["Serving", "Gateway", "Guardrails", "Security", "Observability", "Compliance", "People"];

// 0:06-0:16 The iceberg. Waterline rises; camera dives; submerged blocks light up one by one.
export const Scene2Iceberg: React.FC<{ orientation: Orientation }> = ({ orientation }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // waterline rises (0 -> full) over first ~2.5s
  const water = interpolate(frame, [0, 75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // camera dives below the line (scale + translate) starting ~frame 90
  const dive = interpolate(frame, [90, 170], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(dive, [0, 1], [1, 1.25]);
  const translateY = interpolate(dive, [0, 1], [0, orientation === "portrait" ? 240 : 160]);

  const titleSize = orientation === "portrait" ? 60 : 72;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          fontFamily: font.display,
          fontWeight: 700,
          fontSize: titleSize,
          color: color.ink,
          position: "absolute",
          top: orientation === "portrait" ? 120 : 70,
          textAlign: "center",
          opacity: interpolate(frame, [180, 210], [1, 0.15], { extrapolateLeft: "clamp" }),
        }}
      >
        The fee is above the line.
      </div>

      <div style={{ transform: `translateY(${translateY}px) scale(${scale})` }}>
        <svg width={orientation === "portrait" ? 760 : 700} viewBox="0 0 560 600">
          {/* iceberg body */}
          <polygon points="280,30 405,165 490,575 70,575 155,165" fill={color.closed} opacity={0.1} />
          <polygon points="280,30 405,165 155,165" fill={color.closed} opacity={0.92} />

          {/* above-water block */}
          <rect x={200} y={92} width={160} height={48} rx={3} fill={color.closed} />
          <text x={280} y={120} textAnchor="middle" fill="#fff" fontFamily={font.display} fontSize={20} fontWeight={600}>
            License &amp; API
          </text>

          {/* rising waterline */}
          <line
            x1={20}
            y1={165}
            x2={20 + 520 * water}
            y2={165}
            stroke={color.slate}
            strokeWidth={2}
            strokeDasharray="4 4"
          />

          {/* submerged blocks light up one by one */}
          {SUBMERGED.map((label, i) => {
            const y = 195 + i * 52;
            const w = 190 + i * 14;
            const appear = interpolate(frame, [95 + i * 18, 115 + i * 18], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <g key={label} opacity={appear}>
                <rect x={280 - w / 2} y={y} width={w} height={40} rx={3} fill={color.card} stroke={color.line} />
                <text x={280} y={y + 26} textAnchor="middle" fill={color.ink} fontFamily={font.display} fontSize={20}>
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
