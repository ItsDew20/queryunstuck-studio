// Step caption: a bold label + muted note chip above a component, crossfading per step.
// Used by StorageLayout and FileLayer; cues come from `captionCues` so sound and chip agree.
import React from "react";
import { alpha, colors, radius } from "../brand";
import { fonts } from "../fonts";
import { progress } from "./anim";
import { noteFor, type Cue } from "./sfx";

export interface Captioned {
  label?: string;
  note?: string;
}

/** Frames a caption takes to crossfade. */
export const CAPTION_FADE = 8;

/** Index of the step whose caption is showing at `frame` (latest started step with a label or note). */
export const captionIndexAt = (steps: Captioned[], starts: number[], frame: number): number => {
  let idx = -1;
  steps.forEach((st, i) => {
    if ((st.label || st.note) && frame >= starts[i]) idx = i;
  });
  return idx;
};

/** One `note` per captioned step, pitched by its order among captioned steps. */
export const captionCues = (steps: Captioned[], starts: number[]): Cue[] => {
  let k = 0;
  const out: Cue[] = [];
  steps.forEach((st, i) => {
    if (!st.label && !st.note) return;
    out.push({ frame: starts[i], ...noteFor(k++) });
  });
  return out;
};

const ChipBody: React.FC<{ c: Captioned; s: number; maxWidth: number }> = ({ c, s, maxWidth }) => (
  <div
    style={{
      display: "inline-flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 4 * s,
      maxWidth,
      padding: `${10 * s}px ${26 * s}px`,
      borderRadius: radius.chip,
      background: alpha(colors.accent, 0.12),
      border: `2px solid ${colors.accent}`,
      textAlign: "center",
      boxSizing: "border-box",
    }}
  >
    {c.label ? (
      <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: Math.min(34 * s, maxWidth / Math.max(1, c.label.length * 0.6)), lineHeight: 1.15, color: colors.text }}>
        {c.label}
      </div>
    ) : null}
    {c.note ? (
      <div style={{ fontFamily: fonts.body, fontWeight: 500, fontSize: 26 * s, lineHeight: 1.25, color: colors.textMuted }}>
        {c.note}
      </div>
    ) : null}
  </div>
);

/** Absolute band at the top of the component; previous caption fades out while the new one fades in. */
export const StepCaption: React.FC<{
  steps: Captioned[];
  starts: number[];
  frame: number;
  s: number;
  top: number;
  height: number;
  width: number;
}> = ({ steps, starts, frame, s, top, height, width }) => {
  const cur = captionIndexAt(steps, starts, frame);
  if (cur < 0) return null;
  const prev = captionIndexAt(steps, starts, starts[cur] - 1);
  // Old caption leaves quickly, then the new one arrives: never two legible captions on top of each other.
  const pOut = progress(frame, starts[cur], CAPTION_FADE / 2);
  const pIn = progress(frame, starts[cur] + CAPTION_FADE / 4, CAPTION_FADE);
  const layer = (i: number, o: number, dy: number) => (
    <div
      key={i}
      style={{
        position: "absolute",
        left: 0,
        top,
        width,
        height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: o,
        transform: `translateY(${dy}px)`,
      }}
    >
      <ChipBody c={steps[i]} s={s} maxWidth={width} />
    </div>
  );
  return (
    <>
      {prev >= 0 && pOut < 1 ? layer(prev, 1 - pOut, -12 * s * pOut) : null}
      {layer(cur, pIn, 12 * s * (1 - pIn))}
    </>
  );
};
