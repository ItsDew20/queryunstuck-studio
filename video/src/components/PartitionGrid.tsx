import React from "react";
import { Easing } from "remotion";
import { alpha, colors, partitionColor, radius, semantic, type SemanticState } from "../brand";
import { fonts } from "../fonts";
import { enter, progress, snapToGrid, coarseGrid, type Grid } from "../lib/anim";
import { mixColor } from "../lib/color";
import { seeded } from "../lib/idle";
import { useScene } from "../lib/scene";
import { useScale } from "../lib/ui";
import { minGapFrames, type Cue, type CueFn } from "../lib/sfx";

export interface PartitionItem {
  label: string;
  /** Partition index the item starts in. */
  from: number;
  /** Partition index the item ends in (e.g. hash(key) % n). Defaults to `from`. */
  to?: number;
  /** Group key (e.g. "A"), used by `pulse` and `links`. */
  key?: string;
  /** maxInFlight mode: end slot in its column (default: stayers first, then arrivals, in item order). */
  toSlot?: number;
}

export interface PartitionTag {
  /** Badge text per target index, e.g. ["R0","R1","R2"]: item gets "→targets[item.to]". */
  targets: string[];
  /** Seconds when tagging starts (default 0.5). */
  start?: number;
  /** Seconds over which items are tagged one by one (default min(2, 35% of the scene)). */
  span?: number;
  /** Seconds when items re-order inside their column by target. */
  sortAt?: number;
  /** Seconds when an outline snaps around each column's stack. */
  fileAt?: number;
  fileLabel?: string;
}

export interface PartitionGridProps {
  /** Partition labels, e.g. ["P0", "P1", "P2"]. */
  partitions: string[];
  items: PartitionItem[];
  /** Caption before / after the move, e.g. "before shuffle" / "after shuffle". */
  beforeLabel?: string;
  afterLabel?: string;
  /** Seconds from scene start when items begin moving. Default 1/3 of the scene. */
  moveAt?: number;
  /** Fraction of the scene over which partition-crossing moves are staggered (0.1-0.8, default 0.35). */
  moveSpan?: number;
  /** Colour items by destination partition from the start (default true). */
  colorByDestination?: boolean;
  /**
   * Collision-free crossings: at most this many chips in flight, on separate arcs, never overlapping.
   * Unset = v1 motion (kept so approved specs render unchanged). v2 specs set 2.
   */
  maxInFlight?: number;
  /** "content": columns hug their stacks and the grid is centred; "box" (default, v1) fills the box. */
  fit?: "box" | "content";
  /** "none": headers and items are drawn on frame 0 (a built start state, e.g. a loop rewinding from it). */
  enter?: "stagger" | "none";
  /** "jitter": idle items wobble ±3 px (deterministic). */
  idle?: "none" | "jitter";
  pulse?: Array<{ key: string; at: number; until?: number }>;
  links?: Array<{ key: string; at: number }>;
  /** Tag-in-place mode: items never leave their column. */
  tag?: PartitionTag;
  relabelAt?: number;
  relabelTo?: string[];
  /** Pull back to `total` columns; existing columns move to `slots`. */
  expand?: { at: number; total: number; slots: number[]; counterLabel?: string; dur?: number };
  /** Merge inclusive index ranges into one wider column each (indices in the expanded space if expanded). */
  coalesce?: { at: number; groups: Array<[number, number]> };
  /** Tint or dim whole columns (cumulative). */
  light?: Array<{ at: number; partitions: number[] | "all"; state: SemanticState | "dim"; sweep?: boolean }>;
}

/** fit "content": chip height cap (px at scale 1); v1 / fit "box" keep 84. */
const CONTENT_CHIP_CAP = 150;
/** maxInFlight: frames over which a landing chip takes its destination colour. */
const LAND_FRAMES = 4;
/** Frames an item takes to travel to its new partition. */
const MOVE_FRAMES = 18;
const TAG_FRAMES = 8;
const FLIP = 9;
const COALESCE = 15;
const LINK = 12;
const SWEEP_MS = 80;

/** Start and end (bin, slot) of every item: slots stack items in arrival order within a bin. */
export const partitionSlots = (items: PartitionItem[], n: number) => {
  const perBin = (key: "from" | "to") => {
    const counts = new Array(n).fill(0);
    return items.map((it) => {
      const b = key === "to" ? (it.to ?? it.from) : it.from;
      return { bin: b, slot: counts[b]++ };
    });
  };
  return { start: perBin("from"), end: perBin("to") };
};

/**
 * Shared timing for visuals and sound. Only items that cross partitions are staggered (each gets a
 * swoosh); items that merely slide to a new slot in the same partition move quietly together, and
 * items that don't change position don't move at all.
 */
export const partitionTiming = (
  items: PartitionItem[],
  n: number,
  moveAt: number | undefined,
  moveSpan: number | undefined,
  fps: number,
  durationInFrames: number,
  grid?: Grid,
) => {
  const { start, end } = partitionSlots(items, n);
  const moveStart = Math.round((moveAt ?? durationInFrames / fps / 3) * fps);
  const span = Math.max(1, Math.round(durationInFrames * Math.min(0.8, Math.max(0.1, moveSpan ?? 0.35))));
  const crossers = items.map((_, i) => i).filter((i) => start[i].bin !== end[i].bin);
  const stagger = crossers.length > 1 ? span / crossers.length : 0;
  // Crossing starts snap to the beat grid (when synced) so each swoosh lands on the beat.
  // Use beat multiples that respect the swoosh minimum gap, so crossings stay on the beat
  // without counting as "crowded" (which would slow the scene down).
  const crossStarts = snapToGrid(
    crossers.map((_, k) => Math.round(moveStart + k * stagger)),
    coarseGrid(grid, minGapFrames("swoosh", fps)),
    durationInFrames,
  );
  const order = new Map(crossers.map((i, k) => [i, k]));
  /** Frame item i starts moving, or null if it never moves. */
  const moveStartFor = (i: number): number | null => {
    if (order.has(i)) return crossStarts[order.get(i)!];
    if (start[i].slot !== end[i].slot) return moveStart; // quiet slide within its partition
    return null;
  };
  const lastCross = crossers.length ? crossStarts[crossers.length - 1] : null;
  // "Settled" snap: on the first grid line after the last item lands.
  const settleAt =
    lastCross === null
      ? null
      : grid
        ? Math.round(Math.ceil((grid.offset + lastCross + MOVE_FRAMES) / grid.step) * grid.step - grid.offset)
        : lastCross + MOVE_FRAMES;
  return { start, end, moveStart, moveStartFor, crossers, lastCross, settleAt, appearAt: (i: number) => 4 + i * 2 };
};

const easeInOut = Easing.inOut(Easing.cubic);

/** A cell of the grid in unit space: column `bin`, row `slot`. */
interface Cell {
  bin: number;
  slot: number;
}

/** One move of an item along a path of adjacent cells (maxInFlight mode). */
export interface PathMove {
  start: number;
  dur: number;
  cells: Cell[];
  /** The path visits another column (a crossing: swoosh). */
  cross: boolean;
  /** The move ends on the item's goal cell (it takes its destination colour on landing). */
  final: boolean;
}

/** Position along a move at `frame`, in unit space (x = column, y = row). */
const movePos = (m: PathMove, frame: number) => {
  const raw = Math.min(1, Math.max(0, (frame - m.start) / m.dur));
  const L = m.cells.length - 1;
  const p = easeInOut(raw) * L;
  const k = Math.min(L, Math.floor(p));
  const f = p - k;
  const a = m.cells[k];
  const b = m.cells[Math.min(L, k + 1)];
  return { x: a.bin + (b.bin - a.bin) * f, y: a.slot + (b.slot - a.slot) * f, raw };
};

/** Where an item is at `frame` given its moves (rest = start cell). */
const pathPos = (moves: PathMove[], rest: Cell, frame: number) => {
  let cur = { x: rest.bin, y: rest.slot, t: 0, moving: false, crossing: false, move: -1 };
  moves.forEach((m, k) => {
    if (frame < m.start) return;
    const q = movePos(m, frame);
    cur = { x: q.x, y: q.y, t: q.raw, moving: q.raw > 0 && q.raw < 1, crossing: m.cross && q.raw < 1, move: k };
  });
  return cur;
};

/** Rows of empty "transit" space added under the stacks while chips are moving (inside the grid). */
export const TRANSIT_ROWS = 2;

/** Goal slot of every item: per column, stayers (by start slot) then arrivals (item order); `toSlot` wins. */
export const goalSlots = (items: PartitionItem[], n: number) => {
  const { start } = partitionSlots(items, n);
  const finalBin = items.map((it) => it.to ?? it.from);
  const out = new Array(items.length).fill(0);
  for (let b = 0; b < n; b++) {
    const here = items.map((_, i) => i).filter((i) => finalBin[i] === b);
    const stay = here.filter((i) => items[i].from === b).sort((x, y) => start[x].slot - start[y].slot);
    const arrive = here.filter((i) => items[i].from !== b);
    const order = [...stay, ...arrive];
    const fixed = here.filter((i) => items[i].toSlot !== undefined);
    const wanted = fixed.map((i) => items[i].toSlot!);
    const valid = wanted.every((s, k) => Number.isInteger(s) && s >= 0 && s < here.length && wanted.indexOf(s) === k);
    if (valid && fixed.length) {
      const free = here.map((_, s) => s).filter((s) => !wanted.includes(s));
      fixed.forEach((i) => (out[i] = items[i].toSlot!));
      order.filter((i) => items[i].toSlot === undefined).forEach((i, k) => (out[i] = free[k]));
    } else order.forEach((i, k) => (out[i] = k));
  }
  return { start, finalBin, goal: out as number[] };
};

interface Interval {
  a: number;
  b: number;
  who: number;
}

const planCache = new Map<string, ReturnType<typeof simulateCrossing>>();

/** One macro-move of the search: chip `who` follows `path` (free cells) to its last cell. */
interface Step {
  who: number;
  path: Cell[];
}

/**
 * Best-first search for a short sequence of moves that takes every chip to its goal, where a move
 * carries one chip along free adjacent cells. Cheap at reel sizes (a few columns, a few rows); the
 * result is cached by the caller. Returns null if no sequence is found within the budget.
 */
const searchMoves = (start: Cell[], goals: Cell[], n: number, H: number): Step[] | null => {
  const N = start.length;
  const idx = (c: Cell) => c.bin * H + c.slot;
  const cellOf = (k: number): Cell => ({ bin: Math.floor(k / H), slot: k % H });
  const goalIdx = goals.map(idx);
  const h = (pos: number[]) => {
    let miss = 0;
    let dist = 0;
    pos.forEach((p, i) => {
      if (p !== goalIdx[i]) {
        miss++;
        const a = cellOf(p);
        dist += Math.abs(a.bin - goals[i].bin) + Math.abs(a.slot - goals[i].slot);
      }
    });
    return miss + 0.15 * dist;
  };
  /** Shortest paths from `from` over free cells (vertical first, so ties stay in the column). */
  const reach = (from: number, occ: Set<number>) => {
    const prev = new Map<number, number>([[from, -1]]);
    const q = [from];
    while (q.length) {
      const k = q.shift()!;
      const c = cellOf(k);
      for (const d of [
        { bin: c.bin, slot: c.slot + 1 },
        { bin: c.bin, slot: c.slot - 1 },
        { bin: c.bin + 1, slot: c.slot },
        { bin: c.bin - 1, slot: c.slot },
      ]) {
        if (d.bin < 0 || d.bin >= n || d.slot < 0 || d.slot >= H) continue;
        const dk = idx(d);
        if (prev.has(dk) || occ.has(dk)) continue;
        prev.set(dk, k);
        q.push(dk);
      }
    }
    return prev;
  };
  const pathTo = (prev: Map<number, number>, to: number) => {
    const out: Cell[] = [];
    for (let k = to; k !== -1; k = prev.get(k)!) out.unshift(cellOf(k));
    return out;
  };
  interface Node {
    pos: number[];
    g: number;
    f: number;
    parent: Node | null;
    step: Step | null;
  }
  const s0 = start.map(idx);
  const open: Node[] = [{ pos: s0, g: 0, f: h(s0), parent: null, step: null }];
  const seen = new Map<string, number>([[s0.join(","), 0]]);
  // Binary heap on f.
  const push = (x: Node) => {
    open.push(x);
    let i = open.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (open[p].f <= open[i].f) break;
      [open[p], open[i]] = [open[i], open[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = open[0];
    const last = open.pop()!;
    if (open.length) {
      open[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < open.length && open[l].f < open[m].f) m = l;
        if (r < open.length && open[r].f < open[m].f) m = r;
        if (m === i) break;
        [open[m], open[i]] = [open[i], open[m]];
        i = m;
      }
    }
    return top;
  };
  const W = 1.2;
  for (let expanded = 0; open.length && expanded < 40000; expanded++) {
    const cur = pop();
    if (cur.pos.every((p, i) => p === goalIdx[i])) {
      const steps: Step[] = [];
      for (let x: Node | null = cur; x && x.step; x = x.parent) steps.unshift(x.step);
      return steps;
    }
    const occ = new Set(cur.pos);
    for (let i = 0; i < N; i++) {
      occ.delete(cur.pos[i]);
      const prev = reach(cur.pos[i], occ);
      occ.add(cur.pos[i]);
      const atGoal = cur.pos[i] === goalIdx[i];
      // A chip that can reach its goal goes there; otherwise it may step aside to any free cell.
      const targets = !atGoal && prev.has(goalIdx[i]) ? [goalIdx[i]] : [...prev.keys()].filter((k) => k !== cur.pos[i]);
      for (const t of targets) {
        const pos = cur.pos.slice();
        pos[i] = t;
        const path = pathTo(prev, t);
        const crosses = path.some((c) => c.bin !== path[0].bin);
        // Each move costs 1; crossings (a swoosh each) and disturbing a placed chip cost extra.
        const g = cur.g + 1 + (crosses ? 1 : 0) + (atGoal ? 1 : 0) + 0.02 * path.length;
        const key = pos.join(",");
        const best = seen.get(key);
        if (best !== undefined && best <= g) continue;
        seen.set(key, g);
        push({ pos, g, f: g + W * h(pos), parent: cur, step: { who: i, path } });
      }
    }
  }
  return null;
};

/**
 * Collision-free crossing plan (maxInFlight mode). Works on a grid of cells (columns x rows, plus
 * TRANSIT_ROWS empty rows under the stacks, still inside the grid) so visuals and cues agree without
 * knowing the box size. A best-first search finds a short sequence of moves (each chip follows free
 * adjacent cells; a chip whose goal is taken may first step aside), then the moves are scheduled in
 * order: every cell a moving chip touches is reserved for exactly the frames it touches it, so no
 * two chips (moving or resting) ever overlap and no chip leaves the grid. Up to `maxInFlight` chips
 * move at once; crossings depart at least the swoosh gap (and `moveSpan / crossings`) apart. Everything
 * ends on the goal slots (`goalSlots`), so the last frame equals a freshly drawn grid of the end state.
 */
const simulateCrossing = (
  items: PartitionItem[],
  n: number,
  maxInFlight: number,
  moveStart: number,
  spacing: number,
  speed: number,
  fps: number,
  coarse: Grid | undefined,
  searched?: Step[] | null,
) => {
  const { start, finalBin, goal } = goalSlots(items, n);
  const startRows = Math.max(1, ...start.map((c) => c.slot + 1));
  const endRows = Math.max(1, ...goal.map((s) => s + 1));
  const restRows = Math.max(startRows, endRows);
  const H = restRows + TRANSIT_ROWS;
  const goals = items.map((_, i) => ({ bin: finalBin[i], slot: goal[i] }));
  const steps = searched !== undefined ? searched : searchMoves(start, goals, n, H);
  const key = (c: Cell) => c.bin * 1000 + c.slot;
  const occ = new Map<number, Interval[]>();
  const add = (c: Cell, iv: Interval) => {
    const k = key(c);
    if (!occ.has(k)) occ.set(k, []);
    occ.get(k)!.push(iv);
  };
  items.forEach((_, i) => add(start[i], { a: -Infinity, b: Infinity, who: i }));
  const moves: PathMove[][] = items.map(() => []);
  const MARGIN = 1;
  const durFor = (L: number) => Math.max(6, Math.round(fps * (0.22 + 0.1 * L) * speed));
  /** Frames during which the chip overlaps each path cell when moving at t0. */
  const touches = (path: Cell[], t0: number, dur: number) => {
    const L = path.length - 1;
    const out = path.map(() => ({ a: Infinity, b: -Infinity }));
    for (let f = 0; f <= dur; f++) {
      const p = easeInOut(f / dur) * L;
      for (let k = Math.max(0, Math.floor(p) - 1); k <= Math.min(L, Math.ceil(p) + 1); k++) {
        if (Math.abs(p - k) < 1) {
          out[k].a = Math.min(out[k].a, t0 + f);
          out[k].b = Math.max(out[k].b, t0 + f);
        }
      }
    }
    out[L].b = Infinity;
    return out;
  };
  const clear = (path: Cell[], iv: { a: number; b: number }[], self: number) =>
    path.every((c, k) =>
      (occ.get(key(c)) ?? []).every((o) => o.who === self || o.b + MARGIN < iv[k].a || iv[k].b + MARGIN < o.a),
    );
  const onGrid = (t: number) => !coarse || snapToGrid([t], coarse, Infinity)[0] === t;
  if (!steps) {
    return { start, goal, finalBin, moves, startRows, endRows, restRows, H, lastLand: moveStart, ok: false, steps };
  }
  let t = moveStart;
  let lastCross = -Infinity;
  let lastEnd = moveStart;
  const ends: number[] = [];
  steps.forEach((st, k) => {
    const i = st.who;
    const dur = durFor(st.path.length - 1);
    const cross = st.path.some((c) => c.bin !== st.path[0].bin);
    // A chip's own previous move must have finished.
    const own = moves[i].length ? moves[i][moves[i].length - 1] : null;
    t = Math.max(t, own ? own.start + own.dur : -Infinity);
    for (let guard = 0; guard < 100000; guard++, t++) {
      if (cross && (t < lastCross + spacing || !onGrid(t))) continue;
      if (ends.filter((e) => e > t).length >= maxInFlight) continue;
      if (clear(st.path, touches(st.path, t, dur), i)) break;
    }
    const iv = touches(st.path, t, dur);
    const rest = occ.get(key(st.path[0]))!.find((o) => o.who === i && o.b === Infinity)!;
    rest.b = iv[0].b;
    st.path.forEach((c, j) => (j === 0 ? null : add(c, { a: iv[j].a, b: iv[j].b, who: i })));
    const final = !steps.slice(k + 1).some((x) => x.who === i);
    moves[i].push({ start: t, dur, cells: st.path, cross, final });
    ends.push(t + dur);
    lastEnd = Math.max(lastEnd, t + dur);
    if (cross) lastCross = t;
  });
  return { start, goal, finalBin, moves, startRows, endRows, restRows, H, lastLand: lastEnd, ok: true, steps };
};

export const crossingPlan = (
  items: PartitionItem[],
  n: number,
  maxInFlight: number,
  moveAt: number | undefined,
  moveSpan: number | undefined,
  fps: number,
  durationInFrames: number,
  grid?: Grid,
) => {
  const ck = JSON.stringify([items, n, maxInFlight, moveAt, moveSpan, fps, durationInFrames, grid]);
  let sim = planCache.get(ck);
  const span = Math.max(1, Math.round(durationInFrames * Math.min(0.8, Math.max(0.1, moveSpan ?? 0.35))));
  const coarse = coarseGrid(grid, minGapFrames("swoosh", fps));
  const gapStep = coarse ? coarse.step : Math.ceil(minGapFrames("swoosh", fps));
  const crossCount = items.filter((it) => (it.to ?? it.from) !== it.from).length;
  const spacing0 = Math.max(gapStep, Math.round(span / Math.max(1, crossCount)));
  const moveStart0 = Math.round((moveAt ?? durationInFrames / fps / 3) * fps);
  // Negative moveAt: everything happened before the scene (continuations).
  const moveStart = moveStart0 < 0 ? -100 * fps : moveStart0;
  if (!sim) {
    // Tighten (spacing, then speed) until the last chip lands inside the scene, leaving time to settle.
    const tries: Array<[number, number]> = [
      [spacing0, 1],
      [gapStep, 1],
      [gapStep, 0.8],
      [gapStep, 0.65],
      [gapStep, 0.5],
    ];
    let steps: Step[] | null | undefined;
    for (const [sp, speed] of tries) {
      sim = simulateCrossing(items, n, Math.max(1, maxInFlight), moveStart, sp, speed, fps, coarse, steps);
      steps = sim.steps;
      if (!sim.ok || moveStart < 0 || sim.lastLand + SETTLE_FRAMES < durationInFrames) break;
    }
    // Still too long: compress the whole schedule in time so the last chip lands before the end.
    // Uniform time scaling keeps every path and their order, so it stays collision-free (the scene's
    // swoosh check may then stretch the scene, which only helps).
    const endBy = durationInFrames - 1 - SETTLE_FRAMES;
    if (sim!.ok && moveStart >= 0 && sim!.lastLand > endBy && endBy > moveStart) {
      const k = (endBy - moveStart) / (sim!.lastLand - moveStart);
      sim!.moves.forEach((ms) =>
        ms.forEach((m) => {
          m.start = moveStart + (m.start - moveStart) * k;
          m.dur = Math.max(1, m.dur * k);
        }),
      );
      sim!.lastLand = endBy;
    }
    if (planCache.size > 200) planCache.clear();
    planCache.set(ck, sim!);
  }
  const s = sim!;
  const departs = s.moves.map((ms) => (ms.length ? ms[0].start : null));
  const firstDepart = Math.min(...departs.filter((x): x is number => x !== null), Infinity);
  const crossStarts = s.moves.flatMap((ms) => ms.filter((m) => m.cross).map((m) => Math.round(m.start))).sort((a, b) => a - b);
  const anyMove = s.moves.some((ms) => ms.length);
  const usedRows = Math.max(s.restRows, ...s.moves.flatMap((ms) => ms.flatMap((m) => m.cells.map((c) => c.slot + 1))));
  const settleAt = anyMove ? Math.ceil(s.lastLand) : null;
  /** Rows the bins show at `frame`: start rows, grown for transit while moving, eased to the end rows after the last landing. */
  const rowsAt = (frame: number) => {
    if (!anyMove) return s.restRows;
    const grow = usedRows > s.startRows ? progress(frame, firstDepart - GROW_FRAMES, GROW_FRAMES) : 0;
    const during = s.startRows + (usedRows - s.startRows) * grow;
    // The ease always completes by the last frame, so the final frame is the end-state grid.
    const back = progress(frame, s.lastLand, Math.max(1, Math.min(SETTLE_FRAMES, durationInFrames - 1 - s.lastLand)));
    return during + (s.endRows - during) * back;
  };
  /** Frame the item finally lands on its goal (it takes the destination colour then), or null if it never moves. */
  const landAt = s.moves.map((ms) => {
    const f = ms[ms.length - 1];
    return f && f.final ? f.start + f.dur : null;
  });
  const pos = (i: number, frame: number) => pathPos(s.moves[i], s.start[i], frame);
  return {
    start: s.start,
    moves: s.moves,
    crossStarts,
    settleAt,
    firstDepart,
    rowsAt,
    usedRows,
    restRows: s.restRows,
    endRows: s.endRows,
    landAt,
    pos,
    finalBin: s.finalBin,
    goal: s.goal,
  };
};

/** Frames bins take to grow before the first move / ease to the end rows after the last landing. */
const GROW_FRAMES = 8;
const SETTLE_FRAMES = 10;

/** Everything timed in a PartitionGrid; the component and its cues both read this. */
export const partitionPlan = (p: PartitionGridProps, fps: number, durationInFrames: number, grid?: Grid) => {
  const n = p.partitions.length;
  const sec = (s: number) => Math.round(s * fps);
  const tag = p.tag;
  let tagAt: number[] = [];
  let sortAt: number | null = null;
  let fileAt: number[] = [];
  if (tag) {
    const st = sec(tag.start ?? 0.5);
    const span = sec(tag.span ?? Math.min(2, (durationInFrames / fps) * 0.35));
    tagAt = p.items.map((_, i) => st + Math.round((span * i) / Math.max(1, p.items.length - 1)));
    sortAt = tag.sortAt !== undefined ? snapToGrid([sec(tag.sortAt)], grid, durationInFrames)[0] : null;
    if (tag.fileAt !== undefined) {
      const f0 = snapToGrid([sec(tag.fileAt)], grid, durationInFrames)[0];
      fileAt = p.partitions.map((_, b) => f0 + b * 6);
    }
  }
  const relabelAt = p.relabelAt !== undefined && p.relabelTo ? snapToGrid([sec(p.relabelAt)], grid, durationInFrames)[0] : null;
  const expandAt = p.expand ? snapToGrid([sec(p.expand.at)], grid, durationInFrames)[0] : null;
  const expandDur = p.expand ? Math.max(1, sec(p.expand.dur ?? 1.2)) : 0;
  const coalesceAt = p.coalesce ? snapToGrid([sec(p.coalesce.at)], grid, durationInFrames)[0] : null;
  const lightAt = (p.light ?? []).map((l) => {
    const f0 = snapToGrid([sec(l.at)], grid, durationInFrames)[0];
    const cols = l.partitions === "all" ? p.partitions.map((_, b) => b) : l.partitions;
    return cols.map((b, k) => ({ b, frame: l.sweep ? f0 + Math.round((k * SWEEP_MS * fps) / 1000) : f0 }));
  });
  const pulseAt = (p.pulse ?? []).map((x) => snapToGrid([sec(x.at)], grid, durationInFrames)[0]);
  const linkAt = (p.links ?? []).map((x) => snapToGrid([sec(x.at)], grid, durationInFrames)[0]);
  const crossing =
    !tag && p.maxInFlight !== undefined
      ? crossingPlan(p.items, n, p.maxInFlight, p.moveAt, p.moveSpan, fps, durationInFrames, grid)
      : null;
  const legacy = tag ? null : crossing ? null : partitionTiming(p.items, n, p.moveAt, p.moveSpan, fps, durationInFrames, grid);
  return { n, tagAt, sortAt, fileAt, relabelAt, expandAt, expandDur, coalesceAt, lightAt, pulseAt, linkAt, crossing, legacy };
};

export const PartitionGrid: React.FC<PartitionGridProps> = (props) => {
  const {
    partitions,
    items,
    beforeLabel,
    afterLabel,
    moveAt,
    moveSpan,
    colorByDestination = true,
    fit = "box",
    idle = "none",
    pulse = [],
    links = [],
    tag,
    relabelTo,
    expand,
    coalesce,
    light = [],
  } = props;
  const { frame, fps, durationInFrames, width, height, grid, continued } = useScene();
  /** Drawn on frame 0: a continuation, or `enter: "none"`. */
  const built = continued || props.enter === "none";
  const s = useScale();
  const n = partitions.length;
  const gap = 24 * s;
  const captionH = 80 * s;
  const headerH = 70 * s;
  const colW = (width - gap * (n - 1)) / n;
  const plan = partitionPlan(props, fps, durationInFrames, grid);
  const legacyT = plan.legacy ?? partitionTiming(items, n, moveAt, moveSpan, fps, durationInFrames, grid);
  const { start, end, moveStart, moveStartFor, appearAt } = legacyT;

  const cross = plan.crossing;
  const maxSlots = cross
    ? cross.restRows
    : Math.max(
        ...partitions.map((_, b) => Math.max(start.filter((x) => x.bin === b).length, end.filter((x) => x.bin === b).length)),
        1,
      );
  const itemGap = 12 * s;
  const binTop0 = captionH + headerH;
  let binTop = binTop0;
  let binH = height - binTop;
  let itemH = Math.min(84 * s, (binH - 24 * s) / maxSlots - 12 * s);
  let top = 0;
  /** Bin height for `rows` rows of chips. */
  const binHFor = (rows: number) => 28 * s + rows * (itemH + itemGap) - itemGap;
  if (fit === "content") {
    // Chips may grow past the 84 px cap to use the box height (up to CONTENT_CHIP_CAP).
    const avail = height - binTop0 - 28 * s;
    itemH = Math.min(CONTENT_CHIP_CAP * s, avail / maxSlots - itemGap);
    // maxInFlight: the transit row must fit too (the grid grows downwards while chips move).
    const peak = cross ? cross.usedRows : maxSlots;
    if (peak > maxSlots && binHFor(peak) > avail + 28 * s) itemH = avail / peak - itemGap;
    // Centre on the end state, so the last frame equals a freshly drawn grid of the same items.
    binH = binHFor(cross ? cross.endRows : maxSlots);
    top = Math.max(0, (height - binTop0 - binH) / 2);
  }
  /** Centred resting position; with maxInFlight the grid only rises while the transit rows need room. */
  const topRest = top;
  // Type grows with the chip (up to 1.6x) when content-fit chips exceed the old 84 px cap.
  const fs = Math.min(itemH * 0.45, 32 * s * Math.max(1, Math.min(1.6, itemH / (84 * s))));
  const pitchY = itemH + itemGap;

  // ---- column geometry (with expand) ----
  const ex = expand && plan.expandAt !== null ? Easing.inOut(Easing.cubic)(progress(frame, plan.expandAt, plan.expandDur) === 0 ? 0 : Math.min(1, (frame - plan.expandAt) / plan.expandDur)) : 0;
  // Expanded columns use the full box height: caption/headers move to the top, bins stretch down.
  top = top * (1 - ex);
  binTop = binTop0 + top;
  if (fit === "content") binH = binH + (height - binTop0 - binH) * ex;
  // maxInFlight: bins grow by the transit row while chips move, then ease to the end-state rows.
  // The grid rises only as far as the current rows need and eases back with them, so the last
  // frame sits exactly where a freshly drawn end-state grid would (loops line up with frame 0).
  if (cross) {
    const rows = cross.rowsAt(frame);
    binH = binHFor(rows);
    if (fit === "content") {
      top = Math.max(0, Math.min(topRest, height - binTop0 - binH)) * (1 - ex);
      binTop = binTop0 + top;
    }
  }
  const total = expand?.total ?? n;
  const pitch2 = width / Math.max(1, total);
  const gap2 = pitch2 > 12 ? pitch2 * 0.2 : Math.min(1, pitch2 * 0.25);
  const w2 = pitch2 - gap2;
  // After expanding, the columns that hold data keep a readable width, centred on their slot.
  const litW = expand ? Math.max(w2, 96 * s) : w2;
  const litX = (slot: number) => Math.max(0, Math.min(width - litW, slot * pitch2 + w2 / 2 - litW / 2));
  const colX = (b: number) => b * (colW + gap) + ((expand ? litX(expand.slots[b]) : b * pitch2) - b * (colW + gap)) * ex;
  const colWidth = () => colW + (litW - colW) * ex;
  const dotH = Math.max(8 * s, Math.min(itemH, 84 * s) * 0.3);
  const chipH = itemH + (dotH - itemH) * ex;
  const pitchYNow = pitchY + (dotH + 2 - pitchY) * ex;
  const inset = 14 * s * (1 - ex) + (litW * 0.1) * ex;

  const place = (b: number, slot: number) => ({
    x: b * (colW + gap) + 14 * s,
    y: binTop + 14 * s + slot * (itemH + itemGap),
  });
  /** Unit space (fractional column, slot) -> pixels, following expand. */
  const placeU = (bx: number, sy: number) => {
    const b0 = Math.floor(bx);
    const f = bx - b0;
    const x0 = colX(Math.min(n - 1, Math.max(0, b0)));
    const x1 = colX(Math.min(n - 1, Math.max(0, b0 + 1)));
    const xb = b0 >= n - 1 ? x0 + f * (colWidth() + gap) : x0 + (x1 - x0) * f;
    return { x: xb + inset, y: binTop + 14 * s * (1 - ex) + sy * pitchYNow };
  };

  const anyMoving = cross ? frame >= cross.firstDepart : frame >= moveStart;
  const caption = anyMoving && afterLabel ? afterLabel : beforeLabel;

  // ---- light (cumulative per column) ----
  const lightState = (b: number): { state?: SemanticState | "dim"; t: number; prev?: SemanticState | "dim" } => {
    let cur: SemanticState | "dim" | undefined;
    let prevState: SemanticState | "dim" | undefined;
    let f0 = -Infinity;
    light.forEach((l, k) => {
      for (const x of plan.lightAt[k]) {
        if (x.b === b && frame >= x.frame && x.frame >= f0) {
          prevState = cur;
          cur = l.state;
          f0 = x.frame;
        }
      }
    });
    return { state: cur, prev: prevState, t: cur ? progress(frame, f0, 8) : 0 };
  };
  const dimOf = (b: number) => {
    const L = lightState(b);
    const was = L.prev === "dim" ? 1 : 0;
    const now = L.state === "dim" ? 1 : 0;
    return 1 - 0.7 * (was + (now - was) * L.t);
  };

  // ---- tag mode positions ----
  const tagSlot = (i: number) => {
    if (!tag || plan.sortAt === null) return start[i].slot;
    const b = items[i].from;
    const inBin = items.map((_, k) => k).filter((k) => items[k].from === b);
    const sorted = [...inBin].sort((x, y) => (items[x].to ?? items[x].from) - (items[y].to ?? items[y].from) || x - y);
    return sorted.indexOf(i);
  };

  // Item position in px + motion state.
  const itemPos = (i: number): { x: number; y: number; t: number; moving: boolean; crossing: boolean; col?: number } => {
    if (tag) {
      const t = plan.sortAt !== null ? progress(frame, plan.sortAt, MOVE_FRAMES) : 0;
      const sy = start[i].slot + (tagSlot(i) - start[i].slot) * t;
      return { ...placeU(items[i].from, sy), t: t > 0 && t < 1 ? t : 0, moving: t > 0 && t < 1, crossing: false };
    }
    if (cross) {
      const u = cross.pos(i, frame);
      return { ...placeU(u.x, u.y), t: u.t, moving: u.moving, crossing: u.crossing, col: Math.round(u.x) };
    }
    const ms = moveStartFor(i);
    const t = ms === null ? 0 : progress(frame, ms, MOVE_FRAMES);
    const a = place(start[i].bin, start[i].slot);
    const z = place(end[i].bin, end[i].slot);
    const arc = Math.sin(t * Math.PI) * -40 * s;
    if (!expand) return { x: a.x + (z.x - a.x) * t, y: a.y + (z.y - a.y) * t + arc, t, moving: t > 0 && t < 1, crossing: false };
    const u = placeU(start[i].bin + (end[i].bin - start[i].bin) * t, start[i].slot + (end[i].slot - start[i].slot) * t);
    return { x: u.x, y: u.y + arc, t, moving: t > 0 && t < 1, crossing: false };
  };

  const relabelT = plan.relabelAt !== null ? (frame - plan.relabelAt) / FLIP : -1;
  const headerText = (b: number) => (relabelTo && relabelT >= 0.5 ? (relabelTo[b] ?? partitions[b]) : partitions[b]);
  const headerFlip = relabelT >= 0 && relabelT <= 1 ? Math.abs(Math.cos(relabelT * Math.PI)) : 1;

  const coalesceT = plan.coalesceAt !== null ? progress(frame, plan.coalesceAt, COALESCE) : 0;
  const inCoalesced = (j: number) => !!coalesce?.groups.some(([a, b]) => j >= a && j <= b);
  // Virtual column geometry (expanded index space) for drawing empty columns and merges.
  const vX = (j: number) => {
    const real = expand ? expand.slots.indexOf(j) : j;
    if (real >= 0 && real < n) return colX(real);
    return j * pitch2;
  };

  const posCache = items.map((_, i) => itemPos(i));
  const jitter = (i: number) => {
    if (idle !== "jitter" || frame < 1 || posCache[i].moving) return { dx: 0, dy: 0 };
    const ph = seeded(i + 1) * Math.PI * 2;
    const w = (2 * Math.PI * 1.5 * frame) / fps;
    return { dx: 3 * s * Math.sin(w + ph), dy: 3 * s * Math.cos(w * 0.8 + ph * 1.7) };
  };

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          top: top,
          left: 0,
          right: 0,
          height: captionH,
          textAlign: "center",
          fontFamily: fonts.heading,
          fontWeight: 800,
          fontSize: 38 * s,
          color: colors.accent,
        }}
      >
        {caption}
      </div>
      {expand && ex > 0 ? (
        <div
          style={{
            position: "absolute",
            top: binTop + binH - 72 * s,
            left: "39%",
            transform: "translateX(-50%)",
            whiteSpace: "nowrap",
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: 32 * s,
            color: colors.background,
            background: colors.accent,
            borderRadius: radius.chip,
            padding: `${6 * s}px ${16 * s}px`,
            zIndex: 4,
          }}
        >
          {`${expand.counterLabel ?? "partitions"} ${Math.round(n + (expand.total - n) * ex)}`}
        </div>
      ) : null}
      {/* Empty columns that appear when expanding. */}
      {expand && ex > 0
        ? Array.from({ length: expand.total }, (_, j) =>
            expand.slots.includes(j) ? null : (
              <div
                key={`v${j}`}
                style={{
                  position: "absolute",
                  top: binTop,
                  left: j * pitch2,
                  width: w2,
                  height: binH,
                  borderRadius: Math.min(radius.card, w2 / 2),
                  border: w2 > 6 ? `1px solid ${alpha(colors.textMuted, 0.5)}` : undefined,
                  background: alpha(colors.textMuted, 0.18),
                  boxSizing: "border-box",
                  opacity: ex * (inCoalesced(j) ? 1 - coalesceT : 1),
                }}
              />
            ),
          )
        : null}
      {partitions.map((p, b) => {
        const L = lightState(b);
        const lc = L.state && L.state !== "dim" ? semantic[L.state] : undefined;
        const pc = partitionColor(b);
        const dim = dimOf(b);
        const vj = expand ? expand.slots[b] : b;
        const merged = coalesce && inCoalesced(vj) ? 1 - coalesceT : 1;
        return (
          <div key={b}>
            <div
              style={{
                position: "absolute",
                top: top + captionH,
                left: colX(b),
                width: colWidth(),
                height: headerH,
                textAlign: "center",
                fontFamily: fonts.code,
                fontWeight: 700,
                fontSize: 30 * s,
                color: pc,
                ...(built ? {} : enter(progress(frame, b * 3, 10), 10)),
                // The header hands over from the partition name to the key it holds.
                ...(ex > 0 ? { opacity: Math.abs(1 - 2 * ex) } : {}),
                ...(headerFlip !== 1 ? { transform: `scaleY(${headerFlip})` } : {}),
                whiteSpace: "nowrap",
              }}
            >
              {ex > 0.5 ? [...new Set(items.filter((it) => (it.to ?? it.from) === b).map((it) => it.key))].join(" ") : headerText(b)}
            </div>
            <div
              style={{
                position: "absolute",
                top: binTop,
                left: colX(b),
                width: colWidth(),
                height: binH,
                borderRadius: ex > 0 ? Math.min(radius.card, colWidth() / 2) : radius.card,
                border: `2px dashed ${alpha(lc ? mixColor(pc, lc, L.t) : pc, 0.6)}`,
                background: lc ? alpha(lc, 0.05 + 0.2 * L.t) : alpha(pc, 0.05 + 0.55 * ex),
                boxSizing: "border-box",
                ...(dim !== 1 || merged !== 1 ? { opacity: dim * merged } : {}),
                ...(ex > 0.5 ? { zIndex: 1 } : {}),
              }}
            />
          </div>
        );
      })}
      {/* Coalesced columns: one wider outline per range. */}
      {coalesce && coalesceT > 0
        ? coalesce.groups.map(([a, b], k) => {
            const x0 = vX(a);
            const x1 = vX(b) + (expand ? w2 * ex + colW * (1 - ex) : colW);
            return (
              <div
                key={`co${k}`}
                style={{
                  position: "absolute",
                  top: binTop,
                  left: x0 + ((x0 + x1) / 2 - x0) * (1 - coalesceT),
                  width: (x1 - x0) * coalesceT,
                  height: binH,
                  borderRadius: Math.min(radius.card, (x1 - x0) / 2),
                  // Muted (textMuted outline, surface fill): merged empties must not read as extra
                  // partitions next to the partition-coloured data columns.
                  border: `${4 * s}px solid ${colors.textMuted}`,
                  background: alpha(colors.surface, 0.85),
                  boxSizing: "border-box",
                  opacity: coalesceT,
                }}
              />
            );
          })
        : null}
      {/* Tag mode: outline around each column's stack ("map output" files). */}
      {tag
        ? plan.fileAt.map((f0, b) => {
            const p = progress(frame, f0, 8);
            if (p <= 0) return null;
            const count = items.filter((it) => it.from === b).length;
            const h = count * pitchY + 10 * s;
            return (
              <div
                key={`file${b}`}
                style={{
                  position: "absolute",
                  top: binTop + 4 * s,
                  left: colX(b) + 4 * s,
                  width: colW - 8 * s,
                  height: h,
                  borderRadius: radius.chip,
                  border: `3px solid ${colors.text}`,
                  boxSizing: "border-box",
                  opacity: p,
                  transform: `scale(${1.06 - 0.06 * p})`,
                  zIndex: 3,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "100%",
                    transform: "translate(-50%, 6px)",
                    fontFamily: fonts.code,
                    fontWeight: 700,
                    fontSize: 24 * s,
                    color: colors.text,
                    background: colors.background,
                    padding: `${2 * s}px ${8 * s}px`,
                    borderRadius: radius.chip,
                    whiteSpace: "nowrap",
                  }}
                >
                  {tag.fileLabel ?? "map output"}
                </div>
              </div>
            );
          })
        : null}
      {/* Links: dashed connector through every item of a key. */}
      {links.length ? (
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" }}>
          {links.map((l, k) => {
            const p = progress(frame, plan.linkAt[k], LINK);
            if (p <= 0) return null;
            const ids = items
              .map((_, i) => i)
              .filter((i) => items[i].key === l.key)
              .sort((a, b) => posCache[a].x - posCache[b].x || posCache[a].y - posCache[b].y);
            const pts = ids.map((i) => ({ x: posCache[i].x - inset + colWidth() / 2, y: posCache[i].y + chipH / 2 }));
            if (pts.length < 2) return null;
            const segs = pts.slice(1).map((q, j) => Math.hypot(q.x - pts[j].x, q.y - pts[j].y));
            let left = segs.reduce((a, b) => a + b, 0) * p;
            const out = [pts[0]];
            for (let j = 0; j < segs.length && left > 0; j++) {
              const f = Math.min(1, left / segs[j]);
              out.push({ x: pts[j].x + (pts[j + 1].x - pts[j].x) * f, y: pts[j].y + (pts[j + 1].y - pts[j].y) * f });
              left -= segs[j];
            }
            const kc = partitionColor(items[ids[0]].to ?? items[ids[0]].from);
            return (
              <polyline
                key={k}
                points={out.map((q) => `${q.x},${q.y}`).join(" ")}
                fill="none"
                stroke={tag ? kc : colors.accent}
                strokeWidth={4 * s}
                strokeDasharray={`${12 * s} ${8 * s}`}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      ) : null}
      {items.map((it, i) => {
        const dest = it.to ?? it.from;
        const P = posCache[i];
        const t = P.t;
        let c = colorByDestination || t > 0.5 ? partitionColor(dest) : partitionColor(it.from);
        let tagP = 0;
        if (tag) {
          tagP = progress(frame, plan.tagAt[i], TAG_FRAMES);
          c = mixColor(partitionColor(it.from), partitionColor(dest), tagP);
        }
        if (cross) {
          // Origin colour while it waits and moves; the destination colour only as it lands.
          const la = cross.landAt[i];
          c = la === null ? partitionColor(it.from) : mixColor(partitionColor(it.from), partitionColor(dest), progress(frame, la - LAND_FRAMES, LAND_FRAMES));
        }
        const appear = built ? 1 : progress(frame, appearAt(i), 10);
        const bin = tag ? it.from : t > 0.5 ? dest : it.from;
        const dim = dimOf(cross ? Math.min(n - 1, Math.max(0, P.col ?? it.from)) : tag ? it.from : t >= 1 ? bin : it.from);
        const j = jitter(i);
        // Pulse: accent ring on items with a pulsing key.
        let ring = 0;
        pulse.forEach((pu, k) => {
          if (it.key !== pu.key) return;
          const f0 = plan.pulseAt[k];
          const until = pu.until !== undefined ? Math.round(pu.until * fps) : durationInFrames;
          if (frame < f0 || frame > until) return;
          const ph = ((frame - f0) / (0.6 * fps)) % 1;
          ring = Math.max(ring, Math.sin(ph * Math.PI));
        });
        const inFlight = props.maxInFlight !== undefined && P.crossing;
        const w = colWidth() - inset * 2;
        const labelOp = 1 - Math.min(1, ex * 2.5);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: P.x + j.dx,
              top: P.y + j.dy,
              width: expand ? w : colW - 28 * s,
              height: expand ? chipH : itemH,
              borderRadius: expand ? Math.min(radius.chip, chipH / 2) : radius.chip,
              background: inFlight ? mixColor(colors.background, c, 0.25) : alpha(c, ex > 0 ? 0.2 + 0.8 * ex : 0.2),
              border: `${expand ? Math.max(1, 3 * (1 - ex)) : 3}px solid ${c}`,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8 * s,
              fontFamily: fonts.code,
              fontWeight: 700,
              fontSize: fs,
              color: colors.text,
              opacity: appear * dim,
              zIndex: inFlight ? 3 : t > 0 && t < 1 ? 2 : 1,
              whiteSpace: "nowrap",
              overflow: "hidden",
              ...(inFlight ? { boxShadow: `0 0 0 ${5 * s}px ${colors.background}` } : {}),
              ...(ex > 0 ? { boxShadow: `0 0 ${10 * s * ex}px ${c}` } : {}),
              ...(ring > 0
                ? {
                    transform: `scale(${1 + 0.08 * ring})`,
                    boxShadow: `0 0 0 ${4 * s}px ${alpha(colors.accent, 0.9 * ring)}, 0 0 ${24 * s}px ${alpha(colors.accent, 0.6 * ring)}`,
                  }
                : {}),
            }}
          >
            {ex > 0 ? <span style={{ opacity: labelOp }}>{it.label}</span> : it.label}
            {tag && tagP > 0 ? (
              <span
                style={{
                  fontSize: fs * 0.8,
                  color: colors.background,
                  background: partitionColor(dest),
                  borderRadius: radius.chip,
                  padding: `${2 * s}px ${8 * s}px`,
                  opacity: tagP,
                  transform: `scale(${0.6 + 0.4 * tagP})`,
                }}
              >
                →{tag.targets[dest] ?? dest}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

export const partitionGridCues: CueFn<PartitionGridProps> = (props, { fps, durationInFrames, grid, continued }) => {
  const { partitions, items, moveAt, moveSpan } = props;
  const plan = partitionPlan(props, fps, durationInFrames, grid);
  const out: Cue[] = [];
  const { appearAt } = partitionTiming(items, partitions.length, moveAt, moveSpan, fps, durationInFrames, grid);
  if (!continued && props.enter !== "none") out.push(...items.map((_, i) => ({ frame: appearAt(i), sound: "tick" as const })));
  if (plan.legacy) {
    const { moveStartFor, crossers, settleAt } = plan.legacy;
    // One swoosh per item that actually crosses partitions; quiet slides and static items are silent.
    out.push(...crossers.map((i) => ({ frame: Math.round(moveStartFor(i)!), sound: "swoosh" as const })));
    // Everything has settled into its partition.
    if (settleAt !== null) out.push({ frame: settleAt, sound: "snap" });
  }
  if (plan.crossing) {
    // One swoosh per departure that crosses columns (step-asides included); in-column slides are silent.
    plan.crossing.crossStarts.forEach((f) => out.push({ frame: f, sound: "swoosh" }));
    if (plan.crossing.settleAt !== null) out.push({ frame: plan.crossing.settleAt, sound: "snap" });
  }
  plan.tagAt.forEach((f) => out.push({ frame: f, sound: "tick" }));
  if (plan.sortAt !== null) out.push({ frame: plan.sortAt, sound: "glide" });
  plan.fileAt.forEach((f) => out.push({ frame: f, sound: "snap" }));
  if (plan.relabelAt !== null) out.push({ frame: plan.relabelAt, sound: "click" });
  if (plan.expandAt !== null) out.push({ frame: plan.expandAt, sound: "glide" });
  if (plan.coalesceAt !== null) out.push({ frame: plan.coalesceAt + COALESCE, sound: "snap" });
  plan.lightAt.forEach((cols) => cols.forEach((c) => out.push({ frame: c.frame, sound: "tick" })));
  plan.pulseAt.forEach((f) => out.push({ frame: f, sound: "pop" }));
  plan.linkAt.forEach((f) => out.push({ frame: f, sound: "tick" }));
  return out;
};
