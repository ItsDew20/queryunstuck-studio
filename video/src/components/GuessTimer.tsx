// Full-frame "pause and guess" freeze: a question, up to 3 option cards and the shared countdown
// ring (lib/guess.tsx). The ring drains on every frame and the numeral pops once a second, so
// the pause is never a static frame. Optional `speaker` draws the question as a speech bubble.
import React from "react";
import { interpolate } from "remotion";
import { alpha, colors, radius } from "../brand";
import { fonts } from "../fonts";
import { GuessRing, guessCues } from "../lib/guess";
import { progress } from "../lib/anim";
import { useScene } from "../lib/scene";
import { Chip, useScale } from "../lib/ui";
import type { CueFn } from "../lib/sfx";

export type GuessFill = "background" | "primary" | "surfaceAlt";

export interface GuessTimerProps {
  /** Big heading. FromSpec falls back to `on_screen_text[0]` when omitted. */
  question?: string;
  /** Option cards (at most 3 are drawn), e.g. ["KEEP", "DROP"]. */
  options?: string[];
  /** Countdown length in seconds (default 3). */
  seconds?: number;
  /** Chip above the question (default "PAUSE AND GUESS"). */
  label?: string;
  /** Brand colour token for the full-bleed fill (default "primary": the colour flip). */
  fill?: GuessFill;
  /** Draw the question in a speech bubble with this speaker chip, e.g. "Interviewer". */
  speaker?: string;
  /** Bubble tail target: the option row (default) or option index n (0-based). */
  pointAt?: "options" | number;
  /** "none" stops the option cards breathing once the countdown is over (default "pulse"). */
  idle?: "pulse" | "none";
  /** Muted line in the empty bottom of the frame during the countdown, e.g. "Then: the 200 default". */
  teaser?: string;
  /** Seconds when the teaser fades in (default 0.5). */
  teaserAt?: number;
}

/** Timing shared by the visuals and the cues. */
export const guessTimerTiming = (seconds: number, fps: number, teaserAt = 0.5) => ({
  start: 0,
  end: Math.round(seconds * fps),
  teaser: Math.round(teaserAt * fps),
});

const MAX_OPTIONS = 3;

export const GuessTimer: React.FC<GuessTimerProps> = ({
  question = "",
  options = [],
  seconds = 3,
  label = "PAUSE AND GUESS",
  fill = "primary",
  speaker,
  pointAt = "options",
  idle = "pulse",
  teaser,
  teaserAt,
}) => {
  const { frame, fps, width, height, orientation } = useScene();
  const s = useScale();
  const portrait = orientation === "portrait";
  const opts = options.slice(0, MAX_OPTIONS);
  const { end, teaser: teaserFrame } = guessTimerTiming(seconds, fps, teaserAt);
  const done = frame >= end;

  // Option cards breathe 1 <-> 1.05 with a 0.5 s period, neighbours out of phase.
  const breathe = (i: number) => {
    if (done && idle === "none") return 1;
    const ph = (2 * Math.PI * frame) / (0.5 * fps) + (i % 2) * Math.PI;
    return 1 + 0.025 * (1 - Math.cos(ph));
  };

  // Bubble: pops on frame 0, then a 2 px wobble at the start of each second (with the numeral pop).
  const within = (frame % fps) / fps;
  const wobble = frame < end ? 2 * Math.sin(within * Math.PI * 6) * Math.max(0, 1 - within * 3) : 0;
  const bubblePop = interpolate(frame, [0, 6], [1.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const ringSize = (portrait ? 400 : 360) * Math.min(s, 1.15);
  const leftW = portrait ? width : width - ringSize - 80 * s;
  const qFs = Math.min(84, Math.max(50, 2700 / Math.max(1, question.length))) * s * (portrait ? 1 : 0.9);
  const optFs = Math.min(64, Math.max(34, (leftW / Math.max(1, opts.length) / Math.max(4, ...opts.map((o) => o.length))) * 1.3));

  const labelChip = <Chip style={{ fontSize: 30 * s }}>{label}</Chip>;

  const questionText = (
    <div
      style={{
        fontFamily: fonts.heading,
        fontWeight: 900,
        fontSize: qFs,
        lineHeight: 1.12,
        color: colors.text,
        textAlign: speaker ? "left" : portrait ? "center" : "left",
        letterSpacing: -0.5,
      }}
    >
      {question}
    </div>
  );

  // Tail x inside the bubble: the option row spans the bubble's width.
  const tailX =
    typeof pointAt === "number" && opts.length
      ? ((Math.max(0, Math.min(opts.length - 1, pointAt)) + 0.5) / opts.length) * leftW
      : leftW / 2;
  const tailW = 54 * s;
  const tailH = 46 * s;

  const bubble = (
    <div
      style={{
        position: "relative",
        width: leftW,
        boxSizing: "border-box",
        background: colors.surface,
        border: `3px solid ${colors.accent}`,
        borderRadius: radius.card,
        padding: `${56 * s}px ${48 * s}px ${44 * s}px`,
        transform: `translateX(${wobble}px) scale(${bubblePop})`,
        transformOrigin: "left top",
      }}
    >
      <div style={{ position: "absolute", left: 36 * s, top: -24 * s }}>
        <Chip style={{ background: colors.surface, fontSize: 26 * s }}>{speaker}</Chip>
      </div>
      {questionText}
      <svg
        width={tailW}
        height={tailH}
        style={{ position: "absolute", left: Math.max(24 * s, Math.min(leftW - tailW - 24 * s, tailX - tailW / 2)), bottom: -tailH + 3 }}
      >
        <path d={`M0,0 L${tailW},0 L${tailW / 2},${tailH}`} fill={colors.surface} />
        <path d={`M0,0 L${tailW / 2},${tailH} L${tailW},0`} fill="none" stroke={colors.accent} strokeWidth={3} />
      </svg>
    </div>
  );

  const optionRow = opts.length ? (
    <div style={{ display: "flex", gap: 28 * s, width: leftW, justifyContent: "center" }}>
      {opts.map((o, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            maxWidth: leftW / Math.max(2, opts.length),
            background: colors.surface,
            border: `3px solid ${done ? colors.accent : colors.border}`,
            borderRadius: radius.card,
            padding: `${34 * s}px ${20 * s}px`,
            textAlign: "center",
            fontFamily: fonts.heading,
            fontWeight: 900,
            fontSize: optFs * s,
            lineHeight: 1.1,
            color: colors.text,
            transform: `scale(${breathe(i)})`,
            boxShadow: `0 18px 50px ${alpha(colors.background, 0.5)}`,
          }}
        >
          {o}
        </div>
      ))}
    </div>
  ) : null;

  const ring = <GuessRing frame={frame} fps={fps} seconds={seconds} size={ringSize} color={colors.accent} />;
  const gap = 56 * s;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* Full-bleed colour flip: reaches past the safe-area box to the frame edges. */}
      <div style={{ position: "absolute", left: -3000, top: -3000, right: -3000, bottom: -3000, background: colors[fill] }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: portrait ? "column" : "row",
          alignItems: "center",
          justifyContent: "center",
          gap: portrait ? 0 : 80 * s,
          height,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: portrait && !speaker ? "center" : "flex-start",
            gap,
            width: leftW,
          }}
        >
          {labelChip}
          {speaker ? bubble : questionText}
          {portrait && !speaker ? <div style={{ alignSelf: "center" }}>{ring}</div> : null}
          {optionRow}
          {portrait && speaker ? <div style={{ alignSelf: "center", marginTop: 8 * s }}>{ring}</div> : null}
        </div>
        {!portrait ? ring : null}
      </div>
      {teaser ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: (portrait ? 40 : 24) * s,
            textAlign: "center",
            fontFamily: fonts.body,
            fontWeight: 600,
            fontSize: 34 * s,
            lineHeight: 1.3,
            color: colors.textMuted,
            opacity: progress(frame, teaserFrame, 12),
            transform: `translateY(${(1 - progress(frame, teaserFrame, 12)) * 14}px)`,
          }}
        >
          {teaser}
        </div>
      ) : null}
    </div>
  );
};

/** A tick on every whole second (N -> 1), a pop when the numeral turns into "?", and a pop as the teaser appears. */
export const guessTimerCues: CueFn<GuessTimerProps> = ({ seconds = 3, teaser, teaserAt }, { fps }) => {
  const T = guessTimerTiming(seconds, fps, teaserAt);
  return [...guessCues(seconds, T.start, fps, "pop"), ...(teaser ? [{ frame: T.teaser, sound: "pop" as const }] : [])];
};
