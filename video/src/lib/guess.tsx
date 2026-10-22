// "Pause and guess" countdown shared by the GuessTimer component and the `guess` scene overlay.
// A ring drains on every frame and a numeral counts N -> 1, with one tick per second, so a
// deliberate pause never reads as a frozen frame.
import React from "react";
import { interpolate } from "remotion";
import { alpha, colors, semantic } from "../brand";
import { fonts } from "../fonts";
import type { Cue } from "./sfx";

/** Frames at which each countdown second starts (N, N-1, ... 1). */
export const guessTicks = (seconds: number, startFrame: number, fps: number): number[] =>
  Array.from({ length: Math.max(1, Math.round(seconds)) }, (_, i) => startFrame + i * fps);

/** One tick per second while counting, then a "ding" (or `end`) when the countdown ends. */
export const guessCues = (seconds: number, startFrame: number, fps: number, end: Cue["sound"] = "ding"): Cue[] => [
  ...guessTicks(seconds, startFrame, fps).map((frame, i) => ({ frame, sound: "tick" as const, gain: i === 0 ? 1 : 0.85 })),
  { frame: startFrame + Math.round(seconds * fps), sound: end },
];

export const GuessRing: React.FC<{
  frame: number;
  fps: number;
  /** Countdown length in seconds (default 3). */
  seconds?: number;
  /** Frame (scene-relative) when the countdown starts. */
  start?: number;
  size?: number;
  color?: string;
}> = ({ frame, fps, seconds = 3, start = 0, size = 220, color = semantic.active }) => {
  const total = seconds * fps;
  const t = Math.min(Math.max(frame - start, 0), total);
  const left = 1 - t / total;
  const n = Math.max(1, Math.ceil(seconds - t / fps));
  const done = frame - start >= total;
  const within = (t % fps) / fps; // 0..1 inside the current second
  const beat = interpolate(within, [0, 0.15, 1], [1.12, 1, 1]);
  const r = size / 2 - 12;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill={alpha(colors.surface, 0.9)} stroke={colors.border} strokeWidth={10} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - left)}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: fonts.heading,
          fontWeight: 900,
          fontSize: size * 0.42,
          color: done ? colors.textMuted : colors.text,
          transform: `scale(${done ? 1 : beat})`,
        }}
      >
        {done ? "?" : n}
      </div>
    </div>
  );
};
