// Reserved scene props: keys in `scene.props` that FromSpec handles itself (overlays, layout, clock)
// and strips before the component's own props are passed. Each overlay's timing lives here, in one
// helper used by both its visuals (lib/overlays.tsx) and its cues, so sound and picture cannot drift.
import type { SemanticState } from "../brand";
import { coarseGrid, Grid, snapToGrid, stepStarts } from "./anim";
import { guessCues } from "./guess";
import { Cue, noteFor } from "./sfx";
import { STRIKE_FRAMES, strikeCue } from "./strike";
import type { Scene } from "../types";

export type Layout = "standard" | "codeTop" | "fullBleed";
export const LAYOUTS: readonly Layout[] = ["standard", "codeTop", "fullBleed"];
export type Transition = "whoosh" | "none" | "cut";
export type StampTone = "match" | "noMatch" | "active";

export interface BadgeSpec {
  text: string;
  tone?: SemanticState;
}
export interface CounterSpec {
  value: number;
  total: number;
  steps?: { at: number; value: number }[];
}
export interface TileStep {
  at?: number;
  value: number | string;
  tone?: SemanticState;
  strike?: boolean;
  note?: string;
}
export interface TileSpec {
  label: string;
  steps: TileStep[];
  position?: "right" | "topRight";
}
export interface SpotlightItem {
  at?: number;
  n: number;
  term: string;
  def: string;
  note?: string;
}
export interface SpotlightSpec {
  total: number;
  badge?: string;
  items: SpotlightItem[];
}
export interface GuessSpec {
  at: number;
  seconds?: number;
  prompt?: string;
  options: string[];
  /** Keep the guess bar in later scenes (default true) until a scene sets `guess: null`. */
  persist?: boolean;
  /** Draw the prompt as a speech bubble with this speaker chip (e.g. "Interviewer"). */
  speaker?: string;
  /** Where the bubble's tail points: the option row (default) or option n (0-based). */
  pointAt?: "options" | number;
}
export interface StampSpec {
  text?: string;
  tone?: StampTone;
  at: number;
  /** Guess-bar option (0-based) the stamp lands on. */
  option?: number;
  /** Strike through that option instead of stamping it. */
  strike?: boolean;
}
export interface CameraKey {
  at: number;
  to: { x?: number; y?: number; scale?: number };
  dur?: number;
}

export interface Reserved {
  codeHighlight?: { steps?: { lines: number[]; note?: string; at?: number }[]; activeLines?: number[]; title?: string };
  sfx?: boolean;
  transition?: Transition;
  badge?: BadgeSpec;
  counter?: CounterSpec;
  tile?: TileSpec;
  spotlight?: SpotlightSpec;
  /** `null` clears a carried guess bar. */
  guess?: GuessSpec | null;
  stamps: StampSpec[];
  camera?: CameraKey[];
  lineAt?: number[];
  layout?: Layout;
  /** fullBleed: minimum lower-third band height (px), so scenes with different text share one component box (loops line up). */
  bandHeight?: number;
  startAt: number;
}

/**
 * Components that use one of the reserved names for a prop of their own. For these the key is
 * passed through to the component instead of being treated as an overlay.
 */
const OWN_PROPS: Record<string, string[]> = {
  Comparison: ["stamp"],
  StrikeSwap: ["stamp"],
};

/** Split a scene's props into the reserved keys and the component's own props. */
export const splitScene = (scene: Scene): { reserved: Reserved; props: Record<string, unknown> } => {
  const all = { ...(scene.props ?? {}) } as Record<string, unknown>;
  const own = new Set(OWN_PROPS[scene.component ?? ""] ?? []);
  const take = <T>(key: string, ok: (v: unknown) => boolean = () => true): T | undefined => {
    if (!(key in all) || own.has(key) || !ok(all[key])) return undefined;
    const v = all[key];
    delete all[key];
    return v as T;
  };
  const badgeRaw = take<string | BadgeSpec>("badge", (v) => typeof v === "string" || (!!v && typeof v === "object"));
  const stampRaw = take<StampSpec | StampSpec[]>("stamp", (v) => !!v && typeof v === "object");
  const guessRaw = take<GuessSpec | null>("guess");
  const reserved: Reserved = {
    codeHighlight: take("codeHighlight"),
    sfx: take("sfx"),
    transition: take("transition"),
    badge: typeof badgeRaw === "string" ? { text: badgeRaw } : badgeRaw,
    counter: take("counter"),
    tile: take("tile"),
    spotlight: take("spotlight"),
    guess: guessRaw,
    stamps: stampRaw ? (Array.isArray(stampRaw) ? stampRaw : [stampRaw]) : [],
    camera: take("camera"),
    lineAt: take("lineAt"),
    // `layout` is only reserved for the scene layouts; other values belong to the component.
    layout: take("layout", (v) => LAYOUTS.includes(v as Layout)),
    bandHeight: take<number>("bandHeight", (v) => typeof v === "number"),
    startAt: take<number>("startAt") ?? 0,
  };
  return { reserved, props: all };
};

/** Names of the new (v2) reserved props a scene uses, for the timeline tool. */
export const overlayNames = (r: Reserved): string[] =>
  (
    [
      ["badge", r.badge],
      ["counter", r.counter],
      ["tile", r.tile],
      ["spotlight", r.spotlight],
      ["guess", r.guess !== undefined ? true : undefined],
      ["stamp", r.stamps.length ? true : undefined],
      ["camera", r.camera],
      ["lineAt", r.lineAt],
      ["layout", r.layout],
      ["bandHeight", r.bandHeight],
      ["startAt", r.startAt || undefined],
    ] as [string, unknown][]
  )
    .filter(([, v]) => v !== undefined)
    .map(([k]) => k);

// ---------- clock offset (`startAt`) ----------
/** Frames the component's clock is ahead of the scene's. */
export const startFrames = (r: Reserved, fps: number) => Math.max(0, Math.round((r.startAt ?? 0) * fps));

/** Same beat grid, expressed in the component's (offset) clock. */
export const offsetGrid = (grid: Grid | undefined, offset: number): Grid | undefined =>
  grid && offset ? { offset: grid.offset - offset, step: grid.step } : grid;

// ---------- supporting lines (`lineAt`) ----------
/** Reveal frame of each supporting line on_screen_text[1..] (undefined = default stagger). */
export const lineFrames = (r: Reserved, count: number, fps: number, d: number, grid?: Grid): (number | undefined)[] => {
  if (!r.lineAt) return Array(count).fill(undefined);
  const timed = r.lineAt.slice(0, count).map((at) => ({ at }));
  const frames = snapToGrid(stepStarts(timed, fps, d, 0, 0).map((f) => f), grid, d);
  return Array.from({ length: count }, (_, i) => frames[i]);
};
export const lineAtCues = (r: Reserved, count: number, fps: number, d: number, grid?: Grid): Cue[] =>
  lineFrames(r, count, fps, d, grid)
    .filter((f): f is number => f !== undefined && f > 0)
    .map((frame) => ({ frame, sound: "pop" as const }));

// ---------- counter ----------
export const COUNT_FRAMES = 10;
export interface CounterEvent {
  frame: number;
  from: number;
  to: number;
}
export const counterEvents = (c: CounterSpec, fps: number, d: number, grid?: Grid): CounterEvent[] => {
  const steps = c.steps ?? [];
  const frames = stepStarts(steps, fps, d, 0.5, 1.2, grid);
  let v = c.value;
  return steps.map((s, i) => {
    const e = { frame: frames[i], from: v, to: s.value };
    v = s.value;
    return e;
  });
};
export const counterCues = (c: CounterSpec, fps: number, d: number, grid?: Grid): Cue[] =>
  counterEvents(c, fps, d, grid)
    .filter((e) => e.frame >= 0 && e.to !== e.from)
    .map((e) => ({ frame: e.frame, sound: "tick" as const }));

// ---------- tile ----------
export const ROLL_FRAMES = 8;
export interface TileState {
  value: number | string;
  tone?: SemanticState;
  note?: string;
}
export interface TileEvent {
  /** Step start. */
  frame: number;
  /** Strike line starts (only when the step strikes the old value). */
  strikeAt?: number;
  /** Odometer roll starts (only when the value changes). */
  rollAt?: number;
  /** Note chip pops (only when the note changes). */
  noteAt?: number;
  before: TileState;
  after: TileState;
}
/**
 * Tile steps as events. Before the first step the tile shows the value carried from an earlier
 * scene with the same label, or (with nothing to carry) the first step's value from frame 0.
 */
export const tileEvents = (t: TileSpec, carried: TileState | undefined, fps: number, d: number, grid?: Grid) => {
  const steps = t.steps ?? [];
  const frames = stepStarts(steps, fps, d, 0.5, 1.2, grid);
  const initial: TileState = carried ?? (steps[0] ? { value: steps[0].value, tone: steps[0].tone, note: steps[0].note } : { value: "" });
  let s = initial;
  const events: TileEvent[] = steps.map((st, i) => {
    const f = frames[i];
    const after: TileState = { value: st.value, tone: st.tone ?? s.tone, note: st.note ?? s.note };
    const changes = String(after.value) !== String(s.value);
    const strikeAt = changes && st.strike ? f : undefined;
    const rollAt = changes ? f + (strikeAt !== undefined ? STRIKE_FRAMES + 3 : 0) : undefined;
    const noteAt = st.note && st.note !== s.note ? (rollAt ?? f) + (rollAt !== undefined ? ROLL_FRAMES : 0) : undefined;
    const e = { frame: f, strikeAt, rollAt, noteAt, before: s, after };
    s = after;
    return e;
  });
  return { initial, events, final: s };
};
export const tileCues = (t: TileSpec, carried: TileState | undefined, fps: number, d: number, grid?: Grid): Cue[] => {
  const out: Cue[] = [];
  for (const e of tileEvents(t, carried, fps, d, grid).events) {
    if (e.frame < 0) continue;
    if (e.strikeAt !== undefined) out.push(strikeCue(e.strikeAt));
    if (e.rollAt !== undefined) out.push({ frame: e.rollAt, sound: e.after.tone === "match" ? "ding" : "tick" });
    else if (e.after.tone !== e.before.tone && e.after.tone === "match") out.push({ frame: e.frame, sound: "ding" });
    if (e.noteAt !== undefined) out.push({ frame: e.noteAt, sound: "pop" });
  }
  return out;
};

// ---------- spotlight ----------
export const SPOT_FRAMES = 8;
/** `"<n>. <term>: <def>"`: the on_screen_text line a spotlight item stands for. */
export const spotlightLine = (it: SpotlightItem) => `${it.n}. ${it.term}: ${it.def}`;
export const spotlightFrames = (s: SpotlightSpec, fps: number, d: number, grid?: Grid) =>
  stepStarts(s.items ?? [], fps, d, 0.3, 1.2, grid);
export const spotlightCues = (s: SpotlightSpec, fps: number, d: number, grid?: Grid): Cue[] => {
  const frames = spotlightFrames(s, fps, d, grid);
  return (s.items ?? []).flatMap((it, i) =>
    frames[i] < 0 ? [] : [it.n >= s.total ? { frame: frames[i], sound: "ding" as const } : { frame: frames[i], ...noteFor(Math.max(0, it.n - 1)) }],
  );
};

// ---------- guess overlay ----------
/** Frames between the countdown ending ("?") and the options starting to shrink into the bar. */
export const BAR_DELAY = 8;
export const BAR_FRAMES = 12;
export interface GuessTiming {
  start: number;
  end: number;
  seconds: number;
  barAt: number;
}
export const guessTiming = (g: GuessSpec, fps: number, d: number, grid?: Grid): GuessTiming => {
  const seconds = Math.max(1, Math.round(g.seconds ?? 3));
  const start = stepStarts([{ at: g.at }], fps, d, 0, 0, grid)[0];
  const end = start + seconds * fps;
  return { start, end, seconds, barAt: end + BAR_DELAY };
};
export const guessOverlayCues = (g: GuessSpec, fps: number, d: number, grid?: Grid): Cue[] => {
  const t = guessTiming(g, fps, d, grid);
  return guessCues(t.seconds, t.start, fps);
};

// ---------- stamp overlay ----------
export const STAMP_FRAMES = 6;
export const stampFrames = (stamps: StampSpec[], fps: number, d: number, grid?: Grid) =>
  // Stamps are independent moments, so each one snaps on its own (no collision shuffling).
  stamps.map((s) => stepStarts([s], fps, d, 0, 0, grid)[0]);
export const stampSound = (s: StampSpec): Cue["sound"] =>
  s.tone === "match" ? "ding" : s.tone === "active" ? "pop" : "thud";
export const stampCues = (stamps: StampSpec[], fps: number, d: number, grid?: Grid): Cue[] => {
  const frames = stampFrames(stamps, fps, d, grid);
  return stamps.flatMap((s, i) =>
    frames[i] < 0 ? [] : [s.strike ? strikeCue(frames[i]) : { frame: frames[i], sound: stampSound(s) }],
  );
};

// ---------- camera ----------
export interface CameraState {
  x: number;
  y: number;
  scale: number;
}
export const CAMERA_HOME: CameraState = { x: 0.5, y: 0.5, scale: 1 };
export interface CameraMove {
  frame: number;
  dur: number;
  from: CameraState;
  to: CameraState;
}
export const cameraMoves = (keys: CameraKey[], fps: number, d: number, grid?: Grid): CameraMove[] => {
  const frames = stepStarts(keys, fps, d, 0.5, 1.2, coarseGrid(grid, 1));
  let s = CAMERA_HOME;
  return keys.map((k, i) => {
    const to = {
      x: k.to.x ?? s.x,
      y: k.to.y ?? s.y,
      scale: Math.max(1, Math.min(2.5, k.to.scale ?? s.scale)),
    };
    const m = { frame: frames[i], dur: Math.max(1, Math.round((k.dur ?? 0.6) * fps)), from: s, to };
    s = to;
    return m;
  });
};
export const cameraCues = (keys: CameraKey[], fps: number, d: number, grid?: Grid): Cue[] =>
  cameraMoves(keys, fps, d, grid)
    .filter((m) => m.frame >= 0 && (Math.abs(m.to.scale - m.from.scale) > 0.05 || Math.hypot(m.to.x - m.from.x, m.to.y - m.from.y) > 0.05))
    .map((m) => ({ frame: m.frame, sound: "glide" as const, gain: 0.7 }));
