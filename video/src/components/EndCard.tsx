import React from "react";
import { alpha, brand, colors, radius, semantic, type SemanticState } from "../brand";
import { fonts } from "../fonts";
import { enter, pop, progress } from "../lib/anim";
import { mixColor } from "../lib/color";
import { useScene } from "../lib/scene";
import { Chip, Fill, useScale } from "../lib/ui";
import { noteFor, type Cue, type CueFn } from "../lib/sfx";

export interface EndCardProps {
  /** Big line, e.g. the one-sentence takeaway. `\n` starts a new line. */
  headline?: string;
  /** Call to action, e.g. "Save this for your next interview". */
  cta?: string;
  /** Optional teaser for the next piece. */
  next?: string;
  /** "recap": headline + a strip of step chips lighting left to right + CTA, handle in a footer. */
  variant?: "standard" | "recap";
  /** Recap chips (≤ 8), e.g. the clauses in execution order. */
  steps?: string[];
  /** One recap chip that turns a semantic tone after the strip lights. */
  markStep?: { index: number; tone: SemanticState };
  /** Series chip above the headline (accent outline), e.g. "N MUST-KNOW". */
  series?: string;
  /** When the call to action pops in, in seconds (default 0.53). */
  ctaAt?: number;
}

/** Recap timing (frames), shared by visuals and cues. Chips 5 frames apart so each note is heard. */
export const recapTiming = (count: number) => {
  const chipAt = (i: number) => 8 + i * 5;
  const last = count ? chipAt(count - 1) : 0;
  const markAt = last + 12;
  return { chipAt, markAt, ctaAt: markAt + 10 };
};

const SeriesChip: React.FC<{ text: string; s: number; style?: React.CSSProperties }> = ({ text, s, style }) => (
  <div
    style={{
      display: "inline-block",
      padding: `${8 * s}px ${22 * s}px`,
      borderRadius: radius.chip,
      border: `3px solid ${colors.accent}`,
      color: colors.accent,
      fontFamily: fonts.heading,
      fontWeight: 900,
      fontSize: 32 * s,
      letterSpacing: 2,
      textTransform: "uppercase",
      ...style,
    }}
  >
    {text}
  </div>
);

export const EndCard: React.FC<EndCardProps> = (props) =>
  props.variant === "recap" ? <RecapCard {...props} /> : <StandardCard {...props} />;

const StandardCard: React.FC<EndCardProps> = ({ headline, cta = "Follow for more", next, series, ctaAt }) => {
  const { frame, fps, height } = useScene();
  const sw = useScale();
  // With a series chip the card also fits by height (landscape); without it the v1 layout is unchanged.
  const s = series ? Math.min(sw, height / 1150) : sw;
  return (
    <Fill style={{ padding: 40 * s, textAlign: "center" }}>
      {series ? <SeriesChip text={series} s={s} style={{ marginBottom: 40 * s }} /> : null}
      {headline ? (
        <div
          style={{
            fontFamily: fonts.heading,
            fontWeight: 900,
            fontSize: 80 * s,
            lineHeight: 1.12,
            color: colors.text,
            maxWidth: 940 * s,
            whiteSpace: "pre-line",
            ...enter(pop(frame, fps), 40),
          }}
        >
          {headline}
        </div>
      ) : null}
      <div
        style={{
          marginTop: 70 * s,
          fontFamily: fonts.heading,
          fontWeight: 900,
          fontSize: 64 * s,
          color: colors.accent,
          ...enter(pop(frame, fps, 8), 30),
        }}
      >
        {brand.handle}
      </div>
      <div
        style={{
          fontFamily: fonts.body,
          fontWeight: 600,
          fontSize: 34 * s,
          color: colors.textMuted,
          marginTop: 14 * s,
          ...enter(progress(frame, 12, 14), 20),
        }}
      >
        {brand.tagline}
      </div>
      <div style={{ marginTop: 56 * s, ...enter(pop(frame, fps, ctaAt === undefined ? 16 : Math.round(ctaAt * fps)), 20) }}>
        <Chip>{cta}</Chip>
      </div>
      {next ? (
        <div
          style={{
            marginTop: 48 * s,
            fontFamily: fonts.body,
            fontWeight: 600,
            fontSize: 34 * s,
            color: colors.text,
            ...enter(progress(frame, 24, 14), 20),
          }}
        >
          Next: {next}
        </div>
      ) : null}
    </Fill>
  );
};

const RecapCard: React.FC<EndCardProps> = ({ headline, cta = "Follow for more", next, steps = [], markStep, series }) => {
  const { frame, fps, height, width } = useScene();
  const s = Math.min(useScale(), height / 1150);
  const chips = steps.slice(0, 8);
  const T = recapTiming(chips.length);
  const ctaP = pop(frame, fps, T.ctaAt);
  const breathe = frame > T.ctaAt + 15 ? 1 + 0.03 * Math.sin(((frame - T.ctaAt - 15) / (1.2 * fps)) * 2 * Math.PI) : 1;
  return (
    <Fill style={{ padding: 40 * s, textAlign: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 * s, marginTop: 40 * s }}>
        {series ? <SeriesChip text={series} s={s} /> : null}
        {headline ? (
          <div
            style={{
              fontFamily: fonts.heading,
              fontWeight: 900,
              fontSize: 76 * s,
              lineHeight: 1.12,
              color: colors.text,
              maxWidth: width,
              whiteSpace: "pre-line",
            }}
          >
            {headline}
          </div>
        ) : null}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 14 * s, maxWidth: width }}>
        {chips.map((c, i) => {
          const lit = progress(frame, T.chipAt(i), 8);
          const marked = markStep?.index === i ? progress(frame, T.markAt, 10) : 0;
          const base = mixColor(colors.border, colors.accent, lit);
          const col = markStep?.index === i ? mixColor(base, semantic[markStep.tone], marked) : base;
          const scale = 1 + 0.1 * Math.sin(Math.min(1, Math.max(0, (frame - T.chipAt(i)) / 8)) * Math.PI) + 0.08 * Math.sin(marked * Math.PI);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14 * s }}>
              {i ? <span style={{ color: alpha(colors.textMuted, 0.4 + 0.6 * lit), fontSize: 34 * s, fontWeight: 900, fontFamily: fonts.heading }}>›</span> : null}
              <div
                style={{
                  padding: `${12 * s}px ${20 * s}px`,
                  borderRadius: radius.chip,
                  border: `3px solid ${col}`,
                  background: alpha(col, 0.08 + 0.12 * lit),
                  color: lit > 0.5 ? colors.text : colors.textMuted,
                  fontFamily: fonts.code,
                  fontWeight: 700,
                  fontSize: 34 * s,
                  whiteSpace: "nowrap",
                  transform: `scale(${scale})`,
                }}
              >
                {c}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ ...enter(ctaP, 20), transform: `${enter(ctaP, 20).transform} scale(${breathe})` }}>
        <Chip style={{ fontSize: 40 * s, padding: `${14 * s}px ${30 * s}px` }}>{cta}</Chip>
        {next ? (
          <div style={{ marginTop: 22 * s, fontFamily: fonts.body, fontWeight: 600, fontSize: 32 * s, color: colors.text }}>Next: {next}</div>
        ) : null}
      </div>
      <div style={{ marginBottom: 20 * s }}>
        <div style={{ fontFamily: fonts.heading, fontWeight: 900, fontSize: 40 * s, color: colors.accent }}>{brand.handle}</div>
        <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 26 * s, color: colors.textMuted, marginTop: 6 * s }}>
          {brand.tagline}
        </div>
      </div>
    </Fill>
  );
};

export const endCardCues: CueFn<EndCardProps> = ({ variant, steps = [], markStep }) => {
  const out: Cue[] = [{ frame: 0, sound: "outro" }];
  if (variant === "recap") {
    const chips = steps.slice(0, 8);
    const T = recapTiming(chips.length);
    chips.forEach((_, i) => out.push({ frame: T.chipAt(i), ...noteFor(i) }));
    if (markStep) out.push({ frame: T.markAt, sound: markStep.tone === "noMatch" ? "thud" : markStep.tone === "match" ? "ding" : "pop" });
    out.push({ frame: T.ctaAt, sound: "pop" });
  }
  return out;
};
