// Large stacked cards for ranked search results or a test check: rank badge, the text on up to a
// few lines, and a big score on the right. Built for phones: the cards ARE the frame, not a table.
// Every value comes from props; the component owns no content.
import React from "react";
import { alpha, colors, radius, SemanticState, stateColor } from "../brand";
import { fonts } from "../fonts";
import { enter, progress, snapToGrid, type Grid } from "../lib/anim";
import { useScene } from "../lib/scene";
import { Chip, Fill, Label, useScale } from "../lib/ui";
import type { Cue, CueFn } from "../lib/sfx";

export interface ScoreCard {
  /** Card text; "\n" starts a new line. */
  text: string;
  /** Big value on the right, e.g. a similarity score. */
  value?: string;
}
export interface ScoreMark {
  /** Seconds from scene start. */
  at: number;
  /** 0-based card index. */
  card: number;
  tone: SemanticState;
  /** Rank number drawn in the badge. */
  rank?: number;
  /** Short tag under the card text, e.g. "goes into the prompt". */
  tag?: string;
}
export interface ScoreCardsProps {
  cards: ScoreCard[];
  /** Heading above the stack, e.g. the query. */
  title?: string;
  /** Small source / caveat chip under the stack. */
  note?: string;
  marks?: ScoreMark[];
  /** Seconds at which each card's value appears (default: with the card). */
  valuesAt?: number;
}

const MARK_FRAMES = 10;

export const scoreCardsTiming = (
  { marks = [], valuesAt }: Pick<ScoreCardsProps, "marks" | "valuesAt">,
  fps: number,
  durationInFrames: number,
  grid?: Grid,
) => ({
  marks: marks.map((m) => snapToGrid([Math.round(m.at * fps)], grid, durationInFrames)[0]),
  values: valuesAt === undefined ? 0 : snapToGrid([Math.round(valuesAt * fps)], grid, durationInFrames)[0],
});

export const ScoreCards: React.FC<ScoreCardsProps> = ({ cards, title, note, marks = [], valuesAt }) => {
  const { frame, fps, durationInFrames, width, height, grid } = useScene();
  const s = useScale();
  const T = scoreCardsTiming({ marks, valuesAt }, fps, durationInFrames, grid);

  const gap = 26 * s;
  const head = (title ? 80 * s : 0) + (note ? 70 * s : 0);
  const n = Math.max(1, cards.length);
  const cardH = Math.min(250 * s, (height - head - gap * (n - 1)) / n);
  const badge = 64 * s;
  const valueW = cards.some((c) => c.value) ? 210 * s : 0;
  const textW = width - badge - valueW - 96 * s;
  const longest = Math.max(1, ...cards.flatMap((c) => c.text.split("\n").map((l) => l.length)));
  const rows = Math.max(1, ...cards.map((c) => c.text.split("\n").length));
  // 0.62em is the average advance of the code font.
  const fontSize = Math.min(48 * s, textW / (longest * 0.62), (cardH - 90 * s) / (rows * 1.3));
  const valueIn = valuesAt === undefined ? 1 : progress(frame, T.values, MARK_FRAMES);

  return (
    <Fill>
      {title ? <Label style={{ marginBottom: 30 * s, fontSize: 38 * s, color: colors.text }}>{title}</Label> : null}
      <div style={{ display: "flex", flexDirection: "column", gap, width }}>
        {cards.map((card, i) => {
          // The latest mark that has started for this card wins.
          let k = -1;
          marks.forEach((m, j) => {
            if (m.card === i && frame >= T.marks[j] && (k < 0 || T.marks[j] >= T.marks[k])) k = j;
          });
          const mark = k >= 0 ? marks[k] : undefined;
          const p = mark ? progress(frame, T.marks[k], MARK_FRAMES) : 0;
          const tone = mark ? stateColor(mark.tone) : colors.border;
          return (
            <div
              key={i}
              style={{
                height: cardH,
                display: "flex",
                alignItems: "center",
                gap: 24 * s,
                padding: `0 ${26 * s}px`,
                boxSizing: "border-box",
                borderRadius: radius.card,
                border: `${4 * s}px solid ${tone}`,
                background: mark ? alpha(tone, 0.18 * p) : colors.surface,
                transform: `scale(${1 + 0.025 * p * (mark?.rank === 1 ? 1 : 0)})`,
                ...(frame < 20 ? enter(progress(frame, i * 3, 10), 20) : {}),
              }}
            >
              <div
                style={{
                  width: badge,
                  height: badge,
                  flexShrink: 0,
                  borderRadius: "50%",
                  border: `${3 * s}px solid ${tone}`,
                  background: mark ? alpha(tone, 0.3) : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: fonts.heading,
                  fontWeight: 900,
                  fontSize: 36 * s,
                  color: colors.text,
                }}
              >
                {mark?.rank !== undefined ? `#${mark.rank}` : ""}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: fonts.code, fontSize, lineHeight: 1.3, color: colors.text, whiteSpace: "pre" }}>
                  {card.text}
                </div>
                {mark?.tag ? (
                  <div
                    style={{
                      marginTop: 10 * s,
                      fontFamily: fonts.heading,
                      fontWeight: 800,
                      fontSize: 34 * s,
                      color: tone,
                      opacity: p,
                    }}
                  >
                    {mark.tag}
                  </div>
                ) : null}
              </div>
              {card.value ? (
                <div
                  style={{
                    width: valueW,
                    flexShrink: 0,
                    textAlign: "right",
                    fontFamily: fonts.heading,
                    fontWeight: 900,
                    fontSize: 60 * s,
                    color: mark ? tone : colors.text,
                    opacity: valueIn,
                  }}
                >
                  {card.value}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      {note ? (
        <Chip color={colors.textMuted} style={{ marginTop: 26 * s, textTransform: "none", fontSize: 28 * s }}>
          {note}
        </Chip>
      ) : null}
    </Fill>
  );
};

/** A click when values appear; thud / ding / tick as each card is marked. */
export const scoreCardsCues: CueFn<ScoreCardsProps> = (props, { fps, durationInFrames, grid }) => {
  const T = scoreCardsTiming(props, fps, durationInFrames, grid);
  const out: Cue[] = props.valuesAt === undefined ? [] : [{ frame: T.values, sound: "click" }];
  (props.marks ?? []).forEach((m, i) => {
    out.push({ frame: T.marks[i], sound: m.tone === "match" ? "ding" : m.tone === "noMatch" ? "thud" : "click" });
  });
  return out;
};
