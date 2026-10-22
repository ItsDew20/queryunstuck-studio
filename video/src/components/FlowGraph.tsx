import React from "react";
import { Easing, interpolate } from "remotion";
import { alpha, colors, partitionColor, radius, semantic, type SemanticState } from "../brand";
import { fonts } from "../fonts";
import { linear, pop, progress, snapToGrid, coarseGrid, stepStarts, type Grid, type Timed } from "../lib/anim";
import { mixColor } from "../lib/color";
import { useScene } from "../lib/scene";
import { Strike, STRIKE_FRAMES, strikeCue } from "../lib/strike";
import { useScale } from "../lib/ui";
import { minGapFrames, type Cue, type CueFn } from "../lib/sfx";

export type FlowIcon =
  | "file"
  | "disk"
  | "table"
  | "task"
  | "doc"
  | "chunks"
  | "vector"
  | "index"
  | "question"
  | "model"
  | "answer"
  | "shield"
  | "test";

export interface FlowNode {
  id: string;
  label: string;
  /** Optional second line in muted text. */
  sublabel?: string;
  /** Position of the node centre as a fraction of the box (0..1). */
  x: number;
  y: number;
  /** "active" (accent), "match", "noMatch", "pending" or default surface. */
  tone?: SemanticState;
  /** Small stroke glyph left of the label. */
  icon?: FlowIcon;
  /** "dashed" = off-path or offline. */
  style?: "solid" | "dashed";
  /** In the layout but not drawn until a step `show`s it (or a drop lands on it). */
  hidden?: boolean;
  /** "tile" = dashboard metric tile: small label on top, big value. */
  kind?: "box" | "tile";
  /** Value line under the label (big number for tiles). Steps can roll it. */
  value?: number | string;
}

export interface FlowEdge {
  from: string;
  to: string;
  label?: string;
  /** Number of travelling dots on this edge (default 2, 0 to disable). */
  dots?: number;
  /** Dot / payload colour: partition palette index; default accent. */
  colorIndex?: number;
  /** Labelled chips that travel the edge one after another (instead of dots) and stack in the target. */
  payload?: string[];
  /** Seconds from scene start when this edge draws (overrides the even spread). */
  at?: number;
  style?: "solid" | "dashed";
}

export interface FlowPacket {
  /** Chip text; a dot when omitted. */
  label?: string;
  /** Node ids, following existing edges. With `loop`, it may end on its start node. */
  path: string[];
  colorIndex?: number | "active";
  /** Stop at this edge's midpoint, turn noMatch, show ✕ + label and fade. */
  fail?: { edge: string; label: string };
  /** The last hop returns to the start along an arced return edge. */
  loop?: boolean;
}

export interface FlowStep extends Timed {
  /** Node ids and edge ids ("from>to") to light. */
  light?: string[];
  /** Animated semantic state change per node id. */
  tone?: Record<string, SemanticState>;
  /** Nodes whose label gets struck through (dims to 60%). */
  strike?: string[];
  /** Hidden nodes that slide in from the nearest frame edge. */
  show?: string[];
  /** New node centres (0..1 of the box). */
  move?: Record<string, { x: number; y: number }>;
  packet?: FlowPacket;
  /** Viewport: focus centre (0..1 of the box) and zoom (1-2.5). */
  camera?: { x: number; y: number; zoom: number };
  /** Rounded outline around these nodes with a label chip. */
  bracket?: { nodes: string[]; label: string };
  /** Roll node values. */
  value?: Record<string, number | string>;
  /** Strike these nodes' old values before rolling. */
  strikeValue?: string[];
}

export interface FlowBadge {
  /** Node id or "edge:<index>". */
  target: string;
  text: string;
  tone?: SemanticState | "warning";
  at: number;
}

export interface FlowGraphProps {
  nodes: FlowNode[];
  edges: FlowEdge[];
  /** true: nodes pop in, then edges draw (default). false: drawn at once. "steps": dim until a step lights them. */
  reveal?: boolean | "steps";
  /** Seconds for a dot to cross an edge. Default 1.6. */
  dotSpeed?: number;
  steps?: FlowStep[];
  /** Dim everything except these nodes (and edges touching them); `nodes: null` clears. */
  focus?: Array<{ at: number; nodes: string[] | null }>;
  /** "warning": the whole graph's strokes switch to semantic.noMatch. */
  tone?: "default" | "warning";
  badges?: FlowBadge[];
  /** A labelled block falls from one node onto another (e.g. memory spilling to disk). */
  drops?: Array<{ from: string; to: string; label: string; at: number }>;
}

// ---------- timing (shared by visuals and cues) ----------
export const flowTiming = (
  nodeCount: number,
  edgeCount: number,
  reveal: boolean,
  durationInFrames: number,
  grid?: Grid,
  fps = 30,
) => {
  if (!reveal) return { nodeDelay: () => 0, edgeDelay: () => 0 };
  // Nodes pop in, then edges draw; with synced music every appearance snaps to the beat grid.
  // Edges (each with a swoosh) use beat multiples that respect the swoosh minimum gap.
  const nodes = snapToGrid(
    Array.from({ length: nodeCount }, (_, i) => 4 + i * 6),
    grid,
    durationInFrames,
  );
  const firstEdge = (nodes[nodes.length - 1] ?? 0) + 6;
  const edges = snapToGrid(
    Array.from({ length: edgeCount }, (_, i) => firstEdge + i * 14),
    coarseGrid(grid, minGapFrames("swoosh", fps)),
    durationInFrames,
  );
  return { nodeDelay: (i: number) => nodes[i], edgeDelay: (i: number) => edges[i] };
};

const EDGE_DRAW = 14;
const PULSE = 10;
const TONE_FRAMES = 10;
const MOVE = 12;
const SHOW = 12;
const ROLL = 8;
const CAMERA = 18;
const BRACKET = 14;
const DROP = 15;
const FOCUS = 8;
const CHIP_TRAVEL = 18;

export const edgeId = (e: FlowEdge) => `${e.from}>${e.to}`;

interface Hop {
  from: string;
  to: string;
  start: number;
  end: number;
  /** Arced return edge (loop). */
  arc: boolean;
  /** Packet stops halfway along this hop. */
  fail: boolean;
}

/** Every timed event of a FlowGraph, in scene frames. The component and its cues both read this. */
export const flowPlan = (p: FlowGraphProps, fps: number, durationInFrames: number, grid?: Grid, continued = false) => {
  const { nodes, edges, reveal = true, steps = [], focus = [], badges = [], drops = [] } = p;
  const legacy = reveal === true && !continued;
  const base = flowTiming(nodes.length, edges.length, legacy, durationInFrames, grid, fps);
  const swooshStep = coarseGrid(grid, minGapFrames("swoosh", fps));
  const hop = swooshStep ? swooshStep.step : Math.ceil(minGapFrames("swoosh", fps));
  // Edge draw frames: explicit `at` wins; "steps" mode / continuations start with edges drawn.
  const explicit = edges.map((e) => (e.at !== undefined ? Math.round(e.at * fps) : null));
  const snappedExplicit = snapToGrid(
    explicit.map((f) => f ?? -1),
    swooshStep,
    durationInFrames,
  );
  const edgeDraw = edges.map((_, i) =>
    explicit[i] !== null ? snappedExplicit[i] : legacy ? base.edgeDelay(i) : -EDGE_DRAW - 1,
  );
  const nodeAppear = nodes.map((_, i) => (legacy ? base.nodeDelay(i) : -100));
  const stepAt = stepStarts(steps, fps, durationInFrames, 0.5, 1.2, grid);

  // Payload chips: one after another per edge, with a swoosh-gap between any two departures.
  const chips: Array<{ edge: number; k: number; label: string; depart: number; arrive: number }> = [];
  const wanted = edges.flatMap((e, i) =>
    (e.payload ?? []).map((label, k) => ({ edge: i, k, label, earliest: Math.max(0, edgeDraw[i] + EDGE_DRAW) + k * hop })),
  );
  wanted.sort((a, b) => a.earliest - b.earliest || a.edge - b.edge);
  let lastDepart = -Infinity;
  for (const w of wanted) {
    const depart = Math.max(w.earliest, lastDepart + hop);
    lastDepart = depart;
    chips.push({ edge: w.edge, k: w.k, label: w.label, depart, arrive: depart + CHIP_TRAVEL });
  }

  const packets = steps.map((st, si) => {
    if (!st.packet) return null;
    const pk = st.packet;
    const hops: Hop[] = [];
    let t = stepAt[si];
    for (let k = 0; k + 1 < pk.path.length; k++) {
      const from = pk.path[k];
      const to = pk.path[k + 1];
      const fail = pk.fail?.edge === `${from}>${to}`;
      const arc = !!pk.loop && k === pk.path.length - 2 && to === pk.path[0];
      hops.push({ from, to, start: t, end: t + hop, arc, fail });
      t += hop;
      if (fail) break;
    }
    return { hops, failAt: hops.find((h) => h.fail) ? hops[hops.length - 1].start + Math.round(hop / 2) : null };
  });

  const timed = <T extends { at: number }>(list: T[]) =>
    snapToGrid(
      list.map((x) => Math.round(x.at * fps)),
      grid,
      durationInFrames,
    );
  const focusAt = timed(focus);
  const badgeAt = timed(badges);
  const dropAt = timed(drops);
  return { nodeAppear, edgeDraw, stepAt, chips, packets, focusAt, badgeAt, dropAt, hop, legacy };
};

/** Two FlowGraph scenes with the same nodes (ids + positions) and edges are one continuing view. */
export const flowGraphContinues = (a: FlowGraphProps, b: FlowGraphProps): boolean => {
  if (!a?.nodes || !b?.nodes || !a.edges || !b.edges) return false;
  const nk = (p: FlowGraphProps) => JSON.stringify(p.nodes.map((n) => [n.id, n.x, n.y]));
  const ek = (p: FlowGraphProps) => JSON.stringify(p.edges.map((e) => [e.from, e.to]));
  return nk(a) === nk(b) && ek(a) === ek(b);
};

// ---------- small glyphs ----------
const Glyph: React.FC<{ icon: FlowIcon; size: number; color: string; accent: string }> = ({ icon, size, color, accent }) => {
  const sw = 2.2;
  const common = { fill: "none", stroke: color, strokeWidth: sw, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  let body: React.ReactNode;
  switch (icon) {
    case "file":
    case "doc":
      body = (
        <>
          <path d="M6 3h8l4 4v14H6z" {...common} />
          <path d="M14 3v4h4" {...common} />
          {icon === "doc" ? <path d="M9 12h6M9 15h6M9 18h4" {...common} stroke={accent} /> : null}
        </>
      );
      break;
    case "disk":
      body = (
        <>
          <ellipse cx="12" cy="6" rx="7" ry="3" {...common} />
          <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6" {...common} />
          <path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" {...common} stroke={accent} />
        </>
      );
      break;
    case "table":
      body = (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" {...common} />
          <path d="M3 10h18M9 10v9M15 10v9" {...common} />
          <path d="M3 10h18" {...common} stroke={accent} />
        </>
      );
      break;
    case "task":
      body = (
        <>
          <rect x="3" y="3" width="18" height="18" rx="4" {...common} />
          <path d="M10 8l6 4-6 4z" {...common} stroke={accent} />
        </>
      );
      break;
    case "chunks":
      body = (
        <>
          <rect x="4" y="3" width="16" height="5" rx="1.5" {...common} />
          <rect x="4" y="10" width="16" height="5" rx="1.5" {...common} stroke={accent} />
          <rect x="4" y="17" width="16" height="4" rx="1.5" {...common} />
        </>
      );
      break;
    case "vector":
      body = (
        <>
          <path d="M4 20V4M4 20h16" {...common} />
          <path d="M4 20L17 8" {...common} stroke={accent} />
          <path d="M12 8h5v5" {...common} stroke={accent} />
        </>
      );
      break;
    case "index":
      body = (
        <>
          <circle cx="12" cy="5" r="2.5" {...common} stroke={accent} />
          <circle cx="6" cy="18" r="2.5" {...common} />
          <circle cx="18" cy="18" r="2.5" {...common} />
          <path d="M11 7.3L7 15.7M13 7.3l4 8.4" {...common} />
        </>
      );
      break;
    case "question":
      body = (
        <>
          <circle cx="12" cy="12" r="9" {...common} />
          <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6v.6" {...common} stroke={accent} />
          <circle cx="12" cy="17.5" r="0.6" {...common} stroke={accent} />
        </>
      );
      break;
    case "model":
      body = (
        <>
          <rect x="6" y="6" width="12" height="12" rx="2" {...common} />
          <rect x="9.5" y="9.5" width="5" height="5" rx="1" {...common} stroke={accent} />
          <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" {...common} />
        </>
      );
      break;
    case "answer":
      body = (
        <>
          <path d="M4 5h16v11H10l-5 4v-4H4z" {...common} />
          <path d="M8 9h8M8 12h5" {...common} stroke={accent} />
        </>
      );
      break;
    case "shield":
      body = (
        <>
          <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" {...common} />
          <path d="M8.5 12l2.5 2.5 4.5-5" {...common} stroke={accent} />
        </>
      );
      break;
    case "test":
      body = (
        <>
          <rect x="4" y="3" width="16" height="18" rx="2" {...common} />
          <path d="M8 9l1.5 1.5L12 8M8 15l1.5 1.5L12 14" {...common} stroke={accent} />
          <path d="M14 9.5h3M14 15.5h3" {...common} />
        </>
      );
      break;
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      {body}
    </svg>
  );
};

/** Odometer: the old value slides up and out while the new one slides in from below. */
const Roll: React.FC<{ prev?: string; cur?: string; t: number; strikeP: number; size: number; color: string; font: string; weight: number }> = ({
  prev,
  cur,
  t,
  strikeP,
  size,
  color,
  font,
  weight,
}) => {
  const lh = size * 1.18;
  const cell = (text: string | undefined, y: number, struck: number) => (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: lh, transform: `translateY(${y}px)`, textAlign: "center" }}>
      <span style={{ position: "relative", display: "inline-block" }}>
        {text}
        <Strike progress={struck} thickness={Math.max(3, size * 0.09)} />
      </span>
    </div>
  );
  return (
    <div
      style={{
        position: "relative",
        height: lh,
        lineHeight: `${lh}px`,
        overflow: "hidden",
        fontFamily: font,
        fontWeight: weight,
        fontSize: size,
        color,
        whiteSpace: "nowrap",
        alignSelf: "stretch",
      }}
    >
      {t < 1 ? cell(prev, -t * lh, strikeP) : null}
      {t > 0 ? cell(cur, (1 - t) * lh, 0) : null}
    </div>
  );
};

const fmtValue = (v: number | string | undefined) => (v === undefined ? undefined : String(v));
const ease = (t: number) => Easing.inOut(Easing.cubic)(Math.max(0, Math.min(1, t)));
const lastBefore = <T,>(list: Array<{ frame: number } & T>, frame: number) => {
  let out: ({ frame: number } & T) | undefined;
  let prev: ({ frame: number } & T) | undefined;
  for (const x of list) {
    if (x.frame <= frame) {
      prev = out;
      out = x;
    }
  }
  return { cur: out, prev };
};

export const FlowGraph: React.FC<FlowGraphProps> = (props) => {
  const { nodes, edges, reveal = true, dotSpeed = 1.6, steps = [], focus = [], badges = [], drops = [], tone = "default" } = props;
  const { frame, fps, width, height, durationInFrames, grid, continued } = useScene();
  const s = useScale();
  const nw = 330 * s;
  const nh = 140 * s;
  const pad = { x: nw / 2 + 8, y: nh / 2 + 8 };
  const plan = flowPlan(props, fps, durationInFrames, grid, continued);
  const stepsMode = reveal === "steps";
  const warn = tone === "warning";
  const strokeBase = warn ? semantic.noMatch : colors.border;
  const cycle = Math.round(dotSpeed * fps);

  // ---- per-node event lists (from steps, packets and drops) ----
  type Ev<T> = { frame: number } & T;
  const lightEv = new Map<string, number[]>();
  const toneEv = new Map<string, Array<Ev<{ tone: SemanticState }>>>();
  const strikeEv = new Map<string, number>();
  const showEv = new Map<string, number>();
  const moveEv = new Map<string, Array<Ev<{ x: number; y: number }>>>();
  const valueEv = new Map<string, Array<Ev<{ value: string; strike: boolean }>>>();
  const cameraEv: Array<Ev<{ x: number; y: number; zoom: number }>> = [];
  const brackets: Array<Ev<{ nodes: string[]; label: string }>> = [];
  const push = <T,>(m: Map<string, T[]>, k: string, v: T) => m.set(k, [...(m.get(k) ?? []), v]);
  steps.forEach((st, si) => {
    const f = plan.stepAt[si];
    st.light?.forEach((id) => push(lightEv, id, f));
    Object.entries(st.tone ?? {}).forEach(([id, t]) => push(toneEv, id, { frame: f, tone: t }));
    st.strike?.forEach((id) => (strikeEv.has(id) ? null : strikeEv.set(id, f)));
    st.show?.forEach((id) => (showEv.has(id) ? null : showEv.set(id, f)));
    Object.entries(st.move ?? {}).forEach(([id, xy]) => push(moveEv, id, { frame: f, ...xy }));
    Object.entries(st.value ?? {}).forEach(([id, v]) =>
      push(valueEv, id, { frame: f, value: String(v), strike: !!st.strikeValue?.includes(id) }),
    );
    if (st.camera) cameraEv.push({ frame: f, ...st.camera });
    if (st.bracket) brackets.push({ frame: f, ...st.bracket });
    const pk = plan.packets[si];
    if (pk) {
      pk.hops.forEach((h, k) => {
        if (k === 0) push(lightEv, h.from, h.start);
        push(lightEv, `${h.from}>${h.to}`, h.start);
        if (!h.fail) push(lightEv, h.to, h.end);
      });
    }
  });
  drops.forEach((d, i) => {
    if (!showEv.has(d.to)) showEv.set(d.to, plan.dropAt[i]);
  });

  const litAt = (id: string) => Math.min(...(lightEv.get(id) ?? [Infinity]));
  const lit = (id: string) => {
    if (!stepsMode) return 1;
    const f0 = litAt(id);
    return Number.isFinite(f0) ? progress(frame, f0, 6) : 0;
  };
  const pulse = (id: string) => {
    const evs = (lightEv.get(id) ?? []).filter((f) => f <= frame);
    if (!evs.length) return 1;
    const f0 = evs[evs.length - 1];
    return interpolate(frame, [f0, f0 + PULSE / 2, f0 + PULSE], [1, 1.08, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };
  const toneOf = (n: FlowNode): { color?: string } => {
    const evs = toneEv.get(n.id) ?? [];
    const { cur, prev } = lastBefore(evs, frame);
    const from = prev ? semantic[prev.tone] : n.tone ? semantic[n.tone] : undefined;
    if (!cur) return { color: from };
    const t = progress(frame, cur.frame, TONE_FRAMES);
    return { color: mixColor(from ?? strokeBase, semantic[cur.tone], t) };
  };
  const shown = (n: FlowNode) => (!n.hidden ? 1 : showEv.has(n.id) ? progress(frame, showEv.get(n.id)!, SHOW) : 0);
  const basePos = (n: FlowNode) => {
    let x = n.x;
    let y = n.y;
    for (const m of moveEv.get(n.id) ?? []) {
      const t = progress(frame, m.frame, MOVE);
      x += (m.x - x) * t;
      y += (m.y - y) * t;
    }
    return { x: pad.x + x * (width - pad.x * 2), y: pad.y + y * (height - pad.y * 2) };
  };
  const pos = (n: FlowNode) => {
    const c = basePos(n);
    if (!n.hidden || !showEv.has(n.id)) return c;
    // Slide in from the nearest frame edge (drop targets just fade in).
    if (drops.some((d) => d.to === n.id) && !steps.some((st) => st.show?.includes(n.id))) return c;
    const t = shown(n);
    const dl = c.x;
    const dr = width - c.x;
    const dt = c.y;
    const db = height - c.y;
    const m = Math.min(dl, dr, dt, db);
    const off = (1 - t) * (m + nw);
    if (m === dl) return { x: c.x - off, y: c.y };
    if (m === dr) return { x: c.x + off, y: c.y };
    if (m === dt) return { x: c.x, y: c.y - off };
    return { x: c.x, y: c.y + off };
  };
  const focusFactor = (ids: string[]) => {
    if (!focus.length) return 1;
    const target = (k: number) => {
      if (k < 0) return 1;
      const set = focus[k].nodes;
      return !set || ids.some((id) => set.includes(id)) ? 1 : 0.25;
    };
    let k = -1;
    plan.focusAt.forEach((f, i) => (frame >= f ? (k = i) : null));
    if (k < 0) return 1;
    const t = progress(frame, plan.focusAt[k], FOCUS);
    return target(k - 1) + (target(k) - target(k - 1)) * t;
  };
  const sizeOf = (n: FlowNode) => ({ w: nw, h: n.kind === "tile" ? nh * 1.2 : nh });

  const byId = new Map(nodes.map((n, i) => [n.id, { n, i }]));
  // Payload chips that have arrived inside each node.
  const arrived = new Map<string, string[]>();
  plan.chips.forEach((c) => {
    if (frame >= c.arrive) push(arrived, edges[c.edge].to, c.label);
  });
  const CHIP_H = 50 * s;
  const grow = (id: string) => {
    const k = Math.min(3, (arrived.get(id) ?? []).length);
    if (!k) return 0;
    // Animate the growth with the most recent arrival.
    const last = Math.max(...plan.chips.filter((c) => edges[c.edge].to === id && frame >= c.arrive).map((c) => c.arrive));
    const t = progress(frame, last, 8);
    return (k - 1 + t) * (CHIP_H + 6 * s) + 10 * s;
  };

  // Point where the segment from centre a to b leaves a's rectangle.
  const exitPoint = (a: { x: number; y: number }, b: { x: number; y: number }, w = nw, h = nh) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const tx = dx === 0 ? Infinity : w / 2 / Math.abs(dx);
    const ty = dy === 0 ? Infinity : h / 2 / Math.abs(dy);
    const t = Math.min(tx, ty);
    return { x: a.x + dx * t, y: a.y + dy * t };
  };
  const endpoints = (from: string, to: string) => {
    const A = byId.get(from);
    const B = byId.get(to);
    if (!A || !B) return null;
    const pa = pos(A.n);
    const pb = pos(B.n);
    return { a: exitPoint(pa, pb, sizeOf(A.n).w, sizeOf(A.n).h), b: exitPoint(pb, pa, sizeOf(B.n).w, sizeOf(B.n).h) };
  };
  // Arced return edge for loops: bulges below the straight line between the two nodes.
  const arcPoint = (a: { x: number; y: number }, b: { x: number; y: number }, t: number) => {
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const bulge = Math.max(90 * s, len * 0.35);
    const cx = mx + ((b.y - a.y) / len) * bulge;
    const cy = my - ((b.x - a.x) / len) * bulge;
    const u = 1 - t;
    return { x: u * u * a.x + 2 * u * t * cx + t * t * b.x, y: u * u * a.y + 2 * u * t * cy + t * t * b.y, cx, cy };
  };
  const loopEnds = (from: string, to: string) => {
    const A = byId.get(from);
    const B = byId.get(to);
    if (!A || !B) return null;
    const pa = pos(A.n);
    const pb = pos(B.n);
    // Leave and enter each node on the side facing the arc's control point.
    const { cx, cy } = arcPoint(pa, pb, 0);
    return { a: exitPoint(pa, { x: cx, y: cy }), b: exitPoint(pb, { x: cx, y: cy }) };
  };

  // ---- camera ----
  let cam = { x: 0.5, y: 0.5, zoom: 1 };
  for (const c of cameraEv) {
    const t = ease(linear(frame, c.frame, CAMERA));
    if (frame < c.frame && c.frame >= 0) break;
    cam = { x: cam.x + (c.x - cam.x) * t, y: cam.y + (c.y - cam.y) * t, zoom: cam.zoom + (c.zoom - cam.zoom) * t };
  }
  const camTransform =
    cam.zoom === 1 && cam.x === 0.5 && cam.y === 0.5
      ? undefined
      : `translate(${width / 2 - cam.x * width * cam.zoom}px, ${height / 2 - cam.y * height * cam.zoom}px) scale(${cam.zoom})`;

  const edgeOpacity = (e: FlowEdge) => {
    const A = byId.get(e.from);
    const B = byId.get(e.to);
    const vis = A && B ? Math.min(shown(A.n), shown(B.n)) : 0;
    const l = stepsMode ? 0.35 + 0.65 * lit(edgeId(e)) : 1;
    return vis * l * focusFactor([e.from, e.to]);
  };

  return (
    <div style={{ position: "absolute", inset: 0, overflow: cameraEv.length ? "hidden" : undefined }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "0 0", transform: camTransform }}>
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: steps.length ? "visible" : undefined }}>
          <defs>
            <marker id="qu-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={6} markerHeight={6} orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill={warn ? semantic.noMatch : colors.textMuted} />
            </marker>
          </defs>
          {edges.map((e, i) => {
            const ends = endpoints(e.from, e.to);
            if (!ends) return null;
            const { a, b } = ends;
            const draw = progress(frame, plan.edgeDraw[i], EDGE_DRAW);
            const ex = a.x + (b.x - a.x) * draw;
            const ey = a.y + (b.y - a.y) * draw;
            const nd = e.payload ? 0 : stepsMode && lit(edgeId(e)) < 1 ? 0 : (e.dots ?? 2);
            const dotColor = e.colorIndex !== undefined
              ? semantic.partitionPalette[e.colorIndex % semantic.partitionPalette.length]
              : colors.accent;
            const live = frame - plan.edgeDraw[i] - EDGE_DRAW;
            const op = edgeOpacity(e);
            const stroke = stepsMode && lit(edgeId(e)) < 1 ? mixColor(semantic.pending, strokeBase, lit(edgeId(e))) : strokeBase;
            return (
              <g key={i} opacity={op === 1 ? undefined : op}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={ex}
                  y2={ey}
                  stroke={stroke}
                  strokeWidth={5 * s}
                  strokeDasharray={e.style === "dashed" ? `${14 * s} ${10 * s}` : undefined}
                  markerEnd={draw > 0.98 ? "url(#qu-arrow)" : undefined}
                />
                {live > 0
                  ? Array.from({ length: nd }, (_, k) => {
                      const t = linear(((live + (k * cycle) / nd) % cycle), 0, cycle);
                      return (
                        <circle
                          key={k}
                          cx={a.x + (b.x - a.x) * t}
                          cy={a.y + (b.y - a.y) * t}
                          r={10 * s}
                          fill={dotColor}
                          style={{ filter: `drop-shadow(0 0 ${8 * s}px ${dotColor})` }}
                        />
                      );
                    })
                  : null}
              </g>
            );
          })}
          {/* Arced return edges for looping packets: drawn as the packet travels them, then stay. */}
          {plan.packets.flatMap((pk, si) =>
            (pk?.hops ?? [])
              .filter((h) => h.arc)
              .map((h, k) => {
                const ends = loopEnds(h.from, h.to);
                if (!ends) return null;
                const d = progress(frame, h.start, h.end - h.start);
                if (d <= 0) return null;
                const n = 24;
                const pts = Array.from({ length: Math.max(2, Math.round(n * d)) + 1 }, (_, j) => {
                  const q = arcPoint(ends.a, ends.b, (j / Math.max(2, Math.round(n * d))) * d);
                  return `${q.x},${q.y}`;
                });
                return (
                  <polyline
                    key={`loop-${si}-${k}`}
                    points={pts.join(" ")}
                    fill="none"
                    stroke={colors.accent}
                    strokeWidth={4 * s}
                    strokeDasharray={`${12 * s} ${9 * s}`}
                    markerEnd={d > 0.98 ? "url(#qu-arrow)" : undefined}
                  />
                );
              }),
          )}
          {/* Brackets: rounded outline around a group of nodes, drawn on. */}
          {brackets.map((br, k) => {
            const ns = br.nodes.map((id) => byId.get(id)?.n).filter(Boolean) as FlowNode[];
            if (!ns.length) return null;
            const m = 18 * s;
            const xs = ns.flatMap((n) => [pos(n).x - sizeOf(n).w / 2, pos(n).x + sizeOf(n).w / 2]);
            const ys = ns.flatMap((n) => [pos(n).y - sizeOf(n).h / 2, pos(n).y + sizeOf(n).h / 2 + grow(n.id)]);
            const x0 = Math.min(...xs) - m;
            const y0 = Math.min(...ys) - m;
            const w = Math.max(...xs) + m - x0;
            const h = Math.max(...ys) + m - y0;
            const per = 2 * (w + h);
            const d = progress(frame, br.frame, BRACKET);
            return d > 0 ? (
              <rect
                key={`br-${k}`}
                x={x0}
                y={y0}
                width={w}
                height={h}
                rx={radius.card}
                fill={alpha(colors.accent, 0.05 * d)}
                stroke={colors.accent}
                strokeWidth={4 * s}
                strokeDasharray={per}
                strokeDashoffset={per * (1 - d)}
              />
            ) : null;
          })}
          {/* Edge labels last, with a dark outline, so travelling dots never cover them. */}
          {edges.map((e, i) => {
            const ends = endpoints(e.from, e.to);
            if (!e.label || !ends) return null;
            const { a, b } = ends;
            return (
              <text
                key={`label-${i}`}
                x={(a.x + b.x) / 2}
                y={(a.y + b.y) / 2 - 16 * s}
                textAnchor="middle"
                fill={colors.textMuted}
                stroke={colors.background}
                strokeWidth={8 * s}
                paintOrder="stroke"
                fontFamily={fonts.code}
                fontSize={Math.max(32, 28 * s)}
                opacity={progress(frame, plan.edgeDraw[i], EDGE_DRAW) * edgeOpacity(e)}
              >
                {e.label}
              </text>
            );
          })}
        </svg>
        {nodes.map((n, i) => {
          const p = pop(frame, fps, plan.nodeAppear[i]);
          const c = pos(n);
          const { w, h: h0 } = sizeOf(n);
          const extra = grow(n.id);
          const h = h0 + extra;
          const tc = toneOf(n).color;
          const dimmed = stepsMode ? lit(n.id) : 1;
          const tone = stepsMode && dimmed < 1 ? mixColor(semantic.pending, tc ?? strokeBase, dimmed) : (tc ?? strokeBase);
          const strikeP = strikeEv.has(n.id) ? progress(frame, strikeEv.get(n.id)!, STRIKE_FRAMES) : 0;
          const vis = shown(n);
          const op = p * vis * (stepsMode ? 0.35 + 0.65 * dimmed : 1) * (strikeEv.has(n.id) ? 1 - 0.4 * strikeP : 1) * focusFactor([n.id]);
          const scale = (0.8 + 0.2 * p) * pulse(n.id);
          // Value roll: last value event before now.
          const vEvs = valueEv.get(n.id) ?? [];
          const { cur: vCur, prev: vPrev } = lastBefore(vEvs, frame);
          const prevVal = vPrev ? vPrev.value : fmtValue(n.value);
          const rollAt = vCur ? vCur.frame + (vCur.strike ? STRIKE_FRAMES + 2 : 0) : 0;
          const rollT = vCur ? progress(frame, rollAt, ROLL) : 1;
          const valStrike = vCur?.strike ? progress(frame, vCur.frame, STRIKE_FRAMES) : 0;
          const curVal = vCur ? vCur.value : fmtValue(n.value);
          const hasValue = curVal !== undefined;
          const tile = n.kind === "tile";
          const labelFs = tile
            ? Math.min(28 * s, (w - 28 * s) / Math.max(1, n.label.length * 0.62))
            : Math.min(42 * s, (w - 28 * s - (n.icon ? 46 * s : 0)) / Math.max(1, n.label.length * 0.62));
          if (vis <= 0 && n.hidden) return null;
          return (
            <div
              key={n.id}
              style={{
                position: "absolute",
                left: c.x - w / 2,
                top: c.y - h0 / 2 - extra / 2,
                width: w,
                height: h,
                borderRadius: radius.chip,
                background: tc ? alpha(tc, 0.16) : colors.surface,
                border: `3px ${n.style === "dashed" ? "dashed" : "solid"} ${tone}`,
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                opacity: op,
                transform: `scale(${scale})`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 * s, position: "relative" }}>
                {n.icon ? <Glyph icon={n.icon} size={36 * s} color={colors.textMuted} accent={colors.accent} /> : null}
                <div
                  style={{
                    position: "relative",
                    fontFamily: fonts.heading,
                    fontWeight: tile ? 700 : 800,
                    // Shrink long labels to fit the node (Montserrat ExtraBold ~0.62em per glyph).
                    fontSize: labelFs,
                    color: tile ? colors.textMuted : colors.text,
                    whiteSpace: "nowrap",
                    textTransform: tile ? "uppercase" : undefined,
                    letterSpacing: tile ? 1 : undefined,
                  }}
                >
                  {n.label}
                  <Strike progress={strikeP} thickness={6 * s} />
                </div>
              </div>
              {hasValue ? (
                <Roll
                  prev={prevVal}
                  cur={curVal}
                  t={rollT}
                  strikeP={valStrike}
                  size={tile ? Math.min(60 * s, (w - 30 * s) / Math.max(1, String(curVal).length * 0.66)) : 30 * s}
                  color={tile ? colors.text : colors.accent}
                  font={tile ? fonts.heading : fonts.code}
                  weight={tile ? 900 : 700}
                />
              ) : null}
              {n.sublabel ? (
                <div
                  style={{
                    fontFamily: fonts.code,
                    fontSize: Math.min(26 * s, (w - 24 * s) / Math.max(1, n.sublabel.length * 0.6)),
                    color: colors.textMuted,
                    marginTop: 4 * s,
                    whiteSpace: "nowrap",
                  }}
                >
                  {n.sublabel}
                </div>
              ) : null}
              {(arrived.get(n.id) ?? []).length ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 * s, marginTop: 8 * s, alignItems: "center" }}>
                  {(arrived.get(n.id) ?? []).slice(0, 3).map((label, k, arr) => {
                    const total = (arrived.get(n.id) ?? []).length;
                    const text = k === 2 && total > 3 ? `+${total - 2}` : label;
                    const src = plan.chips.filter((c) => edges[c.edge].to === n.id && frame >= c.arrive)[k];
                    const col = src && edges[src.edge].colorIndex !== undefined ? partitionColor(edges[src.edge].colorIndex!) : colors.accent;
                    return (
                      <PayloadChip key={k} text={text} color={col} h={CHIP_H} s={s} opacity={k === arr.length - 1 ? progress(frame, src?.arrive ?? 0, 6) : 1} />
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
        {/* Payload chips in flight. */}
        {plan.chips.map((c, k) => {
          if (frame < c.depart || frame >= c.arrive) return null;
          const e = edges[c.edge];
          const ends = endpoints(e.from, e.to);
          if (!ends) return null;
          const t = ease(linear(frame, c.depart, CHIP_TRAVEL));
          const x = ends.a.x + (ends.b.x - ends.a.x) * t;
          const y = ends.a.y + (ends.b.y - ends.a.y) * t;
          const col = e.colorIndex !== undefined ? partitionColor(e.colorIndex) : colors.accent;
          return (
            <div key={`chip-${k}`} style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", zIndex: 3 }}>
              <PayloadChip text={c.label} color={col} h={CHIP_H} s={s} opacity={1} solid />
            </div>
          );
        })}
        {/* Packets. */}
        {plan.packets.map((pk, si) => {
          if (!pk || !pk.hops.length) return null;
          const first = pk.hops[0];
          const last = pk.hops[pk.hops.length - 1];
          const failing = pk.failAt !== null;
          const endF = failing ? pk.failAt! : last.end;
          const fadeOut = failing ? 1 - progress(frame, pk.failAt! + 12, 10) : 1 - progress(frame, endF, 6);
          if (frame < first.start || fadeOut <= 0) return null;
          const hopNow = [...pk.hops].reverse().find((h) => frame >= h.start) ?? first;
          let t = linear(frame, hopNow.start, hopNow.end - hopNow.start);
          if (hopNow.fail) t = Math.min(t, 0.5);
          let x: number;
          let y: number;
          if (hopNow.arc) {
            const ends = loopEnds(hopNow.from, hopNow.to);
            if (!ends) return null;
            ({ x, y } = arcPoint(ends.a, ends.b, ease(t)));
          } else {
            const ends = endpoints(hopNow.from, hopNow.to);
            if (!ends) return null;
            const te = hopNow.fail ? t : ease(t);
            x = ends.a.x + (ends.b.x - ends.a.x) * te;
            y = ends.a.y + (ends.b.y - ends.a.y) * te;
          }
          const pkDef = steps[si].packet!;
          const failed = failing && frame >= pk.failAt!;
          const base = pkDef.colorIndex === undefined || pkDef.colorIndex === "active" ? colors.accent : partitionColor(pkDef.colorIndex);
          const col = failed ? mixColor(base, semantic.noMatch, progress(frame, pk.failAt!, 6)) : base;
          return (
            <div key={`pk-${si}`} style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", zIndex: 4, opacity: fadeOut }}>
              {pkDef.label ? (
                <PayloadChip text={pkDef.label} color={col} h={CHIP_H * 1.1} s={s} opacity={1} solid />
              ) : (
                <div style={{ width: 26 * s, height: 26 * s, borderRadius: 13 * s, background: col, boxShadow: `0 0 ${14 * s}px ${col}` }} />
              )}
              {failed && pkDef.fail ? (
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "100%",
                    marginTop: 8 * s,
                    transform: `translateX(-50%) scale(${0.8 + 0.2 * pop(frame, fps, pk.failAt!)})`,
                    whiteSpace: "nowrap",
                    fontFamily: fonts.heading,
                    fontWeight: 800,
                    fontSize: 28 * s,
                    color: semantic.noMatch,
                    background: alpha(colors.background, 0.9),
                    padding: `${4 * s}px ${12 * s}px`,
                    borderRadius: radius.chip,
                    border: `2px solid ${semantic.noMatch}`,
                  }}
                >
                  ✕ {pkDef.fail.label}
                </div>
              ) : null}
            </div>
          );
        })}
        {/* Drops: a block falls with gravity and a small bounce, then sits on the target. */}
        {drops.map((d, k) => {
          const A = byId.get(d.from);
          const B = byId.get(d.to);
          if (!A || !B) return null;
          const f0 = plan.dropAt[k];
          if (frame < f0) return null;
          const a = pos(A.n);
          const b = pos(B.n);
          const stack = drops.slice(0, k).filter((x) => x.to === d.to).length;
          const ty = b.y - sizeOf(B.n).h / 2 - CHIP_H / 2 - 6 * s - stack * (CHIP_H + 6 * s);
          const t = Math.min(1, (frame - f0) / DROP);
          const fall = t * t; // gravity: accelerating
          const bounce = frame - f0 > DROP ? Math.sin(Math.min(1, (frame - f0 - DROP) / 8) * Math.PI) * -14 * s : 0;
          const x = a.x + (b.x - a.x) * t;
          const y = a.y + (ty - a.y) * fall + bounce;
          return (
            <div key={`drop-${k}`} style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", zIndex: 4 }}>
              <PayloadChip text={d.label} color={semantic.noMatch} h={CHIP_H} s={s} opacity={1} solid />
            </div>
          );
        })}
        {/* Bracket labels. */}
        {brackets.map((br, k) => {
          const ns = br.nodes.map((id) => byId.get(id)?.n).filter(Boolean) as FlowNode[];
          const d = progress(frame, br.frame, BRACKET);
          if (!ns.length || d <= 0) return null;
          const x0 = Math.min(...ns.map((n) => pos(n).x - sizeOf(n).w / 2)) - 18 * s;
          const y0 = Math.min(...ns.map((n) => pos(n).y - sizeOf(n).h / 2)) - 18 * s;
          return (
            <div
              key={`brl-${k}`}
              style={{
                position: "absolute",
                left: x0 + 24 * s,
                top: y0,
                transform: `translateY(-50%) scale(${0.85 + 0.15 * d})`,
                transformOrigin: "left center",
                opacity: d,
                zIndex: 5,
              }}
            >
              <PayloadChip text={br.label} color={colors.accent} h={CHIP_H} s={s} opacity={1} solid />
            </div>
          );
        })}
        {/* Badges pinned to a node's top-right corner or an edge midpoint. */}
        {badges.map((b, k) => {
          const f0 = plan.badgeAt[k];
          if (frame < f0) return null;
          let x: number;
          let y: number;
          if (b.target.startsWith("edge:")) {
            const e = edges[Number(b.target.slice(5))];
            const ends = e ? endpoints(e.from, e.to) : null;
            if (!ends) return null;
            x = (ends.a.x + ends.b.x) / 2;
            y = (ends.a.y + ends.b.y) / 2 + 26 * s;
          } else {
            const N = byId.get(b.target);
            if (!N) return null;
            const c = pos(N.n);
            x = c.x + sizeOf(N.n).w / 2 - 20 * s;
            y = c.y - sizeOf(N.n).h / 2 - grow(N.n.id) / 2;
          }
          const col = b.tone === "warning" ? semantic.noMatch : b.tone ? semantic[b.tone] : colors.accent;
          const p = pop(frame, fps, f0);
          return (
            <div
              key={`badge-${k}`}
              style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 1.5), zIndex: 6 }}
            >
              <PayloadChip text={b.text} color={col} h={CHIP_H} s={s} opacity={1} solid />
            </div>
          );
        })}
      </div>
    </div>
  );
};

const PayloadChip: React.FC<{ text: string; color: string; h: number; s: number; opacity: number; solid?: boolean }> = ({
  text,
  color,
  h,
  s,
  opacity,
  solid,
}) => (
  <div
    style={{
      height: h,
      lineHeight: `${h - 4}px`,
      padding: `0 ${14 * s}px`,
      borderRadius: radius.chip,
      // In-flight chips are opaque with a background-coloured outline so they stay readable over anything.
      background: solid ? mixColor(colors.background, color, 0.22) : alpha(color, 0.2),
      border: `2px solid ${color}`,
      boxShadow: solid ? `0 0 0 ${4 * s}px ${colors.background}` : undefined,
      boxSizing: "border-box",
      fontFamily: fonts.code,
      fontWeight: 700,
      fontSize: h * 0.55,
      color: colors.text,
      whiteSpace: "nowrap",
      opacity,
    }}
  >
    {text}
  </div>
);

export const flowGraphCues: CueFn<FlowGraphProps> = (props, { durationInFrames, grid, fps, continued }) => {
  const { nodes, edges, steps = [], focus = [], badges = [], drops = [] } = props;
  const plan = flowPlan(props, fps, durationInFrames, grid, continued);
  const out: Cue[] = [];
  if (plan.legacy) out.push(...nodes.map((_, i) => ({ frame: plan.nodeAppear[i], sound: "pop" as const })));
  edges.forEach((e, i) => {
    if (!e.payload && plan.edgeDraw[i] >= 0) out.push({ frame: plan.edgeDraw[i], sound: "swoosh", gain: 0.8 });
  });
  plan.chips.forEach((c) => out.push({ frame: c.depart, sound: "swoosh", gain: 0.8 }));
  let cam = 1;
  steps.forEach((st, si) => {
    const f = plan.stepAt[si];
    if (st.light?.length) out.push({ frame: f, sound: "pop" });
    Object.values(st.tone ?? {}).forEach((t) =>
      out.push({ frame: f, sound: t === "noMatch" ? "thud" : t === "match" ? "ding" : "click" }),
    );
    if (st.strike?.length) out.push(strikeCue(f));
    if (st.show?.length) out.push({ frame: f, sound: "slide" });
    if (st.move && Object.keys(st.move).length) out.push({ frame: f, sound: "glide" });
    if (st.camera) {
      if (Math.abs(st.camera.zoom - cam) > 0.5) out.push({ frame: f, sound: "whoosh" });
      cam = st.camera.zoom;
    }
    if (st.bracket) out.push({ frame: f, sound: "chime" });
    if (st.strikeValue?.length) out.push(strikeCue(f));
    if (st.value && Object.keys(st.value).length)
      out.push({ frame: f + (st.strikeValue?.length ? STRIKE_FRAMES + 2 : 0), sound: "tick" });
    const pk = plan.packets[si];
    pk?.hops.forEach((h) => out.push({ frame: h.start, sound: "swoosh", gain: 0.8 }));
    if (pk?.failAt != null) out.push({ frame: pk.failAt, sound: "buzz" });
  });
  focus.forEach((_, k) => out.push({ frame: plan.focusAt[k], sound: "click" }));
  badges.forEach((b, k) =>
    out.push({ frame: plan.badgeAt[k], sound: b.tone === "warning" || b.tone === "noMatch" ? "buzz" : "pop" }),
  );
  drops.forEach((_, k) => out.push({ frame: plan.dropAt[k] + DROP, sound: "thud" }));
  return out;
};
