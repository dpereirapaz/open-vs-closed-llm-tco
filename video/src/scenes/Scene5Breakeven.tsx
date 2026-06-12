import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { color, font, Orientation } from "../theme";

// 0:38-0:47 Breakeven. Two lines draw themselves and cross; annotation pulses at the crossover.
export const Scene5Breakeven: React.FC<{ orientation: Orientation }> = ({ orientation }) => {
  const frame = useCurrentFrame();
  const portrait = orientation === "portrait";

  const W = 900, H = 460, pad = 60;
  // draw progress 0 -> 1
  const draw = interpolate(frame, [10, 130], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // closed: flat-ish high; open: rises from low, crossing closed near x=0.55
  const closedY = (x: number) => H - pad - (0.45 + x * 0.12) * (H - 2 * pad);
  const openY = (x: number) => H - pad - (0.08 + x * 0.85) * (H - 2 * pad);
  const X = (x: number) => pad + x * (W - 2 * pad);

  const line = (fy: (x: number) => number) => {
    const pts: string[] = [];
    const steps = 60;
    for (let i = 0; i <= steps * draw; i++) {
      const x = i / steps;
      pts.push(`${i === 0 ? "M" : "L"}${X(x).toFixed(1)} ${fy(x).toFixed(1)}`);
    }
    return pts.join(" ");
  };

  // crossover near x≈0.55
  const xc = 0.55;
  const crossReveal = interpolate(frame, [135, 150], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + 0.25 * Math.sin((frame - 150) / 4);
  const caption = interpolate(frame, [180, 210], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: portrait ? 50 : 80 }}>
      <svg width={portrait ? 980 : 1000} viewBox={`0 0 ${W} ${H}`}>
        {/* axes */}
        <line x1={pad} y1={H - pad} x2={W - pad} y2={H - pad} stroke={color.line} strokeWidth={2} />
        <line x1={pad} y1={pad} x2={pad} y2={H - pad} stroke={color.line} strokeWidth={2} />
        <text x={W / 2} y={H - 18} textAnchor="middle" fill={color.slate} fontFamily={font.mono} fontSize={22}>
          tokens / month →
        </text>

        <path d={line(closedY)} fill="none" stroke={color.closed} strokeWidth={5} />
        <path d={line(openY)} fill="none" stroke={color.open} strokeWidth={5} />

        {/* crossover */}
        <circle cx={X(xc)} cy={openY(xc)} r={10 * pulse} fill="none" stroke={color.ink} strokeWidth={3} opacity={crossReveal} />
        <text x={X(xc) + 18} y={openY(xc) - 16} fill={color.ink} fontFamily={font.mono} fontSize={24} opacity={crossReveal}>
          open wins →
        </text>

        {/* legend */}
        <g fontFamily={font.mono} fontSize={22}>
          <rect x={W - pad - 150} y={pad} width={16} height={16} fill={color.closed} />
          <text x={W - pad - 128} y={pad + 14} fill={color.slate}>Closed</text>
          <rect x={W - pad - 150} y={pad + 28} width={16} height={16} fill={color.open} />
          <text x={W - pad - 128} y={pad + 42} fill={color.slate}>Open</text>
        </g>
      </svg>
      <div style={{ fontFamily: font.display, fontWeight: 700, fontSize: portrait ? 50 : 58, color: color.ink, textAlign: "center", marginTop: 30, opacity: caption }}>
        There is a point where open wins. Find yours.
      </div>
    </AbsoluteFill>
  );
};
