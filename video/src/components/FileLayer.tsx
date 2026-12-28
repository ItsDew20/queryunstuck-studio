import React from "react";
import { alpha, colors, partitionColor, radius } from "../brand";
import { fonts } from "../fonts";
import { activeStep, mix, progress, stepStarts, type Grid, type Timed } from "../lib/anim";
import { useScene } from "../lib/scene";
import { useScale } from "../lib/ui";
import type { Cue, CueFn } from "../lib/sfx";
import { captionCues, StepCaption } from "../lib/stepcaption";

export interface FileTile {
  id: string;
  label: string;
  sublabel?: string;
  /** Vertical colour bands from partitionPalette (columnar hint). Default 3, 0 = plain. */
  stripes?: number;
  /** Not drawn until a step lists it in `addFiles`. */
  hidden?: boolean;
}

export interface FileSnapshot {
  id: string;
  label: string;
  files: string[];
}

export interface FileAnnotation {
  /** "layer" or a file id. */
  target: string;
  text: string;
  side?: "left" | "right";
}

export interface FileLayerStep extends Timed {
  label?: string;
  note?: string;
  /** Rename the layer box from this step on (e.g. "Delta Lake" then "Iceberg"). */
  layerLabel?: string;
  addFiles?: string[];
  /** Switch the current snapshot: every arrow changes in the same frame. */
  snapshot?: string;
  /** Keep an old snapshot's arrows as dashed 40% lines with a label (e.g. "S1 · time travel"). */
  ghost?: { snapshot: string; label: string };
  logEntry?: string;
  /** `null` fades the `log` box out (e.g. leaving Delta Lake for Iceberg/Hudi). */
  log?: null;
  tagFiles?: { id: string; text: string }[];
  dimFiles?: string[] | null;
  reader?: { label: string; files: string[] } | null;
  annotations?: FileAnnotation[];
  focus?: "layer" | "files" | null;
}

export interface FileLayerProps {
  files: FileTile[];
  layer: { label: string; sublabel?: string };
  /** Drop-in time in seconds (default 0.2). 0 = moving on frame 0, negative = already in place. */
  layerAt?: number;
  /** Hook mode: the layer stops 70% of the way down, "?" pulses, arrows only flicker as stubs. */
  teaser?: boolean;
  snapshots?: FileSnapshot[];
  /** Snapshot drawn from the start (default: the first one). */
  snapshot?: string;
  /** Stacked list inside the layer's right side, e.g. {title: "_delta_log"}. */
  log?: { title: string; entries?: string[]; /** Not shown until a step adds a `logEntry`. */ hidden?: boolean };
  /** Small persistent tags, e.g. {files: "file format", layer: "table format"}. */
  regionTags?: { files?: string; layer?: string };
  steps?: FileLayerStep[];
  /** Travelling dots per pointer arrow (default 1, 0 = none). */
  arrowDots?: number;
  idle?: "pulse" | "none";
  /**
   * "box" (default): v1 sizing. "content": the diagram scales to fill the box (tiles up to 1.6x),
   * step captions use notes >= 32 px, tile filenames keep >= 28 px apart (wrapping at "." under the
   * tile when needed). Captions, tags and the reader row are always reserved (so continuation scenes
   * line up), except in `teaser` mode where only the layer and tiles are laid out.
   */
  fit?: "box" | "content";
  /**
   * With `fit: "content"`: top of the tile row as a fraction (0-1) of the component's height, e.g.
   * 0.6 puts the tiles in the lower part of a cover frame. Clamped so everything below still fits.
   */
  filesAt?: number;
  /** With `fit: "content"`: reserve no caption or reader space when there is nothing to put there (stills). */
  compact?: boolean;
}

const DROP_FRAMES = 21;
const ARROW_DELAY = 6;
const ARROW_FRAMES = 9;
const FLASH_FRAMES = 14;
const ADD_FRAMES = 12;
const TAG_STAGGER = 6;
const READER_IN = 12;
const READER_ARROW = 12;
const NOTE_STAGGER = 8;
const FOCUS_FRAMES = 15;
const TEASER_STOP = 0.7;

interface FLState {
  visible: string[];
  snapshot: string | null;
  ghost: { snapshot: string; label: string } | null;
  log: string[];
  /** Whether the `log` box is shown (a step `log: null` hides it). */
  logOn: boolean;
  tags: { id: string; text: string; step: number; k: number }[];
  dim: string[] | null;
  reader: { label: string; files: string[] } | null;
  annotations: { a: FileAnnotation; step: number; k: number }[];
  focus: "layer" | "files" | null;
}

export const fileLayerStates = (p: FileLayerProps): FLState[] => {
  let st: FLState = {
    visible: p.files.filter((f) => !f.hidden).map((f) => f.id),
    snapshot: p.snapshot ?? p.snapshots?.[0]?.id ?? null,
    ghost: null,
    log: p.log?.entries ?? [],
    logOn: !!p.log && !p.log.hidden,
    tags: [],
    dim: null,
    reader: null,
    annotations: [],
    focus: null,
  };
  const out = [st];
  (p.steps ?? []).forEach((s, i) => {
    const vis = new Set([...st.visible, ...(s.addFiles ?? [])]);
    st = {
      visible: p.files.map((f) => f.id).filter((id) => vis.has(id)),
      snapshot: s.snapshot ?? st.snapshot,
      ghost: s.ghost ?? st.ghost,
      log: s.logEntry ? [...st.log, s.logEntry] : st.log,
      logOn: s.log === null ? false : s.logEntry ? true : st.logOn,
      tags: [...st.tags, ...(s.tagFiles ?? []).map((t, k) => ({ ...t, step: i, k }))],
      dim: s.dimFiles !== undefined ? s.dimFiles : st.dim,
      reader: s.reader !== undefined ? s.reader : st.reader,
      annotations: [...st.annotations, ...(s.annotations ?? []).map((a, k) => ({ a, step: i, k }))],
      focus: s.focus !== undefined ? s.focus : st.focus,
    };
    out.push(st);
  });
  return out;
};

/** Shared timing for visuals and sound. */
export const fileLayerTiming = (p: FileLayerProps, fps: number, durationInFrames: number, grid?: Grid) => {
  const steps = p.steps ?? [];
  const starts = stepStarts(steps, fps, durationInFrames, 0.5, 1.2, grid);
  const states = fileLayerStates(p);
  // Negative layerAt = the layer, its arrows and tags are already built (continuations).
  const layerAt = p.layerAt ?? 0.2;
  const layerStart = layerAt < 0 ? -10 * fps : Math.round(layerAt * fps);
  const land = layerStart + DROP_FRAMES;
  const arrowsAt = land + ARROW_DELAY;
  const tagsAt = arrowsAt + ARROW_FRAMES + 9;
  /** Teaser stub flickers. */
  const flickers = [land + 4, land + 16];
  /** Frame a step's tags start (after the tile arrives when it is added in the same step). */
  const tagStart = (i: number) => starts[i] + (steps[i].addFiles?.length ? ADD_FRAMES : 0);
  return { starts, states, layerStart, land, arrowsAt, tagsAt, flickers, tagStart };
};

/** Cubic pointer path, vertical tangents at both ends. */
const bez = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const dy = b.y - a.y;
  const c1 = { x: a.x, y: a.y + dy * 0.5 };
  const c2 = { x: b.x, y: b.y - dy * 0.5 };
  const at = (t: number) => {
    const u = 1 - t;
    return {
      x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x,
      y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y,
    };
  };
  return { d: `M${a.x},${a.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${b.x},${b.y}`, at };
};

const FileGlyph: React.FC<{ w: number; h: number; stripes: number; s: number; glow: boolean }> = ({ w, h, stripes, s, glow }) => {
  const ear = Math.min(w, h) * 0.26;
  const body = `M0,0 H${w - ear} L${w},${ear} V${h} H0 Z`;
  const id = React.useId().replace(/:/g, "");
  return (
    <svg width={w} height={h} style={{ overflow: "visible", filter: glow ? `drop-shadow(0 0 ${14 * s}px ${alpha(colors.accent, 0.8)})` : undefined }}>
      <defs>
        <clipPath id={`clip${id}`}>
          <path d={body} />
        </clipPath>
      </defs>
      <path d={body} fill={colors.surface} />
      <g clipPath={`url(#clip${id})`}>
        {Array.from({ length: stripes }, (_, k) => {
          const bw = (w - 20 * s) / stripes;
          return (
            <rect key={k} x={10 * s + k * bw + 3 * s} y={ear + 8 * s} width={bw - 6 * s} height={h - ear - 18 * s} rx={4 * s} fill={alpha(partitionColor(k), 0.55)} />
          );
        })}
      </g>
      <path d={body} fill="none" stroke={glow ? colors.accent : colors.textMuted} strokeWidth={3 * s} strokeLinejoin="round" />
      <path d={`M${w - ear},0 V${ear} H${w}`} fill={colors.surfaceAlt} stroke={glow ? colors.accent : colors.textMuted} strokeWidth={3 * s} strokeLinejoin="round" />
    </svg>
  );
};

export const FileLayer: React.FC<FileLayerProps> = (props) => {
  const { files, layer, teaser = false, snapshots = [], log, regionTags, steps = [], arrowDots = 1, idle = "pulse" } = props;
  const { frame, fps, durationInFrames, width, height, grid } = useScene();
  const s0 = useScale();
  const { starts, states, layerStart, land, arrowsAt, tagsAt, flickers, tagStart } = fileLayerTiming(props, fps, durationInFrames, grid);
  const si = activeStep(starts, frame);
  const cur = states[si + 1];
  const prev = states[Math.max(0, si)];
  const stepF = si >= 0 ? starts[si] : -100000;
  const t = frame / fps;
  // The layer box can be renamed by a step; the latest name wins.
  const layerText = [...steps.slice(0, si + 1)].reverse().find((st) => st.layerLabel)?.layerLabel ?? layer.label;

  // ---- geometry (design units x s, fitted to the box) ----
  const perRow = Math.min(5, Math.max(1, Math.ceil(files.length / Math.ceil(files.length / 5))));
  const nRows = Math.ceil(files.length / perRow);
  const content = (props.fit ?? "box") === "content";
  const C = content ? fileLayerContentGeometry(props, width, height, s0, perRow, nRows) : null;
  const sizes = (s: number) => {
    const capH = 170 * s;
    const layerH = 200 * s;
    const arrowH = 190 * s;
    const tileH = 170 * s;
    const labelH = 70 * s;
    const tagsH = 96 * s;
    const rowH = tileH + labelH + tagsH;
    const readerH = 110 * s;
    return { s, capH, layerH, arrowH, tileH, labelH, tagsH, rowH, readerH, total: capH + layerH + arrowH + nRows * rowH + readerH };
  };
  let G = C ? C.G : sizes(s0);
  if (!C && G.total > height) G = sizes(s0 * (height / G.total));
  const s = G.s;
  const spare = C ? 0 : Math.max(0, height - G.total);
  const top = C ? C.top : spare * 0.15;
  const arrowH = C ? C.arrowH : G.arrowH + spare * 0.55;
  const layerY = top + G.capH;
  const filesY = layerY + G.layerH + arrowH;
  const readerY = filesY + nRows * G.rowH;
  const slotW = C ? C.slotW : Math.min(width / perRow, 280 * s);
  const tileW = C ? C.tileW : Math.min(slotW * 0.72, 170 * s);
  /** Caption scale: content mode keeps the note (26 * capS) at >= 32 px. */
  const capS = C ? C.capS : s;

  /** Slot centre x and row top for every visible file in a given visible set. */
  const slotsFor = (visible: string[]) => {
    const m = new Map<string, { x: number; y: number }>();
    const per = Math.min(perRow, Math.max(1, visible.length));
    visible.forEach((id, k) => {
      const row = Math.floor(k / per);
      const inRow = Math.min(per, visible.length - row * per);
      const x0 = (width - inRow * slotW) / 2;
      m.set(id, { x: x0 + (k - row * per + 0.5) * slotW, y: filesY + row * G.rowH });
    });
    return m;
  };
  const Sc = slotsFor(cur.visible);
  const Sp = slotsFor(prev.visible);
  const reflow = cur.visible.length !== prev.visible.length ? progress(frame, stepF, ADD_FRAMES) : 1;
  const tilePos = (id: string) => {
    const a = Sp.get(id);
    const b = Sc.get(id);
    if (!b) return a ?? null;
    if (!a) return b;
    return { x: mix(a.x, b.x, reflow), y: mix(a.y, b.y, reflow) };
  };

  const allSlots = slotsFor(files.map((f) => f.id));
  const xs = [...allSlots.values()].map((p) => p.x);
  const spanL = Math.min(...xs) - slotW / 2;
  const spanR = Math.max(...xs) + slotW / 2;
  const layerW = Math.min(width * 0.9, Math.max(spanR - spanL + 80 * s, 760 * s));
  const layerX = (width - layerW) / 2;

  const readerFontBase = C ? 32 : 30;

  // ---- layer drop ----
  const drop = Math.min(arrowH * 1.1, layerY + 20 * s);
  const dp = progress(frame, layerStart, DROP_FRAMES);
  const reach = teaser ? TEASER_STOP : 1;
  const layerTop = layerY - drop * (1 - dp * reach);
  const layerOpacity = (props.layerAt ?? 0.2) <= 0 ? 1 : progress(frame, layerStart, 6);
  const landed = !teaser && frame >= land;

  // ---- snapshot flash ----
  const swapIdx = (() => {
    let k = -1;
    steps.forEach((st, i) => {
      if (st.snapshot !== undefined && i <= si && starts[i] >= 0) k = i;
    });
    return k;
  })();
  const flash = swapIdx >= 0 ? 1 - progress(frame, starts[swapIdx], FLASH_FRAMES) : 0;
  const swapBump = swapIdx >= 0 ? Math.sin(Math.min(1, (frame - starts[swapIdx]) / 10) * Math.PI) : 0;

  // ---- focus ----
  const focusC = (f: FLState["focus"]) =>
    f === "layer"
      ? { z: 1.15, x: width / 2, y: layerY + G.layerH / 2 }
      : f === "files"
        ? { z: 1.15, x: width / 2, y: filesY + (nRows * G.rowH) / 2 }
        : { z: 1, x: width / 2, y: height / 2 };
  const fa = focusC(prev.focus);
  const fb = focusC(cur.focus);
  const fp = cur.focus !== prev.focus ? progress(frame, stepF, FOCUS_FRAMES) : 1;
  const fz = mix(fa.z, fb.z, fp);
  const fx = mix(fa.x, fb.x, fp);
  const fy = mix(fa.y, fb.y, fp);

  // ---- arrows ----
  const snapById = new Map(snapshots.map((sn) => [sn.id, sn]));
  const curSnap = cur.snapshot ? snapById.get(cur.snapshot) : undefined;
  const arrowFiles = (curSnap ? curSnap.files : cur.visible).filter((id) => cur.visible.includes(id));
  const chipY = layerTop + G.layerH;
  const origin = { x: width / 2, y: chipY + 26 * s };
  const ghostOrigin = { x: layerX + layerW * 0.2, y: chipY + 26 * s };
  const tileTop = (id: string) => (tilePos(id)?.y ?? filesY) - 6 * s;
  // Arrows draw in once, after the layer lands; files added later draw their own arrow when they join a snapshot.
  const arrowsP = progress(frame, arrowsAt, ARROW_FRAMES);
  const cycle = Math.round(1.4 * fps);

  const dimSet = new Set<string>([
    ...(cur.dim ?? []),
    ...(cur.reader ? cur.visible.filter((id) => !cur.reader!.files.includes(id)) : []),
  ]);
  const prevDim = new Set<string>([
    ...(prev.dim ?? []),
    ...(prev.reader ? prev.visible.filter((id) => !prev.reader!.files.includes(id)) : []),
  ]);
  const dimP = progress(frame, stepF, 10);
  const dimOf = (id: string) => mix(prevDim.has(id) ? 0.3 : 1, dimSet.has(id) ? 0.3 : 1, si >= 0 ? dimP : 1);

  const ghostIdx = steps.findIndex((st, i) => st.ghost && i <= si);
  const ghostP = ghostIdx >= 0 ? progress(frame, starts[ghostIdx], 10) : 0;
  const ghostSnap = cur.ghost ? snapById.get(cur.ghost.snapshot) : undefined;

  const readerIdx = (() => {
    let k = -1;
    steps.forEach((st, i) => {
      if (st.reader && i <= si) k = i;
    });
    return k;
  })();
  const readerF = readerIdx >= 0 ? starts[readerIdx] : 0;
  const readerP = cur.reader ? progress(frame, readerF, READER_IN) : 0;
  const readerArrowP = cur.reader ? progress(frame, readerF + READER_IN, READER_ARROW) : 0;
  const RL = readerLayout(cur.reader?.label ?? "", s, width, readerFontBase * s);
  // The group (glyph, gap, label) centres under the files it reads, clamped to the box.
  const readXs = (cur.reader?.files ?? []).map((id) => Sc.get(id)?.x).filter((x): x is number => x !== undefined);
  const readCx = readXs.length ? readXs.reduce((a, b) => a + b, 0) / readXs.length : width / 2;
  const groupLeft = Math.max(0, Math.min(width - RL.groupW, readCx - RL.groupW / 2));
  const readerGlyph = { x: groupLeft + RL.glyph / 2, y: readerY + G.readerH * 0.5 };

  // ---- log box: a step `log: null` fades it out ----
  const LOG_FADE = 10;
  const logOpacity = cur.logOn ? 1 : prev.logOn && si >= 0 ? 1 - progress(frame, stepF, LOG_FADE) : 0;

  const fs = (text: string, max: number, room: number, glyph = 0.62) => Math.min(max, room / Math.max(1, text.length * glyph));

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <StepCaption steps={steps} starts={starts} frame={frame} s={capS} top={top} height={G.capH - 30 * s} width={width} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${fx}px, ${fy}px) scale(${fz}) translate(${-fx}px, ${-fy}px)`,
        }}
      >
        {/* Pointer arrows (under the layer and tiles) */}
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <marker id="ql-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth={5} markerHeight={5} orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill={colors.accent} />
            </marker>
            <marker id="ql-arrow-ghost" viewBox="0 0 10 10" refX="8" refY="5" markerWidth={5} markerHeight={5} orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill={colors.textMuted} />
            </marker>
          </defs>
          {/* Ghost snapshot */}
          {ghostSnap && ghostP > 0
            ? ghostSnap.files
                .filter((id) => cur.visible.includes(id))
                .map((id) => {
                  const p = tilePos(id)!;
                  const b = bez(ghostOrigin, { x: p.x - tileW * 0.26, y: tileTop(id) });
                  return (
                    <path
                      key={`g${id}`}
                      d={b.d}
                      fill="none"
                      stroke={colors.textMuted}
                      strokeWidth={4 * s}
                      strokeDasharray={`${10 * s} ${10 * s}`}
                      strokeDashoffset={idle === "pulse" ? -frame * 0.6 * s : 0}
                      opacity={0.4 * ghostP}
                      markerEnd="url(#ql-arrow-ghost)"
                    />
                  );
                })
            : null}
          {/* Teaser: stubs that flicker */}
          {teaser
            ? arrowFiles.map((id) => {
                const p = tilePos(id)!;
                const b = bez(origin, { x: p.x, y: tileTop(id) });
                const end = b.at(0.28);
                const fl = Math.max(...flickers.map((f) => (frame >= f && frame < f + 8 ? 1 - (frame - f) / 8 : 0)));
                const base = frame >= flickers[0] && idle === "pulse" ? 0.15 + 0.1 * Math.sin(2 * Math.PI * t * 1.5) : 0;
                return (
                  <line
                    key={`t${id}`}
                    x1={origin.x}
                    y1={origin.y}
                    x2={end.x}
                    y2={end.y}
                    stroke={colors.accent}
                    strokeWidth={5 * s}
                    strokeLinecap="round"
                    opacity={Math.max(fl, base)}
                  />
                );
              })
            : null}
          {/* Current snapshot: one set, swapped in a single frame */}
          {!teaser && landed
            ? arrowFiles.map((id) => {
                const p = tilePos(id)!;
                const b = bez(origin, { x: p.x, y: tileTop(id) });
                // A file that became visible after the first draw gets its own short draw-in (same snapshot).
                const addIdx = steps.findIndex((st, i) => i <= si && st.addFiles?.includes(id) && starts[i] >= arrowsAt);
                const joined = addIdx >= 0 && !(swapIdx >= 0 && starts[swapIdx] >= starts[addIdx]);
                const dp2 = joined ? progress(frame, starts[addIdx] + ADD_FRAMES, ARROW_FRAMES) : arrowsP;
                const live = frame - arrowsAt - ARROW_FRAMES;
                return (
                  <g key={`a${id}`}>
                    <path
                      d={b.d}
                      fill="none"
                      stroke={flash > 0 ? colors.accent : alpha(colors.accent, 0.85)}
                      strokeWidth={(5 + 3 * flash) * s}
                      pathLength={1}
                      strokeDasharray={`${dp2} 1`}
                      markerEnd={dp2 > 0.97 ? "url(#ql-arrow)" : undefined}
                      style={{ filter: flash > 0 ? `drop-shadow(0 0 ${10 * s * flash}px ${colors.accent})` : undefined }}
                    />
                    {arrowDots > 0 && live > 0 && dp2 >= 1
                      ? Array.from({ length: arrowDots }, (_, k) => {
                          const q = ((live + (k * cycle) / arrowDots) % cycle) / cycle;
                          const pt = b.at(q);
                          return <circle key={k} cx={pt.x} cy={pt.y} r={7 * s} fill={colors.accent} opacity={0.9 * Math.sin(q * Math.PI)} />;
                        })
                      : null}
                  </g>
                );
              })
            : null}
          {/* Reader arrows */}
          {cur.reader && readerArrowP > 0
            ? cur.reader.files
                .filter((id) => cur.visible.includes(id))
                .map((id) => {
                  const p = tilePos(id)!;
                  const a = { x: readerGlyph.x, y: readerGlyph.y - 34 * s };
                  const bpt = { x: p.x + tileW * 0.1, y: p.y + G.tileH + G.labelH + G.tagsH - 4 * s };
                  const b = bez(a, bpt);
                  const pt = b.at(readerArrowP);
                  return (
                    <g key={`r${id}`}>
                      <path
                        d={b.d}
                        fill="none"
                        stroke={colors.accent}
                        strokeWidth={5 * s}
                        pathLength={1}
                        strokeDasharray={`${readerArrowP} 1`}
                        markerEnd={readerArrowP > 0.97 ? "url(#ql-arrow)" : undefined}
                      />
                      {readerArrowP < 1 ? <circle cx={pt.x} cy={pt.y} r={9 * s} fill={colors.accent} /> : null}
                    </g>
                  );
                })
            : null}
        </svg>

        {/* Files region tag */}
        {regionTags?.files ? (
          <div
            style={{
              position: "absolute",
              // Left edges aligned with the first file, not with the space kept for later files.
              left: (Sc.get(cur.visible[0])?.x ?? spanL + slotW / 2) - tileW / 2,
              top: filesY + G.tileH + G.labelH + (C ? 8 : -6) * s,
              opacity: progress(frame, tagsAt, 8),
              ...tagStyle(s, colors.textMuted),
            }}
          >
            {regionTags.files}
          </div>
        ) : null}

        {/* File tiles */}
        {files.map((f) => {
          const p = tilePos(f.id);
          if (!p) return null;
          const shown = cur.visible.includes(f.id);
          const addIdx = steps.findIndex((st, i) => i <= si && st.addFiles?.includes(f.id));
          const ap = !f.hidden ? 1 : addIdx >= 0 ? progress(frame, starts[addIdx], ADD_FRAMES) : 0;
          if (!shown && ap <= 0) return null;
          const read = !!cur.reader?.files.includes(f.id) && readerArrowP >= 1;
          const bob = idle === "pulse" ? Math.sin(2 * Math.PI * (t / 2.6) + p.x * 0.01) * 2 * s : 0;
          const tags = cur.tags.filter((tg) => tg.id === f.id);
          return (
            <div key={f.id} style={{ position: "absolute", left: p.x - slotW / 2, top: p.y + (1 - ap) * 90 * s + bob, width: slotW, opacity: ap * dimOf(f.id) }}>
              <div style={{ display: "flex", justifyContent: "center", height: G.tileH }}>
                <FileGlyph w={tileW} h={G.tileH} stripes={f.stripes ?? 3} s={s} glow={read} />
              </div>
              {C ? (
                (() => {
                  const tl = tileLabel(f.label, slotW, s);
                  return (
                    <div style={{ textAlign: "center", marginTop: 8 * s, fontFamily: fonts.code, fontWeight: 700, fontSize: tl.fs, lineHeight: 1.12, color: colors.text, whiteSpace: "nowrap" }}>
                      {tl.lines.map((ln, k) => (
                        <div key={k}>{ln}</div>
                      ))}
                    </div>
                  );
                })()
              ) : (
                <div
                  style={{
                    textAlign: "center",
                    marginTop: 8 * s,
                    fontFamily: fonts.code,
                    fontWeight: 700,
                    fontSize: fs(f.label, 26 * s, slotW - 8 * s),
                    color: colors.text,
                    whiteSpace: "nowrap",
                  }}
                >
                  {f.label}
                </div>
              )}
              {f.sublabel ? (
                <div style={{ textAlign: "center", fontFamily: fonts.code, fontSize: fs(f.sublabel, 21 * s, slotW - 8 * s), color: colors.textMuted, whiteSpace: "nowrap" }}>
                  {f.sublabel}
                </div>
              ) : null}
              <div style={{ position: "absolute", top: G.tileH + G.labelH, left: 0, width: slotW, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 * s }}>
                {tags.map((tg, j) => {
                  const tp = progress(frame, tagStart(tg.step) + tg.k * TAG_STAGGER, 8);
                  return (
                    <div key={j} style={{ ...tagStyle(s, colors.accent), opacity: tp, transform: `scale(${0.7 + 0.3 * tp})`, fontSize: fs(tg.text, 22 * s, slotW, 0.66) }}>
                      {tg.text}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Metadata layer */}
        <div style={{ position: "absolute", left: layerX, top: layerTop, width: layerW, height: G.layerH, opacity: layerOpacity }}>
          <svg width={layerW} height={G.layerH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <rect
              x={2}
              y={2}
              width={layerW - 4}
              height={G.layerH - 4}
              rx={radius.card}
              fill={alpha(colors.accent, 0.07 + 0.18 * flash)}
              stroke={colors.accent}
              strokeWidth={(3 + 4 * flash) * s}
              strokeDasharray={flash > 0.05 ? undefined : `${16 * s} ${10 * s}`}
              strokeDashoffset={idle === "pulse" ? -frame * 0.5 * s : 0}
              style={{ filter: flash > 0 ? `drop-shadow(0 0 ${30 * s * flash}px ${colors.accent})` : undefined }}
            />
          </svg>
          <div style={{ position: "absolute", left: 32 * s, top: 26 * s, right: log ? layerW * 0.38 : 32 * s }}>
            <div style={{ fontFamily: fonts.heading, fontWeight: 900, fontSize: fs(layerText + (teaser ? " ?" : ""), 50 * (C ? Math.min(s, 1.3 * s0) : s), layerW * (log ? 0.55 : 0.85), 0.7), color: colors.text, whiteSpace: "nowrap" }}>
              {layerText}
              {teaser ? (
                <span
                  style={{
                    display: "inline-block",
                    marginLeft: 12 * s,
                    color: colors.accent,
                    transform: `scale(${1 + (frame >= land && idle === "pulse" ? 0.18 * Math.abs(Math.sin(Math.PI * (frame - land) / 18)) : 0)})`,
                  }}
                >
                  ?
                </span>
              ) : null}
            </div>
            {layer.sublabel ? (
              <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 28 * s, lineHeight: 1.25, color: colors.textMuted, marginTop: 6 * s }}>{layer.sublabel}</div>
            ) : null}
          </div>
          {log && logOpacity > 0 ? (
            <div
              style={{
                position: "absolute",
                opacity: logOpacity,
                transform: `scale(${0.9 + 0.1 * logOpacity})`,
                right: 22 * s,
                top: 20 * s,
                width: layerW * 0.34,
                height: G.layerH - 60 * s,
                borderRadius: radius.chip,
                background: alpha(colors.background, 0.6),
                border: `2px solid ${colors.border}`,
                padding: `${8 * s}px ${12 * s}px`,
                boxSizing: "border-box",
                overflow: "hidden",
              }}
            >
              <div style={{ fontFamily: fonts.code, fontWeight: 700, fontSize: fs(log.title, 22 * s, layerW * 0.3), color: colors.accent }}>{log.title}</div>
              {cur.log.slice(-3).map((e, k, arr) => {
                const isNew = k === arr.length - 1 && cur.log.length > prev.log.length;
                const ep = isNew ? progress(frame, stepF, 10) : 1;
                return (
                  <div
                    key={`${cur.log.length}-${k}`}
                    style={{
                      marginTop: 6 * s,
                      paddingLeft: 10 * s,
                      borderLeft: `4px solid ${isNew ? colors.accent : colors.border}`,
                      fontFamily: fonts.code,
                      fontSize: fs(e, 22 * s, layerW * 0.28),
                      color: colors.text,
                      opacity: ep,
                      transform: `translateX(${(1 - ep) * 30 * s}px)`,
                      background: isNew ? alpha(colors.accent, 0.15 * (1 - progress(frame, stepF + 10, 20))) : undefined,
                    }}
                  >
                    {e}
                  </div>
                );
              })}
            </div>
          ) : null}
          {regionTags?.layer ? (
            <div style={{ position: "absolute", left: 28 * s, top: -20 * s, opacity: progress(frame, tagsAt, 8), ...tagStyle(s, colors.accent) }}>
              {regionTags.layer}
            </div>
          ) : null}
          {/* Snapshot chips straddle the bottom edge; arrows leave from here. */}
          {!teaser && curSnap ? (
            <div
              style={{
                position: "absolute",
                left: origin.x - layerX,
                top: G.layerH - 26 * s,
                transform: `translateX(-50%) scale(${1 + 0.15 * swapBump})`,
                ...chipStyle(s, colors.accent, flash),
                opacity: arrowsP,
              }}
            >
              {curSnap.label}
            </div>
          ) : null}
          {cur.ghost && ghostP > 0 ? (
            <div
              style={{
                position: "absolute",
                left: ghostOrigin.x - layerX,
                top: G.layerH - 26 * s,
                transform: "translateX(-50%)",
                ...chipStyle(s, colors.textMuted, 0),
                borderStyle: "dashed",
                // A "\n" in the label keeps a long one clear of the current snapshot chip.
                whiteSpace: "pre",
                textAlign: "center",
                lineHeight: 1.1,
                opacity: 0.4 + 0.5 * ghostP,
              }}
            >
              {cur.ghost.label}
            </div>
          ) : null}
        </div>

        {/* Reader */}
        {cur.reader && readerP > 0 ? (
          <div style={{ position: "absolute", left: 0, top: readerY, width, height: G.readerH, transform: `translateX(${(1 - readerP) * (140 * s)}px)`, opacity: readerP }}>
            {/* Glyph left of the label; its drawing stays inside RL.glyph, so the gap is always clear. */}
            <svg width={RL.glyph} height={RL.glyph} style={{ position: "absolute", left: groupLeft, top: readerGlyph.y - readerY - RL.glyph / 2, overflow: "visible" }}>
              <circle cx={RL.glyph * 0.42} cy={RL.glyph * 0.42} r={RL.glyph * 0.28} fill={alpha(colors.accent, 0.15)} stroke={colors.accent} strokeWidth={RL.glyph * 0.08} />
              <line x1={RL.glyph * 0.64} y1={RL.glyph * 0.64} x2={RL.glyph * 0.92} y2={RL.glyph * 0.92} stroke={colors.accent} strokeWidth={RL.glyph * 0.11} strokeLinecap="round" />
            </svg>
            <div
              style={{
                position: "absolute",
                left: groupLeft + RL.glyph + RL.gap,
                top: 0,
                width: RL.labelW,
                height: G.readerH,
                display: "flex",
                alignItems: "center",
                fontFamily: fonts.heading,
                fontWeight: 800,
                fontSize: RL.fs,
                lineHeight: 1.15,
                color: colors.accent,
                textAlign: "left",
              }}
            >
              {cur.reader.label}
            </div>
          </div>
        ) : null}

        {/* Annotations: layer boxes sit above the layer, file boxes below the files. */}
        {cur.annotations.map(({ a, step, k }) => {
          const ap = progress(frame, starts[step] + k * NOTE_STAGGER, 10);
          const isLayer = a.target === "layer";
          const fp2 = isLayer ? null : tilePos(a.target);
          if (!isLayer && !fp2) return null;
          const boxW = width * 0.56;
          const side = a.side ?? "right";
          const boxX = side === "left" ? 0 : width - boxW;
          const anchorX = isLayer ? boxX + boxW / 2 : fp2!.x;
          // Callouts stay readable (>= 36 px) however small the diagram is scaled.
          const boxH = Math.max(96 * s, 112);
          const boxY = isLayer ? layerTop - 30 * s - boxH : readerY + 10 * s;
          const lineA = isLayer ? { x: boxX + boxW / 2, y: boxY + boxH } : { x: boxX + boxW / 2, y: boxY };
          const lineB = isLayer ? { x: anchorX, y: layerTop } : { x: anchorX, y: fp2!.y + G.tileH + G.labelH - 4 * s };
          return (
            <React.Fragment key={`n${step}-${k}`}>
              <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
                <line x1={lineA.x} y1={lineA.y} x2={mix(lineA.x, lineB.x, ap)} y2={mix(lineA.y, lineB.y, ap)} stroke={colors.accent} strokeWidth={3 * s} />
                {ap > 0.95 ? <circle cx={lineB.x} cy={lineB.y} r={8 * s} fill={colors.accent} /> : null}
              </svg>
              <div
                style={{
                  position: "absolute",
                  left: boxX,
                  top: boxY,
                  width: boxW,
                  height: boxH,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  padding: `0 ${16 * s}px`,
                  boxSizing: "border-box",
                  borderRadius: radius.chip,
                  background: colors.surface,
                  border: `2px solid ${colors.accent}`,
                  fontFamily: fonts.body,
                  fontWeight: 700,
                  fontSize: Math.max(36, 28 * s),
                  lineHeight: 1.2,
                  color: colors.text,
                  opacity: ap,
                }}
              >
                {a.text}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/** Montserrat 800 average glyph width in em (estimate used to size the reader label box). */
const HEADING_EM = 0.6;
/** Smallest reader-label size in px (M4: readable at reel size). */
const READER_MIN_FS = 30;
/**
 * Reader row: magnifier glyph, a clear gap (>= 16 px), then the label, wrapping to at most 2 lines.
 * The font never drops below READER_MIN_FS; the label box is sized so the text wraps evenly.
 */
export const readerLayout = (label: string, s: number, width: number, base: number) => {
  const glyph = 60 * s;
  const gap = Math.max(16, 20 * s);
  const maxW = Math.min(width - glyph - gap, width * 0.74);
  const em = Math.max(1, label.length) * HEADING_EM;
  let fs = Math.max(READER_MIN_FS, base);
  // At most 2 lines: shrink (not below the minimum) if 2 lines of maxW cannot hold it.
  if (em * fs > maxW * 1.85) fs = Math.max(READER_MIN_FS, (maxW * 1.85) / em);
  const one = em * fs;
  const lines = one > maxW ? 2 : 1;
  const labelW = lines === 1 ? Math.min(maxW, one + 4) : Math.min(maxW, one / 2 + fs * 2);
  return { glyph, gap, fs, lines, labelW, groupW: glyph + gap + labelW };
};

/** JetBrains Mono advance width in em. */
const CODE_EM = 0.6;
/** Minimum clear space between neighbouring tile filenames in fit "content" (px). */
const LABEL_GAP = 28;
/**
 * Tile filename in fit "content": one line if it fits the slot minus LABEL_GAP at >= 26 px,
 * otherwise split at the last "." (or "-", "_") into two lines under the tile.
 */
export const tileLabel = (label: string, slotW: number, s: number) => {
  const room = slotW - LABEL_GAP;
  const max = Math.min(32 * s, 40);
  const one = Math.min(max, room / (Math.max(1, label.length) * CODE_EM));
  if (one >= Math.min(26, max)) return { lines: [label], fs: one };
  let cut = label.lastIndexOf(".");
  if (cut <= 0) cut = Math.max(label.lastIndexOf("-"), label.lastIndexOf("_"));
  if (cut <= 0) return { lines: [label], fs: one };
  const lines = [label.slice(0, cut), label.slice(cut)];
  const longest = Math.max(...lines.map((l) => l.length));
  return { lines, fs: Math.min(max, room / (longest * CODE_EM)) };
};

/** Geometry for fit "content": scale so the diagram fills the box; optional `filesAt` drops the tile row. */
export const fileLayerContentGeometry = (p: FileLayerProps, width: number, height: number, s0: number, perRow: number, nRows: number) => {
  const teaser = !!p.teaser;
  const steps = p.steps ?? [];
  const hasCap = steps.some((st) => st.label || st.note);
  const reserveCap = hasCap || (!teaser && !p.compact);
  const reserveRest = !teaser;
  const reserveReader = reserveRest && !p.compact;
  const build = (s: number) => {
    const capS = Math.max(s, 32 / 26);
    const capH = reserveCap ? 175 * capS : 30 * s;
    const layerH = 200 * s;
    const arrowH = 150 * s;
    const slotW = width / perRow;
    const tileW = Math.min(slotW * 0.8, 170 * s);
    const tileH = Math.min(170 * s, tileW * 1.3);
    const labelH = 2 * 1.12 * Math.min(32 * s, 40) + 14 * s;
    const tagsH = reserveRest ? 96 * s : 0;
    const rowH = tileH + labelH + tagsH;
    const readerH = reserveReader ? 130 * s : 0;
    const G = { s, capH, layerH, arrowH, tileH, labelH, tagsH, rowH, readerH, total: capH + layerH + arrowH + nRows * rowH + readerH };
    return { G, capS, slotW, tileW };
  };
  // Fixed-point on s (the caption floor makes total non-linear); never grow past 1.6x.
  let s = s0;
  for (let k = 0; k < 4; k++) s = Math.min(1.6 * s0, s * (height / build(s).G.total));
  const b = build(s);
  const spare = Math.max(0, height - b.G.total);
  // Default: a little air on top, the rest stretches the arrows (tile row sits low, nothing empty below).
  let top = spare * 0.2;
  let arrowH = b.G.arrowH + spare * 0.6;
  if (p.filesAt !== undefined) {
    const below = nRows * b.G.rowH + b.G.readerH;
    const want = Math.max(0, Math.min(height - below, p.filesAt * height));
    const above = want - (b.G.capH + b.G.layerH);
    const minArrow = b.G.arrowH * 0.6;
    if (above >= minArrow) {
      top = Math.min(spare * 0.2, above - minArrow);
      arrowH = above - top;
    } else {
      top = 0;
      arrowH = Math.max(minArrow, above);
    }
  }
  return { ...b, top, arrowH };
};

const tagStyle = (s: number, c: string): React.CSSProperties => ({
  padding: `${4 * s}px ${12 * s}px`,
  borderRadius: radius.chip,
  background: colors.background,
  border: `2px solid ${c}`,
  color: c,
  fontFamily: fonts.heading,
  fontWeight: 800,
  fontSize: 20 * s,
  letterSpacing: 1,
  textTransform: "uppercase",
  whiteSpace: "nowrap",
});

const chipStyle = (s: number, c: string, flash: number): React.CSSProperties => ({
  padding: `${8 * s}px ${20 * s}px`,
  borderRadius: radius.chip,
  background: flash > 0 ? alpha(c, 0.3 + 0.5 * flash) : colors.surface,
  border: `3px solid ${c}`,
  color: flash > 0.5 ? colors.background : c,
  fontFamily: fonts.heading,
  fontWeight: 900,
  fontSize: 26 * s,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
});

export const fileLayerCues: CueFn<FileLayerProps> = (props, { fps, durationInFrames, grid }) => {
  const steps = props.steps ?? [];
  const { starts, states, layerStart, land, arrowsAt, tagsAt, flickers, tagStart } = fileLayerTiming(props, fps, durationInFrames, grid);
  const cues: Cue[] = [];
  if (props.teaser) {
    cues.push({ frame: layerStart, sound: "slide" });
    flickers.forEach((f) => cues.push({ frame: f, sound: "tick" }));
  } else {
    cues.push({ frame: land, sound: "thud" });
    cues.push({ frame: arrowsAt, sound: "swoosh" });
    if (props.regionTags?.files || props.regionTags?.layer) cues.push({ frame: tagsAt, sound: "pop" });
  }
  cues.push(...captionCues(steps, starts));
  steps.forEach((st, i) => {
    const f = starts[i];
    const a = states[i];
    const b = states[i + 1];
    if (st.addFiles?.length) cues.push({ frame: f, sound: "pop" });
    if (b.snapshot !== a.snapshot) cues.push({ frame: f, sound: "ding" });
    if (st.ghost) cues.push({ frame: f, sound: "swoosh", gain: 0.7 });
    if (st.log === null && a.logOn) cues.push({ frame: f, sound: "click" });
    if (st.logEntry) cues.push({ frame: f, sound: "note", variant: Math.min(7, b.log.length) });
    (st.tagFiles ?? []).forEach((_, k) => cues.push({ frame: tagStart(i) + k * TAG_STAGGER, sound: "pop" }));
    if (st.dimFiles !== undefined) cues.push({ frame: f, sound: "click" });
    if (st.reader) {
      cues.push({ frame: f, sound: "slide" });
      cues.push({ frame: f + READER_IN, sound: "swoosh" });
    } else if (st.reader === null && a.reader) cues.push({ frame: f, sound: "click" });
    (st.annotations ?? []).forEach((_, k) => cues.push({ frame: f + k * NOTE_STAGGER, sound: "sparkle" }));
    if (st.focus !== undefined && st.focus !== a.focus) cues.push({ frame: f, sound: "slide", gain: 0.7 });
  });
  return cues;
};
