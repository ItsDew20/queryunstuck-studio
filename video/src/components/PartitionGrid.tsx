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

const easeOut = Easing.out(Easing.cubic);
const LANES = [-0.85, 0.85, -1.95, 1.95];

/** One leg of an item's motion: from (bin, slot) to (bin, slot) starting at `start`. */
interface Leg {
  start: number;
  dur: number;
  a: { bin: number; slot: number };
  b: { bin: number; slot: number };
  /** Arc height in slot units (negative = up). */
  arc: number;
}

/** Position of an item in unit space (x = column, y = slot) at `frame`, given its legs. */
const legPos = (legs: Leg[], rest: { bin: number; slot: number }, frame: number) => {
  let cur = { x: rest.bin, y: rest.slot, t: 0, moving: false };
  for (const L of legs) {
    if (frame < L.start) break;
    const raw = Math.min(1, (frame - L.start) / L.dur);
    const t = easeOut(raw);
    cur = {
      x: L.a.bin + (L.b.bin - L.a.bin) * t,
      y: L.a.slot + (L.b.slot - L.a.slot) * t + Math.sin(raw * Math.PI) * L.arc,
      t: raw,
      moving: raw > 0 && raw < 1,
    };
  }
  return cur;
};

/**
 * Collision-free crossing plan (maxInFlight mode). Works in unit space (columns x slots) so the
 * visuals and the cue function agree without knowing the box size. Stayers hold their slots, each
 * crosser lands below the target's original stack (in arrival order), departures are spaced by at least
 * travel / maxInFlight and the swoosh gap, and a departure is pushed later until its chip box never
 * intersects another in-flight chip on any frame. Finally every column compacts upwards (a quiet,
 * order-preserving glide) and settles with a snap. End order per partition: stayers, then arrivals,
 * each in item order.
 */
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
  const { start } = partitionSlots(items, n);
  const moveStart = Math.round((moveAt ?? durationInFrames / fps / 3) * fps);
  const span = Math.max(1, Math.round(durationInFrames * Math.min(0.8, Math.max(0.1, moveSpan ?? 0.35))));
  const crossers = items.map((_, i) => i).filter((i) => (items[i].to ?? items[i].from) !== items[i].from);
  const coarse = coarseGrid(grid, minGapFrames("swoosh", fps));
  const gapStep = coarse ? coarse.step : Math.ceil(minGapFrames("swoosh", fps));
  const minSpacing = Math.max(Math.ceil(MOVE_FRAMES / Math.max(1, maxInFlight)), gapStep);
  const nominal = snapToGrid(
    crossers.map((_, k) => Math.round(moveStart + (k * span) / Math.max(1, crossers.length))),
    coarse,
    durationInFrames,
  );
  const legs: Leg[][] = items.map(() => []);
  const departAt = new Map<number, number>();
  const startCount = new Array(n).fill(0);
  start.forEach((x) => startCount[x.bin]++);
  const arrivals = new Array(n).fill(0);
  const landSlot = new Map<number, number>();
  const intersects = (i: number, s0: number, leg: Leg) => {
    for (let f = s0; f <= s0 + MOVE_FRAMES; f++) {
      const me = legPos([leg], start[i], f);
      for (const j of crossers) {
        if (j === i || !departAt.has(j)) continue;
        const L = legs[j][0];
        if (f < L.start || f > L.start + L.dur) continue;
        const o = legPos(legs[j], start[j], f);
        if (Math.abs(o.x - me.x) < 0.98 && Math.abs(o.y - me.y) < 0.98) return true;
      }
    }
    return false;
  };
  let prev = -Infinity;
  crossers.forEach((i, k) => {
    const d = items[i].to!;
    // Arrivals land below everything that started in the target (always free), in arrival order.
    const slot = startCount[d] + arrivals[d]++;
    let s0 = Math.max(nominal[k], prev + minSpacing);
    const lane = LANES[k % Math.min(LANES.length, Math.max(1, maxInFlight) * 2)];
    const mk = (f: number): Leg => ({ start: f, dur: MOVE_FRAMES, a: start[i], b: { bin: d, slot }, arc: lane });
    const cap = Math.max(0, durationInFrames - MOVE_FRAMES - 1);
    if (moveStart < 0) s0 = -4 * MOVE_FRAMES; // negative moveAt: already moved before the scene (continuations)
    else {
      while (s0 < cap && intersects(i, s0, mk(s0))) s0 += coarse ? coarse.step : 2;
      s0 = Math.min(s0, cap);
    }
    legs[i].push(mk(s0));
    departAt.set(i, s0);
    landSlot.set(i, slot);
    prev = s0;
  });
  const lastLand = crossers.length ? Math.max(...crossers.map((i) => departAt.get(i)! + MOVE_FRAMES)) : null;
  // Compaction: per column, order by current slot, glide to 0..k-1.
  const compactAt = lastLand === null ? null : lastLand + 2;
  const finalSlot = items.map((_, i) => (landSlot.has(i) ? landSlot.get(i)! : start[i].slot));
  const finalBin = items.map((it) => it.to ?? it.from);
  const compacted = new Array(items.length).fill(0);
  for (let b = 0; b < n; b++) {
    const here = items.map((_, i) => i).filter((i) => finalBin[i] === b).sort((x, y) => finalSlot[x] - finalSlot[y]);
    here.forEach((i, k) => (compacted[i] = k));
  }
  if (compactAt !== null)
    items.forEach((_, i) => {
      if (compacted[i] !== finalSlot[i])
        legs[i].push({ start: compactAt, dur: MOVE_FRAMES, a: { bin: finalBin[i], slot: finalSlot[i] }, b: { bin: finalBin[i], slot: compacted[i] }, arc: 0 });
    });
  const anyCompaction = items.some((_, i) => compacted[i] !== finalSlot[i]);
  const settleAt = compactAt === null ? null : anyCompaction ? compactAt + MOVE_FRAMES : lastLand;
  const maxSlot = Math.max(1, ...finalSlot.map((s) => s + 1), ...start.map((s) => s.slot + 1));
  return { start, legs, crossers, departAt, settleAt, maxSlot, moveStart, compacted, finalBin };
};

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
  const s = useScale();
  const n = partitions.length;
  const gap = 24 * s;
  const captionH = 80 * s;
  const headerH = 70 * s;
  const colW = (width - gap * (n - 1)) / n;
  const plan = partitionPlan(props, fps, durationInFrames, grid);
  const legacyT = plan.legacy ?? partitionTiming(items, n, moveAt, moveSpan, fps, durationInFrames, grid);
  const { start, end, moveStart, moveStartFor, appearAt } = legacyT;

  const maxSlots = plan.crossing
    ? plan.crossing.maxSlot
    : Math.max(
        ...partitions.map((_, b) => Math.max(start.filter((x) => x.bin === b).length, end.filter((x) => x.bin === b).length)),
        1,
      );
  const itemGap = 12 * s;
  let binTop = captionH + headerH;
  let binH = height - binTop;
  let itemH = Math.min(84 * s, (binH - 24 * s) / maxSlots - 12 * s);
  let top = 0;
  if (fit === "content") {
    itemH = Math.min(84 * s, (height - binTop - 28 * s) / maxSlots - itemGap);
    binH = 28 * s + maxSlots * (itemH + itemGap) - itemGap;
    top = Math.max(0, (height - binTop - binH) / 2);
    binTop += top;
  }
  const fs = Math.min(32 * s, itemH * 0.45);
  const pitchY = itemH + itemGap;

  // ---- column geometry (with expand) ----
  const ex = expand && plan.expandAt !== null ? Easing.inOut(Easing.cubic)(progress(frame, plan.expandAt, plan.expandDur) === 0 ? 0 : Math.min(1, (frame - plan.expandAt) / plan.expandDur)) : 0;
  const total = expand?.total ?? n;
  const pitch2 = width / Math.max(1, total);
  const gap2 = pitch2 > 12 ? pitch2 * 0.2 : Math.min(1, pitch2 * 0.25);
  const w2 = pitch2 - gap2;
  const colX = (b: number) => b * (colW + gap) + ((expand?.slots[b] ?? b) * pitch2 - b * (colW + gap)) * ex;
  const colWidth = () => colW + (w2 - colW) * ex;
  const dotH = Math.max(8 * s, itemH * 0.3);
  const chipH = itemH + (dotH - itemH) * ex;
  const pitchYNow = pitchY + (dotH + 2 - pitchY) * ex;
  const inset = 14 * s * (1 - ex) + (w2 * 0.1) * ex;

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

  const anyMoving = plan.crossing ? frame >= (plan.crossing.departAt.size ? Math.min(...plan.crossing.departAt.values()) : Infinity) : frame >= moveStart;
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
  const itemPos = (i: number) => {
    if (tag) {
      const t = plan.sortAt !== null ? progress(frame, plan.sortAt, MOVE_FRAMES) : 0;
      const sy = start[i].slot + (tagSlot(i) - start[i].slot) * t;
      return { ...placeU(items[i].from, sy), t: t > 0 && t < 1 ? t : 0, moving: t > 0 && t < 1, crossing: false };
    }
    if (plan.crossing) {
      const c = plan.crossing;
      const u = legPos(c.legs[i], c.start[i], frame);
      const crossingNow = u.moving && c.departAt.has(i) && frame < c.departAt.get(i)! + MOVE_FRAMES;
      return { ...placeU(u.x, u.y), t: u.t, moving: u.moving, crossing: crossingNow };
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
            top: top + captionH + 4 * s,
            right: 0,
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
                ...(continued ? {} : enter(progress(frame, b * 3, 10), 10)),
                ...(ex > 0 ? { opacity: 1 - ex } : {}),
                ...(headerFlip !== 1 ? { transform: `scaleY(${headerFlip})` } : {}),
                whiteSpace: "nowrap",
              }}
            >
              {headerText(b)}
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
                  border: `2px solid ${colors.accent}`,
                  background: alpha(colors.accent, 0.14),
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
        const appear = continued ? 1 : progress(frame, appearAt(i), 10);
        const bin = tag ? it.from : plan.crossing ? (P.crossing ? dest : plan.crossing.finalBin[i]) : t > 0.5 ? dest : it.from;
        const dim = dimOf(tag ? it.from : t >= 1 || (plan.crossing && !P.crossing && (plan.crossing.departAt.get(i) ?? Infinity) <= frame) ? bin : it.from);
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
  if (!continued) out.push(...items.map((_, i) => ({ frame: appearAt(i), sound: "tick" as const })));
  if (plan.legacy) {
    const { moveStartFor, crossers, settleAt } = plan.legacy;
    // One swoosh per item that actually crosses partitions; quiet slides and static items are silent.
    out.push(...crossers.map((i) => ({ frame: Math.round(moveStartFor(i)!), sound: "swoosh" as const })));
    // Everything has settled into its partition.
    if (settleAt !== null) out.push({ frame: settleAt, sound: "snap" });
  }
  if (plan.crossing) {
    plan.crossing.crossers.forEach((i) => out.push({ frame: plan.crossing!.departAt.get(i)!, sound: "swoosh" }));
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
