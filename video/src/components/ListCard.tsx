import React from "react";
import { alpha, colors, radius } from "../brand";
import { fonts } from "../fonts";
import { enter, pop, progress, snapToGrid, stepStarts, type Grid } from "../lib/anim";
import { useScene } from "../lib/scene";
import { Chip, Fill, useScale } from "../lib/ui";
import { noteFor, type CueFn } from "../lib/sfx";

export interface ListCardItem {
  text: string;
  /** Optional short muted note shown after the text. */
  note?: string;
}

export interface ListCardProps {
  title?: string;
  items: Array<string | ListCardItem>;
  numbered?: boolean;
  /** Number of the first item (default 1), so a list split over cards can continue: 5, 6, 7… */
  start?: number;
  /** If true (default) items reveal one by one; false shows the full list at once (cheat-sheet). */
  stagger?: boolean;
  /** Index of an item to keep highlighted in the accent colour. */
  activeIndex?: number;
  /** Groups used instead of `items`; numbering continues across groups from `start`. */
  groups?: Array<{ title: string; items: Array<string | ListCardItem> }>;
  /** Takeaway line above the list, large white type (shrinks first when the card is dense). */
  headline?: string;
  /** Once every item is visible, a highlight walks the items top to bottom (tick each). */
  sweep?: boolean;
  /** Where the sweep rests when `activeIndex` isn't set: "none" (default) or "last". */
  sweepEnd?: "none" | "last";
  /** Chip under the list, e.g. "Screenshot this sheet". */
  cta?: string;
}

/** Start frame of each item. Shared by the component and its sound cues. */
export const listStarts = (
  count: number,
  stagger: boolean,
  fps: number,
  durationInFrames: number,
  grid?: Grid,
): number[] =>
  stagger
    ? stepStarts(
        Array.from({ length: count }, () => ({})),
        fps,
        durationInFrames,
        0.4,
        Math.max(1.2, durationInFrames / fps / 3),
        grid,
      )
    : Array.from({ length: count }, (_, i) => i * 2);

/** Items of a card, flattened across groups (with the group each belongs to). */
const flatItems = (p: ListCardProps) =>
  p.groups
    ? p.groups.flatMap((g, gi) => g.items.map((it) => ({ it: typeof it === "string" ? { text: it } : it, group: gi })))
    : p.items.map((it) => ({ it: typeof it === "string" ? { text: it } : it, group: -1 }));

const SWEEP_HOLD = 0.4;

/**
 * Sweep frames: once all items are visible, the highlight walks items 1..N evenly over the remaining
 * scene time minus a 0.4 s hold. Shared by the visuals and the ticks.
 */
export const sweepFrames = (count: number, starts: number[], fps: number, durationInFrames: number, grid?: Grid): number[] => {
  if (!count) return [];
  const from = Math.max(Math.round(0.4 * fps), (starts[count - 1] ?? 0) + 12);
  const to = Math.max(from + count, durationInFrames - Math.round(SWEEP_HOLD * fps));
  const raw = Array.from({ length: count }, (_, i) => Math.round(from + ((to - from) * i) / count));
  return snapToGrid(raw, grid, durationInFrames);
};

/** v2: with `stagger: false` every item is drawn on frame 0 (the cheat-sheet is the cover). */
const v2Starts = (count: number, stagger: boolean, fps: number, durationInFrames: number, grid?: Grid) =>
  stagger ? listStarts(count, true, fps, durationInFrames, grid) : Array.from({ length: count }, () => -30);

const isV2 = (p: ListCardProps) => !!(p.groups || p.headline || p.sweep || p.cta);

/** Text lines needed for a string at font size fs in width w (Montserrat ~0.55em per glyph). */
const linesFor = (text: string, fs: number, w: number) => Math.max(1, Math.ceil((text.length * 0.55 * fs) / Math.max(1, w)));

export const ListCard: React.FC<ListCardProps> = (props) => (isV2(props) ? <ListCardV2 {...props} /> : <ListCardV1 {...props} />);

/** v2 layout: groups, headline, sweep, CTA, and a dense fit (15 items + 4 group titles at >= 28 px). */
const ListCardV2: React.FC<ListCardProps> = (props) => {
  const { title, headline, cta, numbered = true, start = 1, stagger = true, activeIndex, sweep = false, sweepEnd = "none", groups } = props;
  const { frame, fps, durationInFrames, grid, width, height, orientation } = useScene();
  const s = useScale();
  const flat = flatItems(props);
  const starts = v2Starts(flat.length, stagger, fps, durationInFrames, grid);
  const sw = sweep ? sweepFrames(flat.length, starts, fps, durationInFrames, grid) : [];
  const cols = orientation === "landscape" && flat.length > 8 ? 2 : 1;
  const pad = 24 * s;
  const innerW = width - pad * 2;
  const colGap = 32 * s;
  const colW = (innerW - colGap * (cols - 1)) / cols;
  const titleFs = 64 * s;
  const groupFs = Math.max(30, 32 * s);
  const ctaH = cta ? 90 * s : 0;

  // Split into columns, keeping groups whole (balanced by item count).
  const colOf: number[] = flat.map(() => 0);
  if (cols === 2) {
    if (groups) {
      let acc = 0;
      const half = flat.length / 2;
      let k = 0;
      groups.forEach((g, gi) => {
        const col = acc + g.items.length / 2 > half && gi > 0 ? 1 : 0;
        g.items.forEach(() => (colOf[k++] = col));
        acc += g.items.length;
      });
    } else flat.forEach((_, i) => (colOf[i] = i < Math.ceil(flat.length / 2) ? 0 : 1));
  }

  // Fit: try the headline smaller first, then the item text, never below 28 px.
  const layoutAt = (fs: number, hfs: number) => {
    const badge = numbered ? fs * 1.5 + 16 * s : 0;
    const textW = colW - badge - 40 * s;
    const head = (title ? titleFs * 1.15 + 18 * s : 0) + (headline ? linesFor(headline, hfs, innerW) * hfs * 1.15 + 22 * s : 0);
    const colH = [0, 1].map((c) => {
      let h = 0;
      let lastGroup = -2;
      flat.forEach(({ it, group }, i) => {
        if (colOf[i] !== c) return;
        if (group !== lastGroup && group >= 0) h += groupFs * 1.25 + 10 * s;
        lastGroup = group;
        const lines = linesFor(it.text + (it.note ? ` · ${it.note}` : ""), fs, textW);
        h += Math.min(2, lines) * fs * 1.25 + 2 * 9 * s + 8 * s;
      });
      return h;
    });
    const maxLines = Math.max(...flat.map(({ it }) => linesFor(it.text + (it.note ? ` · ${it.note}` : ""), fs, textW)));
    return { total: head + Math.max(...colH) + ctaH + pad * 2, maxLines };
  };
  let fs = 42 * s;
  let hfs = 72 * s;
  const fits = () => {
    const L = layoutAt(fs, hfs);
    return L.total <= height && L.maxLines <= 2;
  };
  while (!fits() && hfs > 40) hfs -= 2;
  while (!fits() && fs > 28) fs -= 1;
  fs = Math.max(28, fs);

  // Sweep position.
  let active: number | undefined = activeIndex;
  if (sweep && sw.length) {
    let k = -1;
    sw.forEach((f, i) => (frame >= f ? (k = i) : null));
    const done = frame >= durationInFrames - Math.round(SWEEP_HOLD * fps);
    if (k >= 0 && !done) active = k;
    else if (done) active = activeIndex ?? (sweepEnd === "last" ? flat.length - 1 : undefined);
  }

  const renderItem = (i: number) => {
    const { it } = flat[i];
    const p = progress(frame, starts[i], 12);
    const on = active === i;
    return (
      <div
        key={i}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16 * s,
          padding: `${9 * s}px ${18 * s}px`,
          marginBottom: 8 * s,
          background: on ? alpha(colors.accent, 0.18) : colors.surface,
          border: `2px solid ${on ? colors.accent : colors.border}`,
          borderRadius: radius.chip,
          ...enter(p, 24),
        }}
      >
        {numbered ? (
          <div
            style={{
              minWidth: fs * 1.4,
              height: fs * 1.4,
              borderRadius: radius.chip,
              background: colors.accent,
              color: colors.background,
              fontFamily: fonts.heading,
              fontWeight: 900,
              fontSize: fs * 0.75,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {start + i}
          </div>
        ) : null}
        <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: fs, lineHeight: 1.25, color: colors.text }}>
          {it.text}
          {it.note ? <span style={{ fontWeight: 500, color: colors.textMuted }}> · {it.note}</span> : null}
        </div>
      </div>
    );
  };
  const column = (c: number) => {
    const out: React.ReactNode[] = [];
    let lastGroup = -2;
    flat.forEach(({ group }, i) => {
      if (colOf[i] !== c) return;
      if (group !== lastGroup && group >= 0 && groups) {
        out.push(
          <div
            key={`g${group}`}
            style={{
              fontFamily: fonts.heading,
              fontWeight: 900,
              fontSize: groupFs,
              letterSpacing: 1.5,
              textTransform: "uppercase",
              color: colors.accent,
              margin: `${4 * s}px 0 ${8 * s}px`,
              ...enter(progress(frame, starts[i], 12), 16),
            }}
          >
            {groups[group].title}
          </div>,
        );
      }
      lastGroup = group;
      out.push(renderItem(i));
    });
    return out;
  };
  const allIn = stagger ? (starts[flat.length - 1] ?? 0) + 12 : -30;
  return (
    <Fill style={{ padding: pad, alignItems: "stretch" }}>
      {title ? (
        <div
          style={{
            fontFamily: fonts.heading,
            fontWeight: 900,
            fontSize: titleFs,
            color: colors.text,
            textAlign: "center",
            marginBottom: 18 * s,
            ...enter(progress(frame + (stagger ? 0 : 30), 0, 14)),
          }}
        >
          {title}
        </div>
      ) : null}
      {headline ? (
        <div
          style={{
            fontFamily: fonts.heading,
            fontWeight: 900,
            fontSize: hfs,
            lineHeight: 1.15,
            color: colors.text,
            textAlign: "center",
            marginBottom: 22 * s,
            ...enter(progress(frame + (stagger ? 0 : 30), 0, 14)),
          }}
        >
          {headline}
        </div>
      ) : null}
      <div style={{ display: "flex", gap: colGap, alignItems: "flex-start" }}>
        {Array.from({ length: cols }, (_, c) => (
          <div key={c} style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
            {column(c)}
          </div>
        ))}
      </div>
      {cta ? (
        <div style={{ marginTop: 18 * s, display: "flex", justifyContent: "center", ...enter(pop(frame, fps, allIn), 16) }}>
          <Chip>{cta}</Chip>
        </div>
      ) : null}
    </Fill>
  );
};

const ListCardV1: React.FC<ListCardProps> = ({
  title,
  items,
  numbered = true,
  start = 1,
  stagger = true,
  activeIndex,
}) => {
  const { frame, fps, durationInFrames, grid } = useScene();
  const s = useScale();
  const norm = items.map((it) => (typeof it === "string" ? { text: it } : it));
  const starts = listStarts(norm.length, stagger, fps, durationInFrames, grid);
  const dense = norm.length > 8;
  const fs = (dense ? 34 : 42) * s;
  return (
    <Fill style={{ padding: 32 * s, alignItems: "stretch" }}>
      {title ? (
        <div
          style={{
            fontFamily: fonts.heading,
            fontWeight: 900,
            fontSize: 72 * s,
            color: colors.text,
            textAlign: "center",
            marginBottom: 36 * s,
            ...enter(progress(frame, 0, 14)),
          }}
        >
          {title}
        </div>
      ) : null}
      <div style={{ display: "flex", flexDirection: "column", gap: (dense ? 12 : 20) * s }}>
        {norm.map((it, i) => {
          const p = progress(frame, starts[i], 12);
          const active = activeIndex === i;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 24 * s,
                padding: `${(dense ? 14 : 22) * s}px ${28 * s}px`,
                background: active ? alpha(colors.accent, 0.14) : colors.surface,
                border: `2px solid ${active ? colors.accent : colors.border}`,
                borderRadius: radius.chip,
                ...enter(p, 24),
              }}
            >
              {numbered ? (
                <div
                  style={{
                    minWidth: fs * 1.5,
                    height: fs * 1.5,
                    borderRadius: radius.chip,
                    background: colors.accent,
                    color: colors.background,
                    fontFamily: fonts.heading,
                    fontWeight: 900,
                    fontSize: fs * 0.8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {start + i}
                </div>
              ) : null}
              <div style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: fs, color: colors.text }}>
                {it.text}
                {it.note ? (
                  <span style={{ fontWeight: 500, color: colors.textMuted, fontSize: fs * 0.75 }}> · {it.note}</span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </Fill>
  );
};

export const listCardCues: CueFn<ListCardProps> = (props, { fps, durationInFrames, grid }) => {
  const { title, stagger = true, sweep, cta, headline } = props;
  const n = flatItems(props).length;
  const v2 = isV2(props);
  const starts = v2 ? v2Starts(n, stagger, fps, durationInFrames, grid) : listStarts(n, stagger, fps, durationInFrames, grid);
  return [
    ...(title || headline ? [{ frame: 0, sound: "pop" as const }] : []),
    ...(stagger ? starts.map((f, i) => ({ frame: f, ...noteFor(i) })) : v2 ? [] : [{ frame: 2, sound: "swoosh" as const }]),
    ...(cta && stagger ? [{ frame: (starts[n - 1] ?? 0) + 12, sound: "pop" as const }] : []),
    ...(sweep ? sweepFrames(n, starts, fps, durationInFrames, grid).map((f) => ({ frame: f, sound: "tick" as const })) : []),
  ];
};
