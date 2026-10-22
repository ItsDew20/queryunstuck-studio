import React from "react";
import { alpha, colors, radius, syntax } from "../brand";
import { fonts } from "../fonts";
import { activeStep, linear, pop, progress, stepStarts, Timed, type Grid } from "../lib/anim";
import { Easing } from "remotion";
import { tokenizeLine } from "../lib/highlight";
import { mixColor } from "../lib/color";
import { useScene } from "../lib/scene";
import type { CodeLang } from "../types";
import { noteFor, type CueFn } from "../lib/sfx";

export interface CodeStep extends Timed {
  /** 1-based line numbers to highlight during this step. */
  lines: number[];
  /** Optional caption shown in the panel header during this step. */
  note?: string;
}

export interface CodePanelProps {
  code: string;
  lang?: CodeLang;
  /** Header label; defaults to the language name. */
  title?: string;
  /** Static 1-based highlighted lines (used when `steps` is absent). */
  activeLines?: number[];
  /** Timed highlight sequence. Lines outside the active set are dimmed. */
  steps?: CodeStep[];
  /** Lines shown as active before the first step (e.g. carried over from the previous scene). */
  initialLines?: number[];
  /** Reveal lines one by one at scene start. */
  typeIn?: boolean;
  showLineNumbers?: boolean;
  /** Max font size in px; the panel shrinks text to fit its box. */
  maxFontSize?: number;
  /** Line groups glide into a new order (the code text is never edited; line numbers stay attached). */
  reorder?: CodeReorder;
}

export interface CodeReorder {
  /** 1-based line groups that move together, e.g. [[1],[2,3],[4]]. */
  groups: number[][];
  /** New order of the groups, by group index, e.g. [1,2,0]. */
  order: number[];
  /** Seconds when the glide starts (default 0.5). */
  at?: number;
  /** Chip per new slot, e.g. [1,2,3]. */
  badges?: Array<string | number>;
  /** Header text from `at`, e.g. "logical order (not runnable)". */
  note?: string;
}

const MOVE = 15;

/**
 * Reorder plan shared by the visuals and the cues: new slot of every line, and when each group moves.
 * Groups that travel further move later (the furthest last, with the accent highlight); badges pop in
 * the new order once everything has landed.
 */
export const reorderPlan = (r: CodeReorder, lineCount: number, fps: number, durationInFrames: number, grid?: Grid) => {
  const groups = r.groups.map((g) => g.map((n) => n - 1).filter((i) => i >= 0 && i < lineCount));
  const covered = new Set(groups.flat());
  const ordered = r.order.flatMap((gi) => groups[gi] ?? []);
  const slotOf = new Array(lineCount).fill(0).map((_, i) => i);
  let k = 0;
  for (let slot = 0; slot < lineCount; slot++) {
    if (!covered.has(slot)) continue; // uncovered lines keep their place
    slotOf[ordered[k++]] = slot;
  }
  const at = stepStarts([{ at: r.at ?? 0.5 }], fps, durationInFrames, 0.5, 1.2, grid)[0];
  const dist = groups.map((g) => (g.length ? Math.abs(slotOf[g[0]] - g[0]) : 0));
  const moving = groups.map((_, gi) => gi).filter((gi) => dist[gi] > 0).sort((a, b) => dist[a] - dist[b] || a - b);
  const stagger = Math.round(0.12 * fps);
  const startOf = new Map(moving.map((gi, j) => [gi, at + j * stagger]));
  const furthest = moving.length ? moving[moving.length - 1] : -1;
  const done = at + Math.max(0, moving.length - 1) * stagger + MOVE;
  // Badges in new-slot order, 6 frames apart (> the note dedupe window).
  const badgeAt = r.order.map((_, j) => done + 4 + j * 6);
  const groupOfLine = new Array(lineCount).fill(-1);
  groups.forEach((g, gi) => g.forEach((i) => (groupOfLine[i] = gi)));
  return { groups, slotOf, at, startOf, furthest, badgeAt, groupOfLine, moving };
};

const HEADER = 56;
const PAD = 22;
const LH = 1.4;

export const codeTiming = { lineAt: (i: number) => i * 4 };

export const CodePanel: React.FC<CodePanelProps> = ({
  code,
  lang = "sql",
  title,
  activeLines,
  steps,
  initialLines,
  typeIn = false,
  showLineNumbers = true,
  maxFontSize = 46,
  reorder,
}) => {
  const { frame, fps, durationInFrames, width, height, grid } = useScene();
  const lines = code.replace(/\s+$/, "").split("\n");
  const numW = String(lines.length).length;
  const gutter = showLineNumbers ? numW + 1 : 0;
  const longest = Math.max(...lines.map((l) => l.length), 10) + gutter;

  // Fit: JetBrains Mono glyph = 0.6em wide (plus room for reorder badges).
  const fitW = (width - PAD * 2 - 12) / ((longest + (reorder?.badges ? 4 : 0)) * 0.6);
  const fitH = (height - HEADER - PAD * 2 - 4) / (lines.length * LH);
  const fs = Math.max(14, Math.min(maxFontSize, fitW, fitH));
  const lh = fs * LH;
  // Hug the content and centre vertically instead of stretching to the whole box.
  const panelH = Math.min(height, HEADER + PAD * 2 + lines.length * lh + 4);

  const starts = steps ? stepStarts(steps, fps, durationInFrames, undefined, undefined, grid) : [];
  const si = steps ? activeStep(starts, frame) : -1;
  const before = initialLines ?? [];
  const active = new Set(steps ? (si >= 0 ? steps[si].lines : before) : (activeLines ?? []));
  const prevActive = new Set(steps && si > 0 ? steps[si - 1].lines : steps && si === 0 ? before : []);
  const stepP = steps && si >= 0 ? progress(frame, starts[si], 8) : 1;
  const hasFocus = active.size > 0;
  const R = reorder ? reorderPlan(reorder, lines.length, fps, durationInFrames, grid) : null;
  const note = (steps && si >= 0 ? steps[si].note : undefined) ?? (R && reorder?.note && frame >= R.at ? reorder.note : undefined);
  const noteP = steps && si >= 0 && steps[si].note ? stepP : R ? progress(frame, R.at, 8) : stepP;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: (height - panelH) / 2,
        height: panelH,
        boxSizing: "border-box",
        background: colors.surface,
        border: `2px solid ${colors.border}`,
        borderRadius: radius.card,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          height: HEADER,
          minHeight: HEADER,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: `0 ${PAD}px`,
          background: colors.surfaceAlt,
          borderBottom: `2px solid ${colors.border}`,
        }}
      >
        {[colors.textMuted, colors.textMuted, colors.accent].map((c, i) => (
          <div key={i} style={{ width: 16, height: 16, borderRadius: 8, background: alpha(c, 0.6) }} />
        ))}
        <div
          style={{
            marginLeft: 12,
            fontFamily: fonts.code,
            fontWeight: 700,
            fontSize: 26,
            color: colors.textMuted,
            textTransform: title ? "none" : "uppercase",
          }}
        >
          {title ?? lang}
        </div>
        {note ? (
          <div
            style={{
              marginLeft: "auto",
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: 26,
              color: colors.accent,
              opacity: noteP,
            }}
          >
            {note}
          </div>
        ) : null}
      </div>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: `${PAD}px ${PAD}px`,
          fontFamily: fonts.code,
          fontSize: fs,
          lineHeight: `${lh}px`,
        }}
      >
        {lines.map((line, i) => {
          const n = i + 1;
          const isActive = active.has(n);
          const wasActive = prevActive.has(n);
          const strength = isActive ? (wasActive ? 1 : stepP) : wasActive ? 1 - stepP : 0;
          const reveal = typeIn ? linear(frame, codeTiming.lineAt(i), 6) : 1;
          const dim = hasFocus && !isActive ? 0.38 : 1;
          // Reorder: glide to the new slot (ease in-out); the furthest group gets the accent.
          const gi = R ? R.groupOfLine[i] : -1;
          const t0 = R && gi >= 0 ? R.startOf.get(gi) : undefined;
          const mt = t0 !== undefined ? Easing.inOut(Easing.cubic)(linear(frame, t0, MOVE)) : 0;
          const dy = R ? (R.slotOf[i] - i) * lh * mt : 0;
          const hot = R && gi === R.furthest && t0 !== undefined ? progress(frame, R.at, 8) : 0;
          const lineStrength = Math.max(strength, hot);
          const k = R && gi >= 0 ? reorder!.order.indexOf(gi) : -1;
          const isFirst = R && gi >= 0 && R.groups[gi][0] === i;
          const badge = R && isFirst && k >= 0 && reorder!.badges?.[k] !== undefined ? reorder!.badges[k] : undefined;
          const bp = badge !== undefined ? pop(frame, fps, R!.badgeAt[k]) : 0;
          return (
            <div
              key={i}
              style={{
                position: "relative",
                whiteSpace: "pre",
                opacity: reveal * dim,
                margin: `0 -${PAD}px`,
                padding: `0 ${PAD}px`,
                background: alpha(colors.accent, 0.16 * lineStrength),
                boxShadow: lineStrength > 0 ? `inset ${8 * lineStrength}px 0 0 ${colors.accent}` : "none",
                ...(R ? { transform: `translateY(${dy}px)`, zIndex: mt > 0 && mt < 1 ? 2 : 1 } : {}),
                // The furthest group is lifted out (opaque, on top) so lines sliding under it never garble.
                ...(R && gi === R.furthest && hot > 0
                  ? {
                      background: mixColor(colors.surface, colors.accent, 0.16 * lineStrength),
                      zIndex: 3,
                      boxShadow: `inset ${8 * lineStrength}px 0 0 ${colors.accent}, 0 ${10 * (1 - mt)}px ${24 * (1 - mt)}px ${alpha(colors.background, 0.7 * (1 - mt))}`,
                      transform: `translateY(${dy}px) scale(${1 + 0.03 * Math.sin(mt * Math.PI)})`,
                    }
                  : {}),
              }}
            >
              {badge !== undefined && bp > 0 ? (
                <span
                  style={{
                    position: "absolute",
                    right: PAD,
                    top: "50%",
                    transform: `translateY(-50%) scale(${bp})`,
                    minWidth: fs * 1.3,
                    height: fs * 1.1,
                    lineHeight: `${fs * 1.1}px`,
                    textAlign: "center",
                    borderRadius: radius.chip,
                    background: colors.accent,
                    color: colors.background,
                    fontFamily: fonts.heading,
                    fontWeight: 900,
                    fontSize: fs * 0.7,
                  }}
                >
                  {badge}
                </span>
              ) : null}
              {showLineNumbers ? (
                <span style={{ color: isActive ? colors.accent : alpha(colors.textMuted, 0.6) }}>
                  {String(n).padStart(numW, " ")}
                  {" "}
                </span>
              ) : null}
              {tokenizeLine(line, lang).map((t, ti) => (
                <span
                  key={ti}
                  style={{
                    color: t.type === "space" ? undefined : syntax[t.type],
                    fontWeight: t.type === "keyword" ? 700 : 400,
                  }}
                >
                  {t.text}
                </span>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const codePanelCues: CueFn<
  Pick<CodePanelProps, "code" | "steps" | "typeIn" | "reorder"> & {
    /** Pitch for a step (e.g. a line's pitch fixed across the whole video). Defaults to the step index. */
    noteOf?: (step: CodeStep, index: number) => number;
  }
> = ({ code, steps, typeIn, noteOf, reorder }, { fps, durationInFrames, grid }) => [
  ...(reorder
    ? (() => {
        const R = reorderPlan(reorder, code.replace(/\s+$/, "").split("\n").length, fps, durationInFrames, grid);
        return [
          ...R.moving.map((gi) => ({ frame: R.startOf.get(gi)!, sound: "glide" as const })),
          ...(reorder.badges ?? []).slice(0, reorder.order.length).map((_, j) => ({ frame: R.badgeAt[j], ...noteFor(j) })),
        ];
      })()
    : []),
  ...(typeIn
    ? code
        .replace(/\s+$/, "")
        .split("\n")
        .map((_, i) => ({ frame: codeTiming.lineAt(i), sound: "type" as const }))
    : []),
  // Each highlight step climbs the scale, so a walkthrough sounds like progress.
  ...(steps
    ? stepStarts(steps, fps, durationInFrames, undefined, undefined, grid).map((f, i) => ({
        frame: f,
        ...noteFor(noteOf ? noteOf(steps[i], i) : i),
      }))
    : []),
];
