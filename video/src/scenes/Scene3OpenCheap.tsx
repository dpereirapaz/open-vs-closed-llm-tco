import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { color, font, Orientation } from "../theme";

const STACK = [
  { label: "Serving", v: 6 },
  { label: "Gateway", v: 1.3 },
  { label: "Guardrails", v: 2.4 },
  { label: "Security", v: 3.3 },
  { label: "Observability", v: 3.5 },
  { label: "Compliance", v: 2.7 },
  { label: "On-call", v: 6.3 },
];

// 0:16-0:28 Open is cheap. Running it isn't free.
export const Scene3OpenCheap: React.FC<{ orientation: Orientation }> = ({ orientation }) => {
  const frame = useCurrentFrame();
  const portrait = orientation === "portrait";

  // left: per-token price falls
  const price = interpolate(frame, [10, 80], [30, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // right: stack accumulates, summing as it goes
  const shown = STACK.map((s, i) => {
    const a = interpolate(frame, [60 + i * 22, 80 + i * 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return a;
  });
  const sum = STACK.reduce((acc, s, i) => acc + s.v * shown[i], 0);

  const caption = interpolate(frame, [230, 260], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const Panel = (
    <>
      {/* LEFT: open per-token price falling */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
        <div style={{ fontFamily: font.mono, color: color.slate, fontSize: 28 }}>open per-token</div>
        <div style={{ fontFamily: font.mono, fontWeight: 600, fontSize: portrait ? 110 : 140, color: color.open, fontVariantNumeric: "tabular-nums" }}>
          ${price.toFixed(2)}
        </div>
        <div style={{ fontFamily: font.mono, color: color.slate, fontSize: 30 }}>/MTok</div>
      </div>

      {/* RIGHT: component stack accumulating */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 10, paddingLeft: 40, paddingRight: 40 }}>
        {STACK.map((s, i) => (
          <div
            key={s.label}
            style={{
              opacity: shown[i],
              transform: `translateX(${interpolate(shown[i], [0, 1], [30, 0])}px)`,
              background: color.card,
              border: `1px solid ${color.line}`,
              borderLeft: `4px solid ${color.open}`,
              borderRadius: 4,
              padding: "10px 16px",
              display: "flex",
              justifyContent: "space-between",
              fontFamily: font.display,
              fontSize: 26,
              color: color.ink,
            }}
          >
            <span>{s.label}</span>
            <span style={{ fontFamily: font.mono, color: color.slate }}>+${s.v.toFixed(1)}k</span>
          </div>
        ))}
        <div style={{ fontFamily: font.mono, fontWeight: 600, fontSize: 40, color: color.ink, textAlign: "right", marginTop: 8, fontVariantNumeric: "tabular-nums" }}>
          ≈ ${sum.toFixed(1)}k / mo
        </div>
      </div>
    </>
  );

  return (
    <AbsoluteFill style={{ padding: portrait ? 60 : 90, justifyContent: "center" }}>
      <div style={{ display: "flex", flexDirection: portrait ? "column" : "row", gap: 40, flex: 1, alignItems: "stretch", maxHeight: portrait ? "78%" : "70%" }}>
        {Panel}
      </div>
      <div
        style={{
          fontFamily: font.display,
          fontWeight: 700,
          fontSize: portrait ? 48 : 56,
          color: color.ink,
          textAlign: "center",
          opacity: caption,
          marginTop: 24,
        }}
      >
        Open weights are nearly free. Operating them is not.
      </div>
    </AbsoluteFill>
  );
};
