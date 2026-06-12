import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { color, font, Orientation } from "../theme";

// 0:28-0:38 The toggle moment. Cursor toggles "Guardrails" off; total drops; risk chip slides in.
export const Scene4Toggle: React.FC<{ orientation: Orientation }> = ({ orientation }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const portrait = orientation === "portrait";

  const toggleAt = 70;
  const isOff = frame >= toggleAt;
  // knob position 1 (on) -> 0 (off)
  const knob = interpolate(frame, [toggleAt, toggleAt + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // total drops after toggle
  const total = interpolate(frame, [toggleAt, toggleAt + 25], [25.5, 23.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // risk chip slides in
  const chip = spring({ frame: frame - (toggleAt + 12), fps, config: { damping: 200 } });

  // cursor moves toward the toggle then "clicks"
  const cursorX = interpolate(frame, [0, toggleAt], [portrait ? 700 : 980, portrait ? 560 : 760], { extrapolateRight: "clamp" });
  const cursorY = interpolate(frame, [0, toggleAt], [portrait ? 500 : 360, portrait ? 360 : 250], { extrapolateRight: "clamp" });

  const caption = interpolate(frame, [200, 235], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: portrait ? 60 : 90 }}>
      <div style={{ width: portrait ? 820 : 900, background: color.card, border: `1px solid ${color.line}`, borderRadius: 8, padding: 36 }}>
        {/* component row with toggle */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", opacity: isOff ? 0.7 : 1 }}>
          <div>
            <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 38, color: color.ink }}>Guardrails &amp; safety</div>
            <div style={{ fontFamily: font.mono, fontSize: 26, color: color.slate }}>{isOff ? "—" : "$2,375 / mo"}</div>
          </div>
          {/* toggle switch */}
          <div style={{ width: 84, height: 46, borderRadius: 999, background: interpolate(knob, [0, 1], [0, 1]) > 0.5 ? color.open : color.line, position: "relative", transition: "none" }}>
            <div style={{ position: "absolute", top: 5, left: 5 + knob * 38, width: 36, height: 36, borderRadius: "50%", background: "#fff" }} />
          </div>
        </div>

        {/* total */}
        <div style={{ marginTop: 28, borderTop: `1px solid ${color.line}`, paddingTop: 20, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontFamily: font.display, fontSize: 30, color: color.slate }}>Open monthly TCO</span>
          <span style={{ fontFamily: font.mono, fontWeight: 600, fontSize: 48, color: color.ink, fontVariantNumeric: "tabular-nums" }}>≈ ${total.toFixed(1)}k</span>
        </div>

        {/* risk chip */}
        <div
          style={{
            marginTop: 22,
            opacity: chip,
            transform: `translateX(${interpolate(chip, [0, 1], [40, 0])}px)`,
            border: `1px solid ${color.risk}`,
            background: `${color.risk}14`,
            borderRadius: 4,
            padding: "16px 20px",
          }}
        >
          <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 26, color: color.risk }}>Accepted risk</div>
          <div style={{ fontFamily: font.display, fontSize: 26, color: color.ink }}>prompt injection, harmful output, AI Act exposure.</div>
        </div>
      </div>

      <div style={{ fontFamily: font.display, fontWeight: 700, fontSize: portrait ? 46 : 52, color: color.ink, textAlign: "center", maxWidth: 1300, marginTop: 36, opacity: caption }}>
        Cut the cost &mdash; and the tool shows you exactly what you just risked.
      </div>

      {/* cursor */}
      <svg style={{ position: "absolute", left: cursorX, top: cursorY }} width={40} height={40} viewBox="0 0 24 24">
        <path d="M3 2 L3 20 L8 15 L11 22 L14 21 L11 14 L18 14 Z" fill={color.ink} stroke="#fff" strokeWidth={1} />
      </svg>
    </AbsoluteFill>
  );
};
