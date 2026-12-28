import React from "react";
import { alpha, colors, partitionColor, radius } from "../brand";
import { fonts } from "../fonts";
import { activeStep, mix, progress, stepStarts, type Grid, type Timed } from "../lib/anim";
import { useScene } from "../lib/scene";
import { useScale } from "../lib/ui";
import { fmt, type Cell } from "../lib/table";
import { type Cue, type CueFn } from "../lib/sfx";
import { captionCues, StepCaption } from "../lib/stepcaption";

export interface StorageStep extends Timed {
  /** Bold caption chip above the strip for this step (e.g. "Avro: binary rows, schema embedded"). */
  label?: string;
  /** Muted second line in the caption chip. */
  note?: string;
  /** Re-order the strip: record by record or column by column. */
  layout?: "rows" | "columns";
  /** Neutral block slid into slot 0 (e.g. "schema"); `null` removes it. */
  header?: string | null;
  /** Columns (names or indices) that a query reads; the rest dim. `null` clears it. */
  read?: Array<string | number> | null;
  /** Move the strip to the "on disk" or "in memory" lane. */
  tier?: "disk" | "memory";
  /** Real text of the format, shown in place of the source table; `null` brings the table back. */
  sample?: string[] | null;
}

export interface StorageLayoutProps {
  columns: string[];
  rows: Cell[][];
  /** Mini table name, e.g. "orders". */
  title?: string;
  /** Initial strip order (default "rows"). */
  layout?: "rows" | "columns";
  /** Mini source table above the strip; cells fly from it into the strip at scene start (default true). */
  showTable?: boolean;
  /** Lane labels, drawn once a step uses `tier` (default ["on disk", "in memory"]). */
  tierLabels?: [string, string];
  steps?: StorageStep[];
  /** Gentle idle motion after the last step (default "pulse"). */
  idle?: "pulse" | "none";
  /**
   * "box" (default): v1 sizing. "content": the diagram scales to fill the box (up to 1.6x), the strip
   * wraps to 2 lines when that makes chips clearly bigger, and caption notes are >= 32 px.
   */
  fit?: "box" | "content";
  /**
   * When a `tier: "memory"` step lifts the strip, leave a dimmed (30%) copy of the chips in the
   * "on disk" lane, so the file visibly stays on disk (default false).
   */
  keepDiskCopy?: boolean;
  /** Without a table: keep the strip up near the caption until a `tier` step needs the lanes. */
  centerStrip?: boolean;
}

interface SState {
  layout: "rows" | "columns";
  header: string | null;
  read: number[] | null;
  tier: "disk" | "memory" | null;
}

/** Frames for a chip to travel to a new slot, and the stagger between chips (~30 ms). */
const MOVE_FRAMES = 14;
const MOVE_STAGGER = 1;
/** Fly-in from the mini table: each cell takes FLY_FRAMES, all done by FLY_DONE (0.6 s at 30 fps). */
const FLY_FRAMES = 10;
const FLY_DONE = 18;
/** Frames the read cursor spends per strip slot (keeps read ticks >= 150 ms apart). */
const CURSOR_PER_SLOT = 5;
const CURSOR_LEAD = 4;
const TIER_FRAMES = 14;

const colIdx = (columns: string[], c: string | number) => (typeof c === "number" ? c : columns.indexOf(c));

/** Cumulative strip state after each step (index -1 = before any step). */
export const storageStates = (p: StorageLayoutProps): SState[] => {
  let st: SState = { layout: p.layout ?? "rows", header: null, read: null, tier: null };
  const out: SState[] = [st];
  for (const step of p.steps ?? []) {
    st = {
      layout: step.layout ?? st.layout,
      header: step.header !== undefined ? step.header : st.header,
      read:
        step.read !== undefined
          ? step.read === null
            ? null
            : step.read.map((c) => colIdx(p.columns, c)).filter((c) => c >= 0)
          : st.read,
      tier: step.tier ?? st.tier,
    };
    out.push(st);
  }
  return out;
};

/** Chip ids in strip order for a layout (id = row * C + col). */
const orderFor = (layout: "rows" | "columns", R: number, C: number): number[][] =>
  layout === "rows"
    ? Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => r * C + c))
    : Array.from({ length: C }, (_, c) => Array.from({ length: R }, (_, r) => r * C + c));

const G_IN = 0.18; // gap inside a record / column block, in chip widths
const G_OUT = 0.5; // gap between blocks
const HEADER_W = 1.6;

const lineCoef = (els: number[]) => els.reduce((a, n) => a + n, 0) + Math.max(0, els.length - 1) * G_OUT;
const blockW = (n: number) => n + (n - 1) * G_IN;
/** Element widths (in chip widths) for a state's strip: [header?, ...blocks]. */
const elements = (layout: "rows" | "columns", R: number, C: number, header: boolean) => [
  ...(header ? [HEADER_W] : []),
  ...orderFor(layout, R, C).map((g) => blockW(g.length)),
];
/** Best break into two lines (index of the first element on line 2). */
const bestBreak = (els: number[], late = false) => {
  let best = 1;
  let bestW = Infinity;
  for (let b = 1; b < els.length; b++) {
    const w = Math.max(lineCoef(els.slice(0, b)), lineCoef(els.slice(b)));
    // `late`: on a tie, keep more on line 1 so the strip reads like wrapped text.
    if (w < bestW - 1e-9 || (late && Math.abs(w - bestW) < 1e-9)) {
      bestW = w;
      best = b;
    }
  }
  return { b: best, w: bestW };
};

/** Layout geometry, independent of steps so continuation scenes keep the strip in place. */
const geometry = (p: StorageLayoutProps, width: number, height: number, s0: number) => {
  const R = p.rows.length;
  const C = p.columns.length;
  const content = (p.fit ?? "box") === "content";
  const build = (s: number) => {
    const both = (["rows", "columns"] as const).map((l) => elements(l, R, C, true));
    const coef1 = Math.max(...both.map(lineCoef));
    let lines = 1;
    // Content mode keeps chips clear of the lane borders.
    const avail = content ? width - 48 * s : width;
    let w = avail / coef1;
    const w2 = avail / Math.max(...both.map((e) => bestBreak(e, content).w));
    // Content mode: wrap to 2 lines when that makes chips at least 1.3x wider (and they are small).
    const wrap = content ? w < 100 * s && w2 >= 1.3 * w : w < 60 * s;
    if (wrap && both[0].length > 1) {
      lines = 2;
      w = w2;
    }
    w = Math.min(w, 132 * s);
    const chipH = Math.min(84 * s, Math.max(54 * s, w * 0.85));
    const bracketH = 52 * s;
    const lineGap = bracketH + (content ? 36 : 12) * s;
    const stripH = lines * chipH + (lines - 1) * lineGap + bracketH;
    const laneLabelH = 36 * s;
    const lanePad = 18 * s;
    const laneH = laneLabelH + lanePad * 2 + stripH;
    /** Caption scale: content mode keeps the note (26 * capS) at >= 32 px. */
    const capS = content ? Math.max(s, 32 / 26) : s;
    const capH = content ? 150 * capS : 120 * s;
    const tTitleH = p.title ? 46 * s : 0;
    const tHeadH = 48 * s;
    const tRowH = 54 * s;
    const tableH = tTitleH + tHeadH + R * tRowH;
    const upperH = Math.max(tableH, laneH);
    const gap = 24 * s;
    const total = capH + upperH + gap + laneH;
    return { s, content, capS, lines, w, chipH, bracketH, lineGap, stripH, laneLabelH, lanePad, laneH, capH, tTitleH, tHeadH, tRowH, tableH, upperH, gap, total };
  };
  let g = build(s0);
  if (content) {
    let s = s0;
    for (let k = 0; k < 4; k++) s = Math.min(1.6 * s0, s * (height / build(s).total));
    g = build(s);
  } else if (g.total > height) g = build(s0 * (height / g.total));
  // Spread spare height: some above, some between caption and table, some between table and strip.
  const extra = Math.max(0, height - g.total);
  const share = content ? extra / 3 : Math.min(extra * 0.25, 150 * g.s);
  const top = content ? extra * 0.1 : share;
  const capGap = content ? extra * 0.4 : share;
  g = { ...g, gap: g.gap + (content ? extra * 0.5 : share) };
  const tw = Math.min(200 * g.s, (width * 0.78) / C);
  const tableX = (width - tw * C) / 2;
  const tableY = top + g.capH + capGap + (g.upperH - g.tableH) / 2;
  const upperLaneY = top + g.capH + capGap + g.upperH - g.laneH;
  const lowerLaneY = top + g.capH + capGap + g.upperH + g.gap;
  return { ...g, R, C, top, tw, tableX, tableY, upperLaneY, lowerLaneY, width };
};
type Geo = ReturnType<typeof geometry>;

interface Placed {
  /** id -> slot top-left (relative to the strip origin). */
  pos: Map<number, { x: number; y: number; slot: number }>;
  header?: { x: number; y: number; w: number };
  blocks: { ids: number[]; x0: number; x1: number; y: number; index: number }[];
  /** Strip order (ids; -1 = header). */
  order: number[];
}

const place = (st: SState, g: Geo): Placed => {
  const { R, C, w, chipH, lineGap, width, lines } = g;
  const groups = orderFor(st.layout, R, C);
  const els = elements(st.layout, R, C, st.header !== null);
  const brk = lines === 2 ? bestBreak(els, g.content).b : els.length;
  const lineOf = (e: number) => (e < brk ? 0 : 1);
  const lineWidth = (ln: number) => lineCoef(els.filter((_, e) => lineOf(e) === ln)) * w;
  // Content mode wraps like text: line 2 starts under line 1 (the block of both lines is centred).
  const blockX = (width - Math.max(lineWidth(0), lineWidth(1))) / 2;
  const xs = [0, 1].map((ln) => (g.content ? blockX : (width - lineWidth(ln)) / 2));
  const pos: Placed["pos"] = new Map();
  const blocks: Placed["blocks"] = [];
  const order: number[] = [];
  let header: Placed["header"];
  let e = 0;
  let slot = 0;
  const yOf = (ln: number) => ln * (chipH + lineGap);
  if (st.header !== null) {
    header = { x: xs[0], y: yOf(0), w: HEADER_W * w };
    xs[0] += (HEADER_W + G_OUT) * w;
    order.push(-1);
    slot++;
    e++;
  }
  groups.forEach((ids, gi) => {
    const ln = lineOf(e);
    const x0 = xs[ln];
    ids.forEach((id, k) => {
      pos.set(id, { x: x0 + k * (1 + G_IN) * w, y: yOf(ln), slot: slot++ });
      order.push(id);
    });
    const x1 = x0 + blockW(ids.length) * w;
    blocks.push({ ids, x0, x1, y: yOf(ln), index: gi });
    xs[ln] = x1 + G_OUT * w;
    e++;
  });
  return { pos, header, blocks, order };
};

/** Shared timing for visuals and sound. */
export const storageTiming = (p: StorageLayoutProps, fps: number, durationInFrames: number, grid?: Grid) => {
  const steps = p.steps ?? [];
  const starts = stepStarts(steps, fps, durationInFrames, 0.5, 1.2, grid);
  const states = storageStates(p);
  const n = p.rows.length * p.columns.length;
  const flyStagger = n > 1 ? (FLY_DONE - FLY_FRAMES) / (n - 1) : 0;
  const showTable = p.showTable ?? true;
  /** Frame the k-th chip (strip order) leaves the table, or null without a fly-in. */
  const flyStart = (k: number): number | null => (showTable ? Math.round(k * flyStagger) : null);
  /** Read cursor: frame the cursor reaches each read chip, for the step at index i. */
  const readVisits = (i: number): { id: number; frame: number }[] => {
    const st = states[i + 1];
    if (!st.read || !st.read.length) return [];
    const ids = orderFor(st.layout, p.rows.length, p.columns.length).flat();
    const off = st.header !== null ? 1 : 0;
    const readIds = ids.map((id, k) => ({ id, slot: k + off })).filter((x) => st.read!.includes(x.id % p.columns.length));
    const first = readIds[0].slot;
    return readIds.map((x) => ({ id: x.id, frame: starts[i] + CURSOR_LEAD + (x.slot - first) * CURSOR_PER_SLOT }));
  };
  return { starts, states, flyStart, readVisits, showTable };
};

export const StorageLayout: React.FC<StorageLayoutProps> = (props) => {
  const { columns, rows, title, tierLabels = ["on disk", "in memory"], steps = [], idle = "pulse" } = props;
  const { frame, fps, durationInFrames, width, height, grid } = useScene();
  const g = geometry(props, width, height, useScale());
  const s = g.s;
  const { starts, states, flyStart, readVisits, showTable } = storageTiming(props, fps, durationInFrames, grid);
  const C = columns.length;
  const si = activeStep(starts, frame);
  const cur = states[si + 1];
  const prev = states[Math.max(0, si)];
  const stepF = si >= 0 ? starts[si] : -100000;
  const P = place(cur, g);
  const Pp = place(prev, g);
  // Initial placement (fly-in target) = state before any step at >= 0.
  const firstLive = starts.findIndex((f) => f >= 0);
  const P0 = place(states[firstLive < 0 ? states.length - 1 : firstLive], g);
  const P0order = P0.order.filter((id) => id >= 0);

  // Lanes: visible once any started step uses `tier`.
  const firstTier = steps.findIndex((st, i) => st.tier !== undefined && i <= si);
  const lanesP = firstTier >= 0 ? progress(frame, starts[firstTier], 10) : 0;
  const laneY = (t: SState["tier"]) => (t === "memory" ? g.upperLaneY : g.lowerLaneY);
  const tierP = cur.tier !== prev.tier ? progress(frame, stepF, TIER_FRAMES) : 1;
  const laneTop = mix(laneY(prev.tier), laneY(cur.tier), tierP);
  const lift = props.centerStrip && !showTable ? (g.lowerLaneY - g.upperLaneY) * 0.75 * (1 - lanesP) : 0;
  const stripY = laneTop + g.laneLabelH + g.lanePad - lift;
  const stripX = 0;

  const moving = cur.layout !== prev.layout || cur.header !== prev.header;
  const readNow = cur.read;
  const dimP = JSON.stringify(cur.read) !== JSON.stringify(prev.read) ? progress(frame, stepF, 10) : 1;
  const dimOf = (r: number[] | null, col: number) => (r && !r.includes(col) ? 0.3 : 1);
  const visits = si >= 0 ? readVisits(si) : [];
  const visitOf = new Map(visits.map((v) => [v.id, v.frame]));
  const lastStep = starts.length ? starts[starts.length - 1] : 0;
  const settled = frame > Math.max(lastStep, FLY_DONE) + MOVE_FRAMES + 8;
  const t = frame / fps;

  const valueFs = (v: Cell) => Math.min(34 * s, g.chipH * 0.42, (g.w - 12 * s) / Math.max(1, fmt(v).length * 0.62));

  // ---- table ----
  // The upper lane is where the table sits: lifting the strip "into memory" fades the source table.
  const memP =
    cur.tier === "memory" ? (prev.tier !== "memory" ? tierP : 1) : prev.tier === "memory" ? 1 - tierP : 0;
  // Text sample: the latest step that sets one wins; it stands where the table stands.
  const sampleAt = steps.map((st, i) => ({ st, i })).filter((x) => x.i <= si && x.st.sample !== undefined);
  const last = sampleAt[sampleAt.length - 1];
  const sample = last?.st.sample ?? null;
  const sampleP = sample && last ? progress(frame, starts[last.i], 8) : 0;
  const tableOpacity = showTable ? (1 - memP) * (sample ? 0 : 1) : 0;
  const cellRect = (id: number) => {
    const r = Math.floor(id / C);
    const c = id % C;
    return { x: g.tableX + c * g.tw, y: g.tableY + g.tTitleH + g.tHeadH + r * g.tRowH, w: g.tw, h: g.tRowH };
  };

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <StepCaption steps={steps} starts={starts} frame={frame} s={g.capS} top={g.top} height={g.capH} width={width} />

      {/* Lanes */}
      {lanesP > 0
        ? (["memory", "disk"] as const).map((tier) => {
            const y = laneY(tier);
            const on = cur.tier === tier;
            return (
              <div
                key={tier}
                style={{
                  position: "absolute",
                  left: 0,
                  top: y,
                  width,
                  height: g.laneH,
                  borderRadius: radius.card,
                  border: `2px dashed ${alpha(on ? colors.accent : colors.border, on ? 0.7 : 0.9)}`,
                  background: alpha(on ? colors.accent : colors.surface, on ? 0.05 : 0.35),
                  boxSizing: "border-box",
                  opacity: lanesP,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 20 * s,
                    top: 8 * s,
                    fontFamily: fonts.heading,
                    fontWeight: 800,
                    fontSize: 24 * s,
                    letterSpacing: 2,
                    textTransform: "uppercase",
                    color: on ? colors.accent : colors.textMuted,
                  }}
                >
                  {tier === "disk" ? tierLabels[0] : tierLabels[1]}
                </div>
              </div>
            );
          })
        : null}

      {sample ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            width,
            top: g.tableY,
            height: g.tableH,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: sampleP,
          }}
        >
          <div
            style={{
              padding: `${18 * s}px ${26 * s}px`,
              borderRadius: radius.card,
              background: colors.surface,
              border: `2px solid ${colors.accent}`,
              fontFamily: fonts.code,
              fontSize: Math.min(36 * s, (width - 80 * s) / (Math.max(...sample.map((l) => l.length)) * 0.6)),
              lineHeight: 1.5,
              color: colors.text,
              whiteSpace: "pre",
            }}
          >
            {sample.join("\n")}
          </div>
        </div>
      ) : null}

      {/* Mini source table */}
      {showTable && tableOpacity > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: tableOpacity }}>
          {title ? (
            <div
              style={{
                position: "absolute",
                left: g.tableX,
                top: g.tableY,
                width: g.tw * C,
                height: g.tTitleH,
                fontFamily: fonts.code,
                fontSize: 30 * s,
                color: colors.textMuted,
                textAlign: "center",
              }}
            >
              {title}
            </div>
          ) : null}
          <div
            style={{
              position: "absolute",
              left: g.tableX,
              top: g.tableY + g.tTitleH,
              width: g.tw * C,
              height: g.tHeadH + rows.length * g.tRowH,
              borderRadius: radius.chip,
              background: colors.surface,
              border: `2px solid ${colors.border}`,
              boxSizing: "border-box",
            }}
          />
          {columns.map((c, ci) => (
            <div
              key={ci}
              style={{
                position: "absolute",
                left: g.tableX + ci * g.tw,
                top: g.tableY + g.tTitleH,
                width: g.tw,
                height: g.tHeadH,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: fonts.code,
                fontWeight: 700,
                fontSize: Math.min(26 * s, (g.tw - 10 * s) / Math.max(1, c.length * 0.62)),
                color: partitionColor(ci),
                borderBottom: `2px solid ${colors.border}`,
                boxSizing: "border-box",
              }}
            >
              {c}
            </div>
          ))}
          {rows.flatMap((row, r) =>
            row.map((v, c) => {
              const id = r * C + c;
              const k = P0order.indexOf(id);
              const fs = flyStart(k);
              const left = fs === null ? 1 : progress(frame, fs, 4);
              const rc = cellRect(id);
              return (
                <div
                  key={id}
                  style={{
                    position: "absolute",
                    left: rc.x,
                    top: rc.y,
                    width: rc.w,
                    height: rc.h,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: fonts.code,
                    fontStyle: v === null ? "italic" : "normal",
                    fontSize: Math.min(28 * s, (g.tw - 10 * s) / Math.max(1, fmt(v).length * 0.62)),
                    color: v === null ? colors.textMuted : colors.text,
                    opacity: 1 - 0.7 * left,
                  }}
                >
                  {fmt(v)}
                </div>
              );
            }),
          )}
        </div>
      ) : null}

      {/* Record dividers (rows) and column brackets (columns) */}
      {(() => {
        const decor = (pl: Placed, st: SState, o: number) =>
          o <= 0
            ? null
            : st.layout === "rows"
              ? pl.blocks.slice(0, -1).map((b, i) => {
                  const nb = pl.blocks[i + 1];
                  if (nb.y !== b.y) return null;
                  const x = (b.x1 + nb.x0) / 2;
                  return (
                    <div
                      key={`d${i}`}
                      style={{
                        position: "absolute",
                        left: stripX + x - 1.5 * s,
                        top: stripY + b.y - 6 * s,
                        width: 3 * s,
                        height: g.chipH + 12 * s,
                        borderRadius: 2,
                        background: colors.textMuted,
                        opacity: 0.55 * o,
                      }}
                    />
                  );
                })
              : pl.blocks.map((b) => {
                  const c = b.index;
                  const col = partitionColor(c);
                  const dim = dimOf(st.read, c);
                  return (
                    <div
                      key={`b${c}`}
                      style={{
                        position: "absolute",
                        left: stripX + b.x0,
                        top: stripY + b.y + g.chipH + 8 * s,
                        width: b.x1 - b.x0,
                        height: g.bracketH - 8 * s,
                        opacity: o * dim,
                      }}
                    >
                      <div
                        style={{
                          height: 10 * s,
                          borderLeft: `3px solid ${col}`,
                          borderRight: `3px solid ${col}`,
                          borderBottom: `3px solid ${col}`,
                          borderRadius: `0 0 ${6 * s}px ${6 * s}px`,
                        }}
                      />
                      <div
                        style={{
                          textAlign: "center",
                          fontFamily: fonts.code,
                          fontWeight: 700,
                          fontSize: Math.min(24 * s, (b.x1 - b.x0 + 30 * s) / Math.max(1, columns[c].length * 0.62)),
                          color: col,
                          marginTop: 4 * s,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {columns[c]}
                      </div>
                    </div>
                  );
                });
        const inP = moving ? progress(frame, stepF + MOVE_FRAMES, 8) : 1;
        const outP = moving ? 1 - progress(frame, stepF, 4) : 0;
        const flyDone = showTable ? progress(frame, FLY_DONE, 8) : 1;
        return (
          <>
            {moving ? decor(Pp, prev, outP) : null}
            {decor(P, cur, inP * flyDone)}
          </>
        );
      })()}

      {/* Header block */}
      {(() => {
        const hd = P.header ?? Pp.header;
        if (!hd) return null;
        const text = cur.header ?? prev.header ?? "";
        const added = cur.header !== null && prev.header === null;
        const removed = cur.header === null && prev.header !== null;
        const hp = added ? progress(frame, stepF, 12) : removed ? 1 - progress(frame, stepF, 8) : 1;
        const h = P.header ?? hd;
        return (
          <div
            style={{
              position: "absolute",
              left: stripX + h.x - (1 - hp) * 70 * s,
              top: stripY + h.y,
              width: h.w,
              height: g.chipH,
              borderRadius: radius.chip,
              background: colors.surfaceAlt,
              border: `3px solid ${colors.textMuted}`,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: Math.min(28 * s, (h.w - 16 * s) / Math.max(1, text.length * 0.76)),
              color: colors.text,
              opacity: hp * (cur.read ? 0.3 : 1),
              zIndex: 2,
            }}
          >
            {text}
          </div>
        );
      })()}

      {/* Dimmed copy left in the disk lane while the strip is in memory (fades with the lift). */}
      {props.keepDiskCopy && memP > 0
        ? rows.flatMap((row, r) =>
            row.map((v, c) => {
              const id = r * C + c;
              const z = P.pos.get(id)!;
              const col = partitionColor(c);
              return (
                <div
                  key={`disk${id}`}
                  style={{
                    position: "absolute",
                    left: stripX + z.x,
                    top: g.lowerLaneY + g.laneLabelH + g.lanePad + z.y,
                    width: g.w,
                    height: g.chipH,
                    borderRadius: radius.chip * 0.7,
                    background: alpha(col, 0.12),
                    border: `3px dashed ${col}`,
                    boxSizing: "border-box",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: fonts.code,
                    fontWeight: 700,
                    fontStyle: v === null ? "italic" : "normal",
                    fontSize: valueFs(v),
                    color: v === null ? colors.textMuted : colors.text,
                    opacity: 0.3 * memP,
                    whiteSpace: "nowrap",
                  }}
                >
                  {fmt(v)}
                </div>
              );
            }),
          )
        : null}

      {/* Chips */}
      {rows.flatMap((row, r) =>
        row.map((v, c) => {
          const id = r * C + c;
          const a = Pp.pos.get(id)!;
          const z = P.pos.get(id)!;
          const k = P.order.indexOf(id);
          const tm = moving ? progress(frame, stepF + k * MOVE_STAGGER, MOVE_FRAMES) : 1;
          let x = stripX + mix(a.x, z.x, tm);
          let y = stripY + mix(a.y, z.y, tm) - Math.sin(tm * Math.PI) * (moving && a.x !== z.x ? 46 * s : 0);
          let w = g.w;
          let h = g.chipH;
          // Fly-in from the mini table.
          const fk = P0order.indexOf(id);
          const fs = flyStart(fk);
          let flying = false;
          if (fs !== null && frame < fs + FLY_FRAMES) {
            const ft = progress(frame, fs, FLY_FRAMES);
            const rc = cellRect(id);
            const tgt = P0.pos.get(id)!;
            const tx = stripX + tgt.x;
            const ty = g.lowerLaneY + g.laneLabelH + g.lanePad + tgt.y;
            x = mix(rc.x + (rc.w - g.w) / 2, tx, ft) + Math.sin(ft * Math.PI) * (c - (C - 1) / 2) * 30 * s;
            y = mix(rc.y + (rc.h - g.chipH) / 2, ty, ft);
            w = mix(rc.w * 0.8, g.w, ft);
            h = mix(rc.h, g.chipH, ft);
            flying = true;
          }
          const col = partitionColor(c);
          const dim = mix(dimOf(prev.read, c), dimOf(cur.read, c), dimP);
          const vf = visitOf.get(id);
          const isRead = !!readNow && readNow.includes(c);
          const scaleP = isRead ? (vf !== undefined ? progress(frame, vf, 6) : 1) : 0;
          const wasRead = !!prev.read && prev.read.includes(c) && !isRead ? 1 - dimP : 0;
          const bob = idle === "pulse" && !flying ? Math.sin(2 * Math.PI * (t / 2.4) + k * 0.55) * 3 * s : 0;
          const glow = isRead && settled && idle === "pulse" ? 0.25 + 0.2 * Math.sin(2 * Math.PI * (t / 1.2)) : isRead ? 0.25 * scaleP : 0;
          const sc = 1 + 0.15 * Math.max(scaleP, wasRead);
          return (
            <div
              key={id}
              style={{
                position: "absolute",
                left: x,
                top: y + bob,
                width: w,
                height: h,
                borderRadius: radius.chip * 0.7,
                background: alpha(col, 0.22),
                border: `3px solid ${col}`,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: fonts.code,
                fontWeight: 700,
                fontStyle: v === null ? "italic" : "normal",
                fontSize: valueFs(v),
                color: v === null ? colors.textMuted : colors.text,
                opacity: (fs !== null && frame < fs ? 0 : 1) * dim,
                transform: `scale(${sc})`,
                boxShadow: glow > 0 ? `0 0 ${24 * s}px ${alpha(col, glow + 0.2)}` : undefined,
                zIndex: flying || (moving && tm > 0 && tm < 1) ? 3 : isRead ? 2 : 1,
                whiteSpace: "nowrap",
              }}
            >
              {fmt(v)}
            </div>
          );
        }),
      )}

      {/* Read cursor: walks the strip slot by slot at constant speed, so a row layout has to skip across every record. */}
      {visits.length
        ? (() => {
            const f0 = visits[0].frame;
            const f1 = visits[visits.length - 1].frame;
            if (frame < f0 - CURSOR_LEAD || frame > f1 + 12) return null;
            const slotXY = new Map<number, { x: number; y: number }>();
            P.order.forEach((id, slot) => {
              if (id >= 0) slotXY.set(slot, P.pos.get(id)!);
            });
            const firstSlot = P.pos.get(visits[0].id)!.slot;
            const lastSlot = P.pos.get(visits[visits.length - 1].id)!.slot;
            const fpos = Math.max(firstSlot, Math.min(lastSlot, firstSlot + (frame - f0) / CURSOR_PER_SLOT));
            const lo = Math.floor(fpos);
            const hi = Math.min(lastSlot, lo + 1);
            const A = slotXY.get(lo) ?? slotXY.get(hi)!;
            const B = slotXY.get(hi) ?? A;
            const ft = fpos - lo;
            const pt = A.y === B.y ? { x: mix(A.x, B.x, ft), y: A.y } : ft < 0.5 ? A : B;
            const o = progress(frame, f0 - CURSOR_LEAD, 4) * (1 - progress(frame, f1 + 4, 8));
            return (
              <div
                style={{
                  position: "absolute",
                  left: stripX + pt.x - 10 * s,
                  top: stripY + pt.y - 10 * s,
                  width: g.w + 20 * s,
                  height: g.chipH + 20 * s,
                  borderRadius: radius.chip,
                  border: `4px solid ${colors.accent}`,
                  boxShadow: `0 0 ${20 * s}px ${alpha(colors.accent, 0.5)}`,
                  boxSizing: "border-box",
                  opacity: o,
                  zIndex: 4,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: -22 * s,
                    marginLeft: -12 * s,
                    width: 0,
                    height: 0,
                    borderLeft: `${12 * s}px solid transparent`,
                    borderRight: `${12 * s}px solid transparent`,
                    borderTop: `${16 * s}px solid ${colors.accent}`,
                  }}
                />
              </div>
            );
          })()
        : null}
    </div>
  );
};

export const storageLayoutCues: CueFn<StorageLayoutProps> = (props, { fps, durationInFrames, grid }) => {
  const steps = props.steps ?? [];
  const { starts, states, flyStart, readVisits } = storageTiming(props, fps, durationInFrames, grid);
  const n = props.rows.length * props.columns.length;
  const cues: Cue[] = [];
  // Cells landing in the strip (the mix keeps one tick per 150 ms).
  let lastTick = -Infinity;
  for (let k = 0; k < n; k++) {
    const f = flyStart(k);
    if (f === null || f + FLY_FRAMES - lastTick < 5) continue;
    lastTick = f + FLY_FRAMES;
    cues.push({ frame: lastTick, sound: "tick" });
  }
  cues.push(...captionCues(steps, starts));
  steps.forEach((_, i) => {
    const f = starts[i];
    const a = states[i];
    const b = states[i + 1];
    if (a.layout !== b.layout) cues.push({ frame: f, sound: "glide" });
    if (a.header !== b.header) cues.push({ frame: f, sound: b.header !== null ? "pop" : "click" });
    if (JSON.stringify(a.read) !== JSON.stringify(b.read)) {
      if (b.read && b.read.length) cues.push(...readVisits(i).map((v) => ({ frame: v.frame, sound: "tick" as const })));
      else cues.push({ frame: f, sound: "click" });
    }
    if (a.tier !== b.tier) cues.push({ frame: f, sound: "swoosh" });
  });
  return cues;
};
