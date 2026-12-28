// Visuals for the reserved scene props (badge/counter row, tile, spotlight, guess, stamp, camera,
// fullBleed lower third). Timing comes from lib/reserved.ts, the same helpers the cues use.
import React from "react";
import { Easing, interpolate } from "remotion";
import { alpha, colors, radius, semantic, stateColor } from "../brand";
import { fonts } from "../fonts";
import { activeStep, enter, mix, progress } from "./anim";
import { GuessRing } from "./guess";
import { Strike, STRIKE_FRAMES } from "./strike";
import {
  BadgeSpec,
  BAR_FRAMES,
  CameraMove,
  CameraState,
  CAMERA_HOME,
  COUNT_FRAMES,
  CounterEvent,
  CounterSpec,
  GuessSpec,
  GuessTiming,
  ROLL_FRAMES,
  SPOT_FRAMES,
  SpotlightSpec,
  STAMP_FRAMES,
  StampTone,
  TileEvent,
  TileSpec,
  TileState,
} from "./reserved";

type Orientation = "portrait" | "landscape";
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const abs = (r: Rect, extra?: React.CSSProperties): React.CSSProperties => ({
  position: "absolute",
  left: r.x,
  top: r.y,
  width: r.w,
  height: r.h,
  ...extra,
});
const toneColor = (t?: StampTone | "warning") =>
  t === "match" ? semantic.match : t === "active" ? semantic.active : semantic.noMatch;
/** Rough rendered width of uppercase heading text (Montserrat 800 ≈ 0.66 em per glyph). */
const capsWidth = (t: string, fs: number) => t.length * fs * 0.66;

// ---------- top-left row: badge, counter, spotlight chip ----------
export const ROW_TOP = { portrait: 52, landscape: 34 } as const;
export const ROW_H = { portrait: 54, landscape: 46 } as const;

const RowChip: React.FC<{ o: Orientation; color: string; filled?: boolean; scale?: number; children: React.ReactNode }> = ({
  o,
  color,
  filled,
  scale = 1,
  children,
}) => (
  <div
    style={{
      height: ROW_H[o],
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: `0 ${o === "portrait" ? 20 : 16}px`,
      borderRadius: radius.chip,
      background: filled ? color : alpha(color, 0.16),
      border: `2px solid ${color}`,
      color: filled ? colors.background : color,
      fontFamily: fonts.heading,
      fontWeight: 800,
      fontSize: o === "portrait" ? 28 : 24,
      letterSpacing: 1,
      textTransform: "uppercase",
      whiteSpace: "nowrap",
      transform: `scale(${scale})`,
      transformOrigin: "left center",
    }}
  >
    {children}
  </div>
);

/** Integer count from `from` to `to` over COUNT_FRAMES, with a 1.1x bump. */
const countAt = (events: CounterEvent[], initial: number, frame: number) => {
  const i = activeStep(
    events.map((e) => e.frame),
    frame,
  );
  if (i < 0) return { n: initial, bump: 1 };
  const e = events[i];
  const p = progress(frame, e.frame, COUNT_FRAMES);
  const bump = e.frame < 0 ? 1 : interpolate(frame - e.frame, [0, 4, COUNT_FRAMES], [1, 1.1, 1], clamp);
  return { n: Math.round(mix(e.from, e.to, p)), bump };
};

export interface RowParts {
  badge?: { spec: BadgeSpec; opacity: number };
  counter?: { spec: CounterSpec; events: CounterEvent[]; opacity: number };
  spot?: { spec: SpotlightSpec; frames: number[]; carriedN: number; opacity: number };
}
export const TopRow: React.FC<{ o: Orientation; x: number; frame: number; parts: RowParts }> = ({ o, x, frame, parts }) => {
  const { badge, counter, spot } = parts;
  if (!badge && !counter && !spot) return null;
  let spotChip: React.ReactNode = null;
  if (spot) {
    const items = spot.spec.items ?? [];
    const i = activeStep(spot.frames, frame);
    const n = i < 0 ? spot.carriedN : items[i].n;
    const bump = i < 0 || spot.frames[i] < 0 ? 1 : interpolate(frame - spot.frames[i], [0, 4, 10], [1, 1.1, 1], clamp);
    const done = n >= spot.spec.total;
    spotChip = (
      <div style={{ opacity: spot.opacity }}>
        <RowChip o={o} color={done ? semantic.match : colors.accent} scale={bump}>
          {spot.spec.badge ? <span>{spot.spec.badge} ·</span> : null}
          <span>
            {n}/{spot.spec.total}
          </span>
        </RowChip>
      </div>
    );
  }
  let counterChip: React.ReactNode = null;
  if (counter) {
    const { n, bump } = countAt(counter.events, counter.spec.value, frame);
    counterChip = (
      <div style={{ opacity: counter.opacity }}>
        <RowChip o={o} color={colors.border} scale={bump}>
          <span>
            <span style={{ color: colors.accent, fontWeight: 900 }}>{n}</span>
            <span style={{ color: colors.textMuted }}>/{counter.spec.total}</span>
          </span>
        </RowChip>
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", left: x, top: ROW_TOP[o], display: "flex", gap: 12, zIndex: 9 }}>
      {badge ? (
        <div style={{ opacity: badge.opacity }}>
          <RowChip o={o} color={badge.spec.tone ? stateColor(badge.spec.tone) : colors.accent} filled>
            {badge.spec.text}
          </RowChip>
        </div>
      ) : null}
      {counterChip}
      {spotChip}
    </div>
  );
};

// ---------- tile ----------
const valueColor = (s: TileState) => (s.tone ? stateColor(s.tone) : colors.text);

export const TileCard: React.FC<{
  spec: TileSpec;
  o: Orientation;
  rect: Rect;
  frame: number;
  fps: number;
  initial: TileState;
  events: TileEvent[];
  /** Vertically centre the card in `rect` (position "right"). */
  centre: boolean;
  idle: boolean;
}> = ({ spec, o, rect, frame, fps, initial, events, centre, idle }) => {
  const k = o === "portrait" ? 1 : 0.86;
  const i = activeStep(
    events.map((e) => e.frame),
    frame,
  );
  const e = i >= 0 ? events[i] : undefined;
  const before = e ? e.before : initial;
  const after = e ? e.after : initial;
  // Value: strike the old one, then roll the new one up from below.
  const rollP = e?.rollAt !== undefined ? progress(frame, e.rollAt, ROLL_FRAMES) : 1;
  const strikeP = e?.strikeAt !== undefined ? progress(frame, e.strikeAt, STRIKE_FRAMES) : 0;
  const longest = Math.max(String(before.value).length, String(after.value).length, 1);
  const fs = Math.min(140 * k, (rect.w - 48) / (longest * 0.7));
  const lastAt = events.length ? Math.max(...events.map((x) => (x.noteAt ?? x.rollAt ?? x.frame) + ROLL_FRAMES)) : 0;
  const breathe = idle && frame > lastAt ? 1 + 0.03 * Math.sin(((frame - lastAt) / (1.2 * fps)) * Math.PI * 2) : 1;
  const note = after.note;
  const noteP = e?.noteAt !== undefined ? progress(frame, e.noteAt, 8) : 1;
  // The old value (and its strike line) stays until the new one has rolled in.
  const rolling = e?.rollAt !== undefined && frame < e.rollAt + ROLL_FRAMES;
  const line = (s: TileState, style: React.CSSProperties, strike = 0) => (
    <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", ...style }}>
      <span style={{ position: "relative", color: valueColor(s), opacity: strike > 0 ? 1 - 0.5 * strike : 1 }}>
        {String(s.value)}
        <Strike progress={strike} thickness={Math.max(6, fs * 0.07)} />
      </span>
    </div>
  );
  return (
    <div style={abs(rect, { display: "flex", alignItems: centre ? "center" : "flex-start", justifyContent: "center" })}>
      <div
        style={{
          width: rect.w,
          padding: `${22 * k}px ${18 * k}px ${26 * k}px`,
          background: colors.surface,
          border: `2px solid ${after.tone ? alpha(stateColor(after.tone), 0.8) : colors.border}`,
          borderRadius: radius.card,
          boxShadow: `0 18px 50px ${alpha(colors.background, 0.6)}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8 * k,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 30 * k,
            color: colors.textMuted,
            textTransform: "uppercase",
            letterSpacing: 1.5,
            textAlign: "center",
          }}
        >
          {spec.label}
        </div>
        <div
          style={{
            position: "relative",
            width: "100%",
            height: fs * 1.12,
            overflow: "hidden",
            fontFamily: fonts.heading,
            fontWeight: 900,
            fontSize: fs,
            lineHeight: 1.1,
            transform: `scale(${breathe})`,
          }}
        >
          {rolling ? line(before, { transform: `translateY(${-rollP * 100}%)` }, strikeP) : null}
          {line(after, rolling ? { transform: `translateY(${(1 - rollP) * 100}%)` } : {})}
        </div>
        {note ? (
          <div
            style={{
              marginTop: 4,
              padding: `${6 * k}px ${14 * k}px`,
              borderRadius: radius.chip,
              background: alpha(after.tone ? stateColor(after.tone) : colors.accent, 0.16),
              border: `2px solid ${after.tone ? stateColor(after.tone) : colors.accent}`,
              color: colors.text,
              fontFamily: fonts.body,
              fontWeight: 700,
              fontSize: 24 * k,
              textAlign: "center",
              opacity: noteP,
              transform: `scale(${mix(0.7, 1, noteP)})`,
            }}
          >
            {note}
          </div>
        ) : null}
      </div>
    </div>
  );
};

// ---------- spotlight ----------
export const Spotlight: React.FC<{ spec: SpotlightSpec; frames: number[]; rect: Rect; o: Orientation; frame: number; fps: number }> = ({
  spec,
  frames,
  rect,
  o,
  frame,
  fps,
}) => {
  const items = spec.items ?? [];
  const i = activeStep(frames, frame);
  if (i < 0) return null;
  const card = (idx: number, style: React.CSSProperties) => {
    const it = items[idx];
    const termFs = Math.min(o === "portrait" ? 84 : 72, (rect.w - 160) / Math.max(1, it.term.length * 0.62));
    const since = frame - frames[idx];
    const pulse = 1 + 0.04 * Math.max(0, Math.sin((since / fps) * Math.PI * 2 * 0.8));
    return (
      <div
        key={idx}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: o === "portrait" ? "28px 32px" : "20px 28px",
          background: alpha(colors.surface, 0.94),
          border: `2px solid ${colors.border}`,
          borderLeft: `10px solid ${colors.accent}`,
          borderRadius: radius.card,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          ...style,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div
            style={{
              minWidth: termFs * 0.95,
              height: termFs * 0.95,
              borderRadius: radius.chip,
              background: it.n >= spec.total ? semantic.match : colors.accent,
              color: colors.background,
              fontFamily: fonts.heading,
              fontWeight: 900,
              fontSize: termFs * 0.55,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${pulse})`,
            }}
          >
            {it.n}
          </div>
          <div style={{ fontFamily: fonts.heading, fontWeight: 900, fontSize: termFs, lineHeight: 1.05, color: colors.text }}>
            {it.term}
          </div>
        </div>
        <div
          style={{
            fontFamily: fonts.body,
            fontWeight: 600,
            fontSize: 44,
            lineHeight: 1.2,
            color: colors.text,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {it.def}
        </div>
        {it.note ? (
          <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 38, lineHeight: 1.2, color: colors.textMuted, opacity: progress(since, Math.round(1 * fps), SPOT_FRAMES) }}>{it.note}</div>
        ) : null}
      </div>
    );
  };
  const p = frames[i] < 0 ? 1 : progress(frame, frames[i], SPOT_FRAMES);
  const prev = i > 0 && p < 1 ? card(i - 1, { opacity: 1 - p, transform: `translateY(${-p * 40}px)` }) : null;
  return (
    <div style={abs(rect)}>
      {prev}
      {card(i, { opacity: p, transform: `translateY(${(1 - p) * 60}px)` })}
    </div>
  );
};

// ---------- camera ----------
const camAt = (moves: CameraMove[], frame: number): CameraState => {
  let s = CAMERA_HOME;
  for (const m of moves) {
    if (frame < m.frame) break;
    const t = interpolate(frame, [m.frame, m.frame + m.dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    s = { x: mix(m.from.x, m.to.x, t), y: mix(m.from.y, m.to.y, t), scale: mix(m.from.scale, m.to.scale, t) };
  }
  return s;
};
/** CSS transform (origin 0 0) that puts focus (x, y) of a w×h box at its centre, zoomed, never showing past its edges. */
export const cameraTransform = (moves: CameraMove[] | undefined, frame: number, w: number, h: number): string | undefined => {
  if (!moves?.length) return undefined;
  const s = camAt(moves, frame);
  // At rest there is nothing to transform or clip.
  if (s.scale < 1.001) return undefined;
  const tx = Math.min(0, Math.max(w - s.scale * w, w / 2 - s.scale * s.x * w));
  const ty = Math.min(0, Math.max(h - s.scale * h, h / 2 - s.scale * s.y * h));
  return `translate(${tx}px, ${ty}px) scale(${s.scale})`;
};

// ---------- guess overlay + bar ----------
export interface BarMark {
  option: number;
  text?: string;
  tone?: StampTone;
  strike?: boolean;
  /** Scene-relative frame (negative = applied before the scene). */
  frame: number;
}

/** Component opacity under the guess overlay: dims to 40% while counting, back after the bar forms. */
export const guessDim = (t: GuessTiming | undefined, frame: number) => {
  if (!t) return 1;
  const down = progress(frame, t.start, 6);
  const up = progress(frame, t.barAt, BAR_FRAMES);
  return 1 - 0.6 * down * (1 - up);
};

/** Minimum font size of a stamp sticker on a guess-bar option (readable on a phone). */
export const OPTION_STAMP_FS = { portrait: 40, landscape: 34 } as const;

const OptionChip: React.FC<{ text: string; fs: number; marks: BarMark[]; frame: number; breathe: number; stickerFs: number }> = ({
  text,
  fs,
  marks,
  frame,
  breathe,
  stickerFs,
}) => {
  const live = marks.filter((m) => frame >= m.frame);
  const strike = live.find((m) => m.strike);
  const stamp = [...live].reverse().find((m) => !m.strike);
  const strikeP = strike ? (strike.frame < 0 ? 1 : progress(frame, strike.frame, STRIKE_FRAMES)) : 0;
  const stampP = stamp ? (stamp.frame < 0 ? 1 : progress(frame, stamp.frame, STAMP_FRAMES)) : 0;
  const border = stamp ? toneColor(stamp.tone) : strike ? alpha(semantic.noMatch, 0.7) : colors.accent;
  return (
    <div
      style={{
        position: "relative",
        padding: `${fs * 0.32}px ${fs * 0.7}px`,
        borderRadius: radius.chip,
        background: stamp ? alpha(toneColor(stamp.tone), 0.2) : colors.surface,
        border: `${Math.max(2, fs * 0.07)}px solid ${border}`,
        color: colors.text,
        fontFamily: fonts.heading,
        fontWeight: 800,
        fontSize: fs,
        whiteSpace: "nowrap",
        opacity: 1 - 0.45 * strikeP,
        transform: `scale(${breathe})`,
      }}
    >
      {text}
      <Strike progress={strikeP} thickness={Math.max(4, fs * 0.12)} />
      {stamp ? (
        <div
          style={{
            // Hangs from the chip's bottom edge, centred on it, so it never covers the option text.
            position: "absolute",
            left: "50%",
            top: `calc(100% - ${stickerFs * 0.3}px)`,
            padding: `${stickerFs * 0.12}px ${stickerFs * 0.38}px`,
            borderRadius: radius.chip,
            background: toneColor(stamp.tone),
            color: colors.background,
            fontSize: Math.max(stickerFs, fs * 0.62),
            fontWeight: 900,
            lineHeight: 1.15,
            opacity: stampP,
            boxShadow: `0 6px 18px ${alpha(colors.background, 0.7)}, 0 0 ${stickerFs * 0.5}px ${alpha(toneColor(stamp.tone), 0.6 * stampP)}`,
            transform: `translateX(-50%) rotate(-4deg) scale(${mix(1.5, 1, stampP)})`,
            zIndex: 2,
          }}
        >
          {stamp.text ?? (stamp.tone === "noMatch" ? "✕" : "✓")}
        </div>
      ) : null}
    </div>
  );
};

/** x centres of option chips laid out in one row, shrinking the font until the row fits. */
const rowLayout = (options: string[], w: number, fs0: number) => {
  let fs = fs0;
  const widths = () => options.map((t) => capsWidth(t, fs) + fs * 1.4 + 4);
  let ws = widths();
  const gap = () => fs * 0.9;
  while (fs > 14 && ws.reduce((a, b) => a + b, 0) + gap() * (options.length - 1) > w * 0.92) {
    fs -= 1;
    ws = widths();
  }
  const total = ws.reduce((a, b) => a + b, 0) + gap() * (options.length - 1);
  let x = w / 2 - total / 2;
  const xs = ws.map((cw) => {
    const c = x + cw / 2;
    x += cw + gap();
    return c;
  });
  return { fs, xs, total };
};

/** Guess-bar font size (fixed, so the bar reads the same in every scene it persists into). */
export const barFontSize = (o: Orientation) => (o === "portrait" ? 30 : 26);
/** Height the bar takes at the top of the anim box; the component box is inset by this much. */
export const barSpace = (o: Orientation) => Math.round(barFontSize(o) * 2.2 + 20);

export const GuessLayer: React.FC<{
  rect: Rect;
  o: Orientation;
  frame: number;
  fps: number;
  /** This scene's guess (centred countdown, then the bar). */
  guess?: GuessSpec;
  timing?: GuessTiming;
  /** A bar carried from an earlier scene (drawn from frame 0). */
  carried?: { options: string[]; marks: BarMark[] };
  marks: BarMark[];
  opacity: number;
  /** Opacity of the bar once formed (it may carry into the next scene, which draws it instead). */
  barOpacity: number;
}> = ({ rect, o, frame, fps, guess, timing, carried, marks, opacity, barOpacity }) => {
  const k = Math.max(0.6, Math.min(1.2, rect.w / 936, rect.h / 640));
  const own = guess && timing;
  const options = own ? guess.options : carried?.options ?? [];
  if (!options.length) return null;
  if (own && frame < timing.start) return null;
  // t: 0 = centred countdown panel, 1 = compact bar at the top of the box.
  const t = own ? progress(frame, timing.barAt, BAR_FRAMES) : 1;
  const enterP = own ? progress(frame, timing.start, 8) : 1;
  const speaker = own ? guess.speaker : undefined;
  const prompt = own ? guess.prompt ?? "Pause and guess" : "";

  // Countdown panel geometry (centred in the box).
  const pad = 34 * k;
  const panelW = Math.min(rect.w * 0.96, 880 * k);
  const panelX = (rect.w - panelW) / 2;
  const big = rowLayout(options, panelW - 2 * pad, 40 * k);
  const optH = big.fs * 2.2;
  const ringSize = (speaker ? 150 : 190) * k;
  let H: number;
  let promptFs: number;
  let promptTop: number;
  let ringCx: number;
  let ringCy: number;
  let bubble: { x: number; y: number; w: number; h: number } | null = null;
  if (speaker) {
    const bw = panelW - 2 * pad - ringSize - 24 * k;
    promptFs = Math.min(46 * k, bw / 7);
    const rows = Math.max(1, Math.ceil((prompt.length * promptFs * 0.6) / (bw - 56 * k)));
    const bh = rows * promptFs * 1.18 + 56 * k;
    const rowH = Math.max(bh, ringSize);
    H = pad + 22 * k + rowH + 64 * k + optH + pad;
    const top = (rect.h - H) / 2;
    bubble = { x: panelX + pad, y: top + pad + 22 * k + (rowH - bh) / 2, w: bw, h: bh };
    promptTop = bubble.y;
    ringCx = panelX + panelW - pad - ringSize / 2;
    ringCy = top + pad + 22 * k + rowH / 2;
  } else {
    promptFs = Math.min(50 * k, (panelW - 2 * pad) / Math.max(8, prompt.length * 0.45));
    const rows = Math.max(1, Math.ceil(capsWidth(prompt, promptFs) / (panelW - 2 * pad)));
    const promptH = rows * promptFs * 1.15;
    H = pad + promptH + 22 * k + ringSize + 26 * k + optH + pad;
    const top = (rect.h - H) / 2;
    promptTop = top + pad;
    ringCx = rect.w / 2;
    ringCy = promptTop + promptH + 22 * k + ringSize / 2;
  }
  const panelTop = (rect.h - H) / 2;
  const bigY = panelTop + H - pad - optH / 2;
  const bigX = (i: number) => panelX + pad + big.xs[i];

  // Bar geometry.
  const barFs = barFontSize(o);
  const bar = rowLayout(options, rect.w * 0.92, barFs);
  const barX = (i: number) => rect.w * 0.04 + bar.xs[i];
  const barY = barSpace(o) / 2;

  const optY = mix(bigY, barY, t);
  const fs = mix(big.fs, bar.fs, t);
  const allMarks = [...(carried && !own ? carried.marks : []), ...marks];
  const since = own ? frame - timing.start : 0;
  const within = ((since % fps) + fps) % fps;
  const wob = within < 0.2 * fps ? 2 * Math.sin((within / (0.2 * fps)) * Math.PI * 4) * (1 - within / (0.2 * fps)) : 0;
  const counting = own && frame < timing.end;

  let head: React.ReactNode = null;
  if (own && t < 1) {
    const target = typeof guess.pointAt === "number" && big.xs[guess.pointAt] !== undefined ? bigX(guess.pointAt) : rect.w / 2;
    head = (
      <div style={{ position: "absolute", inset: 0, opacity: 1 - t }}>
        <div
          style={{
            position: "absolute",
            left: panelX,
            top: panelTop,
            width: panelW,
            height: H,
            borderRadius: radius.card,
            background: alpha(colors.surface, 0.94),
            border: `2px solid ${colors.border}`,
            boxShadow: `0 24px 70px ${alpha(colors.background, 0.7)}`,
            transform: `scale(${mix(0.92, 1, enterP)})`,
          }}
        />
        {bubble ? (
          <>
            <svg width={rect.w} height={rect.h} style={{ position: "absolute", inset: 0 }}>
              {(() => {
                const bx = Math.min(bubble.x + bubble.w - 50 * k, Math.max(bubble.x + 50 * k, target));
                const by = bubble.y + bubble.h - 2;
                return (
                  <polygon
                    points={`${bx - 20 * k},${by} ${bx + 20 * k},${by} ${target},${bigY - optH / 2 - 6}`}
                    fill={colors.surfaceAlt}
                    stroke={colors.accent}
                    strokeWidth={3}
                    strokeLinejoin="round"
                  />
                );
              })()}
            </svg>
            <div
              style={{
                position: "absolute",
                left: bubble.x,
                top: bubble.y,
                width: bubble.w,
                height: bubble.h,
                transform: `translateX(${wob}px)`,
                padding: `${28 * k}px ${28 * k}px`,
                background: colors.surfaceAlt,
                border: `3px solid ${colors.accent}`,
                borderRadius: radius.card,
                boxSizing: "border-box",
                fontFamily: fonts.heading,
                fontWeight: 900,
                fontSize: promptFs,
                lineHeight: 1.18,
                color: colors.text,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 22 * k,
                  top: -20 * k,
                  padding: `${4 * k}px ${14 * k}px`,
                  borderRadius: radius.chip,
                  background: colors.accent,
                  color: colors.background,
                  fontFamily: fonts.heading,
                  fontWeight: 800,
                  fontSize: 22 * k,
                  textTransform: "uppercase",
                  letterSpacing: 1,
                }}
              >
                {speaker}
              </div>
              {prompt}
            </div>
          </>
        ) : (
          <div
            style={{
              position: "absolute",
              left: panelX + pad,
              width: panelW - 2 * pad,
              top: promptTop,
              textAlign: "center",
              fontFamily: fonts.heading,
              fontWeight: 900,
              fontSize: promptFs,
              lineHeight: 1.15,
              color: colors.text,
              textTransform: "uppercase",
              letterSpacing: 1,
            }}
          >
            {prompt}
          </div>
        )}
        <div style={{ position: "absolute", left: ringCx - ringSize / 2, top: ringCy - ringSize / 2 }}>
          <GuessRing frame={frame} fps={fps} seconds={timing.seconds} start={timing.start} size={ringSize} />
        </div>
      </div>
    );
  }
  return (
    <div style={abs(rect, { opacity: opacity * enterP, pointerEvents: "none", zIndex: 5 })}>
      {head}
      <div style={{ position: "absolute", inset: 0, opacity: t > 0 ? mix(1, barOpacity, t) : 1 }}>
        {t > 0 ? (
          <div
            style={{
              position: "absolute",
              left: rect.w / 2 - (bar.total + 28) / 2,
              width: bar.total + 28,
              top: barY - bar.fs * 1.1,
              height: bar.fs * 2.2,
              borderRadius: radius.chip,
              background: alpha(colors.background, 0.82),
              border: `2px solid ${colors.border}`,
              opacity: t,
            }}
          />
        ) : null}
        {options.map((text, i) => {
          const x = mix(bigX(i), barX(i), t);
          const breathe = counting ? 1 + 0.04 * Math.sin((since / fps) * Math.PI * 4 + i * Math.PI) : 1;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: optY, transform: "translate(-50%, -50%)" }}>
              <OptionChip
                text={text}
                fs={fs}
                marks={allMarks.filter((m) => m.option === i)}
                frame={frame}
                breathe={breathe}
                stickerFs={OPTION_STAMP_FS[o]}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Centre-stamp type: the payoff size (≥ 120 px portrait for short words), and the cap. */
export const CENTER_STAMP_FS = { portrait: { min: 120, max: 168 }, landscape: { min: 96, max: 140 } } as const;
/** Frames of the centre stamp's scale-pop (1.6 -> 0.94 -> 1). */
export const CENTER_POP_FRAMES = 10;

/**
 * Font size and lines for a centre stamp: one line when it fits at the minimum payoff size,
 * otherwise words wrap onto up to 3 balanced lines so the type never drops below that size.
 */
export const centerStampLayout = (text: string, w: number, o: Orientation) => {
  const { min, max } = CENTER_STAMP_FS[o];
  const usable = w * 0.86;
  const fit = (lines: string[]) => Math.min(max, usable / Math.max(1, Math.max(...lines.map((l) => l.length)) * 0.7));
  let lines = [text];
  let fs = fit(lines);
  const words = text.split(/\s+/).filter(Boolean);
  for (let k = 2; fs < min && k <= Math.min(3, words.length); k++) {
    // Balanced greedy split into k lines.
    const target = text.length / k;
    const out: string[] = [];
    let cur = "";
    for (const wd of words) {
      if (cur && cur.length + 1 + wd.length > target + 2 && out.length < k - 1) {
        out.push(cur);
        cur = wd;
      } else cur = cur ? `${cur} ${wd}` : wd;
    }
    out.push(cur);
    const f = fit(out);
    if (f > fs) {
      lines = out;
      fs = f;
    }
  }
  return { fs, lines };
};

/**
 * A stamp with no guess option: the payoff. It slams into the centre of the component box, large
 * (`centerStampLayout`), with a scale-pop (1.6 -> 0.94 -> 1), a short shake, a soft dim behind it so
 * it reads over a busy component, and a tone-coloured glow that keeps breathing while it holds.
 */
export const CenterStamp: React.FC<{
  rect: Rect;
  o: Orientation;
  frame: number;
  fps: number;
  at: number;
  text: string;
  tone?: StampTone;
  /** Overrides the tone colour (components pass any semantic state colour). */
  color?: string;
  index?: number;
  count?: number;
}> = ({ rect, o, frame, fps, at, text, tone, color, index = 0, count = 1 }) => {
  if (frame < at) return null;
  const since = at < 0 ? 1e6 : frame - at;
  const p = at < 0 ? 1 : progress(frame, at, STAMP_FRAMES);
  const scale = interpolate(since, [0, STAMP_FRAMES, CENTER_POP_FRAMES], [1.6, 0.94, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const shake = since >= STAMP_FRAMES && since < STAMP_FRAMES + 3 ? (frame % 2 ? 4 : -4) : 0;
  const c = color ?? toneColor(tone);
  // Several centre stamps share the box: each gets an equal band.
  const band = rect.h / Math.max(1, count);
  const { fs: fs0, lines } = centerStampLayout(text, rect.w, o);
  const fs = Math.min(fs0, (band * 0.8) / (lines.length * 1.05 + 0.5));
  const glow = 0.55 + 0.25 * Math.sin((since / fps) * Math.PI * 2 * 0.7);
  return (
    <div
      style={abs(
        { x: rect.x, y: rect.y + band * index, w: rect.w, h: band },
        { display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", zIndex: 6 },
      )}
    >
      <div
        style={{
          position: "absolute",
          inset: -40,
          background: `radial-gradient(ellipse at 50% 50%, ${alpha(colors.background, 0.7 * p)} 0%, ${alpha(colors.background, 0.4 * p)} 45%, transparent 75%)`,
        }}
      />
      <div
        style={{
          position: "relative",
          padding: `${fs * 0.14}px ${fs * 0.4}px ${fs * 0.18}px`,
          border: `${Math.max(6, fs * 0.07)}px solid ${c}`,
          borderRadius: radius.card,
          background: alpha(colors.background, 0.9),
          color: c,
          fontFamily: fonts.heading,
          fontWeight: 900,
          fontSize: fs,
          lineHeight: 1.05,
          textAlign: "center",
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          opacity: p,
          boxShadow: `0 0 ${fs * 0.5}px ${alpha(c, glow)}, 0 0 ${fs * 1.2}px ${alpha(c, glow * 0.45)}, inset 0 0 ${fs * 0.3}px ${alpha(c, 0.25)}`,
          textShadow: `0 0 ${fs * 0.25}px ${alpha(c, glow * 0.8)}`,
          transform: `translateX(${shake}px) rotate(-5deg) scale(${scale})`,
        }}
      >
        {lines.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </div>
  );
};

// ---------- fullBleed lower third ----------
const LT_PAD_BOTTOM = { portrait: 24, landscape: 16 } as const;
const LT_GAP = 16;
const LT_CHIP_FS = { portrait: 32, landscape: 28 } as const;
const LT_CHIP_PAD = { portrait: [10, 20], landscape: [8, 16] } as const;

/**
 * Lower-third typography and the height it needs at width `w`. Shared by FromSpec's geometry (which
 * lays the component out above this band) and by LowerThird (which draws into it).
 */
export const lowerThirdLayout = (text: string[], w: number, o: Orientation) => {
  const [title = "", ...rest] = text;
  const lines = rest.slice(0, 3);
  const portrait = o === "portrait";
  const fs = Math.max(portrait ? 52 : 44, Math.min(portrait ? 76 : 64, (w * 1.7) / Math.max(1, title.length * 0.62)));
  if (!title && !lines.length) return { fs, h: 0 };
  // Word-wrap estimate (Montserrat Black ~0.64 em per glyph) so a long word never under-counts rows.
  const rowsOf = (t: string, size: number, glyph: number) => {
    let rows = 1;
    let x = 0;
    for (const wd of t.split(/\s+/).filter(Boolean)) {
      const ww = (wd.length + 1) * size * glyph;
      if (x > 0 && x + ww > w) {
        rows++;
        x = 0;
      }
      x += ww;
    }
    return rows;
  };
  const titleH = title ? rowsOf(title, fs, 0.64) * fs * 1.08 : 0;
  const cfs = LT_CHIP_FS[o];
  const [py, px] = LT_CHIP_PAD[o];
  const chipH = cfs * 1.25 + py * 2 + 4;
  let chipRows = 0;
  if (lines.length) {
    chipRows = 1;
    let x = 0;
    for (const l of lines) {
      const cw = l.length * cfs * 0.56 + px * 2 + 4;
      if (x > 0 && x + cw > w) {
        chipRows++;
        x = 0;
      }
      x += cw + 12;
    }
  }
  const chipsH = chipRows ? chipRows * chipH + (chipRows - 1) * 12 : 0;
  const h = titleH + (titleH && chipsH ? LT_GAP : 0) + chipsH + LT_PAD_BOTTOM[o] + 8;
  return { fs, h: Math.ceil(h) };
};

/** Title (and caption chips) of a `fullBleed` scene, drawn into its own band below the component. No scrim. */
export const LowerThird: React.FC<{
  rect: Rect;
  o: Orientation;
  frame: number;
  text: string[];
  lineFrames: (number | undefined)[];
  instant?: boolean;
}> = ({ rect, o, frame: f0, text, lineFrames, instant }) => {
  const frame = f0 + (instant ? 30 : 0);
  const [title = "", ...lines] = text;
  if (!title && !lines.length) return null;
  const portrait = o === "portrait";
  const { fs } = lowerThirdLayout(text, rect.w, o);
  const [py, px] = LT_CHIP_PAD[o];
  return (
    <div
      style={{
        position: "absolute",
        left: rect.x,
        width: rect.w,
        top: rect.y,
        height: rect.h,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        gap: LT_GAP,
        paddingBottom: LT_PAD_BOTTOM[o],
        boxSizing: "border-box",
        zIndex: 4,
      }}
    >
      {title ? (
        <div
          style={{
            fontFamily: fonts.heading,
            fontWeight: 900,
            fontSize: fs,
            lineHeight: 1.08,
            color: colors.text,
            letterSpacing: -0.5,
            ...enter(progress(frame, 0, 12), 24),
          }}
        >
          {title}
        </div>
      ) : null}
      {lines.length ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {lines.slice(0, 3).map((l, i) => {
            const at = lineFrames[i];
            const p = at === undefined ? progress(frame, 5 + i * 4, 12) : at <= 0 ? 1 : progress(f0, at, 10);
            return (
              <div
                key={i}
                style={{
                  padding: `${py}px ${px}px`,
                  borderRadius: radius.chip,
                  background: alpha(colors.surface, 0.95),
                  border: `2px solid ${colors.border}`,
                  fontFamily: fonts.body,
                  fontWeight: 600,
                  fontSize: LT_CHIP_FS[o],
                  lineHeight: 1.25,
                  color: colors.textMuted,
                  ...enter(p, portrait ? 16 : 12),
                }}
              >
                {l}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
