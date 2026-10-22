// A horizontal time axis with lanes. Every position, duration, cursor value, watermark and bucket
// count is computed from the HH:MM:SS strings in the props (timeAxisTiming + the helpers below),
// never typed in, because these visuals are factual claims.
import React from "react";
import { Easing, interpolate, interpolateColors } from "remotion";
import { alpha, colors, partitionColor, radius, SemanticState, semantic, stateColor } from "../brand";
import { fonts } from "../fonts";
import { mix, progress, snapToGrid, type Grid } from "../lib/anim";
import { useScene } from "../lib/scene";
import { Strike, strikeCue, STRIKE_FRAMES } from "../lib/strike";
import { useScale } from "../lib/ui";
import { noteFor, type Cue, type CueFn } from "../lib/sfx";

// ---------- time helpers ----------
/** "09:04:00" -> seconds since midnight. */
export const parseHMS = (t: string): number => {
  const [h = 0, m = 0, s = 0] = t.split(":").map(Number);
  return h * 3600 + m * 60 + s;
};
const pad2 = (n: number) => String(n).padStart(2, "0");
/** seconds -> "HH:MM:SS" (wraps at midnight). */
export const fmtHMS = (sec: number): string => {
  const t = ((Math.round(sec) % 86400) + 86400) % 86400;
  return `${pad2(Math.floor(t / 3600))}:${pad2(Math.floor((t % 3600) / 60))}:${pad2(t % 60)}`;
};
/** seconds -> "17 min 40 s", "2 min", "45 s", "1 h 5 min". */
export const fmtDuration = (sec: number): string => {
  const t = Math.round(Math.abs(sec));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const parts = [h ? `${h} h` : "", m ? `${m} min` : "", s ? `${s} s` : ""].filter(Boolean);
  return parts.length ? parts.join(" ") : "0 s";
};
/** Auto tick step: the smallest of 1/2/5/10/15/30/60 min (or 10/30 s) giving at most 10 labels. */
export const autoTick = (span: number): number => {
  const steps = [10, 30, 60, 120, 300, 600, 900, 1800, 3600];
  return steps.find((st) => span / st <= 10) ?? 3600;
};

// ---------- props ----------
export interface TimeLane {
  id: string;
  label?: string;
}
export interface TimeMarker {
  id: string;
  /** Position on the axis, "HH:MM:SS". */
  t: string;
  lane?: string;
  label?: string;
  tone?: SemanticState;
  /** With `clock`: the marker drops when the clock reaches this time. */
  arrive?: string;
  /** Seconds; negative = already in place. Without `at` (and no clock arrival) it is drawn from frame 0. */
  at?: number;
}
export interface TimeClock {
  from: string;
  to: string;
  /** Scene seconds over which the clock runs from `from` to `to`. */
  start: number;
  end: number;
  /** "line" = playhead on the axis (wall-clock axis); "chip" = chip only (event-time axis). */
  mode?: "line" | "chip";
  /** Chip caption (default "wall clock"). */
  label?: string;
}
export interface TimeThreshold {
  /** The watermark sits this many seconds behind the cursor. */
  seconds: number;
  label?: string;
  tone?: SemanticState;
  at?: number;
}
export interface TimeWindow {
  from: string;
  to: string;
  lane?: string;
  label?: string;
  at?: number;
  closeAt?: number;
}
export interface TimeBuckets {
  lane: string;
  /** Bucket size in seconds (e.g. 60). */
  size: number;
  at?: number;
}
export interface SpanEnds {
  lane?: string;
  from: string;
  to: string;
  label?: string;
  tone?: SemanticState;
}
export interface TimeSpan extends SpanEnds {
  id: string;
  lane: string;
  at: number;
  strikeAt?: number;
  morph?: SpanEnds & { at: number };
}
export interface TimeRun {
  lane: string;
  at: number;
  label: string;
}
export interface TimeBadge {
  /** Marker id or span id. */
  target: string;
  text: string;
  tone?: SemanticState;
  at: number;
}

export interface TimeAxisProps {
  range: { from: string; to: string };
  /** Seconds between tick labels (default: auto, 4-10 labels). */
  tickEvery?: number;
  lanes?: TimeLane[];
  markers?: TimeMarker[];
  /** Marker pops climb the note scale (default true); false = plain pop. */
  ordered?: boolean;
  clock?: TimeClock;
  /** "Max event time seen" in `lane`. */
  cursor?: { lane: string; label?: string };
  thresholds?: TimeThreshold[];
  windows?: TimeWindow[];
  buckets?: TimeBuckets[];
  spans?: TimeSpan[];
  runs?: TimeRun[];
  badges?: TimeBadge[];
  idle?: "pulse" | "none";
}

// ---------- timing: shared by visuals and cues ----------
const POP = 8;
const GLIDE = 9;
const GLIDE_DELAY = 4; // the cursor moves just after the marker lands, so both are seen and heard
const DRAW = 12;
const MORPH = 18;
const RUN = 18;

const BEFORE = -100000;
/** "Never happens" frame: finite, so it is safe inside interpolate(). */
const NEVER = 1e9;

/** Snap a set of frames to the beat grid in time order, keeping each one's identity. */
const snapAll = (frames: number[], grid: Grid | undefined, d: number): number[] => {
  const idx = frames.map((f, i) => [f, i] as const).sort((a, b) => a[0] - b[0]);
  const snapped = snapToGrid(idx.map(([f]) => f), grid, d);
  const out = frames.slice();
  idx.forEach(([, i], k) => (out[i] = snapped[k]));
  return out;
};

export const timeAxisTiming = (p: TimeAxisProps, fps: number, d: number, grid?: Grid) => {
  const lanes = p.lanes?.length ? p.lanes : [{ id: "_" }];
  const laneOf = (id?: string) => Math.max(0, lanes.findIndex((l) => l.id === id));
  const markers = p.markers ?? [];
  const sec = (x?: number) => (x === undefined ? undefined : Math.round(x * fps));
  const clock = p.clock;
  const clockFrame = (hms: string) => {
    if (!clock) return 0;
    const a = parseHMS(clock.from);
    const b = parseHMS(clock.to);
    const k = Math.max(0, Math.min(1, (parseHMS(hms) - a) / Math.max(1, b - a)));
    return Math.ceil(clock.start * fps + k * (clock.end - clock.start) * fps);
  };
  const clockAt = (f: number) => {
    if (!clock) return 0;
    const k = interpolate(f, [clock.start * fps, clock.end * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return mix(parseHMS(clock.from), parseHMS(clock.to), k);
  };

  // Marker appearance frames: explicit `at` (beat-snapped), clock arrival, or already present.
  const explicit = markers.map((m) => (m.at !== undefined && m.at >= 0 ? Math.round(m.at * fps) : undefined));
  const snappedIdx = explicit.map((f, i) => (f !== undefined ? i : -1)).filter((i) => i >= 0);
  const snapped = snapAll(snappedIdx.map((i) => explicit[i]!), grid, d);
  const appear = markers.map((m, i) => {
    const k = snappedIdx.indexOf(i);
    if (k >= 0) return snapped[k];
    if (m.at !== undefined) return Math.round(m.at * fps);
    if (clock && m.arrive) return clockFrame(m.arrive);
    return BEFORE;
  });
  const rank = (() => {
    const order = markers.map((_, i) => i).filter((i) => appear[i] >= 0).sort((a, b) => appear[a] - appear[b] || a - b);
    const r = markers.map(() => -1);
    order.forEach((i, k) => (r[i] = k));
    return r;
  })();
  const tOf = markers.map((m) => parseHMS(m.t));
  const laneIdx = markers.map((m) => laneOf(m.lane));

  // Cursor: running max of t over visible markers in its lane.
  const cursorChanges: { frame: number; t: number }[] = [];
  if (p.cursor) {
    const li = laneOf(p.cursor.lane);
    const ids = markers.map((_, i) => i).filter((i) => laneIdx[i] === li).sort((a, b) => appear[a] - appear[b]);
    let max = -Infinity;
    for (const i of ids) {
      if (tOf[i] > max) {
        max = tOf[i];
        const f = appear[i] < 0 ? appear[i] : appear[i] + GLIDE_DELAY;
        const last = cursorChanges[cursorChanges.length - 1];
        if (last && last.frame === f) last.t = max;
        else cursorChanges.push({ frame: f, t: max });
      }
    }
  }
  const cursorFirst = cursorChanges.length ? cursorChanges[0].frame : Infinity;
  // Max event time seen when each cursor-lane marker arrived (itself included), in arrival order:
  // the same rule as MAX(event_time) OVER (ORDER BY ingest_time). Markers are judged against it.
  const seenAtArrival = markers.map(() => -Infinity);
  if (p.cursor) {
    const li = laneOf(p.cursor.lane);
    let max = -Infinity;
    markers
      .map((_, i) => i)
      .filter((i) => laneIdx[i] === li)
      .sort((a, b) => appear[a] - appear[b] || a - b)
      .forEach((i) => {
        max = Math.max(max, tOf[i]);
        seenAtArrival[i] = max;
      });
  }
  /** Target max at frame f (undefined before the first visible marker). */
  const cursorTarget = (f: number) => {
    let t: number | undefined;
    for (const c of cursorChanges) if (f >= c.frame) t = c.t;
    return t;
  };
  /** Drawn cursor position: glides 0.3 s to each new max. */
  const cursorDrawn = (f: number) => {
    let k = -1;
    cursorChanges.forEach((c, i) => {
      if (f >= c.frame) k = i;
    });
    if (k < 0) return undefined;
    if (k === 0) return cursorChanges[0].t;
    const pr = progress(f, cursorChanges[k].frame, GLIDE);
    return mix(cursorChanges[k - 1].t, cursorChanges[k].t, pr);
  };

  const thresholds = p.thresholds ?? [];
  const thrRaw = snapAll(thresholds.map((th) => sec(th.at ?? 0)!), grid, d);
  const thrAt = thrRaw.map((f) => (Number.isFinite(cursorFirst) ? Math.max(f, cursorFirst) : NEVER));

  const windows = p.windows ?? [];
  const winAt = snapAll(windows.map((w) => sec(w.at ?? 0)!), grid, d);
  const winClose = windows.map((w) => (w.closeAt !== undefined ? snapToGrid([sec(w.closeAt)!], grid, d)[0] : NEVER));

  const buckets = p.buckets ?? [];
  const bucketAt = buckets.map((b) => sec(b.at ?? 0)!);

  const spans = p.spans ?? [];
  const spanAt = snapAll(spans.map((s) => sec(s.at)!), grid, d);
  const spanStrike = spans.map((s) => (s.strikeAt !== undefined ? snapToGrid([sec(s.strikeAt)!], grid, d)[0] : NEVER));
  const spanMorph = spans.map((s) => (s.morph ? snapToGrid([sec(s.morph.at)!], grid, d)[0] : NEVER));

  const runs = p.runs ?? [];
  const runAt = snapAll(runs.map((r) => sec(r.at)!), grid, d);
  const badges = p.badges ?? [];
  const badgeAt = snapAll(badges.map((b) => sec(b.at)!), grid, d);

  const finite = (xs: number[]) => xs.filter((x) => x < NEVER);
  const lastEvent = Math.max(
    0,
    ...finite(appear).map((f) => f + POP),
    ...cursorChanges.map((c) => c.frame + GLIDE),
    ...finite(thrAt),
    ...finite(winAt),
    ...finite(winClose),
    ...spanAt.map((f) => f + DRAW),
    ...finite(spanStrike).map((f) => f + STRIKE_FRAMES),
    ...finite(spanMorph).map((f) => f + MORPH),
    ...runAt.map((f) => f + RUN),
    ...badgeAt,
    clock ? Math.round(clock.end * fps) : 0,
  );

  return {
    lanes,
    laneOf,
    appear,
    rank,
    tOf,
    laneIdx,
    clockFrame,
    clockAt,
    cursorChanges,
    cursorFirst,
    seenAtArrival,
    cursorTarget,
    cursorDrawn,
    thrAt,
    winAt,
    winClose,
    bucketAt,
    spanAt,
    spanStrike,
    spanMorph,
    runAt,
    badgeAt,
    lastEvent,
  };
};

/** Watermark time at frame f for threshold k (undefined until it appears). */
const watermarkAt = (T: ReturnType<typeof timeAxisTiming>, thresholds: TimeThreshold[], k: number, f: number) => {
  const c = T.cursorTarget(f);
  return c === undefined || f < T.thrAt[k] ? undefined : c - thresholds[k].seconds;
};

// ---------- component ----------
export const TimeAxis: React.FC<TimeAxisProps> = (props) => {
  const { range, markers = [], thresholds = [], windows = [], buckets = [], spans = [], runs = [], badges = [] } = props;
  const { cursor, clock, idle = "pulse" } = props;
  const { frame, fps, width, height, durationInFrames, grid } = useScene();
  const s = useScale();
  const T = timeAxisTiming(props, fps, durationInFrames, grid);
  const lanes = T.lanes;

  const tFrom = parseHMS(range.from);
  const tTo = parseHMS(range.to);
  const x0 = 36 * s;
  const x1 = width - 36 * s;
  const xRaw = (t: number) => x0 + ((t - tFrom) / Math.max(1, tTo - tFrom)) * (x1 - x0);
  const xOf = (t: number) => Math.max(x0, Math.min(x1, xRaw(t)));

  // Vertical layout: chip rows on top, lanes, tick labels at the bottom.
  const ROW = 58 * s;
  const chipRows = (cursor ? 1 : 0) + thresholds.length + (clock ? 1 : 0);
  // The block (chip rows + lanes + tick labels) is centred; lanes are at most 300 px apart.
  const chipBand = Math.max(50 * s, 20 * s + chipRows * ROW);
  const tickBand = 64 * s;
  // Spans and bucket chips hang below their lane: keep room so they clear the tick labels.
  const below = spans.length || buckets.length ? 56 * s : 0;
  const lanesH = Math.min(height - chipBand - tickBand - below, lanes.length * 300 * s);
  const top = Math.max(0, (height - chipBand - lanesH - below - tickBand) / 2) + chipBand;
  const bottom = top + lanesH + below;
  const laneH = lanesH / lanes.length;
  const laneY = (i: number) => top + (i + 0.62) * laneH;
  const rowY = (k: number) => top - 34 * s - k * ROW; // k = 0 is the row nearest the lanes
  const clockRow = (cursor ? 1 : 0) + thresholds.length;

  const fs = 26 * s;
  const chip = (text: string, color: string, extra?: React.CSSProperties): React.CSSProperties => ({
    position: "absolute",
    transform: "translate(-50%, -50%)",
    padding: `${5 * s}px ${14 * s}px`,
    borderRadius: radius.chip,
    border: `2px solid ${color}`,
    background: alpha(colors.background, 0.9),
    color,
    fontFamily: fonts.code,
    fontWeight: 700,
    fontSize: fs,
    whiteSpace: "nowrap",
    ...extra,
  });
  const chipW = (text: string) => text.length * 0.6 * fs + 32 * s;
  const clampX = (x: number, text: string) => Math.max(chipW(text) / 2, Math.min(width - chipW(text) / 2, x));

  // Ticks
  const step = props.tickEvery ?? autoTick(tTo - tFrom);
  const ticks: number[] = [];
  for (let t = Math.ceil(tFrom / step) * step; t <= tTo + 1e-6; t += step) ticks.push(t);
  const tickLabel = (t: number) => (t % 60 === 0 ? fmtHMS(t).slice(0, 5) : fmtHMS(t));

  // Marker colour: tone or lane colour; in the cursor lane, the newest watermark tints it.
  const cursorLane = cursor ? T.laneOf(cursor.lane) : -1;
  const activeThr = (f: number) => {
    let k = -1;
    T.thrAt.forEach((a, i) => {
      if (f >= a && (k < 0 || a >= T.thrAt[k])) k = i;
    });
    return k;
  };
  const tintFor = (i: number, f: number): string | undefined => {
    if (T.laneIdx[i] !== cursorLane) return undefined;
    const k = activeThr(f);
    if (k < 0) return undefined;
    // Guaranteed if it was less late than the threshold when it arrived; otherwise best effort.
    return T.tOf[i] > T.seenAtArrival[i] - thresholds[k].seconds ? semantic.match : semantic.pending;
  };
  const markerColor = (i: number) => {
    const m = markers[i];
    const base = m.tone ? stateColor(m.tone) : partitionColor(T.laneIdx[i]);
    const now = tintFor(i, frame) ?? base;
    const k = activeThr(frame);
    if (k < 0) return now;
    const before = tintFor(i, T.thrAt[k] - 1) ?? base;
    return interpolateColors(frame, [T.thrAt[k], T.thrAt[k] + 8], [before, now]);
  };

  // Marker label levels so close labels don't overlap.
  const levels = (() => {
    const lv = markers.map(() => 0);
    lanes.forEach((_, li) => {
      const ids = markers.map((_, i) => i).filter((i) => T.laneIdx[i] === li && markers[i].label).sort((a, b) => T.tOf[a] - T.tOf[b]);
      const ends: number[] = [];
      for (const i of ids) {
        const w = markers[i].label!.length * 0.6 * 22 * s + 10 * s;
        const x = xOf(T.tOf[i]);
        let k = 0;
        while (k < 3 && ends[k] !== undefined && ends[k] > x - w / 2) k++;
        lv[i] = Math.min(k, 2);
        ends[lv[i]] = x + w / 2;
      }
    });
    return lv;
  })();

  const visible = (i: number) => frame >= T.appear[i];
  const newest = (() => {
    let best = -1;
    markers.forEach((_, i) => {
      if (visible(i) && (best < 0 || T.appear[i] >= T.appear[best])) best = i;
    });
    return best;
  })();
  const idleOn = idle !== "none" && frame > T.lastEvent + 6;
  const idleWave = idleOn ? 0.5 - 0.5 * Math.cos((2 * Math.PI * (frame - T.lastEvent - 6)) / (0.8 * fps)) : 0;

  const els: React.ReactNode[] = [];

  // grid lines + tick labels
  ticks.forEach((t, k) => {
    const x = xOf(t);
    els.push(
      <div key={`g${k}`} style={{ position: "absolute", left: x - 1, top: top, width: 2, height: bottom - top, background: alpha(colors.border, 0.45) }} />,
      <div
        key={`tl${k}`}
        style={{
          position: "absolute",
          left: x,
          top: bottom + 14 * s,
          transform: "translateX(-50%)",
          fontFamily: fonts.code,
          fontSize: 24 * s,
          color: colors.textMuted,
          whiteSpace: "nowrap",
        }}
      >
        {tickLabel(t)}
      </div>,
    );
  });

  // windows (behind everything else on the lanes)
  windows.forEach((w, k) => {
    const op = progress(frame, T.winAt[k], 8);
    if (op <= 0) return;
    const li = w.lane !== undefined ? T.laneOf(w.lane) : -1;
    const y0 = li >= 0 ? top + li * laneH + 8 * s : top;
    const y1 = li >= 0 ? top + (li + 1) * laneH - 8 * s : bottom;
    const xa = xOf(parseHMS(w.from));
    const xb = xOf(parseHMS(w.to));
    const closed = frame >= T.winClose[k];
    const pulse = closed ? 1 : 0.75 + 0.25 * Math.cos((2 * Math.PI * (frame - T.winAt[k])) / (0.8 * fps));
    const edge = `3px solid ${colors.accent}`;
    els.push(
      <div
        key={`w${k}`}
        style={{
          position: "absolute",
          left: xa,
          top: y0,
          width: xb - xa,
          height: y1 - y0,
          background: alpha(colors.accent, 0.07),
          borderLeft: edge,
          borderTop: edge,
          borderBottom: edge,
          borderRadius: `${radius.chip}px 0 0 ${radius.chip}px`,
          opacity: op,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -3,
            top: -3,
            bottom: -3,
            borderRight: `${closed ? 4 : 3}px ${closed ? "solid" : "dashed"} ${colors.accent}`,
            opacity: pulse,
          }}
        />
        {w.label ? (
          <div style={{ position: "absolute", left: 10 * s, bottom: 8 * s, fontFamily: fonts.code, fontSize: 24 * s, color: colors.accent, whiteSpace: "nowrap" }}>
            {w.label}
          </div>
        ) : null}
      </div>,
    );
  });

  // run brushes
  runs.forEach((r, k) => {
    const li = T.laneOf(r.lane);
    const pr = progress(frame, T.runAt[k], RUN);
    if (frame < T.runAt[k]) return;
    const fade = 1 - progress(frame, T.runAt[k] + RUN + 6, 10);
    const y0 = top + li * laneH + 12 * s;
    const y1 = top + (li + 1) * laneH - 12 * s;
    const xe = mix(x0, x1, pr);
    els.push(
      <div key={`r${k}`} style={{ position: "absolute", left: x0, top: y0, width: xe - x0, height: y1 - y0, background: alpha(colors.accent, 0.14 * fade), borderRight: `4px solid ${alpha(colors.accent, fade)}` }} />,
    );
    const done = progress(frame, T.runAt[k] + RUN, 8);
    if (done > 0)
      els.push(
        <div key={`rl${k}`} style={chip(r.label, colors.accent, { left: clampX(x1 - chipW(r.label) / 2, r.label), top: laneY(li) + 52 * s, opacity: done })}>
          {r.label}
        </div>,
      );
  });

  // lanes
  lanes.forEach((l, li) => {
    const y = laneY(li);
    els.push(
      <div key={`ln${li}`} style={{ position: "absolute", left: x0, top: y - 2, width: x1 - x0, height: 4, borderRadius: 2, background: colors.border }} />,
    );
    if (l.label)
      els.push(
        <div
          key={`ll${li}`}
          style={{
            position: "absolute",
            left: x0,
            top: top + li * laneH + 10 * s,
            fontFamily: fonts.body,
            fontWeight: 600,
            fontSize: 26 * s,
            color: colors.textMuted,
            maxWidth: x1 - x0,
          }}
        >
          {l.label}
        </div>,
      );
  });

  // buckets: count chips under each bucket holding visible markers (computed)
  buckets.forEach((b, k) => {
    if (frame < T.bucketAt[k]) return;
    const li = T.laneOf(b.lane);
    const counts = new Map<number, { n: number; last: number }>();
    markers.forEach((_, i) => {
      if (T.laneIdx[i] !== li || !visible(i)) return;
      const key = Math.floor(T.tOf[i] / b.size);
      const c = counts.get(key) ?? { n: 0, last: -Infinity };
      counts.set(key, { n: c.n + 1, last: Math.max(c.last, T.appear[i]) });
    });
    const y = laneY(li);
    const first = Math.floor(tFrom / b.size);
    const lastB = Math.ceil(tTo / b.size);
    for (let q = first; q <= lastB; q++) {
      const xa = xRaw(q * b.size);
      if (xa >= x0 && xa <= x1)
        els.push(<div key={`bd${k}-${q}`} style={{ position: "absolute", left: xa - 1, top: y - 16 * s, width: 2, height: 32 * s, background: alpha(colors.textMuted, 0.5) }} />);
    }
    counts.forEach((c, q) => {
      const xm = xOf((q + 0.5) * b.size);
      const bump = 1 + 0.25 * (1 - progress(frame, Math.max(c.last, T.bucketAt[k]), 8));
      els.push(
        <div key={`b${k}-${q}`} style={chip(String(c.n), colors.text, { left: xm, top: y + 48 * s, transform: `translate(-50%, -50%) scale(${bump})`, fontSize: 24 * s })}>
          {c.n}
        </div>,
      );
    });
  });

  // spans: measurement bars, duration label computed from the endpoints
  spans.forEach((sp, k) => {
    const at = T.spanAt[k];
    if (frame < at) return;
    const drawP = progress(frame, at, DRAW);
    const mp = sp.morph ? interpolate(frame, [T.spanMorph[k], T.spanMorph[k] + MORPH], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }) : 0;
    const A = { a: parseHMS(sp.from), b: parseHMS(sp.to), lane: T.laneOf(sp.lane) };
    const B = sp.morph ? { a: parseHMS(sp.morph.from), b: parseHMS(sp.morph.to), lane: T.laneOf(sp.morph.lane ?? sp.lane) } : A;
    const ta = mix(A.a, B.a, mp);
    const tb = mix(A.b, B.b, mp);
    const y = mix(laneY(A.lane), laneY(B.lane), mp) + 44 * s;
    const xa = xOf(ta);
    const xb = mix(xa, xOf(tb), drawP);
    const morphed = frame >= T.spanMorph[k];
    // The strike draws in, then fades (it clears) when the span morphs.
    const strikeDrawn = progress(frame, T.spanStrike[k], STRIKE_FRAMES);
    const strikeClear = 1 - progress(frame, T.spanMorph[k], 6);
    const struck = strikeDrawn * strikeClear;
    const dur = morphed ? mix(A.b - A.a, B.b - B.a, mp) : (A.b - A.a) * drawP;
    const custom = morphed && mp > 0.5 ? sp.morph?.label : sp.label;
    const text = custom !== undefined ? custom : fmtDuration(dur);
    const tone = stateColor((morphed && mp > 0.5 ? sp.morph?.tone : undefined) ?? sp.tone ?? "active");
    const cap = 26 * s;
    els.push(
      <div key={`s${k}`} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - 0.5 * struck }}>
        <div style={{ position: "absolute", left: xa, top: y - 3 * s, width: Math.max(0, xb - xa), height: 6 * s, background: tone, borderRadius: 3 * s }} />
        <div style={{ position: "absolute", left: xa - 2 * s, top: y - cap / 2, width: 4 * s, height: cap, background: tone }} />
        <div style={{ position: "absolute", left: xb - 2 * s, top: y - cap / 2, width: 4 * s, height: cap, background: tone }} />
        {text ? (
          <div style={chip(text, tone, { left: clampX((xa + xb) / 2, text), top: y + 38 * s, fontSize: 28 * s })}>
            <span style={{ position: "relative", display: "inline-block" }}>
              {text}
              <span style={{ opacity: strikeClear }}>
                <Strike progress={strikeDrawn} thickness={5 * s} />
              </span>
            </span>
          </div>
        ) : null}
        {struck > 0 ? (
          <div style={{ position: "absolute", left: xa, top: y - 20 * s, width: xb - xa, height: 40 * s, opacity: strikeClear }}>
            <Strike progress={strikeDrawn} thickness={6 * s} angle={0} />
          </div>
        ) : null}
      </div>,
    );
  });

  // watermark lines + bands (follow the cursor)
  const cx = T.cursorDrawn(frame);
  thresholds.forEach((th, k) => {
    const wmT = watermarkAt(T, thresholds, k, frame);
    if (wmT === undefined || cx === undefined) return;
    const op = progress(frame, T.thrAt[k], 8);
    const drawnWm = cx - th.seconds;
    const off = xRaw(drawnWm) < x0;
    const x = xOf(drawnWm);
    const color = stateColor(th.tone ?? "active");
    const li = cursorLane;
    const yBot = laneY(li) + 30 * s;
    const yTop = rowY(1 + k);
    const text = `${off ? "◀ " : ""}${th.label ? `${th.label} · ` : ""}watermark ${fmtHMS(wmT)}`;
    els.push(
      <div key={`tb${k}`} style={{ position: "absolute", left: x, top: top + li * laneH, width: Math.max(0, xOf(cx) - x), height: laneH, background: alpha(color, 0.1), opacity: op }} />,
      <div
        key={`tl-${k}`}
        style={{ position: "absolute", left: x - 2 * s, top: yTop, width: 0, height: yBot - yTop, borderLeft: `${4 * s}px ${off ? "dashed" : "solid"} ${color}`, opacity: op }}
      />,
      <div key={`tc${k}`} style={chip(text, color, { left: clampX(x, text), top: yTop, opacity: op, transform: `translate(-50%, -50%) translateY(${(1 - op) * -20}px)` })}>
        {text}
      </div>,
    );
  });

  // cursor
  if (cursor && cx !== undefined) {
    const x = xOf(cx);
    const target = T.cursorTarget(frame)!;
    const text = `${cursor.label ?? "max event time"} ${fmtHMS(target)}`;
    const li = cursorLane;
    els.push(
      <div key="cur" style={{ position: "absolute", left: x - 2 * s, top: rowY(0), width: 4 * s, height: laneY(li) + 30 * s - rowY(0), background: colors.text, opacity: 0.85 }} />,
      <div key="curc" style={chip(text, colors.text, { left: clampX(x, text), top: rowY(0) })}>
        {text}
      </div>,
    );
  }

  // markers
  markers.forEach((m, i) => {
    if (!visible(i)) return;
    const df = frame - T.appear[i];
    const popS = T.appear[i] < 0 ? 1 : interpolate(df, [0, POP * 0.6, POP], [0, 1.15, 1], { extrapolateRight: "clamp" });
    let pulse = 1;
    runs.forEach((r, k) => {
      if (T.laneOf(r.lane) !== T.laneIdx[i]) return;
      const pass = T.runAt[k] + RUN * ((xOf(T.tOf[i]) - x0) / Math.max(1, x1 - x0));
      pulse += 0.35 * interpolate(frame, [pass, pass + 4, pass + 10], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    });
    if (i === newest) pulse += 0.18 * idleWave;
    const r = 13 * s;
    const x = xOf(T.tOf[i]);
    const y = laneY(T.laneIdx[i]);
    const c = markerColor(i);
    els.push(
      <div
        key={`m${i}`}
        style={{
          position: "absolute",
          left: x - r,
          top: y - r - (1 - Math.min(1, popS)) * 20 * s,
          width: r * 2,
          height: r * 2,
          borderRadius: r,
          background: c,
          border: `3px solid ${colors.background}`,
          boxSizing: "border-box",
          boxShadow: `0 0 ${14 * s}px ${alpha(c, 0.7)}`,
          transform: `scale(${popS * pulse})`,
          zIndex: 3,
        }}
      />,
    );
    if (m.label)
      els.push(
        <div
          key={`mlab${i}`}
          style={{
            position: "absolute",
            left: x,
            top: y - (40 + levels[i] * 30) * s,
            transform: "translate(-50%, -50%)",
            fontFamily: fonts.code,
            fontWeight: 700,
            fontSize: 22 * s,
            color: c,
            opacity: Math.min(1, popS),
            whiteSpace: "nowrap",
            zIndex: 3,
          }}
        >
          {m.label}
        </div>,
      );
  });

  // clock
  if (clock) {
    const now = T.clockAt(frame);
    const text = `${clock.label ?? "wall clock"} ${fmtHMS(Math.floor(now))}`;
    const y = rowY(clockRow);
    if ((clock.mode ?? "line") === "line") {
      const x = xOf(now);
      els.push(
        <div key="ph" style={{ position: "absolute", left: x - 2 * s, top: y, width: 4 * s, height: bottom - y, background: colors.accent, boxShadow: `0 0 ${12 * s}px ${alpha(colors.accent, 0.6)}` }} />,
        <div key="phc" style={chip(text, colors.accent, { left: clampX(x, text), top: y })}>
          {text}
        </div>,
      );
    } else {
      els.push(
        <div key="clk" style={chip(text, colors.accent, { left: chipW(text) / 2, top: y, transform: "translate(-50%, -50%)" })}>
          {text}
        </div>,
      );
    }
  }

  // badges: chip above the target with a short leader
  badges.forEach((b, k) => {
    const op = progress(frame, T.badgeAt[k], 8);
    if (op <= 0) return;
    const mi = markers.findIndex((m) => m.id === b.target);
    const si = spans.findIndex((sp) => sp.id === b.target);
    let tx: number;
    let ty: number;
    let cyOverride: number | undefined;
    if (mi >= 0) {
      tx = xOf(T.tOf[mi]);
      ty = laneY(T.laneIdx[mi]) - 16 * s;
      // above the marker's label stack
      cyOverride = laneY(T.laneIdx[mi]) - (40 + (markers[mi].label ? levels[mi] + 1 : 0) * 30 + 34) * s;
    } else if (si >= 0) {
      const sp = spans[si];
      const morphed = sp.morph && frame >= T.spanMorph[si];
      const ends = morphed ? sp.morph! : sp;
      tx = (xOf(parseHMS(ends.from)) + xOf(parseHMS(ends.to))) / 2;
      ty = laneY(T.laneOf(ends.lane ?? sp.lane)) + 30 * s;
    } else return;
    const color = b.tone ? stateColor(b.tone) : colors.accent;
    const cyB = cyOverride ?? Math.max(rowY(0), ty - 110 * s);
    els.push(
      <div key={`bl${k}`} style={{ position: "absolute", left: tx - 1.5 * s, top: cyB + 18 * s, width: 3 * s, height: Math.max(0, ty - cyB - 18 * s), background: color, opacity: op, zIndex: 4 }} />,
      <div key={`bc${k}`} style={chip(b.text, color, { left: clampX(tx, b.text), top: cyB, opacity: op, zIndex: 4, transform: `translate(-50%, -50%) scale(${mix(0.8, 1, op)})` })}>
        {b.text}
      </div>,
    );
  });

  return <div style={{ position: "absolute", inset: 0 }}>{els}</div>;
};

/**
 * Marker drops: rising notes (or pop); cursor: glide per new max; watermark line: slide;
 * window: pop / snap on close; bucket count: tick; span: slide while drawing, thud on strike,
 * swoosh on morph; run: swoosh, chime at the end; badge: sparkle (buzz if noMatch); clock: tick.
 */
export const timeAxisCues: CueFn<TimeAxisProps> = (props, { fps, durationInFrames, grid }) => {
  const T = timeAxisTiming(props, fps, durationInFrames, grid);
  const ordered = props.ordered ?? true;
  const out: Cue[] = [];
  const markers = props.markers ?? [];
  markers.forEach((_, i) => {
    if (T.appear[i] >= 0) out.push(ordered ? { frame: T.appear[i], ...noteFor(T.rank[i]) } : { frame: T.appear[i], sound: "pop" });
  });
  T.cursorChanges.forEach((c) => out.push({ frame: c.frame, sound: "glide" }));
  T.thrAt.forEach((f) => f < NEVER && out.push({ frame: f, sound: "slide" }));
  T.winAt.forEach((f) => out.push({ frame: f, sound: "pop" }));
  T.winClose.forEach((f) => f < NEVER && out.push({ frame: f, sound: "snap" }));
  (props.buckets ?? []).forEach((b, k) => {
    const li = T.laneOf(b.lane);
    const at = T.bucketAt[k];
    let before = false;
    markers.forEach((_, i) => {
      if (T.laneIdx[i] !== li) return;
      if (T.appear[i] >= at) out.push({ frame: T.appear[i], sound: "tick" });
      else before = true;
    });
    if (before) out.push({ frame: at, sound: "tick" });
  });
  T.spanAt.forEach((f) => out.push({ frame: f, sound: "slide" }));
  T.spanStrike.forEach((f) => f < NEVER && out.push(strikeCue(f)));
  T.spanMorph.forEach((f) => f < NEVER && out.push({ frame: f, sound: "swoosh" }));
  T.runAt.forEach((f) => out.push({ frame: f, sound: "swoosh" }, { frame: f + RUN, sound: "chime" }));
  (props.badges ?? []).forEach((b, k) => out.push({ frame: T.badgeAt[k], sound: b.tone === "noMatch" ? "buzz" : "sparkle" }));
  if (props.clock) out.push({ frame: Math.round(props.clock.start * fps), sound: "tick" });
  return out;
};
