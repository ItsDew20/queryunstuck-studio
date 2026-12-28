import React from "react";
import { alpha, colors, radius, semantic, SemanticState, stateColor } from "../brand";
import { fonts } from "../fonts";
import { activeStep, progress, stepStarts, Timed, mix } from "../lib/anim";
import { mixColor } from "../lib/color";
import { breatheStrength, IDLE_DEFAULT, type IdleMode } from "../lib/idle";
import { useScene } from "../lib/scene";
import { Strike, STRIKE_FRAMES } from "../lib/strike";
import { Cell, fmt, TableView, useTableMetrics } from "../lib/table";
import { Chip, Fill, Label, useScale } from "../lib/ui";
import { colIndex, TABLE_BAND } from "./DataTable";
import type { Cue, CueFn } from "../lib/sfx";

export type TagTone = SemanticState | "warning";

export interface RowTag {
  id: string;
  /** Row index (pinned to its right edge), "header" (above column `col`) or "title" (right of the title). */
  row: number | "header" | "title";
  col?: string | number;
  text: string;
  tone?: TagTone;
  /** Round number chip at the tag's left, e.g. "1". */
  badge?: string;
}

export interface RowHighlightStep extends Timed {
  /** Caption chip for this step, e.g. "WHERE status = 'paid'". */
  label?: string;
  /** 0-based rows whose state changes in this step. */
  rows?: number[];
  /** State applied to `rows`. noMatch rows are struck through and dimmed. */
  state?: SemanticState;
  /** Clear all row states before applying this step. */
  reset?: boolean;
  /** New display order as original row indices. Rows left out fade away (use for ORDER BY / LIMIT). */
  order?: number[];
  /** Column names/indices to emphasise from this step on. */
  highlightCols?: Array<string | number>;
  /** Computed SUM badge: `column` summed over `rows` that aren't noMatch, counting up. */
  tally?: { label: string; column: string | number; rows: number[] };
  tags?: RowTag[];
  retag?: Array<{ id: string; text?: string; tone?: TagTone; check?: boolean }>;
  untag?: string[];
  /** Cumulative single-cell tints; `pulse` = two scale pulses on the cell text. */
  cells?: Array<{ row: number; col: string | number; state: SemanticState; pulse?: boolean }>;
}

export interface RowHighlightProps {
  columns: string[];
  rows: Cell[][];
  title?: string;
  steps: RowHighlightStep[];
  /** After the last step, active/match row tints breathe (0.15 ↔ 0.35, 0.8 s). */
  idle?: IdleMode;
  /** Table ≤ 58% of the width on the left; tags get the right-hand column (problem boards). */
  compact?: boolean;
}

const TRANSITION = 12;
const TALLY_FRAMES = 18;
const TAG_IN = 6;
const RETAG = 9;
const CHECK = 8;

const toneColor = (t?: TagTone) => (t === "warning" ? semantic.noMatch : t ? semantic[t] : colors.accent);

/** Row states after each step (cumulative). Shared by visuals, tally and cues. */
const statesThrough = (rows: Cell[][], steps: RowHighlightStep[]) => {
  const out: Array<Array<SemanticState | undefined>> = [];
  let st: Array<SemanticState | undefined> = rows.map(() => undefined);
  for (const step of steps) {
    if (step.reset) st = rows.map(() => undefined);
    else st = [...st];
    step.rows?.forEach((r) => {
      st[r] = step.state ?? "active";
    });
    out.push(st);
  }
  return out;
};

const num = (c: Cell) => (typeof c === "number" ? c : c === null ? 0 : Number(c) || 0);
const decimalsOf = (v: Cell) => {
  const t = String(v ?? "");
  return t.includes(".") ? t.split(".")[1].length : 0;
};

/** Tally value at every step (null before the first tally). Computed from the rows, never typed. */
export const tallyValues = (props: Pick<RowHighlightProps, "columns" | "rows" | "steps">) => {
  const { columns, rows, steps } = props;
  const states = statesThrough(rows, steps);
  let def: RowHighlightStep["tally"];
  return steps.map((st, k) => {
    if (st.tally) def = st.tally;
    if (!def) return null;
    const ci = colIndex(columns, def.column);
    const live = def.rows.filter((r) => states[k][r] !== "noMatch");
    return { def, value: live.reduce((a, r) => a + num(rows[r][ci]), 0), ci };
  });
};

export const RowHighlight: React.FC<RowHighlightProps> = ({ columns, rows, title, steps, idle = IDLE_DEFAULT, compact = false }) => {
  const { frame, fps, durationInFrames, width, height, grid } = useScene();
  // Fit by height as well as width (short boxes, e.g. landscape codeTop with a tile): the chip band
  // and title may take at most 40% of the height. Every v1 zone clears this, so approved specs are unchanged.
  const sw = useScale();
  const s = Math.min(sw, Math.max(0.45, (0.4 * height) / (TABLE_BAND + (title ? 60 : 0))));
  const hasSide = compact || steps.some((st) => st.tally || st.tags?.length);
  const gapSide = 28 * s;
  const sideW = !hasSide ? 0 : compact ? width * 0.42 - gapSide : Math.min(width * 0.34, 380 * s);
  const tableMaxW = hasSide ? width - sideW - gapSide : undefined;
  const hasHeaderTags = steps.some((st) => st.tags?.some((t) => t.row === "header"));
  const band = TABLE_BAND * s + (hasHeaderTags ? 60 * s : 0);
  const reserve = band + (title ? 60 * s : 0);
  const metrics = useTableMetrics({ columns, rows, maxHeight: height - reserve, maxWidth: tableMaxW });
  const { rh } = metrics;
  const starts = stepStarts(steps, fps, durationInFrames, undefined, undefined, grid);
  const si = activeStep(starts, frame);
  const p = si >= 0 ? progress(frame, starts[si], TRANSITION) : 0;

  const all = statesThrough(rows, steps);
  const none = rows.map(() => undefined);
  const cur = si >= 0 ? all[si] : none;
  const prev = si >= 1 ? all[si - 1] : none;
  const orderAt = (upto: number): number[] => {
    let o = rows.map((_, i) => i);
    for (let k = 0; k <= upto; k++) if (steps[k].order) o = steps[k].order!;
    return o;
  };
  const ordCur = orderAt(si);
  const ordPrev = orderAt(si - 1);
  const slot = (ord: number[], r: number) => {
    const k = ord.indexOf(r);
    return k >= 0 ? k : r;
  };
  let hl: Array<string | number> = [];
  for (let k = 0; k <= si; k++) if (steps[k].highlightCols) hl = steps[k].highlightCols!;

  const label = si >= 0 ? steps[si].label : undefined;

  // Idle: after the last step settles, active/match tints breathe.
  const idleFrom = steps.length ? starts[steps.length - 1] + TRANSITION : 0;
  const breathe = idle === "pulse" && si === steps.length - 1 ? breatheStrength(frame, idleFrom, fps, 0.8) : null;

  // Cells (cumulative).
  const cellMap = new Map<string, { state: SemanticState; at: number; pulse: boolean; prevState?: SemanticState }>();
  for (let k = 0; k <= si; k++)
    steps[k].cells?.forEach((c) => {
      const key = `${c.row}:${colIndex(columns, c.col)}`;
      cellMap.set(key, { state: c.state, at: starts[k], pulse: !!c.pulse, prevState: cellMap.get(key)?.state });
    });
  const cellVisual = cellMap.size
    ? (r: number, c: number) => {
        const v = cellMap.get(`${r}:${c}`);
        if (!v) return undefined;
        const t = progress(frame, v.at, 8);
        const col = v.prevState ? mixColor(semantic[v.prevState], semantic[v.state], t) : semantic[v.state];
        const k = frame - v.at;
        const scale = v.pulse && k >= 0 && k < 20 ? 1 + 0.12 * Math.sin(((k % 10) / 10) * Math.PI) : 1;
        return { bg: alpha(col, (v.prevState ? 0.35 : 0.35 * t)), scale };
      }
    : undefined;

  // Display slot (fractional, animated) for row r -> y centre relative to the table's top.
  const rowY = (r: number) => 2 + rh * (1 + mix(slot(ordPrev, r), ordCur.includes(r) ? slot(ordCur, r) : slot(ordPrev, r), p)) + rh / 2;

  // ---- tags (event-based, so negative-at steps place them silently) ----
  interface TagState {
    def: RowTag;
    addedAt: number;
    text: string;
    prevText?: string;
    textAt: number;
    tone?: TagTone;
    prevTone?: TagTone;
    toneAt: number;
    checkAt?: number;
    removedAt?: number;
  }
  const tags = new Map<string, TagState>();
  steps.forEach((st, k) => {
    const f = starts[k];
    if (f > frame) return;
    st.tags?.forEach((t) => tags.set(t.id, { def: t, addedAt: f, text: t.text, textAt: -999, tone: t.tone, toneAt: -999 }));
    st.retag?.forEach((rt) => {
      const T = tags.get(rt.id);
      if (!T) return;
      if (rt.text !== undefined) {
        T.prevText = T.text;
        T.text = rt.text;
        T.textAt = f;
      }
      if (rt.tone !== undefined) {
        T.prevTone = T.tone;
        T.tone = rt.tone;
        T.toneAt = f;
      }
      if (rt.check) T.checkAt = f;
    });
    st.untag?.forEach((id) => {
      const T = tags.get(id);
      if (T) T.removedAt = f;
    });
  });

  const tally = tallyValues({ columns, rows, steps });
  const tallyNow = si >= 0 ? tally[si] : null;
  const tallyPrev = si >= 1 ? tally[si - 1] : null;

  const tableW = metrics.tableWidth;
  const tagH = 50 * s;
  const tagFs = 26 * s;
  // Side items (tags pinned to rows / title, and the tally), stacked so none overlap.
  type SideItem = { key: string; want: number; h: number; render: (y: number) => React.ReactNode; leaderY?: number };
  const side: SideItem[] = [];
  const titleY = -(14 * s + 0.62 * 32 * s);
  if (tallyNow) {
    const firstRow = tallyNow.def.rows.find((r) => ordCur.includes(r)) ?? tallyNow.def.rows[0];
    const k0 = tally.findIndex((t) => t !== null);
    const from = tallyPrev ? tallyPrev.value : 0;
    const animStart = si >= k0 ? starts[si] : 0;
    const t = from === tallyNow.value ? 1 : progress(frame, animStart, TALLY_FRAMES);
    const shown = from + (tallyNow.value - from) * t;
    const dec = Math.max(0, ...tallyNow.def.rows.map((r) => decimalsOf(rows[r][tallyNow.ci])));
    const h = 150 * s;
    side.push({
      key: "tally",
      want: rowY(firstRow) - 40 * s,
      h,
      leaderY: rowY(firstRow),
      render: (y) => (
        <div
          key="tally"
          style={{
            position: "absolute",
            left: tableW + gapSide,
            top: y,
            width: sideW,
            boxSizing: "border-box",
            padding: `${10 * s}px ${18 * s}px`,
            background: colors.surface,
            border: `3px solid ${colors.accent}`,
            borderRadius: radius.card,
            fontFamily: fonts.heading,
          }}
        >
          <div style={{ fontSize: 24 * s, fontWeight: 800, color: colors.textMuted, letterSpacing: 1, textTransform: "uppercase" }}>
            {tallyNow.def.label}
          </div>
          <div style={{ fontSize: 60 * s, fontWeight: 900, color: colors.text, lineHeight: 1.1 }}>{shown.toFixed(dec)}</div>
          <div style={{ fontFamily: fonts.code, fontSize: 26 * s, color: colors.textMuted, whiteSpace: "nowrap" }}>
            {tallyNow.def.rows.map((r, j) => {
              const struck = (si >= 0 ? all[si][r] : undefined) === "noMatch";
              const sp = struck ? progress(frame, starts[si] - (all[si - 1]?.[r] === "noMatch" ? 99 : 0), STRIKE_FRAMES) : 0;
              return (
                <React.Fragment key={j}>
                  {j ? " + " : ""}
                  <span style={{ position: "relative", display: "inline-block", opacity: struck ? 0.6 : 1 }}>
                    {fmt(rows[r][tallyNow.ci])}
                    <Strike progress={sp} thickness={3 * s} angle={0} />
                  </span>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      ),
    });
  }
  const headerTags: TagState[] = [];
  tags.forEach((T) => {
    if (T.def.row === "header") {
      headerTags.push(T);
      return;
    }
    const want = T.def.row === "title" ? titleY - tagH / 2 : rowY(T.def.row) - tagH / 2;
    side.push({
      key: T.def.id,
      want,
      h: tagH,
      leaderY: T.def.row === "title" ? undefined : rowY(T.def.row),
      render: (y) => <TagChip key={T.def.id} T={T} x={tableW + gapSide} y={y} maxW={sideW} h={tagH} fs={tagFs} frame={frame} s={s} />,
    });
  });
  side.sort((a, b) => a.want - b.want);
  let bottom = -Infinity;
  const placed = side.map((it) => {
    const y = Math.max(it.want, bottom + 10 * s);
    bottom = y + it.h;
    return { it, y };
  });

  const table = (
    <TableView
      columns={columns}
      rows={rows}
      maxHeight={height - reserve}
      maxWidth={tableMaxW}
      highlightCols={hl.map((c) => colIndex(columns, c))}
      bodyRows={mix(ordPrev.length, ordCur.length, p)}
      cellVisual={cellVisual}
      rowVisual={(i) => {
        const c = cur[i];
        const was = prev[i];
        const changed = c !== was;
        let strength = c ? (changed ? p : 1) : was ? 1 - p : 0;
        if (breathe !== null && (c === "active" || c === "match")) strength = breathe;
        const shown = c ?? was;
        const inCur = ordCur.includes(i);
        const inPrev = ordPrev.includes(i);
        const opacityOrder = inCur ? (inPrev ? 1 : p) : inPrev ? 1 - p : 0;
        const struck = c === "noMatch";
        const moving = slot(ordCur, i) !== slot(ordPrev, i);
        return {
          color: shown ? stateColor(shown) : undefined,
          strength,
          strike: struck && p > 0.5,
          opacity: opacityOrder * (struck ? mix(1, 0.45, changed ? p : 1) : 1),
          // Rows dropped from the order fade out where they were instead of jumping.
          dy: (mix(slot(ordPrev, i), inCur ? slot(ordCur, i) : slot(ordPrev, i), p) - i) * rh,
          raised: moving,
        };
      }}
      cellColor={(r) => (cur[r] === "noMatch" && p > 0.5 ? colors.textMuted : undefined)}
    />
  );

  return (
    <Fill style={compact ? { alignItems: "flex-start" } : undefined}>
      <div style={{ height: band, display: "flex", alignItems: "center", ...(compact ? { alignSelf: "stretch", justifyContent: "center" } : {}) }}>
        {label ? (
          <div style={{ opacity: p, transform: `scale(${0.9 + 0.1 * p})` }}>
            <Chip style={s !== sw ? { fontSize: 30 * s, padding: `${8 * s}px ${20 * s}px` } : undefined}>{label}</Chip>
          </div>
        ) : null}
      </div>
      {title ? <Label style={s !== sw ? { fontSize: 32 * s, marginBottom: 14 * s } : undefined}>{title}</Label> : null}
      {hasSide ? (
        <div style={{ position: "relative", width: tableW + gapSide + sideW, ...(compact ? {} : { alignSelf: "center" }) }}>
          {table}
          <svg
            width={tableW + gapSide + sideW}
            height={10}
            style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}
          >
            {placed.map(({ it, y }) =>
              it.leaderY !== undefined ? (
                <line
                  key={it.key}
                  x1={tableW - 6 * s}
                  y1={it.leaderY}
                  x2={tableW + gapSide}
                  y2={y + Math.min(it.h, tagH) / 2}
                  stroke={alpha(colors.textMuted, 0.8)}
                  strokeWidth={1.5}
                />
              ) : null,
            )}
          </svg>
          {placed.map(({ it, y }) => it.render(y))}
          {headerTags.map((T) => {
            const ci = colIndex(columns, T.def.col ?? 0);
            const x = metrics.widths.slice(0, ci).reduce((a, b) => a + b, 2) + metrics.widths[ci] / 2;
            return <TagChip key={T.def.id} T={T} x={x} y={-tagH - 8 * s} maxW={sideW + tableW} h={tagH} fs={tagFs} frame={frame} s={s} centred />;
          })}
        </div>
      ) : (
        table
      )}
    </Fill>
  );
};

const TagChip: React.FC<{
  T: {
    def: RowTag;
    addedAt: number;
    text: string;
    prevText?: string;
    textAt: number;
    tone?: TagTone;
    prevTone?: TagTone;
    toneAt: number;
    checkAt?: number;
    removedAt?: number;
  };
  x: number;
  y: number;
  maxW: number;
  h: number;
  fs: number;
  frame: number;
  s: number;
  centred?: boolean;
}> = ({ T, x, y, maxW, h, fs, frame, s, centred }) => {
  const pin = progress(frame, T.addedAt, TAG_IN);
  const out = T.removedAt !== undefined ? 1 - progress(frame, T.removedAt, 8) : 1;
  if (out <= 0) return null;
  const tt = progress(frame, T.textAt, RETAG);
  const toneT = progress(frame, T.toneAt, RETAG);
  const col = T.prevTone !== undefined || T.toneAt > -999 ? mixColor(toneColor(T.prevTone), toneColor(T.tone), toneT) : toneColor(T.tone);
  const checkP = T.checkAt !== undefined ? progress(frame, T.checkAt, CHECK) : 0;
  const badgeW = T.def.badge ? h * 0.72 : 0;
  const checkW = T.checkAt !== undefined ? h * 0.7 : 0;
  const longest = Math.max(T.text.length, (T.prevText ?? "").length);
  const textFs = Math.max(16 * s, Math.min(fs, (maxW - badgeW - checkW - 40 * s) / Math.max(1, longest * 0.6)));
  const text = (t: string, op: number) => (
    <span style={{ opacity: op, whiteSpace: "nowrap", gridArea: "1 / 1" }}>{t}</span>
  );
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        height: h,
        maxWidth: maxW,
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        gap: 10 * s,
        padding: `0 ${14 * s}px 0 ${T.def.badge ? 6 * s : 14 * s}px`,
        background: mixColor(colors.background, col, 0.18),
        border: `2px solid ${col}`,
        borderRadius: radius.chip,
        fontFamily: fonts.heading,
        fontWeight: 800,
        fontSize: textFs,
        color: colors.text,
        opacity: pin * out,
        transform: `${centred ? "translateX(-50%) " : ""}translateX(${(1 - pin) * 40 * s}px)`,
        zIndex: 4,
      }}
    >
      {T.def.badge ? (
        <span
          style={{
            width: badgeW,
            height: badgeW,
            borderRadius: badgeW / 2,
            background: col,
            color: colors.background,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: badgeW * 0.55,
            fontWeight: 900,
            flexShrink: 0,
          }}
        >
          {T.def.badge}
        </span>
      ) : null}
      <span style={{ display: "grid" }}>
        {T.prevText !== undefined && tt < 1 ? text(T.prevText, 1 - tt) : null}
        {text(T.text, T.prevText !== undefined ? tt : 1)}
      </span>
      {T.checkAt !== undefined ? (
        <svg width={checkW} height={checkW} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
          <path
            d="M4 12.5l5 5L20 6.5"
            fill="none"
            stroke={semantic.match}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={26}
            strokeDashoffset={26 * (1 - checkP)}
          />
        </svg>
      ) : null}
    </div>
  );
};

export const rowHighlightCues: CueFn<RowHighlightProps> = (props, { fps, durationInFrames, grid }) => {
  const { steps, rows } = props;
  const tally = tallyValues(props);
  return stepStarts(steps, fps, durationInFrames, undefined, undefined, grid).flatMap((frame, i) => {
    const st = steps[i];
    const out: Cue[] = [];
    const hasNew = !!(st.tags?.length || st.retag?.length || st.untag?.length || st.cells?.length || st.tally);
    if (st.order) {
      // Fewer rows than before = rows leaving (swoosh); same rows in a new order = a sort (glide).
      const before = steps.slice(0, i).reduce<number>((n, s) => (s.order ? s.order.length : n), rows.length);
      out.push({ frame, sound: st.order.length < before ? "swoosh" : "glide" });
    }
    if (st.rows?.length && st.state === "match") out.push({ frame, sound: "ding" });
    else if (st.rows?.length && st.state === "noMatch") out.push({ frame, sound: "thud" });
    else if (!st.order && (!hasNew || st.rows?.length || st.label)) out.push({ frame, sound: "click" });
    // Tally: tick when it counts up, thud when it drops.
    const now = tally[i]?.value;
    const was = i > 0 ? (tally[i - 1]?.value ?? 0) : 0;
    if (now !== undefined && now !== was) out.push({ frame, sound: now < was ? "thud" : "tick" });
    st.tags?.forEach((t) => out.push({ frame, sound: t.tone === "warning" ? "buzz" : "pop" }));
    st.retag?.forEach((t) => out.push({ frame, sound: t.check ? "ding" : "click" }));
    if (st.cells?.length) out.push({ frame, sound: "tick" });
    return out;
  });
};
