// Crossed-out wrong answer -> right answer ("65" -> "50", "always" -> "in Spark").
// The strike uses the shared lib/strike.tsx helper, like every other strike in the library.
import React from "react";
import { Easing, interpolate } from "remotion";
import { alpha, colors, SemanticState, stateColor } from "../brand";
import { fonts } from "../fonts";
import { mix, progress, snapToGrid, type Grid } from "../lib/anim";
import { useScene } from "../lib/scene";
import { Strike, strikeCue, STRIKE_FRAMES } from "../lib/strike";
import { Chip, useScale } from "../lib/ui";
import { CenterStamp } from "../lib/overlays";
import type { Cue, CueFn } from "../lib/sfx";

export interface StrikeSwapProps {
  /** The wrong value or claim, drawn large on frame 0. */
  from: string;
  /** The right one. */
  to: string;
  /** Small caption above, e.g. "Ben's total at HAVING". */
  label?: string;
  /** Colour of `to` (default "match"). */
  toTone?: SemanticState;
  /** Rotated chip next to `to`, e.g. "DROPPED". */
  stamp?: string;
  stampTone?: SemanticState;
  /**
   * "corner" (default): small rotated chip by `to`. "center": the payoff treatment, same as the
   * reserved centre stamp: large (>= 120 px portrait), scale-pop, held glow, centred in the space
   * under `to` (and its note), or over the whole box when that space is too small.
   */
  stampPosition?: "corner" | "center";
  /** Muted line under `to`. */
  note?: string;
  /** Seconds (default 0.4 / 1.0). */
  strikeAt?: number;
  swapAt?: number;
  /** "none" stops `to` breathing after the last step (default "pulse"). */
  idle?: "pulse" | "none";
}

/** Frames of every step; the visuals and the cues both read this. */
export const strikeSwapTiming = (
  { strikeAt = 0.4, swapAt = 1.0 }: Pick<StrikeSwapProps, "strikeAt" | "swapAt">,
  fps: number,
  durationInFrames: number,
  grid?: Grid,
) => {
  const [strike, swap, stamp, note] = snapToGrid(
    [strikeAt, swapAt, swapAt + 0.4, swapAt + 0.8].map((t) => Math.round(t * fps)),
    grid,
    durationInFrames,
  );
  return { strike, swap, stamp, note };
};

/** Font size for a claim: short values get huge, long sentences wrap at a readable size. */
const claimSize = (text: string, w: number, max: number, min: number) =>
  Math.max(min, Math.min(max, (w * 1.7) / Math.max(1, text.length)));

export const StrikeSwap: React.FC<StrikeSwapProps> = ({
  from,
  to,
  label,
  toTone = "match",
  stamp,
  stampTone = "noMatch",
  stampPosition = "corner",
  note,
  strikeAt,
  swapAt,
  idle = "pulse",
}) => {
  const { frame, fps, width, height, durationInFrames, grid, orientation } = useScene();
  const s = useScale();
  const T = strikeSwapTiming({ strikeAt, swapAt }, fps, durationInFrames, grid);

  const strikeP = progress(frame, T.strike, STRIKE_FRAMES);
  // After the strike, `from` dims to 40% and shrinks to 55% as it moves up out of the way.
  const settle = interpolate(frame, [T.strike + STRIKE_FRAMES, T.swap], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const swapP = progress(frame, T.swap, 10);
  const overshoot = interpolate(frame, [T.swap, T.swap + 5, T.swap + 12], [1.15, 1.15, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const stampP = progress(frame, T.stamp, 8);
  const noteP = progress(frame, T.note, 10);
  const last = note ? T.note : stamp ? T.stamp : T.swap;
  const breathe = idle === "none" || frame < last + 10 ? 1 : 1 + 0.015 * (1 - Math.cos((2 * Math.PI * (frame - last - 10)) / (1.2 * fps)));

  const maxW = width * 0.92;
  const fromFs = claimSize(from, maxW, 230, 64) * s;
  const toColor = stateColor(toTone);

  const labelH = label ? 90 * s : 0;
  // `to` and its note take the lower ~70% of the box; `from` parks above it.
  const fromY0 = labelH + (height - labelH) * 0.42;
  const fromY1 = labelH + (height - labelH) * 0.13;
  const toY = labelH + (height - labelH) * 0.3;
  const toFs = Math.min(claimSize(to, maxW, 230, 56) * s, (height - labelH) * 0.3);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {label ? (
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Chip color={colors.textMuted}>{label}</Chip>
        </div>
      ) : null}
      {/* from: struck, then dims and moves up */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: mix(fromY0, fromY1, settle),
          display: "flex",
          justifyContent: "center",
          transform: `translateY(-50%) scale(${mix(1, 0.55, settle)})`,
          opacity: mix(1, 0.4, settle),
        }}
      >
        <div
          style={{
            position: "relative",
            maxWidth: maxW,
            textAlign: "center",
            fontFamily: fonts.heading,
            fontWeight: 900,
            fontSize: fromFs,
            lineHeight: 1.08,
            color: colors.text,
          }}
        >
          {from}
          <Strike progress={strikeP} thickness={Math.max(8, fromFs * 0.09)} />
        </div>
      </div>
      {/* to: slides up 40 px with a scale overshoot, then breathes */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: toY + (1 - swapP) * 40 * s,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: swapP,
        }}
      >
        <div style={{ position: "relative", transform: `scale(${overshoot * breathe})` }}>
          <div
            style={{
              maxWidth: maxW,
              textAlign: "center",
              fontFamily: fonts.heading,
              fontWeight: 900,
              fontSize: toFs,
              lineHeight: 1.08,
              color: toColor,
              textShadow: `0 0 ${40 * s}px ${alpha(toColor, 0.35)}`,
            }}
          >
            {to}
          </div>
          {stamp && stampPosition !== "center" ? (
            <div
              style={{
                position: "absolute",
                right: -30 * s,
                top: -78 * s,
                opacity: stampP,
                transform: `rotate(-8deg) scale(${mix(1.4, 1, stampP)})`,
              }}
            >
              <Chip color={stateColor(stampTone)} style={{ fontSize: 34 * s, background: alpha(colors.background, 0.85) }}>
                {stamp}
              </Chip>
            </div>
          ) : null}
        </div>
        {note ? (
          <div
            style={{
              marginTop: 36 * s,
              maxWidth: maxW,
              textAlign: "center",
              fontFamily: fonts.body,
              fontWeight: 600,
              fontSize: 34 * s,
              lineHeight: 1.3,
              color: colors.textMuted,
              opacity: noteP,
              transform: `translateY(${(1 - noteP) * 16}px)`,
            }}
          >
            {note}
          </div>
        ) : null}
      </div>
      {stamp && stampPosition === "center"
        ? (() => {
            // Space under `to` and its note (estimated: ~2 lines of note); else the whole box.
            const noteH = note ? 36 * s + 2 * 34 * s * 1.3 : 0;
            const y = toY + toFs * 1.1 + noteH + 16 * s;
            const rect = height - y >= 200 * s ? { x: 0, y, w: width, h: height - y } : { x: 0, y: 0, w: width, h: height };
            return (
              <CenterStamp rect={rect} o={orientation} frame={frame} fps={fps} at={T.stamp} text={stamp} color={stateColor(stampTone)} />
            );
          })()
        : null}
    </div>
  );
};

/** thud at the strike; at the swap buzz (noMatch) or ding (match); pop for the stamp; tick for the note. */
export const strikeSwapCues: CueFn<StrikeSwapProps> = (props, { fps, durationInFrames, grid }) => {
  const T = strikeSwapTiming(props, fps, durationInFrames, grid);
  const tone = props.toTone ?? "match";
  const out: Cue[] = [
    strikeCue(T.strike),
    { frame: T.swap, sound: tone === "noMatch" ? "buzz" : tone === "match" ? "ding" : "pop" },
  ];
  if (props.stamp) out.push({ frame: T.stamp, sound: "pop" });
  if (props.note) out.push({ frame: T.note, sound: "tick" });
  return out;
};
