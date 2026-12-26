// GROUP BY as motion: rows gather into blocks by key, each block merges into one row and its
// aggregate counts up through the partial results. Optional HAVING-style `gate`: a bar sweeps the
// group rows, evaluates the comparison exactly, and failing rows bounce off, are struck and leave.
// Every number on screen is computed from `rows` (groupModel), never typed in.
import React from "react";
import { Easing, interpolate } from "remotion";
import { alpha, colors, partitionColor, radius, semantic } from "../brand";
import { fonts } from "../fonts";
import { coarseGrid, linear, mix, progress, snapToGrid, type Grid } from "../lib/anim";
import { useScene } from "../lib/scene";
import { Strike, strikeCue, STRIKE_FRAMES } from "../lib/strike";
import { Cell, fmt, useTableMetrics } from "../lib/table";
import { Chip, Fill, Label, useScale } from "../lib/ui";
import { minGapFrames, type Cue, type CueFn } from "../lib/sfx";
import { colIndex, TABLE_BAND } from "./DataTable";

export type Aggregate = "sum" | "count" | "min" | "max" | "avg";
export type GateOp = ">" | ">=" | "<" | "<=" | "=";

export interface GroupGate {
  op: GateOp;
  value: number;
  /** Text on the sweeping bar, e.g. "SUM > 50" (default "<op> <value>"). */
  label?: string;
  /** Seconds (default 0.4; never before the collapse has settled). */
  at?: number;
}

export interface GroupCollapseProps {
  columns: string[];
  rows: Cell[][];
  title?: string;
  /** Key column (name or index). */
  groupBy: string | number;
  /** Aggregated column (name or index). */
  value: string | number;
  aggregate?: Aggregate;
  /** Header of the output column (default "<AGG>(<col>)"). */
  outputColumn?: string;
  /** Chip above the table, e.g. "GROUP BY name". */
  label?: string;
  /** Seconds when the rows start to gather (default 0.4). */
  collapseAt?: number;
  /** Show the terms ("50 + 70") beside each group (default true). */
  showFormula?: boolean;
  /** Open already grouped (continuation scene). */
  startCollapsed?: boolean;
  gate?: GroupGate;
  /** "none" disables the idle tint pulse after the last step (default "pulse"). */
  idle?: "pulse" | "none";
  /**
   * "content": once grouped, the table grows to use the box (rows >= 56 px, table >= 70% of the
   * zone width when the box allows), easing up as the other columns fold away. Default "box" (v1 size).
   */
  fit?: "box" | "content";
}

// ---------- model: everything shown is computed here ----------
export interface GroupInfo {
  key: Cell;
  /** Original row indices, in input order. */
  rows: number[];
  values: number[];
  /** Running aggregate after each term. */
  partials: number[];
  result: number;
  formula: string;
  passes: boolean;
}

const num = (c: Cell): number => (typeof c === "number" ? c : Number(c));

const decimalsOf = (n: number) => {
  const t = String(n);
  const k = t.indexOf(".");
  return k < 0 ? 0 : t.length - k - 1;
};

export const compare = (a: number, op: GateOp, b: number): boolean =>
  op === ">" ? a > b : op === ">=" ? a >= b : op === "<" ? a < b : op === "<=" ? a <= b : a === b;

export const groupModel = (
  columns: string[],
  rows: Cell[][],
  groupBy: string | number,
  value: string | number,
  aggregate: Aggregate = "sum",
  gate?: GroupGate,
) => {
  const ki = colIndex(columns, groupBy);
  const vi = colIndex(columns, value);
  const groups: GroupInfo[] = [];
  const byKey = new Map<string, GroupInfo>();
  rows.forEach((r, i) => {
    const k = JSON.stringify(r[ki] ?? null);
    let g = byKey.get(k);
    if (!g) {
      g = { key: r[ki] ?? null, rows: [], values: [], partials: [], result: 0, formula: "", passes: true };
      byKey.set(k, g);
      groups.push(g);
    }
    g.rows.push(i);
    g.values.push(num(r[vi] ?? null));
  });
  for (const g of groups) {
    let acc = 0;
    g.partials = g.values.map((v, k) => {
      if (aggregate === "count") return k + 1;
      if (aggregate === "min") return (acc = k === 0 ? v : Math.min(acc, v));
      if (aggregate === "max") return (acc = k === 0 ? v : Math.max(acc, v));
      acc += v;
      return aggregate === "avg" ? acc / (k + 1) : acc;
    });
    g.result = g.partials[g.partials.length - 1];
    const terms = g.values.map((v) => String(v));
    g.formula =
      g.values.length < 2
        ? ""
        : aggregate === "sum"
          ? terms.join(" + ")
          : aggregate === "count"
            ? g.values.map(() => "1").join(" + ")
            : aggregate === "avg"
              ? `(${terms.join(" + ")}) / ${terms.length}`
              : `${aggregate}(${terms.join(", ")})`;
    g.passes = gate ? compare(g.result, gate.op, gate.value) : true;
  }
  const groupOf: number[] = rows.map(() => 0);
  const gathered: number[] = rows.map(() => 0);
  let slot = 0;
  groups.forEach((g, gi) =>
    g.rows.forEach((r) => {
      groupOf[r] = gi;
      gathered[r] = slot++;
    }),
  );
  const decimals = aggregate === "avg" ? 2 : Math.max(0, ...groups.flatMap((g) => g.values.map(decimalsOf)));
  const format = (n: number) => String(Number(n.toFixed(decimals)));
  return { ki, vi, groups, groupOf, gathered, format };
};

// ---------- timing: shared by visuals and cues ----------
const GATHER = 12;
const CLOSE = 9;
const NEVER = -100000;

export const groupCollapseTiming = (props: GroupCollapseProps, fps: number, durationInFrames: number, grid?: Grid) => {
  const { columns, rows, groupBy, value, aggregate, gate, collapseAt = 0.4, startCollapsed = false } = props;
  const m = groupModel(columns, rows, groupBy, value, aggregate, gate);
  const G = m.groups.length;
  const moving = m.groups.map((g, gi) => gi).filter((gi) => m.groups[gi].rows.some((r) => m.gathered[r] !== r));
  let c0 = NEVER;
  let gatherStarts: number[] = moving.map(() => NEVER);
  let mergeStarts: number[] = m.groups.map(() => NEVER);
  let landings: number[][] = m.groups.map((g) => g.rows.map(() => NEVER));
  let settle = NEVER;
  if (!startCollapsed) {
    c0 = snapToGrid([Math.round(collapseAt * fps)], grid, durationInFrames)[0];
    // One swoosh per moving block, spaced by the swoosh minimum gap.
    const gap = minGapFrames("swoosh", fps);
    gatherStarts = snapToGrid(
      moving.map((_, k) => c0 + Math.ceil(k * gap)),
      coarseGrid(grid, gap),
      durationInFrames,
    );
    const gatherEnd = moving.length ? gatherStarts[gatherStarts.length - 1] + GATHER : c0;
    const mergeBase = Math.max(c0 + Math.round(0.6 * fps), gatherEnd + 4);
    mergeStarts = snapToGrid(
      m.groups.map((_, gi) => mergeBase + Math.round(gi * 0.3 * fps)),
      grid,
      durationInFrames,
    );
    const count = Math.round(0.5 * fps);
    landings = m.groups.map((g, gi) =>
      g.rows.map((_, k) => mergeStarts[gi] + (g.rows.length > 1 ? Math.round((count * k) / (g.rows.length - 1)) : 0)),
    );
    settle = Math.max(...landings.flat()) + 6;
  }
  let gateStart = NEVER;
  let passes: number[] = m.groups.map(() => NEVER);
  let gateEnd = NEVER;
  let closeAt = NEVER;
  if (gate) {
    const at = Math.round((gate.at ?? 0.4) * fps);
    gateStart = startCollapsed ? at : Math.max(at, settle + Math.round(0.3 * fps));
    const row = Math.round(0.5 * fps);
    passes = snapToGrid(
      m.groups.map((_, gi) => gateStart + Math.round((gi + 0.5) * row)),
      grid,
      durationInFrames,
    );
    gateEnd = passes[G - 1] + Math.round(row / 2);
    closeAt = m.groups.some((g) => !g.passes)
      ? snapToGrid([Math.max(gateEnd, passes[G - 1] + STRIKE_FRAMES + 6)], grid, durationInFrames)[0]
      : NEVER;
  }
  const lastEvent = Math.max(settle, gateEnd, closeAt + CLOSE, 0);
  return { model: m, c0, moving, gatherStarts, mergeStarts, landings, settle, gateStart, passes, gateEnd, closeAt, lastEvent };
};

const AGG_NAME: Record<Aggregate, string> = { sum: "SUM", count: "COUNT", min: "MIN", max: "MAX", avg: "AVG" };

// ---------- component ----------
export const GroupCollapse: React.FC<GroupCollapseProps> = (props) => {
  const { columns, rows, title, label, aggregate = "sum", showFormula = true, gate, idle = "pulse", fit = "box" } = props;
  const { frame, fps, width, height, durationInFrames, grid } = useScene();
  const s = useScale();
  const T = groupCollapseTiming(props, fps, durationInFrames, grid);
  const { groups, groupOf, gathered, ki, vi, format } = T.model;
  const G = groups.length;
  const outName = props.outputColumn ?? `${AGG_NAME[aggregate]}(${columns[vi]})`;

  // Size the table for both states: the value column fits its header, the output name and results.
  const sizingCols = columns.map((c, ci) => (ci === vi && outName.length > c.length ? outName : c));
  const sizingRows: Cell[][] = [...rows, ...groups.map((g) => rows[g.rows[0]].map((c, ci) => (ci === vi ? format(g.result) : c)))];
  const reserve = TABLE_BAND * s + (title ? 60 * s : 0);
  const M = useTableMetrics({ columns: sizingCols, rows: sizingRows, maxHeight: height - reserve });
  const rh = M.rh;

  // Columns other than key and value fold away while the groups merge.
  const mergeBase = T.mergeStarts[0];
  const foldP = progress(frame, mergeBase, 12);
  const keep = (ci: number) => ci === ki || ci === vi;
  const colW = M.widths.map((w, ci) => (keep(ci) ? w : w * (1 - foldP)));
  const colX = colW.map((_, ci) => colW.slice(0, ci).reduce((a, b) => a + b, 0));
  const tableW = colW.reduce((a, b) => a + b, 0) + 4;
  const tableH = (n: number) => rh * (1 + n) + 4;

  // fit "content": scale of the grouped table (key + value columns, one row per group) so it uses
  // the box: as wide as the formulas beside it allow, as tall as the box allows (capped at 1.8x v1).
  let zoom = 1;
  if (fit === "content") {
    const keptW = M.widths.reduce((a, w, ci) => a + (keep(ci) ? w : 0), 0) + 4;
    // Formulas keep their size and sit right of the (centred) table, so it may grow only into what
    // they leave free. The gate chip moves onto the bar when there's no room left of the table.
    const formulaW = showFormula ? Math.max(0, ...groups.map((g) => g.formula.length)) * 26 * s * 0.62 + 18 * s : 0;
    // The gate chip sits left of the (centred) table and must never cover the group names, so its
    // width is reserved like the formulas on the right.
    const gLabel = gate ? gate.label ?? `${gate.op} ${gate.value}` : "";
    const chipW = gate ? gLabel.length * 28 * s * 0.66 + 40 * s + 12 + 40 * s : 0;
    const availW = width * 0.98 - 2 * Math.max(formulaW, chipW);
    const end = Math.min(availW / keptW, (height - reserve - 8) / tableH(G), (1.8 * 84 * s) / rh);
    // Only ever grow: rows reach >= 56 px and the table >= 70% of the width whenever the box allows.
    zoom = 1 + (Math.max(1, end) - 1) * foldP;
  }

  const lastLanding = Math.max(...T.landings.map((l) => l[l.length - 1]));
  const passIndex = (() => {
    let k = 0;
    return groups.map((g) => (g.passes ? k++ : k));
  })();
  const closeP = T.closeAt < 0 ? 0 : progress(frame, T.closeAt, CLOSE);
  const bodyRows =
    frame < mergeBase
      ? rows.length
      : frame < T.closeAt
        ? mix(rows.length, G, interpolate(frame, [mergeBase, Math.max(mergeBase + 1, lastLanding)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))
        : mix(G, groups.filter((g) => g.passes).length, closeP);

  const idleOn = idle !== "none" && frame > T.lastEvent + 6;
  const idleA = idleOn ? 0.15 + 0.2 * (0.5 - 0.5 * Math.cos((2 * Math.PI * (frame - T.lastEvent - 6)) / (0.8 * fps))) : 0.22;

  // Live aggregate shown in a group's row: steps through the partial results as terms land.
  const liveValue = (gi: number): number => {
    const g = groups[gi];
    const L = T.landings[gi];
    if (frame < L[0]) return g.values[0];
    for (let k = 1; k < L.length; k++) {
      if (frame < L[k]) {
        const t = interpolate(frame, [L[k - 1], L[k]], [0, 1], { easing: Easing.out(Easing.cubic) });
        return mix(g.partials[k - 1], g.partials[k], t);
      }
    }
    return g.result;
  };

  const rowSlot = (i: number): number => {
    const gi = groupOf[i];
    const k = groups[gi].rows.indexOf(i);
    const mv = T.moving.indexOf(gi);
    const gat = mv >= 0 ? mix(i, gathered[i], progress(frame, T.gatherStarts[mv], GATHER)) : i;
    const end = k === 0 ? T.mergeStarts[gi] + 10 : T.landings[gi][k];
    const mp = interpolate(frame, [T.mergeStarts[gi], Math.max(T.mergeStarts[gi] + 1, end)], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    const atMerge = mix(gat, gi, mp);
    return groups[gi].passes ? mix(atMerge, passIndex[gi], closeP) : atMerge;
  };

  // Gate bar: passes through each group row's centre exactly at that row's evaluation frame.
  const gateVisible = gate && frame >= T.gateStart - 4;
  const barY = gate
    ? interpolate(
        frame,
        [T.gateStart, ...T.passes, T.gateEnd],
        [rh, ...groups.map((_, gi) => rh * (1.5 + gi)), rh * (1 + G)],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 0;
  const barOpacity = gate ? progress(frame, T.gateStart - 4, 6) * (1 - progress(frame, T.gateEnd + 4, 8)) : 0;
  const gateLabel = gate ? gate.label ?? `${gate.op} ${gate.value}` : "";
  const gateChipW = gateLabel.length * 28 * s * 0.66 + 40 * s + 12 + 40 * s;
  const gateChipInside = zoom !== 1 && (width - tableW * zoom) / 2 < gateChipW;

  const cellStyle = (ci: number): React.CSSProperties => ({
    position: "absolute",
    left: colX[ci],
    width: colW[ci],
    top: 0,
    height: rh,
    display: "flex",
    alignItems: "center",
    padding: `0 ${22 * M.s}px`,
    boxSizing: "border-box",
    overflow: "hidden",
    whiteSpace: "nowrap",
    opacity: keep(ci) ? 1 : 1 - foldP,
  });

  const headerSwap = progress(frame, mergeBase, 10);

  return (
    <Fill>
      <div style={{ height: TABLE_BAND * s, display: "flex", alignItems: "center" }}>
        {label ? <Chip>{label}</Chip> : null}
      </div>
      {title ? <Label>{title}</Label> : null}
      <div style={{ position: "relative", width: tableW * zoom, height: tableH(bodyRows) * zoom }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transform: zoom !== 1 ? `scale(${zoom})` : undefined,
          transformOrigin: "0 0",
          width: tableW,
          height: tableH(bodyRows),
          background: colors.surface,
          border: `2px solid ${colors.border}`,
          borderRadius: radius.card,
          boxSizing: "border-box",
          fontFamily: fonts.code,
          fontSize: M.fs,
        }}
      >
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: radius.card }}>
          {/* header */}
          <div style={{ position: "absolute", left: 0, top: 0, width: tableW, height: rh, background: colors.surfaceAlt }}>
            {columns.map((c, ci) => (
              <div key={ci} style={{ ...cellStyle(ci), fontWeight: 700, color: ci === vi ? colors.accent : colors.textMuted }}>
                {ci === vi ? (
                  <span style={{ position: "relative" }}>
                    <span style={{ opacity: 1 - headerSwap }}>{c}</span>
                    <span style={{ position: "absolute", left: 0, opacity: headerSwap }}>{outName}</span>
                  </span>
                ) : (
                  c
                )}
              </div>
            ))}
          </div>
          {/* body rows: later groups paint over merging rows */}
          {rows.map((r, i) => {
            const gi = groupOf[i];
            const g = groups[gi];
            const k = g.rows.indexOf(i);
            const tint = progress(frame, T.c0, 8);
            const pass = T.passes[gi];
            const judged = gate && frame >= pass;
            const failed = judged && !g.passes;
            const tone = judged ? (g.passes ? semantic.match : semantic.noMatch) : partitionColor(gi);
            const flash = judged && g.passes ? 1 - progress(frame, pass, 12) : 0;
            const bounce = failed ? interpolate(frame, [pass, pass + 3, pass + 10], [0, 12 * s, 0], { extrapolateRight: "clamp" }) : 0;
            const fadeMerged = k > 0 ? 1 - linear(frame, T.landings[gi][k] - 4, 4) : 1;
            const fadeGate = failed ? 1 - closeP : 1;
            const struck = failed ? progress(frame, pass, STRIKE_FRAMES) : 0;
            const shown = k === 0 && frame >= T.mergeStarts[gi] ? format(liveValue(gi)) : fmt(r[vi] ?? null);
            const bgA = (judged ? 0.22 + 0.4 * flash : idleA) * tint;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 0,
                  top: rh * (1 + rowSlot(i)) + bounce,
                  width: tableW,
                  height: rh,
                  background: `linear-gradient(${alpha(tone, bgA)}, ${alpha(tone, bgA)}), ${colors.surface}`,
                  boxShadow: `inset ${6 * s}px 0 0 ${alpha(tone, tint)}`,
                  borderTop: `1px solid ${alpha(colors.border, 0.7)}`,
                  opacity: fadeMerged * fadeGate * (failed ? mix(1, 0.6, struck) : 1),
                  zIndex: k === 0 ? 2 : 1,
                }}
              >
                {r.map((c, ci) => (
                  <div
                    key={ci}
                    style={{
                      ...cellStyle(ci),
                      color: failed ? colors.textMuted : ci === vi ? colors.accent : colors.text,
                      fontWeight: ci === vi && frame >= T.mergeStarts[gi] ? 700 : 400,
                    }}
                  >
                    {ci === vi ? shown : fmt(c)}
                  </div>
                ))}
                <Strike progress={struck} thickness={5 * s} angle={0} />
              </div>
            );
          })}
        </div>
        {/* gate bar */}
        {gateVisible ? (
          <div
            style={{
              position: "absolute",
              left: (-40 * s) / zoom,
              right: (-40 * s) / zoom,
              top: barY - (4 * s) / zoom,
              height: (8 * s) / zoom,
              borderRadius: (4 * s) / zoom,
              background: colors.accent,
              boxShadow: `0 0 ${24 * s}px ${alpha(colors.accent, 0.7)}`,
              opacity: barOpacity,
              zIndex: 5,
            }}
          >
            <div
              style={{
                position: "absolute",
                ...(gateChipInside
                  ? { left: (40 * s) / zoom, bottom: "100%", transform: `translateY(-6px) scale(${1 / zoom})`, transformOrigin: "0 100%" }
                  : { right: "100%", top: "50%", transform: `translate(-12px, -50%) scale(${1 / zoom})`, transformOrigin: "100% 50%" }),
                whiteSpace: "nowrap",
              }}
            >
              <Chip style={{ background: colors.background, fontSize: 28 * s }}>{gateLabel}</Chip>
            </div>
          </div>
        ) : null}
        {/* formulas beside each merged group */}
        {showFormula
          ? groups.map((g, gi) =>
              g.formula ? (
                <div
                  key={gi}
                  style={{
                    position: "absolute",
                    left: tableW + (18 * s) / zoom,
                    top: rh * (1 + rowSlot(g.rows[0])),
                    height: rh,
                    display: "flex",
                    alignItems: "center",
                    whiteSpace: "nowrap",
                    fontFamily: fonts.code,
                    fontSize: (26 * s) / zoom,
                    color: colors.textMuted,
                    opacity: progress(frame, T.mergeStarts[gi], 8) * (g.passes ? 1 : 1 - closeP),
                  }}
                >
                  {g.formula}
                </div>
              ) : null,
            )
          : null}
      </div>
      </div>
    </Fill>
  );
};

/**
 * swoosh per moving block (click if no row has to move); tick per partial result; snap when settled;
 * gate: slide as the bar enters, ding per passing group, thud per failing group, swoosh as they leave.
 */
export const groupCollapseCues: CueFn<GroupCollapseProps> = (props, { fps, durationInFrames, grid }) => {
  const T = groupCollapseTiming(props, fps, durationInFrames, grid);
  const out: Cue[] = [];
  if (T.c0 >= 0) {
    if (T.moving.length) T.gatherStarts.forEach((f) => out.push({ frame: f, sound: "swoosh" }));
    else out.push({ frame: T.c0, sound: "click" });
    T.landings.flat().forEach((f) => out.push({ frame: f, sound: "tick" }));
    out.push({ frame: T.settle, sound: "snap" });
  }
  if (props.gate) {
    out.push({ frame: T.gateStart, sound: "slide" });
    T.model.groups.forEach((g, gi) =>
      out.push(g.passes ? { frame: T.passes[gi], sound: "ding" } : strikeCue(T.passes[gi])),
    );
    if (T.closeAt >= 0) out.push({ frame: T.closeAt, sound: "swoosh" });
  }
  return out;
};
