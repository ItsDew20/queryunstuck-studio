// A document split into retrievable chunks: dashed cut lines drop between lines, a chunk is
// highlighted, then it lifts out as one concatenated piece. The signature "the splitter cut in the
// wrong place" beat. Every value comes from props; the component owns no content.
import React from "react";
import { alpha, colors, radius, semantic, SemanticState, stateColor } from "../brand";
import { fonts } from "../fonts";
import { progress, snapToGrid, type Grid } from "../lib/anim";
import { useScene } from "../lib/scene";
import { Fill, Label, useScale } from "../lib/ui";
import type { Cue, CueFn } from "../lib/sfx";

export interface ChunkCut {
  /** Dashed cut line drawn after this 0-based line index. */
  after: number;
  /** Seconds from scene start. */
  at: number;
}
export interface ChunkHighlight {
  /** Contiguous 0-based line indices tinted together. */
  lines: number[];
  at: number;
  tone?: SemanticState;
}
export interface ChunkLift {
  /** Contiguous 0-based line indices that lift out together as one chunk. */
  lines: number[];
  at: number;
  /** Override the concatenated label (default: those lines joined with two spaces). */
  label?: string;
}
export interface ChunkCutterProps {
  /** Each document line as a row, in order. */
  lines: string[];
  /** Filename/header above the document, e.g. "refund-policy.md". */
  title?: string;
  /** Dashed cut lines that drop between lines, each with a swoosh. */
  cuts?: ChunkCut[];
  /** Colour-fill a contiguous range of lines (the chosen / wrong chunk). */
  highlight?: ChunkHighlight;
  /** The signature beat: the highlighted block separates with a gap, scales up and shows its
   * content as one concatenated label. */
  lift?: ChunkLift;
}

const CUT_FRAMES = 10;
const HI_FRAMES = 10;
const LIFT_FRAMES = 14;

/** Frames for every cut, the highlight and the lift; shared by the visuals and the cues. */
export const chunkCutterTiming = (
  { cuts = [], highlight, lift }: Pick<ChunkCutterProps, "cuts" | "highlight" | "lift">,
  fps: number,
  durationInFrames: number,
  grid?: Grid,
) => ({
  cuts: cuts.map((c) => snapToGrid([Math.round(c.at * fps)], grid, durationInFrames)[0]),
  highlight: highlight ? snapToGrid([Math.round(highlight.at * fps)], grid, durationInFrames)[0] : null,
  lift: lift ? snapToGrid([Math.round(lift.at * fps)], grid, durationInFrames)[0] : null,
});

export const ChunkCutter: React.FC<ChunkCutterProps> = ({ lines, title, cuts = [], highlight, lift }) => {
  const { frame, fps, durationInFrames, width, height, grid } = useScene();
  const s = useScale();
  const T = chunkCutterTiming({ cuts, highlight, lift }, fps, durationInFrames, grid);

  const n = Math.max(1, lines.length);
  const pad = 22 * s;
  const titleH = title ? 48 * s : 0;
  const longest = Math.max(1, ...lines.map((l) => l.length));
  const docW = Math.min(width * 0.96, Math.max(width * 0.6, longest * 28 * s));
  const availH = height - titleH - 16 * s;
  const rowH = Math.min(136 * s, Math.max(46 * s, availH / n));
  const fontSize = Math.min(rowH * 0.5, (docW - 2 * pad) / (longest * 0.6));
  const docH = rowH * n;

  const liftLines = lift?.lines ?? [];
  const hasBlock = liftLines.length > 0;
  const pad0 = hasBlock ? rowH * 0.5 : 0;
  const blockTop = hasBlock ? Math.min(...liftLines) : -1;
  const blockBottom = hasBlock ? Math.max(...liftLines) : -1;
  const liftP = lift && T.lift !== null ? progress(frame, T.lift, LIFT_FRAMES) : 0;
  const gap = rowH * 0.5 * liftP;

  const hiSet = new Set(highlight?.lines ?? []);
  const hiTone = highlight?.tone ?? "noMatch";
  const hiCol = stateColor(hiTone);
  const hiP = highlight && T.highlight !== null ? progress(frame, T.highlight, HI_FRAMES) : 0;

  const dyOf = (i: number) => {
    if (!hasBlock) return 0;
    if (i < blockTop) return -gap;
    if (i > blockBottom) return gap;
    return 0;
  };

  const blockLabel = lift?.label ?? liftLines.map((i) => lines[i]).join("  ");
  const blockFs = Math.min(fontSize, (docW - 2 * pad) / Math.max(1, ...blockLabel.split("\n").map((l) => l.length * 0.6)));
  const blockScale = 1 + 0.08 * liftP;

  return (
    <Fill>
      {title ? <Label style={{ marginBottom: 12 * s }}>{title}</Label> : null}
      <div
        style={{
          position: "relative",
          width: docW,
          // Room for the lifted block to push the other lines apart without leaving the box.
          height: docH + 2 * pad0,
          background: colors.surface,
          border: `2px solid ${colors.border}`,
          borderRadius: radius.card,
        }}
      >
        {lines.map((line, i) => {
          const inBlock = hasBlock && i >= blockTop && i <= blockBottom;
          const hi = hiSet.has(i) ? hiP : 0;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 0,
                top: pad0 + i * rowH + dyOf(i),
                width: docW,
                height: rowH,
                display: "flex",
                alignItems: "center",
                padding: `0 ${pad}px`,
                boxSizing: "border-box",
                background: hi ? alpha(hiCol, 0.22 * hi) : "transparent",
                borderLeft: `${6 * s}px solid ${hi ? hiCol : "transparent"}`,
                fontFamily: fonts.code,
                fontSize,
                color: colors.text,
                opacity: inBlock ? 1 - liftP : 1,
                whiteSpace: "nowrap",
              }}
            >
              {line}
            </div>
          );
        })}
        {cuts.map((c, k) => {
          const f = T.cuts[k];
          const p = progress(frame, f, CUT_FRAMES);
          if (p <= 0) return null;
          const boundary = c.after + 1;
          const dy = !hasBlock ? 0 : boundary <= blockTop ? -gap : boundary > blockBottom ? gap : 0;
          const y = pad0 + boundary * rowH + dy;
          return (
            <div
              key={`cut-${k}`}
              style={{
                position: "absolute",
                left: pad + ((docW - 2 * pad) * (1 - p)) / 2,
                top: y - 1.5 * s,
                width: (docW - 2 * pad) * p,
                height: 0,
                borderTop: `${3 * s}px dashed ${semantic.noMatch}`,
              }}
            />
          );
        })}
        {lift && liftP > 0 ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              top: pad0 + blockTop * rowH,
              width: docW,
              height: (blockBottom - blockTop + 1) * rowH,
              display: "flex",
              alignItems: "center",
              padding: `0 ${pad}px`,
              boxSizing: "border-box",
              background: alpha(hiCol, 0.22),
              border: `${3 * s}px solid ${hiCol}`,
              borderRadius: radius.card,
              fontFamily: fonts.code,
              fontSize: blockFs,
              color: colors.text,
              opacity: liftP,
              transform: `scale(${blockScale})`,
              transformOrigin: "center",
              whiteSpace: "pre",
              lineHeight: 1.4,
              boxShadow: `0 ${10 * s}px ${30 * s}px ${alpha(colors.background, 0.6)}`,
            }}
          >
            {blockLabel}
          </div>
        ) : null}
      </div>
    </Fill>
  );
};

/** swoosh per cut; thud/ding/click when the chunk is highlighted; pop when it lifts out. */
export const chunkCutterCues: CueFn<ChunkCutterProps> = (props, { fps, durationInFrames, grid }) => {
  const T = chunkCutterTiming(props, fps, durationInFrames, grid);
  const out: Cue[] = T.cuts.map((frame) => ({ frame, sound: "swoosh" as const }));
  if (T.highlight !== null) {
    const tone = props.highlight?.tone ?? "noMatch";
    out.push({ frame: T.highlight, sound: tone === "match" ? "ding" : tone === "noMatch" ? "thud" : "click" });
  }
  if (T.lift !== null) out.push({ frame: T.lift, sound: "pop" });
  return out;
};
