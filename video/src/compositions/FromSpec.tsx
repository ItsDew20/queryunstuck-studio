// spec.json -> video. Track A (v2 engine) structure, for merging:
// - Reserved scene props are split off by `splitScene` (lib/reserved.ts); overlay timing lives there and
//   overlay visuals in lib/overlays.tsx. `planCarry` works out what each scene inherits (tile value,
//   guess bar, counter/badge/spotlight carry-over) before `planScenes` computes timing and cues.
// - `geometry` replaces the inline rect choice in SceneView (same rects as v1 when no new prop is set).
// - Transitions: each scene's Sequence runs `tail` (XFADE) frames past its slot so scenes overlap.
// - Untouched v1 logic: `sameData`/`sameCode` continuations, `FULL_FRAME`, title metrics, cue mixing.
//   Other tracks' changes to `sameData` (CONTINUATION_KEYS) and FULL_FRAME merge in as-is.
import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, interpolate, Sequence, useCurrentFrame } from "remotion";
import { alpha, brand, colors, layout } from "../brand";
import { CodePanel, codePanelCues, CodeStep } from "../components/CodePanel";
import { CONTINUATION_KEYS, cueRegistry, FULL_FRAME, registry } from "../components";
import { fonts } from "../fonts";
import { enter, progress } from "../lib/anim";
import { SceneProvider } from "../lib/scene";
import { Cue, dedupe, minGapFrames, SfxTrack, tightestGap } from "../lib/sfx";
import type { Grid } from "../lib/anim";
import { beatFrames, musicFor, MusicTrack } from "../lib/music";
import {
  BarMark,
  barSpace,
  cameraTransform,
  CenterStamp,
  GuessLayer,
  guessDim,
  LowerThird,
  lowerThirdLayout,
  RowParts,
  Spotlight,
  TileCard,
  TopRow,
} from "../lib/overlays";
import {
  BAR_FRAMES,
  cameraCues,
  cameraMoves,
  counterCues,
  counterEvents,
  guessOverlayCues,
  guessTiming,
  lineAtCues,
  lineFrames,
  offsetGrid,
  Reserved,
  spotlightCues,
  spotlightFrames,
  spotlightLine,
  splitScene,
  stampCues,
  stampFrames,
  startFrames,
  tileCues,
  tileEvents,
  TileState,
} from "../lib/reserved";
import type { CodeBlock, Scene, Spec } from "../types";

type Orientation = "portrait" | "landscape";

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Reserved scene.props key that drives the bottom/side code panel. Not passed to the component. */
export interface CodeHighlight {
  steps?: CodeStep[];
  activeLines?: number[];
  title?: string;
}

export const sceneFrames = (scene: Scene, fps: number) => Math.max(1, Math.round(scene.duration_sec * fps));

/**
 * Scene changes overlap: the outgoing scene keeps drawing for XFADE frames after its slot while the
 * incoming one fades in on top, so a transition never fades through the empty background.
 */
export const XFADE = 8;

interface PlannedScene {
  scene: Scene;
  from: number;
  /** Frames actually played: duration_sec, stretched if its swooshes would crowd together. */
  durationInFrames: number;
  cues: Cue[];
  links: Links;
  /** Music beat grid for this scene (undefined when there's no synced music). */
  grid?: Grid;
  /** True when crowded movement forced a slow-down (not just rounding to whole beats). */
  stretched: boolean;
  /** Reserved props and the overlay state carried in from earlier scenes. */
  carry: Carry;
  /** Frames this scene keeps drawing after its slot (the crossfade overlap; 0 before a cut). */
  tail: number;
}

/** How a scene connects to its neighbours; continuations skip the fade and the whoosh. */
export interface Links {
  /** Previous / next scene shows the same table (same columns + rows), just a new step on it. */
  prevSameData: boolean;
  nextSameData: boolean;
  /** Previous / next scene keeps the same side/bottom code panel. */
  prevSameCode: boolean;
  nextSameCode: boolean;
}

const zoned = (s?: Scene) => !!s?.component && !FULL_FRAME.has(s.component) && s.component !== "CodePanel";

const sameData = (a?: Scene, b?: Scene) => {
  if (!zoned(a) || !zoned(b)) return false;
  const pa = a!.props ?? {};
  const pb = b!.props ?? {};
  const keys = a!.component === b!.component ? CONTINUATION_KEYS[b!.component!] : undefined;
  if (keys) return keys.every((k) => pa[k] !== undefined && JSON.stringify(pa[k]) === JSON.stringify(pb[k]));
  return (
    pa.columns !== undefined &&
    JSON.stringify(pa.columns) === JSON.stringify(pb.columns) &&
    JSON.stringify(pa.rows) === JSON.stringify(pb.rows)
  );
};

const sameCode = (a?: Scene, b?: Scene) =>
  zoned(a) && zoned(b) && a!.code_block !== undefined && a!.code_block === b!.code_block;

export const sceneLinks = (scenes: Scene[], i: number): Links => ({
  prevSameData: sameData(scenes[i - 1], scenes[i]),
  nextSameData: sameData(scenes[i], scenes[i + 1]),
  prevSameCode: sameCode(scenes[i - 1], scenes[i]),
  nextSameCode: sameCode(scenes[i], scenes[i + 1]),
});

// ---------- carried overlay state ----------
/** Scenes with title/anim zones (any component that isn't full-frame, CodePanel included). */
const boxed = (s?: Scene) => !!s?.component && !FULL_FRAME.has(s.component);

export interface Carry {
  reserved: Reserved;
  props: Record<string, unknown>;
  /** Tile value carried from the last earlier scene with the same label. */
  tileFrom?: TileState;
  tileIn: boolean;
  tileOut: boolean;
  counterIn: boolean;
  counterOut: boolean;
  badgeIn: boolean;
  badgeOut: boolean;
  /** Last spotlight number shown before this scene. */
  spotN: number;
  spotIn: boolean;
  spotOut: boolean;
  /** Guess bar carried in from an earlier scene, drawn from frame 0. */
  bar?: { options: string[]; marks: BarMark[] };
  barIn: boolean;
  barOut: boolean;
}

const drawsTile = (s: Scene, r: Reserved) => boxed(s) && !!r.tile;
const drawsCounter = (s: Scene, r: Reserved) => !!r.counter && s.component !== "EndCard";
const drawsSpot = (s: Scene, r: Reserved) => boxed(s) && !!r.spotlight;
const optionStamps = (r: Reserved) => r.stamps.filter((st) => st.option !== undefined);

/** Walk the scenes once and work out what each one inherits (independent of timing). */
export const planCarry = (scenes: Scene[]): Carry[] => {
  const split = scenes.map(splitScene);
  const lastTile = new Map<string, TileState>();
  let spotN = 0;
  let bar: Carry["bar"];
  const out = scenes.map((scene, i): Carry => {
    const { reserved: r, props } = split[i];
    const prev = i > 0 ? { s: scenes[i - 1], r: split[i - 1].reserved } : undefined;
    const tileFrom = r.tile ? lastTile.get(r.tile.label) : undefined;
    // A new guess replaces any carried bar; `guess: null` clears it.
    const carriedBar = boxed(scene) && r.guess === undefined ? bar : undefined;
    const c: Carry = {
      reserved: r,
      props,
      tileFrom,
      tileIn: !!prev && drawsTile(prev.s, prev.r) && drawsTile(scene, r) && prev.r.tile!.label === r.tile!.label,
      tileOut: false,
      counterIn: !!prev && drawsCounter(prev.s, prev.r) && drawsCounter(scene, r),
      counterOut: false,
      badgeIn: !!prev && !!r.badge && prev.r.badge?.text === r.badge.text,
      badgeOut: false,
      spotN,
      spotIn:
        !!prev &&
        drawsSpot(prev.s, prev.r) &&
        drawsSpot(scene, r) &&
        prev.r.spotlight!.badge === r.spotlight!.badge &&
        prev.r.spotlight!.total === r.spotlight!.total,
      spotOut: false,
      bar: carriedBar,
      barIn: false,
      barOut: false,
    };
    // State at the end of this scene, for the ones after it.
    if (r.tile) lastTile.set(r.tile.label, tileEvents(r.tile, tileFrom, 30, 1).final);
    const items = r.spotlight?.items ?? [];
    if (items.length) spotN = items[items.length - 1].n;
    const marks = (applied: boolean) =>
      optionStamps(r).map((st) => ({ option: st.option!, text: st.text, tone: st.tone, strike: st.strike, frame: applied ? -1e6 : 0 }));
    if (r.guess === null) bar = undefined;
    else if (r.guess) bar = r.guess.persist === false || !boxed(scene) ? undefined : { options: r.guess.options, marks: marks(true) };
    else if (bar && boxed(scene)) bar = { options: bar.options, marks: [...bar.marks, ...marks(true)] };
    return c;
  });
  // A part carried into the next scene is drawn there, so this scene doesn't fade it out.
  out.forEach((c, i) => {
    const n = out[i + 1];
    if (!n) return;
    c.tileOut = n.tileIn;
    c.counterOut = n.counterIn;
    c.badgeOut = n.badgeIn;
    c.spotOut = n.spotIn;
    const endsWithBar = boxed(scenes[i]) && (c.reserved.guess ? c.reserved.guess.persist !== false : !!c.bar && c.reserved.guess !== null);
    n.barIn = endsWithBar && !!n.bar;
    c.barOut = n.barIn;
  });
  return out;
};

/**
 * Lay scenes out on the timeline. A scene whose swoosh cues are closer than
 * brand.audio.minGapMs.swoosh is slowed down (up to brand.audio.maxStretch x) so movements
 * get room to breathe; any swooshes still too close are merged by `dedupe`.
 */
export const planScenes = (spec: Spec, fps: number): PlannedScene[] => {
  const codeBlocks = spec.code_blocks ?? [];
  const pitches = linePitches(spec.scenes ?? []);
  const target = minGapFrames("swoosh", fps);
  const scenes = spec.scenes ?? [];
  const carries = planCarry(scenes);
  const music = musicFor(spec);
  // With synced music, scenes start on whole beats and steps snap to eighth notes.
  const beat = music?.sync ? beatFrames(music.bpm, fps) : 0;
  let from = 0;
  let beatsSoFar = 0;
  return scenes.map((scene, i) => {
    const links = sceneLinks(scenes, i);
    const carry = carries[i];
    const base = sceneFrames(scene, fps);
    const lengthFor = (frames: number) => {
      if (!beat) return { d: frames, beats: 0 };
      const beats = Math.max(1, Math.round(frames / beat));
      return { d: Math.round((beatsSoFar + beats) * beat) - Math.round(beatsSoFar * beat), beats };
    };
    const grid: Grid | undefined = beat ? { offset: from, step: beat / 2 } : undefined;
    let { d, beats } = lengthFor(base);
    let cues = sceneCues(scene, i, links, carry, codeBlocks, pitches, fps, d, grid);
    let stretched = false;
    for (let k = 1.05; k <= brand.audio.maxStretch + 1e-9 && tightestGap(cues, "swoosh") < target; k += 0.05) {
      ({ d, beats } = lengthFor(Math.round(base * k)));
      cues = sceneCues(scene, i, links, carry, codeBlocks, pitches, fps, d, grid);
      stretched = true;
    }
    const next = carries[i + 1];
    const tail = next && next.reserved.transition !== "cut" ? XFADE : 0;
    const planned = { scene, from, durationInFrames: d, cues, links, grid, stretched, carry, tail };
    from += d;
    beatsSoFar += beats;
    return planned;
  });
};

export const calculateSpecMetadata =
  (orientation: Orientation): CalculateMetadataFunction<Spec> =>
  ({ props }) => {
    const L = orientation === "portrait" ? layout.reel : layout.landscape;
    const total = planScenes(props, L.fps).reduce((a, p) => a + p.durationInFrames, 0);
    return { durationInFrames: Math.max(1, total), fps: L.fps, width: L.width, height: L.height };
  };

// ---------- layout: every rect is derived from brand.layout ----------
interface SceneRects {
  full: Rect;
  title: Rect;
  anim: Rect;
  code: Rect | null;
  /** Anim rect when there is no code panel. */
  animNoCode: Rect;
  /** Rect for a CodePanel that is the scene's main component. */
  codeMain: Rect;
}

const rects = (o: Orientation): SceneRects => {
  if (o === "portrait") {
    const L = layout.reel;
    const m = L.margin;
    const [t0, t1] = L.titleZone;
    const [a0, a1] = L.animZone;
    const [c0, c1] = L.codeZone;
    const top = 150; // clears the watermark row
    const inner = L.width - m * 2;
    return {
      full: { x: m, y: top, w: inner, h: L.height - L.safeBottom - top },
      title: { x: m, y: Math.max(t0, top - 20), w: inner, h: t1 - Math.max(t0, top - 20) },
      anim: { x: m, y: a0 + 20, w: inner, h: a1 - a0 - 40 },
      code: { x: m, y: c0, w: L.width - m - L.safeRight, h: c1 - c0 },
      animNoCode: { x: m, y: a0 + 20, w: inner, h: c1 - a0 - 20 },
      codeMain: { x: m, y: a0 + 20, w: L.width - m - L.safeRight, h: c1 - a0 - 20 },
    };
  }
  const L = layout.landscape;
  const m = L.margin;
  const [t0, t1] = L.titleZone;
  const [c0, c1] = L.contentZone;
  const inner = L.width - m - L.safeRight;
  const gap = 48;
  const codeW = Math.round(inner * L.codeSplit);
  return {
    full: { x: m, y: 110, w: inner, h: L.height - L.safeBottom - 110 },
    title: { x: m, y: t0 + 40, w: inner - 360, h: t1 - t0 - 40 },
    anim: { x: m, y: c0, w: inner - codeW - gap, h: c1 - c0 },
    code: { x: m + inner - codeW, y: c0, w: codeW, h: c1 - c0 },
    animNoCode: { x: m, y: c0, w: inner, h: c1 - c0 },
    codeMain: { x: m, y: c0, w: inner, h: c1 - c0 },
  };
};

// ---------- chrome ----------
/** Height the fixed series label takes; the title and component move down by this much. */
const LABEL_H = 72;

const withLabel = (R: ReturnType<typeof rects>): ReturnType<typeof rects> => {
  const down = (r: Rect): Rect => ({ ...r, y: r.y + LABEL_H });
  const squeeze = (r: Rect): Rect => ({ ...r, y: r.y + LABEL_H, h: r.h - LABEL_H });
  return { ...R, title: down(R.title), full: squeeze(R.full), anim: squeeze(R.anim), animNoCode: squeeze(R.animNoCode), codeMain: squeeze(R.codeMain) };
};

/** Fixed chip naming the series, readable from frame 0 and unchanged for the whole video. */
const SeriesLabel: React.FC<{ text: string; o: Orientation }> = ({ text, o }) => (
  <div style={{ position: "absolute", top: o === "portrait" ? 138 : 40, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div
      style={{
        backgroundColor: colors.accent,
        color: colors.background,
        borderRadius: brand.radius.chip,
        padding: "10px 28px",
        fontFamily: fonts.heading,
        fontWeight: 800,
        fontSize: 30,
        letterSpacing: 1,
        textTransform: "uppercase",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  </div>
);
const Background: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: colors.background }}>
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(${alpha(colors.border, 0.22)} 2px, transparent 2px), linear-gradient(90deg, ${alpha(
          colors.border,
          0.22,
        )} 2px, transparent 2px)`,
        backgroundSize: "72px 72px",
        maskImage: "radial-gradient(ellipse at 50% 35%, black 10%, transparent 75%)",
        WebkitMaskImage: "radial-gradient(ellipse at 50% 35%, black 10%, transparent 75%)",
      }}
    />
    <AbsoluteFill
      style={{ background: `radial-gradient(circle at 50% 0%, ${alpha(colors.primary, 0.55)} 0%, transparent 55%)` }}
    />
  </AbsoluteFill>
);

const Watermark: React.FC<{ o: Orientation }> = ({ o }) => {
  // Kept small and light (brand.watermarkStyle): Instagram's ranking docs say watermarked reels
  // can be shown less, so the handle stays present but unobtrusive.
  const w = brand.watermarkStyle;
  const right = o === "portrait" ? layout.reel.safeRight : layout.landscape.safeRight;
  const top = o === "portrait" ? 64 : 48;
  return (
    <div
      style={{
        position: "absolute",
        top,
        right,
        display: "flex",
        alignItems: "center",
        gap: 9,
        fontFamily: fonts.heading,
        fontWeight: w.fontWeight,
        fontSize: o === "portrait" ? w.fontSizeReel : w.fontSizeLandscape,
        letterSpacing: 0.5,
        color: alpha(colors.text, w.opacity),
        zIndex: 10,
      }}
    >
      <div style={{ width: w.dotSize, height: w.dotSize, borderRadius: 3, background: alpha(colors.accent, w.opacity + 0.2) }} />
      {brand.watermark}
    </div>
  );
};

const GridCtx = React.createContext<Grid | undefined>(undefined);

const Box: React.FC<{
  r: Rect;
  o: Orientation;
  durationInFrames: number;
  /** `startAt` in frames: the component's clock runs this far ahead (it sees a longer scene). */
  startAt?: number;
  /** This scene continues the previous one (same data / graph): components skip entrances. */
  continued?: boolean;
  children: React.ReactNode;
}> = ({ r, o, durationInFrames, startAt = 0, continued, children }) => {
  const grid = offsetGrid(React.useContext(GridCtx), startAt);
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }}>
      <SceneProvider
        value={{
          width: r.w,
          height: r.h,
          orientation: o,
          durationInFrames: durationInFrames + startAt,
          grid,
          continued,
          ...(startAt ? { frameOffset: startAt } : {}),
        }}
      >
        {children}
      </SceneProvider>
    </div>
  );
};

/** Title-zone typography: sizes, and the height the block needs at those sizes. */
const titleMetrics = (text: string[], r: Rect, o: Orientation, availableH: number) => {
  const [title = "", ...rest] = text;
  const lines = rest.slice(0, 3);
  const portrait = o === "portrait";
  const lineFs0 = (portrait ? [38, 34, 30] : [32, 30, 28])[Math.max(0, lines.length - 1)];
  // Montserrat Black averages ~0.66em per glyph; shrink long titles to one line where possible.
  const maxFs = (portrait ? 80 : 66) - (lines.length >= 2 ? 12 : 0);
  const titleFs0 = Math.max(portrait ? 54 : 46, Math.min(maxFs, r.w / Math.max(1, Math.max(...title.split("\n").map((l) => l.length)) * 0.66)));
  const rows = (t: string, fs: number, glyph: number) => Math.max(1, Math.ceil((t.length * glyph * fs) / r.w));
  const heightAt = (k: number) =>
    title.split("\n").reduce((n, l) => n + rows(l, titleFs0 * k, 0.66), 0) * titleFs0 * k * 1.08 +
    lines.reduce((acc, l, i) => acc + (i === 0 ? 16 : 6) + rows(l, lineFs0 * k, 0.55) * lineFs0 * k * 1.25, 0);
  // Shrink only if the block still doesn't fit the (possibly enlarged) zone; never below ~85%.
  let fit = 1;
  while (fit > 0.86 && heightAt(fit) > availableH - 8) fit -= 0.02;
  return { title, lines, titleFs: titleFs0 * fit, lineFs: lineFs0 * fit, needed: heightAt(1) + 8 };
};

/**
 * Zoned layouts: if the title block needs more height than the title zone, grow the zone and push
 * the component (and code panel) down by the same amount, up to a cap, instead of overlapping.
 */
const MAX_TITLE_GROW = { portrait: 140, landscape: 200 } as const;
const growForTitle = (R: ReturnType<typeof rects>, text: string[], o: Orientation) => {
  const need = titleMetrics(text, R.title, o, Infinity).needed;
  const grow = Math.max(0, Math.min(MAX_TITLE_GROW[o], need - R.title.h));
  if (!grow) return R;
  const shift = (r: Rect): Rect => ({ ...r, y: r.y + grow, h: r.h - grow });
  return {
    ...R,
    title: { ...R.title, h: R.title.h + grow },
    anim: shift(R.anim),
    code: R.code ? shift(R.code) : R.code,
    animNoCode: shift(R.animNoCode),
    codeMain: shift(R.codeMain),
  };
};

const SceneTitle: React.FC<{
  r: Rect;
  o: Orientation;
  text: string[];
  instant?: boolean;
  /** Reveal frame per supporting line (`lineAt`); undefined = the default stagger. */
  lineFrames?: (number | undefined)[];
}> = ({ r, o, text, instant, lineFrames }) => {
  // The opening scene's header is fully drawn on frame 0: that frame is the feed cover and the hook.
  const raw = useCurrentFrame();
  const frame = raw + (instant ? 30 : 0);
  // Every on_screen_text line is fact-checked as on-screen copy, so all of them are drawn:
  // [0] is the title, [1..3] are supporting lines (definition, caveat) in decreasing emphasis.
  const { title, lines, titleFs, lineFs } = titleMetrics(text, r, o, r.h);
  if (!title) return null;
  const portrait = o === "portrait";
  const lineP = (i: number) => {
    const at = lineFrames?.[i];
    if (at === undefined) return progress(frame, 5 + i * 4, 12);
    return at <= 0 ? 1 : progress(raw, at, 10);
  };
  return (
    <div
      style={{
        position: "absolute",
        left: r.x,
        top: r.y,
        width: r.w,
        height: r.h,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: portrait ? "center" : "flex-start",
        textAlign: portrait ? "center" : "left",
      }}
    >
      <div
        style={{
          fontFamily: fonts.heading,
          fontWeight: 900,
          fontSize: titleFs,
          whiteSpace: "pre-line",
          lineHeight: 1.08,
          color: colors.text,
          letterSpacing: -0.5,
          ...enter(progress(frame, 0, 12), 24),
        }}
      >
        {title}
      </div>
      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            marginTop: i === 0 ? 16 : 6,
            fontFamily: fonts.body,
            fontWeight: i === 0 ? 600 : 500,
            fontSize: lineFs,
            lineHeight: 1.25,
            color: colors.textMuted,
            ...enter(lineP(i), 16),
          }}
        >
          {line}
        </div>
      ))}
    </div>
  );
};

/** Scene with no component: show on_screen_text as big centred lines. */
const TextOnly: React.FC<{ text: string[] }> = ({ text }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", gap: 24 }}>
      {text.map((t, i) => (
        <div
          key={i}
          style={{
            fontFamily: fonts.heading,
            fontWeight: i === 0 ? 900 : 600,
            fontSize: i === 0 ? 80 : 44,
            color: i === 0 ? colors.text : colors.textMuted,
            ...enter(progress(frame, i * 5, 12), 24),
          }}
        >
          {t}
        </div>
      ))}
    </AbsoluteFill>
  );
};

// ---------- scene ----------
/** Separate reserved keys (`codeHighlight`, `sfx`, `transition`, overlays…) from the component's own props. */
const splitProps = (scene: Scene) => {
  const { reserved, props } = splitScene(scene);
  return { ...reserved, codeHighlight: reserved.codeHighlight as CodeHighlight | undefined, reserved, props };
};

/**
 * Whoosh only on a real change of view: not on the first scene, not when the same table carries
 * on, and not into the EndCard (its outro already marks the moment). `props.transition` overrides;
 * `"cut"` is a hard cut with no whoosh.
 */
const wantsWhoosh = (scene: Scene, index: number, links: Links): boolean => {
  const { transition } = splitProps(scene);
  if (transition) return transition === "whoosh";
  return index > 0 && !links.prevSameData && scene.component !== "EndCard";
};

// ---------- geometry (all rects derived from brand.layout) ----------
/** Extra top inset for the landscape title when the top-left chip row is shown. */
const ROW_INSET = 52;
/** Space between a fullBleed component and its lower third. */
const LOWER_GAP = { portrait: 28, landscape: 20 } as const;
const TILE_GAP = 32;

interface Geo {
  boxed: boolean;
  full: Rect;
  title: Rect | null;
  /** fullBleed: the band the title draws into as a lower third (below `anim`, never over it). */
  lower: Rect | null;
  anim: Rect;
  code: Rect | null;
  tile: Rect | null;
  tileCentre: boolean;
  spot: Rect | null;
  /** What the camera moves: the anim box plus a right-hand tile. */
  content: Rect;
  /** Title text after spotlight lines are taken out, with each kept line's reveal frame. */
  text: string[];
  textLineFrames: (number | undefined)[];
}

const union = (a: Rect, b: Rect): Rect => {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
};

/** on_screen_text minus the lines a spotlight draws, keeping each line's `lineAt` frame. */
const titleText = (scene: Scene, r: Reserved, fps: number, d: number, grid?: Grid) => {
  const text = scene.on_screen_text ?? [];
  const lf = lineFrames(r, Math.max(0, text.length - 1), fps, d, grid);
  const spot = new Set((r.spotlight?.items ?? []).map(spotlightLine));
  const kept = text.map((t, i) => ({ t, at: i > 0 ? lf[i - 1] : undefined })).filter((e) => !spot.has(e.t));
  return { text: kept.map((e) => e.t), textLineFrames: kept.slice(1).map((e) => e.at) };
};

const geometry = (scene: Scene, r: Reserved, o: Orientation, hasCode: boolean, fps: number, d: number, grid?: Grid, labelled?: boolean): Geo => {
  const base = labelled ? withLabel(rects(o)) : rects(o);
  const { text, textLineFrames } = titleText(scene, r, fps, d, grid);
  const isBoxed = boxed(scene);
  if (!isBoxed) {
    return { boxed: false, full: base.full, title: null, lower: null, anim: base.full, code: null, tile: null, tileCentre: false, spot: null, content: base.full, text, textLineFrames };
  }
  const portrait = o === "portrait";
  const isCodeMain = scene.component === "CodePanel";
  const withCode = hasCode && !isCodeMain;
  let R = base;
  if (!portrait && (r.badge || r.counter || r.spotlight)) R = { ...R, title: { ...R.title, y: R.title.y + ROW_INSET, h: R.title.h - ROW_INSET } };
  const lay = r.layout ?? "standard";
  if (lay !== "fullBleed") R = growForTitle(R, text, o);
  let title: Rect | null = R.title;
  let anim: Rect = isCodeMain ? R.codeMain : withCode && R.code ? R.anim : R.animNoCode;
  let code: Rect | null = withCode ? R.code : null;
  if (lay === "codeTop" && withCode && R.code) {
    if (portrait) {
      const top = R.anim.y;
      const bottom = R.code.y + R.code.h;
      code = { ...R.code, y: top };
      anim = { ...R.anim, y: top + R.code.h + 24, h: bottom - (top + R.code.h + 24) };
    } else {
      const top = R.animNoCode.y;
      const H = R.animNoCode.h;
      const ch = Math.round(H * 0.34);
      code = { ...R.animNoCode, h: ch };
      anim = { ...R.animNoCode, y: top + ch + 24, h: H - ch - 24 };
    }
  } else if (lay === "fullBleed") {
    title = null;
    const F = base.full;
    anim = F;
    if (withCode && base.code) {
      if (portrait) {
        code = base.code;
        anim = { ...F, h: base.code.y - 24 - F.y };
      } else {
        code = { ...base.code, y: F.y, h: F.h };
        anim = { ...F, w: F.w - base.code.w - 48 };
      }
    }
  }
  let spot: Rect | null = null;
  if (r.spotlight) {
    const sh = portrait ? 380 : 230;
    spot = { ...anim, y: anim.y + anim.h - sh, h: sh };
    anim = { ...anim, h: anim.h - sh - 24 };
  }
  // fullBleed: the lower third gets its own band at the bottom (above a spotlight), and the
  // component is laid out only in the area above it, so nothing sits under the title text.
  let lower: Rect | null = null;
  if (lay === "fullBleed") {
    const lh = Math.max(lowerThirdLayout(text, anim.w, o).h, r.bandHeight ?? 0);
    if (lh > 0) {
      lower = { ...anim, y: anim.y + anim.h - lh, h: lh };
      anim = { ...anim, h: anim.h - lh - LOWER_GAP[o] };
    }
  }
  let tile: Rect | null = null;
  let tileCentre = false;
  let content = anim;
  if (r.tile) {
    const pos = r.tile.position ?? (withCode ? "topRight" : "right");
    const contentW = portrait ? anim.w : R.animNoCode.w;
    const tw = Math.max(220, Math.round(contentW * (portrait ? 0.27 : 0.2)));
    if (pos === "right") {
      anim = { ...anim, w: anim.w - tw - TILE_GAP };
      tile = { x: anim.x + anim.w + TILE_GAP, y: anim.y, w: tw, h: anim.h };
      tileCentre = true;
      content = union(anim, tile);
    } else {
      // Top-aligned under the watermark; the component still narrows so the tile never covers it.
      anim = { ...anim, w: anim.w - tw - TILE_GAP };
      tile = { x: anim.x + anim.w + TILE_GAP, y: anim.y, w: tw, h: anim.h };
      content = union(anim, tile);
    }
    // Landscape codeTop: the tile takes the full right column, beside the code panel too.
    if (!portrait && lay === "codeTop" && code && code.y < anim.y) {
      code = { ...code, w: anim.w };
      tile = { ...tile, y: code.y, h: anim.y + anim.h - code.y };
      tileCentre = pos === "right";
    }
  }
  return { boxed: true, full: base.full, title, lower, anim, code, tile, tileCentre, spot, content, text, textLineFrames };
};

const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  w: a.w + (b.w - a.w) * t,
  h: a.h + (b.h - a.h) * t,
});
const sameRect = (a: Rect | null, b: Rect | null) =>
  !a || !b || (Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.w - b.w) < 0.5 && Math.abs(a.h - b.h) < 0.5);
const MORPH_FRAMES = 12;

/** code_block index -> line number -> scale degree. */
type LinePitches = Map<number, Map<number, number>>;

/**
 * Give every highlighted code line one pitch for the whole video: the first time a line is
 * highlighted it takes the next note up; whenever it lights up again it replays that note.
 * So a walkthrough climbs the scale, and later scenes "quote" it consistently.
 */
const linePitches = (scenes: Scene[]): LinePitches => {
  const out: LinePitches = new Map();
  for (const scene of scenes) {
    if (scene.code_block === undefined) continue;
    const { codeHighlight, props } = splitProps(scene);
    const steps = (scene.component === "CodePanel" ? (props.steps as CodeStep[] | undefined) : codeHighlight?.steps) ?? [];
    const map = out.get(scene.code_block) ?? new Map<number, number>();
    for (const st of steps) {
      const line = st.lines[0];
      if (line !== undefined && !map.has(line)) map.set(line, map.size);
    }
    out.set(scene.code_block, map);
  }
  return out;
};

const pitchOf =
  (pitches: LinePitches, block: number | undefined) =>
  (step: CodeStep, index: number): number =>
    (block !== undefined ? pitches.get(block)?.get(step.lines[0]) : undefined) ?? index;

/** All sound cues for one scene, in scene-relative frames. */
const sceneCues = (
  scene: Scene,
  index: number,
  links: Links,
  carry: Carry,
  codeBlocks: CodeBlock[],
  pitches: LinePitches,
  fps: number,
  d: number,
  grid?: Grid,
): Cue[] => {
  const { codeHighlight, sfx, props, reserved: r } = splitProps(scene);
  if (sfx === false) return [];
  // `startAt`: the component runs on a clock that is s frames ahead; its earlier cues are dropped.
  const s = startFrames(r, fps);
  const ctx = { fps, durationInFrames: d + s, grid: offsetGrid(grid, s), continued: links.prevSameData };
  const shift = (cs: Cue[]) => (s ? cs.map((c) => ({ ...c, frame: c.frame - s })) : cs);
  const block = scene.code_block !== undefined ? codeBlocks[scene.code_block] : undefined;
  const cues: Cue[] = wantsWhoosh(scene, index, links) ? [{ frame: 0, sound: "whoosh" }] : [];
  const name = scene.component;
  if (name === "CodePanel") {
    const noteOf = pitchOf(pitches, scene.code_block);
    cues.push(...shift(codePanelCues({ ...(block ? { code: block.code } : {}), ...props, noteOf } as never, ctx)));
  } else if (name) {
    cues.push(...shift(cueRegistry[name](props, ctx)));
    if (block && !FULL_FRAME.has(name) && codeHighlight?.steps) {
      cues.push(
        ...codePanelCues(
          { code: block.code, steps: codeHighlight.steps, noteOf: pitchOf(pitches, scene.code_block) },
          { fps, durationInFrames: d, grid },
        ),
      );
    }
  } else {
    cues.push({ frame: 0, sound: "pop" });
  }
  // Overlays (reserved props): same helpers as their visuals.
  if (r.counter && drawsCounter(scene, r)) cues.push(...counterCues(r.counter, fps, d, grid));
  if (boxed(scene)) {
    const { text } = titleText(scene, r, fps, d, grid);
    if (r.lineAt) cues.push(...lineAtCues(r, Math.max(0, text.length - 1), fps, d, grid));
    if (r.tile) cues.push(...tileCues(r.tile, carry.tileFrom, fps, d, grid));
    if (r.spotlight) cues.push(...spotlightCues(r.spotlight, fps, d, grid));
    if (r.guess) cues.push(...guessOverlayCues(r.guess, fps, d, grid));
    if (r.stamps.length) cues.push(...stampCues(r.stamps, fps, d, grid));
    if (r.camera?.length) cues.push(...cameraCues(r.camera, fps, d, grid));
  }
  // Steps timed before the scene starts (at < 0) set an initial state silently.
  return cues.filter((c) => c.frame >= 0 && c.frame < d);
};

/** Code lines highlighted at the end of a scene (last step, or its static activeLines). */
const lastCodeLines = (scene: Scene): number[] | undefined => {
  const h = splitProps(scene).codeHighlight;
  return h?.steps?.length ? h.steps[h.steps.length - 1].lines : h?.activeLines;
};

const SceneView: React.FC<{
  plan: PlannedScene;
  codeBlocks: CodeBlock[];
  o: Orientation;
  fps: number;
  /** Previous planned scene: carries the code highlight, and the rects that continuations morph from. */
  prev?: PlannedScene;
  /** First / last scene of the video. */
  first?: boolean;
  last?: boolean;
  /** The video carries a series label above the title. */
  labelled?: boolean;
}> = ({ plan, codeBlocks, o, fps, prev, first, last, labelled }) => {
  const frame = useCurrentFrame();
  const { scene, durationInFrames, links, grid, carry } = plan;
  const d = durationInFrames;
  const r = carry.reserved;
  const props = carry.props;
  const cut = r.transition === "cut";
  // Fade in over the overlap with the previous scene (drawn underneath); fade out only in this
  // scene's tail, after its slot, while the next scene fades in on top.
  const fadeIn = first || cut ? 1 : interpolate(frame, [0, XFADE], [0, 1], { extrapolateRight: "clamp" });
  const q = Math.min(1, Math.max(0, (frame - d) / Math.max(1, plan.tail)));
  const fadeOut =
    frame >= d
      ? 1 - q * q
      : last && !cut
        ? interpolate(frame, [d - 6, d], [1, 0], { extrapolateLeft: "clamp" })
        : 1;
  // Parts that carry on into the neighbouring scene stay put instead of blinking.
  const fade = (keepIn: boolean, keepOut: boolean) => Math.min(keepIn ? 1 : fadeIn, keepOut ? (frame >= d ? 0 : 1) : fadeOut);
  const opacity = fade(false, false);
  // Text zones (title, lower third, code panel) don't crossfade into each other: the outgoing one
  // is gone by the middle of the overlap and the incoming one fades in over the second half.
  const half = XFADE / 2;
  const textIn = first || cut ? 1 : interpolate(frame, [half, XFADE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textOut =
    frame >= d
      ? interpolate(frame - d, [0, Math.max(1, Math.min(half, plan.tail))], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : fadeOut;
  const textFade = (keepIn: boolean, keepOut: boolean) => Math.min(keepIn ? 1 : textIn, keepOut ? (frame >= d ? 0 : 1) : textOut);
  const textOpacity = textFade(false, false);
  const block = scene.code_block !== undefined ? codeBlocks[scene.code_block] : undefined;
  const G = geometry(scene, r, o, !!block, fps, d, grid, labelled);
  const name = scene.component;
  const margin = o === "portrait" ? layout.reel.margin : layout.landscape.margin;

  // Top-left row: badge, counter, spotlight chip.
  const row: RowParts = {
    badge: r.badge ? { spec: r.badge, opacity: fade(carry.badgeIn, carry.badgeOut) } : undefined,
    counter:
      r.counter && drawsCounter(scene, r)
        ? { spec: r.counter, events: counterEvents(r.counter, fps, d, grid), opacity: fade(carry.counterIn, carry.counterOut) }
        : undefined,
    spot:
      r.spotlight && G.boxed
        ? { spec: r.spotlight, frames: spotlightFrames(r.spotlight, fps, d, grid), carriedN: carry.spotN, opacity: fade(carry.spotIn, carry.spotOut) }
        : undefined,
  };
  const topRow = <TopRow o={o} x={margin} frame={frame} parts={row} />;

  if (!G.boxed) {
    let body: React.ReactNode;
    if (!name) {
      body = (
        <Box r={G.full} o={o} durationInFrames={d}>
          <TextOnly text={scene.on_screen_text} />
        </Box>
      );
    } else {
      const C = registry[name];
      const s = startFrames(r, fps);
      // GuessTimer's question may come from on_screen_text[0].
      const full = name === "GuessTimer" && props.question === undefined ? { ...props, question: scene.on_screen_text[0] } : props;
      body = (
        <Box r={G.full} o={o} durationInFrames={d} startAt={s}>
          <C {...full} />
        </Box>
      );
    }
    return (
      <>
        <AbsoluteFill style={{ opacity }}>{body}</AbsoluteFill>
        {topRow}
      </>
    );
  }

  // Continuations that change layout glide the carried box to its new place.
  const prevGeo =
    prev && (r.layout || prev.carry.reserved.layout || carry.tileIn)
      ? geometry(prev.scene, prev.carry.reserved, o, prev.scene.code_block !== undefined, fps, prev.durationInFrames, prev.grid, labelled)
      : undefined;
  const morphT = progress(frame, 0, MORPH_FRAMES);
  const morph = (keep: boolean, from: Rect | null | undefined, to: Rect): Rect =>
    keep && from && !sameRect(from, to) ? lerpRect(from, to, morphT) : to;
  const layoutMorph = !!(r.layout || prev?.carry.reserved.layout);
  const anim = morph(links.prevSameData && layoutMorph, prevGeo?.anim, G.anim);
  const codeRect = G.code ? morph(links.prevSameCode && layoutMorph, prevGeo?.code, G.code) : null;
  const tileRect = G.tile ? morph(carry.tileIn, prevGeo?.tile, G.tile) : null;
  const content = G.tile ? G.content : anim;

  // A guess bar sits at the top of the anim box: the component yields that space (gliding down
  // while the bar forms, already inset when the bar is carried in).
  const room = barSpace(o) * (r.guess ? progress(frame, guessTiming(r.guess, fps, d, grid).barAt, BAR_FRAMES) : carry.bar ? 1 : 0);
  const compRect: Rect = room ? { ...anim, y: anim.y + room, h: anim.h - room } : anim;
  const animOpacity = fade(links.prevSameData, links.nextSameData);
  const codeOpacity = textFade(links.prevSameCode, links.nextSameCode);
  const s = startFrames(r, fps);
  const timing = r.guess ? guessTiming(r.guess, fps, d, grid) : undefined;
  const dim = guessDim(timing, frame);
  const moves = r.camera?.length ? cameraMoves(r.camera, fps, d, grid) : undefined;
  const cam = cameraTransform(moves, frame, content.w, content.h);
  const rel = (x: Rect): Rect => ({ ...x, x: x.x - content.x, y: x.y - content.y });

  /** Camera wrapper over the content rect: the same transform for every layer inside it. */
  const camera = (children: React.ReactNode, style: React.CSSProperties) =>
    cam ? (
      <div style={{ position: "absolute", left: content.x, top: content.y, width: content.w, height: content.h, overflow: "hidden", ...style }}>
        <div style={{ position: "absolute", inset: 0, transform: cam, transformOrigin: "0 0" }}>{children}</div>
      </div>
    ) : (
      <div style={{ position: "absolute", left: content.x, top: content.y, width: content.w, height: content.h, ...style }}>{children}</div>
    );

  const component =
    name === "CodePanel" ? (
      <CodePanel
        {...({ ...(block ? { code: block.code, lang: block.lang } : {}), ...props } as unknown as React.ComponentProps<typeof CodePanel>)}
      />
    ) : (
      React.createElement(registry[name!], props)
    );

  // Stamps: on a guess-bar option when there is a bar, otherwise in the centre of the box.
  const stampAt = stampFrames(r.stamps, fps, d, grid);
  const hasBar = !!r.guess || !!carry.bar;
  const barMarks: BarMark[] = [];
  const centre: React.ReactNode[] = [];
  const centreCount = r.stamps.filter((st) => !(st.option !== undefined && hasBar) && st.text).length;
  r.stamps.forEach((st, i) => {
    if (st.option !== undefined && hasBar) {
      barMarks.push({ option: st.option, text: st.text, tone: st.tone, strike: st.strike, frame: stampAt[i] });
    } else if (st.text) {
      centre.push(
        <CenterStamp
          key={i}
          rect={compRect}
          o={o}
          frame={frame}
          fps={fps}
          at={stampAt[i]}
          text={st.text}
          tone={st.tone}
          index={centre.length}
          count={centreCount}
        />,
      );
    }
  });
  const tileEv = r.tile ? tileEvents(r.tile, carry.tileFrom, fps, d, grid) : undefined;

  return (
    <AbsoluteFill>
      {G.title ? (
        <div style={{ opacity: textOpacity }}>
          <SceneTitle r={G.title} o={o} text={G.text} instant={first} lineFrames={G.textLineFrames} />
        </div>
      ) : null}
      {camera(
        <div style={{ opacity: dim }}>
          <Box r={rel(compRect)} o={o} durationInFrames={d} startAt={s} continued={links.prevSameData}>
            {component}
          </Box>
        </div>,
        { opacity: animOpacity },
      )}
      {G.tile && tileRect && tileEv ? (
        camera(
          <TileCard
            spec={r.tile!}
            o={o}
            rect={rel(tileRect)}
            frame={frame}
            fps={fps}
            initial={tileEv.initial}
            events={tileEv.events}
            centre={G.tileCentre}
            idle={props.idle !== "none"}
          />,
          { opacity: fade(carry.tileIn, carry.tileOut) },
        )
      ) : null}
      {block && codeRect ? (
        <div style={{ opacity: codeOpacity }}>
          <Box r={codeRect} o={o} durationInFrames={d}>
            <CodePanel
              code={block.code}
              lang={block.lang}
              title={carry.reserved.codeHighlight?.title}
              steps={carry.reserved.codeHighlight?.steps}
              activeLines={carry.reserved.codeHighlight?.activeLines}
              initialLines={links.prevSameCode && prev ? lastCodeLines(prev.scene) : undefined}
            />
          </Box>
        </div>
      ) : null}
      {G.lower ? (
        <div style={{ opacity: textOpacity }}>
          <LowerThird rect={G.lower} o={o} frame={frame} text={G.text} lineFrames={G.textLineFrames} instant={first} />
        </div>
      ) : null}
      {r.spotlight && G.spot ? (
        <div style={{ opacity }}>
          <Spotlight spec={r.spotlight} frames={spotlightFrames(r.spotlight, fps, d, grid)} rect={G.spot} o={o} frame={frame} fps={fps} />
        </div>
      ) : null}
      {centre.length ? <div style={{ opacity }}>{centre}</div> : null}
      {hasBar ? (
        <GuessLayer
          rect={anim}
          o={o}
          frame={frame}
          fps={fps}
          guess={r.guess ?? undefined}
          timing={timing}
          carried={carry.bar}
          marks={barMarks}
          opacity={r.guess ? opacity : fade(carry.barIn, carry.barOut)}
          barOpacity={r.guess && carry.barOut && frame >= d ? 0 : 1}
        />
      ) : null}
      {topRow}
    </AbsoluteFill>
  );
};

const SpecPlayer: React.FC<{ spec: Spec; o: Orientation }> = ({ spec, o }) => {
  const fps = o === "portrait" ? layout.reel.fps : layout.landscape.fps;
  const plan = planScenes(spec, fps);
  const end = plan.reduce((a, p) => a + p.durationInFrames, 0);
  const allCues = plan.flatMap((p) => p.cues.map((c) => ({ ...c, frame: c.frame + p.from })));
  const finalCues = dedupe(allCues, fps, end);
  const music = musicFor(spec);
  return (
    <AbsoluteFill>
      <Background />
      {plan.map((p, i) => (
        <Sequence
          key={p.scene.id}
          from={p.from}
          durationInFrames={p.durationInFrames + p.tail}
          name={`${p.scene.id} · ${p.scene.component ?? "text"}`}
        >
          <GridCtx.Provider value={p.grid}>
            <SceneView
              plan={p}
              codeBlocks={spec.code_blocks ?? []}
              o={o}
              fps={fps}
              prev={plan[i - 1]}
              first={i === 0}
              last={i === plan.length - 1}
              labelled={!!spec.label}
            />
          </GridCtx.Provider>
        </Sequence>
      ))}
      <Watermark o={o} />
      {spec.label ? <SeriesLabel text={spec.label} o={o} /> : null}
      <SfxTrack cues={finalCues} fps={fps} />
      {music ? <MusicTrack music={music} cues={finalCues} total={end} fps={fps} /> : null}
    </AbsoluteFill>
  );
};

export const FromSpec: React.FC<Spec> = (spec) => <SpecPlayer spec={spec} o="portrait" />;
export const FromSpecLandscape: React.FC<Spec> = (spec) => <SpecPlayer spec={spec} o="landscape" />;

