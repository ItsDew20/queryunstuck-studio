import React from "react";
import { alpha, colors, semantic } from "../brand";
import { fonts } from "../fonts";
import { enter, pop, progress } from "../lib/anim";
import { Strike, STRIKE_FRAMES, strikeCue } from "../lib/strike";
import { useScene } from "../lib/scene";
import { Card, Fill, useScale } from "../lib/ui";
import type { Cue, CueFn } from "../lib/sfx";

export type CalloutTone = "tip" | "warning" | "info" | "success";

export interface CalloutProps {
  text: string;
  /** Short heading such as "Interview tip". Defaults per tone. */
  label?: string;
  tone?: CalloutTone;
  /** Optional secondary line in muted text. */
  detail?: string;
  /**
   * Crossed-out wrong answer: `text` is drawn large, struck through at `at` (default 0.5 s) and dimmed;
   * 0.5 s later `correction` pops in below in `semantic.match`, with `detail` muted under it.
   */
  strike?: { at?: number; correction?: string; detail?: string };
}

/** Strike and correction frames, shared by visuals and cues. */
export const calloutStrikeTiming = (strike: NonNullable<CalloutProps["strike"]>, fps: number) => {
  const strikeAt = Math.round((strike.at ?? 0.5) * fps);
  return { strikeAt, correctionAt: strikeAt + Math.round(0.5 * fps) };
}

const toneColor = (t: CalloutTone) =>
  t === "warning" ? semantic.noMatch : t === "success" ? semantic.match : t === "info" ? colors.textMuted : colors.accent;

const toneLabel: Record<CalloutTone, string> = {
  tip: "Interview tip",
  warning: "Gotcha",
  info: "Note",
  success: "Rule of thumb",
};

const CALLOUT_DETAIL_AT = 8;

export const Callout: React.FC<CalloutProps> = ({ text, label, tone = "tip", detail, strike }) => {
  const { frame, fps } = useScene();
  const s = useScale();
  const c = toneColor(tone);
  const p = pop(frame, fps);
  const T = strike ? calloutStrikeTiming(strike, fps) : null;
  const sp = T ? progress(frame, T.strikeAt, STRIKE_FRAMES) : 0;
  const cp = T ? pop(frame, fps, T.correctionAt) : 0;
  const settled = T ? T.correctionAt + 15 : 0;
  const breathe = T && frame > settled ? 1 + 0.03 * Math.sin(((frame - settled) / (1.2 * fps)) * 2 * Math.PI) : 1;
  return (
    <Fill style={{ padding: 24 * s }}>
      <Card
        glow={c}
        style={{
          padding: `${48 * s}px ${56 * s}px`,
          maxWidth: 900 * s,
          background: alpha(c, 0.1),
          transform: `scale(${0.9 + 0.1 * p})`,
          opacity: p,
        }}
      >
        <div
          style={{
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: 30 * s,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: c,
            marginBottom: 20 * s,
          }}
        >
          {label ?? (strike ? "Myth" : toneLabel[tone])}
        </div>
        {strike ? (
          <div
            style={{
              fontFamily: fonts.heading,
              fontWeight: 900,
              fontSize: 56 * 1.4 * s,
              lineHeight: 1.15,
              // Dim the text, not the strike line.
              color: alpha(colors.text, 1 - 0.5 * sp),
            }}
          >
            {/* One strike per word, drawn in reading order, so wrapped lines are all crossed out. */}
            {text.split(" ").map((w, i, words) => {
              const total = text.length;
              const start = words.slice(0, i).reduce((a, x) => a + x.length + 1, 0);
              const wp = Math.max(0, Math.min(1, (sp * total - start) / Math.max(1, w.length)));
              return (
                <React.Fragment key={i}>
                  {i ? " " : null}
                  <span style={{ position: "relative", display: "inline-block" }}>
                    {w}
                    <Strike progress={wp} thickness={8 * s} angle={0} />
                  </span>
                </React.Fragment>
              );
            })}
          </div>
        ) : (
          <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: 56 * s, lineHeight: 1.2, color: colors.text }}>
            {text}
          </div>
        )}
        {strike?.correction ? (
          <div
            style={{
              marginTop: 26 * s,
              fontFamily: fonts.heading,
              fontWeight: 900,
              fontSize: 64 * s,
              lineHeight: 1.15,
              color: semantic.match,
              opacity: Math.min(1, cp * 1.4),
              transform: `translateY(${(1 - cp) * 30}px) scale(${(0.85 + 0.15 * cp) * breathe})`,
              transformOrigin: "left center",
            }}
          >
            {strike.correction}
          </div>
        ) : null}
        {strike?.detail ? (
          <div
            style={{
              fontFamily: fonts.body,
              fontWeight: 500,
              fontSize: 36 * s,
              lineHeight: 1.4,
              color: colors.textMuted,
              marginTop: 14 * s,
              ...enter(progress(frame, (T?.correctionAt ?? 0) + 8, 12), 16),
            }}
          >
            {strike.detail}
          </div>
        ) : null}
        {detail ? (
          <div
            style={{
              fontFamily: fonts.body,
              fontWeight: 500,
              fontSize: 36 * s,
              lineHeight: 1.4,
              color: colors.textMuted,
              marginTop: 22 * s,
              ...enter(pop(frame, fps, CALLOUT_DETAIL_AT), 20),
            }}
          >
            {detail}
          </div>
        ) : null}
      </Card>
    </Fill>
  );
};

export const calloutCues: CueFn<CalloutProps> = ({ detail, tone = "tip", strike }, { fps }) => {
  const out: Cue[] = [
    { frame: 0, sound: ({ tip: "sparkle", warning: "buzz", info: "pop", success: "ding" } as const)[tone] },
    ...(detail ? [{ frame: CALLOUT_DETAIL_AT, sound: "tick" as const }] : []),
  ];
  if (strike) {
    const T = calloutStrikeTiming(strike, fps);
    out.push(strikeCue(T.strikeAt));
    if (strike.correction) out.push({ frame: T.correctionAt, sound: "ding" });
  }
  return out;
};
