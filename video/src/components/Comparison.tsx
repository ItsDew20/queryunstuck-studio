import React from "react";
import { alpha, colors, semantic } from "../brand";
import { fonts } from "../fonts";
import { enter, progress, snapToGrid, stepStarts, type Grid } from "../lib/anim";
import { mixColor } from "../lib/color";
import { useScene } from "../lib/scene";
import { IDLE_DEFAULT, idleWave, type IdleMode } from "../lib/idle";
import { Card, Fill, useScale } from "../lib/ui";
import type { Cue, CueFn } from "../lib/sfx";

/** A point: plain text (spread evenly with the other column's point of the same row), or timed. */
export type ComparisonPoint = string | { text: string; /** Seconds from scene start. */ at?: number };

export interface ComparisonSide {
  title: string;
  points: ComparisonPoint[];
  /** Optional semantic tint: "match" (good), "noMatch" (bad), "active" (accent) or none. */
  tone?: "match" | "noMatch" | "active";
  /** Small muted corner tag, e.g. "illustrative". */
  tag?: string;
  /** Muted line under the card title, e.g. "Same prompt · temperature 0". */
  subtitle?: string;
  /** Huge value that carries the card, e.g. "30", with a small `unit` under it ("days"). */
  big?: string;
  unit?: string;
}

export interface ComparisonProps {
  left: ComparisonSide;
  right: ComparisonSide;
  /** One-line conclusion shown at the end. */
  verdict?: string;
  /** After the last point/verdict, toned cards' glow and the verdict breathe. */
  idle?: IdleMode;
  /** Large glyph (e.g. "≠") that drops between the cards at `at` s, with a short shake. */
  stamp?: { text: string; at: number; tone?: "noMatch" | "active" };
}

/** Stamp diameter (px before scale); the cards' gutter widens so it never covers their text. */
const STAMP_D = 120;

/** Stamp landing frame (beat-snapped), shared by visuals and cues. */
export const comparisonStampAt = (stamp: NonNullable<ComparisonProps["stamp"]>, fps: number, durationInFrames: number, grid?: Grid) =>
  snapToGrid([Math.round(stamp.at * fps)], grid, durationInFrames)[0];

const toneColor = (t?: ComparisonSide["tone"]) => (t ? semantic[t] : colors.border);

/** Point i of both columns appears at starts[i]; the verdict at starts[n]. */
export const comparisonStarts = (n: number, hasVerdict: boolean, fps: number, durationInFrames: number, grid?: Grid) =>
  stepStarts(Array.from({ length: n + (hasVerdict ? 1 : 0) }, () => ({})), fps, durationInFrames, 0.5, 1.2, grid);

const pointText = (p: ComparisonPoint) => (typeof p === "string" ? p : p.text);

/**
 * Reveal frame of every point (per column) and of the verdict. Untimed points keep the v1 even
 * spread by row; a point with `at` appears at that time (beat-snapped). Visuals and cues share this.
 */
export const comparisonFrames = (
  { left, right, verdict }: Pick<ComparisonProps, "left" | "right" | "verdict">,
  fps: number,
  durationInFrames: number,
  grid?: Grid,
) => {
  const n = Math.max(left.points.length, right.points.length);
  const starts = comparisonStarts(n, !!verdict, fps, durationInFrames, grid);
  const col = (side: ComparisonSide) =>
    side.points.map((p, i) =>
      typeof p !== "string" && p.at !== undefined ? snapToGrid([Math.round(p.at * fps)], grid, durationInFrames)[0] : starts[i],
    );
  const L = col(left);
  const R = col(right);
  return { left: L, right: R, verdict: verdict ? starts[n] : null, last: Math.max(0, ...L, ...R, verdict ? starts[n] : 0) };
};

export const Comparison: React.FC<ComparisonProps> = ({ left, right, verdict, idle = IDLE_DEFAULT, stamp }) => {
  const { frame, fps, durationInFrames, grid } = useScene();
  const s = useScale();
  const F = comparisonFrames({ left, right, verdict }, fps, durationInFrames, grid);
  const idleFrom = F.last + 12;
  const breathe = idle === "pulse" && frame >= idleFrom ? idleWave(frame, idleFrom, fps, 1.2) : null;
  const column = (side: ComparisonSide, dir: number) => {
    const c = toneColor(side.tone);
    const at = dir < 0 ? F.left : F.right;
    return (
      <Card
        glow={side.tone ? c : undefined}
        style={{
          flex: 1,
          padding: `${34 * s}px ${30 * s}px`,
          ...enter(progress(frame, 0, 14), 0),
          transform: `translateX(${(1 - progress(frame, 0, 14)) * 60 * dir}px)`,
          ...(breathe !== null && side.tone ? { boxShadow: `0 0 ${40 * s}px ${alpha(c, 0.35 - 0.2 * breathe)}` } : {}),
          ...(side.tag ? { position: "relative" as const } : {}),
        }}
      >
        {side.tag ? (
          <div
            style={{
              position: "absolute",
              top: 14 * s,
              right: 18 * s,
              fontFamily: fonts.body,
              fontWeight: 600,
              fontStyle: "italic",
              fontSize: 24 * s,
              color: colors.textMuted,
            }}
          >
            {side.tag}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: fonts.heading,
            fontWeight: 900,
            fontSize: 58 * s,
            color: side.tone ? c : colors.accent,
            marginBottom: side.subtitle ? 6 * s : 26 * s,
          }}
        >
          {side.title}
        </div>
        {side.subtitle ? (
          <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 30 * s, color: colors.textMuted, marginBottom: 22 * s }}>
            {side.subtitle}
          </div>
        ) : null}
        {side.big ? (
          <div style={{ fontFamily: fonts.heading, fontWeight: 900, textAlign: "center", paddingBottom: 18 * s }}>
            <div style={{ fontSize: 220 * s, lineHeight: 1, color: side.tone ? c : colors.text }}>{side.big}</div>
            {side.unit ? <div style={{ fontSize: 48 * s, color: colors.text }}>{side.unit}</div> : null}
          </div>
        ) : null}
        {side.points.map((pt, i) => (
          <div
            key={i}
            style={{
              fontFamily: fonts.body,
              fontWeight: 600,
              fontSize: 40 * s,
              lineHeight: 1.3,
              color: colors.text,
              padding: `${14 * s}px 0`,
              borderTop: `1px solid ${alpha(colors.border, 0.8)}`,
              ...enter(progress(frame, at[i], 10), 16),
            }}
          >
            {pointText(pt)}
          </div>
        ))}
      </Card>
    );
  };
  return (
    <Fill style={{ padding: 16 * s, alignItems: "stretch" }}>
      <div style={{ display: "flex", gap: stamp ? STAMP_D * s - 48 * s : 28 * s, alignItems: "stretch", ...(stamp ? { position: "relative" as const } : {}) }}>
        {column(left, -1)}
        {column(right, 1)}
        {stamp ? <Stamp stamp={stamp} frame={frame} f0={comparisonStampAt(stamp, fps, durationInFrames, grid)} s={s} /> : null}
      </div>
      {verdict ? (
        <div
          style={{
            marginTop: 34 * s,
            textAlign: "center",
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: 48 * s,
            color: colors.accent,
            ...enter(progress(frame, F.verdict ?? 0, 12), 20),
            ...(breathe !== null ? { transform: `scale(${1 + 0.03 * breathe})` } : {}),
          }}
        >
          {verdict}
        </div>
      ) : null}
    </Fill>
  );
};

const Stamp: React.FC<{ stamp: NonNullable<ComparisonProps["stamp"]>; frame: number; f0: number; s: number }> = ({ stamp, frame, f0, s }) => {
  if (frame < f0) return null;
  const tone = stamp.tone === "active" ? semantic.active : semantic.noMatch;
  const t = progress(frame, f0, 6);
  const k = frame - f0 - 6;
  // 2-frame shake on landing.
  const shake = k >= 0 && k < 2 ? (k === 0 ? 6 : -4) * s : 0;
  const d = STAMP_D * s;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: d,
        height: d,
        marginLeft: -d / 2,
        marginTop: -d / 2,
        borderRadius: d / 2,
        background: mixColor(colors.background, tone, 0.25),
        border: `5px solid ${tone}`,
        boxShadow: `0 0 0 ${8 * s}px ${colors.background}, 0 0 ${40 * s}px ${alpha(tone, 0.5)}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: fonts.heading,
        fontWeight: 900,
        fontSize: Math.min(90 * s, (d * 0.8) / Math.max(1, stamp.text.length * 0.62)),
        color: tone,
        opacity: Math.min(1, t * 2),
        transform: `translateX(${shake}px) scale(${1.4 - 0.4 * t})`,
        zIndex: 5,
      }}
    >
      {stamp.text}
    </div>
  );
};

export const comparisonCues: CueFn<ComparisonProps> = ({ left, right, verdict, stamp }, { fps, durationInFrames, grid }) => {
  const F = comparisonFrames({ left, right, verdict }, fps, durationInFrames, grid);
  // One tick per reveal moment (points of both columns that land together share it).
  const ticks = [...new Set([...F.left, ...F.right])].sort((a, b) => a - b);
  const out: Cue[] = [
    { frame: 0, sound: "slide" as const },
    ...ticks.map((f) => ({ frame: f, sound: "tick" as const })),
    ...(F.verdict !== null ? [{ frame: F.verdict, sound: "chime" as const }] : []),
  ];
  if (stamp) out.push({ frame: comparisonStampAt(stamp, fps, durationInFrames, grid) + 6, sound: stamp.tone === "active" ? "pop" : "buzz" });
  return out;
};
