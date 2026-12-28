import React from "react";
import { alpha, colors, partitionColor, radius, semantic } from "../brand";
import { fonts } from "../fonts";
import { mix, progress, stepStarts, type Grid, type Timed } from "../lib/anim";
import { useScene } from "../lib/scene";
import { useScale } from "../lib/ui";
import { hashSeed, seeded } from "../lib/seeded";
import type { Cue, CueFn } from "../lib/sfx";

export type TokenPhase = "assemble" | "tokenize" | "fill" | "generate" | "alternate";

export interface TokenWindowStep extends Timed {
  phase: TokenPhase;
}

export interface TokenWindowProps {
  /** Chips that make up the prompt, e.g. instructions, question, retrieved chunk. */
  parts: { label: string; text: string; colorIndex?: number }[];
  /** `capacity` = number of tile slots in the bar (visual only, never displayed). */
  window: { label: string; capacity: number; reservedLabel?: string };
  /** Answer tiles that fill the reserved segment; `texts` alternate as the answer line. */
  output?: { tiles: number; texts?: string[]; colorIndex?: number };
  /** Semicircular gauge on the model block; the needle sweeps to `value`. */
  dial?: { label: string; value: number; min: number; max: number };
  steps: TokenWindowStep[];
  /** Header of the prompt card (default "Prompt"). */
  promptLabel?: string;
  /** Label of the model block (default "Model"). */
  model?: string;
  /** Muted line under the token tiles, e.g. "Splits vary by model". */
  tokenNote?: string;
  /** Seed for the tile boundaries (default: derived from the text). */
  seed?: number;
  idle?: "pulse" | "none";
}

const PHASES: TokenPhase[] = ["assemble", "tokenize", "fill", "generate", "alternate"];
const NEVER = 1e9;
const DONE = -1e5;
const ASSEMBLE_STAGGER = 8;
const ASSEMBLE_FRAMES = 12;
const TOKENIZE_FRAMES = 10;
const FLY_FRAMES = 14;
const MODEL_IN = 8;
const DIAL_AT = 6;
const DIAL_FRAMES = 18;
const OUT_AT = 20;
const OUT_STAGGER = 5;
const OUT_FRAMES = 8;
const ALT_PERIOD = 24;
const ALT_FADE = 8;

/** Seeded split of a line into tiles of 1-5 characters; boundaries ignore words and spaces on purpose. */
const splitLine = (line: string, rnd: () => number): string[] => {
  const out: string[] = [];
  let i = 0;
  while (i < line.length) {
    const n = 1 + Math.floor(rnd() * 5);
    let chunk = line.slice(i, i + n);
    i += n;
    // A tile of only spaces would look empty: glue it to the next characters.
    while (chunk.trim() === "" && i < line.length) {
      chunk += line[i];
      i++;
    }
    if (chunk.trim() === "" && out.length) out[out.length - 1] += chunk;
    else out.push(chunk);
  }
  return out;
};

/**
 * Tiles depend only on the text and the seed (never on the box), so the cue timing and the visuals
 * count the same tiles. Lines are packed from whole tiles afterwards.
 */
export const tokenTiles = (p: TokenWindowProps) => {
  const rnd = seeded(p.seed ?? hashSeed(p.parts.map((x) => x.text).join("|")));
  const out: { part: number; text: string; index: number }[] = [];
  p.parts.forEach((part, pi) => {
    for (const t of splitLine(part.text, rnd)) out.push({ part: pi, text: t, index: out.length });
  });
  return out;
};

export interface Tile {
  part: number;
  line: number;
  text: string;
  /** Character offset in its line. */
  col: number;
  index: number;
}

/** Pack tiles into lines of at most `maxChars` characters, never mixing parts on a line. */
export const packTiles = (p: TokenWindowProps, maxChars: number) => {
  const tiles: Tile[] = [];
  const lines: { part: number }[] = [];
  let col = 0;
  let prevPart = -1;
  const all = tokenTiles(p);
  for (const [i, t] of all.entries()) {
    // At the start of a word, measure the whole word so a line never breaks inside it.
    let word = t.text;
    const starts = /^\s/.test(t.text) || /\s$/.test(all[i - 1]?.text ?? " ");
    for (let j = i + 1; starts && all[j]?.part === t.part && !/^\s/.test(all[j].text) && !/\s$/.test(word); j++) word += all[j].text;
    if (t.part !== prevPart || col + word.trimEnd().length > maxChars) {
      lines.push({ part: t.part });
      col = 0;
      prevPart = t.part;
    }
    tiles.push({ ...t, line: lines.length - 1, col });
    col += t.text.length;
  }
  return { tiles, lines };
};

/** Shared timing for visuals and sound. */
export const tokenTiming = (p: TokenWindowProps, nTiles: number, fps: number, durationInFrames: number, grid?: Grid) => {
  const starts = stepStarts(p.steps, fps, durationInFrames, 0.5, 1.2, grid);
  const at: Record<TokenPhase, number> = { assemble: NEVER, tokenize: NEVER, fill: NEVER, generate: NEVER, alternate: NEVER };
  p.steps.forEach((s, i) => {
    if (at[s.phase] === NEVER) at[s.phase] = starts[i];
  });
  // A phase skipped before a later one counts as already done.
  for (let k = PHASES.length - 2; k >= 0; k--) {
    const later = PHASES.slice(k + 1).some((ph) => at[ph] !== NEVER);
    if (at[PHASES[k]] === NEVER && later) at[PHASES[k]] = DONE;
  }
  const flyStagger = nTiles > 1 ? Math.min(1.5, 30 / nTiles) : 0;
  const launch = (i: number) => at.fill + Math.round(i * flyStagger);
  const fillEnd = launch(nTiles - 1) + FLY_FRAMES;
  const outTiles = p.output?.tiles ?? 0;
  const outDrop = (j: number) => at.generate + OUT_AT + j * OUT_STAGGER;
  const genEnd = outDrop(Math.max(0, outTiles - 1)) + OUT_FRAMES;
  return { at, launch, fillEnd, outDrop, genEnd, partIn: (k: number) => at.assemble + k * ASSEMBLE_STAGGER };
};

export const TokenWindow: React.FC<TokenWindowProps> = (props) => {
  const { parts, window: win, output, dial, promptLabel = "Prompt", model = "Model", tokenNote, idle = "pulse" } = props;
  const { frame, fps, durationInFrames, width, height, grid } = useScene();
  const s0 = useScale();

  // ---- geometry: fitted to the box ----
  const build = (s: number) => {
    const fs = 30 * s;
    const cw = fs * 0.6;
    const pad = 26 * s;
    const cardW = Math.min(width, 900 * s);
    const maxChars = Math.max(10, Math.floor(((cardW - pad * 2) / cw) * 0.84));
    const tk = packTiles(props, maxChars);
    const lineH = fs * 1.55;
    const headH = 50 * s;
    const partLabelH = 30 * s;
    const cardH = pad * 2 + headH + parts.length * partLabelH + tk.lines.length * lineH + (parts.length - 1) * 10 * s;
    const answerH = output?.texts?.length ? 120 * s : 0;
    const modelH = 230 * s;
    const noteH = tokenNote ? 48 * s : 0;
    const midH = Math.max(cardH + noteH, modelH);
    const barLabelH = 46 * s;
    const barH = 64 * s;
    const resLabelH = win.reservedLabel ? 50 * s : 0;
    const gap = 28 * s;
    const total = answerH + midH + gap + barLabelH + barH + resLabelH;
    return { s, fs, cw, pad, cardW, maxChars, tk, lineH, headH, partLabelH, cardH, answerH, modelH, noteH, midH, barLabelH, barH, resLabelH, gap, total };
  };
  let g = build(s0);
  if (g.total > height) g = build(s0 * (height / g.total));
  const { s, tk } = g;
  const spare = Math.max(0, height - g.total);
  const top = spare * 0.25;
  const midY = top + g.answerH + spare * 0.15;
  const barY = midY + g.midH + g.gap + spare * 0.3 + g.barLabelH;
  const cardX = (width - g.cardW) / 2;
  const cardY = midY + (g.midH - g.cardH - g.noteH) / 2;

  const N = tk.tiles.length;
  const T = tokenTiming(props, N, fps, durationInFrames, grid);
  const { at } = T;
  const t = frame / fps;

  // ---- bar slots ----
  const reserved = output?.tiles ?? (win.reservedLabel ? Math.round(win.capacity * 0.15) : 0);
  const cap = Math.max(win.capacity, N + reserved);
  const barX = 0;
  const barW = width;
  const slotW = barW / cap;
  const slot = (k: number) => ({ x: barX + k * slotW, y: barY, w: slotW, h: g.barH });

  // ---- tile positions in the card ----
  const tokP = (i: number) => progress(frame, at.tokenize + i * 0.5, TOKENIZE_FRAMES);
  const tileGap = 6 * s;
  const lineTop = (li: number) => {
    const part = tk.lines[li].part;
    const before = tk.lines.filter((_, k) => k < li).length;
    return cardY + g.pad + g.headH + (part + 1) * g.partLabelH + part * 10 * s + before * g.lineH;
  };
  const tileRect = (tile: Tile) => {
    const sameLine = tk.tiles.filter((x) => x.line === tile.line);
    const k = sameLine.indexOf(tile);
    const gapsBefore = sameLine.slice(0, k).reduce((a, x) => a + tokP(x.index), 0) * tileGap;
    return {
      x: cardX + g.pad + tile.col * g.cw + gapsBefore,
      y: lineTop(tile.line),
      w: tile.text.length * g.cw,
      h: g.fs * 1.3,
    };
  };
  const partOffset = (k: number) => {
    const pin = progress(frame, T.partIn(k), ASSEMBLE_FRAMES);
    return { dx: (1 - pin) * (k % 2 === 0 ? -1 : 1) * width * 0.6, o: pin };
  };

  const cardFade = 1 - progress(frame, T.fillEnd - 4, 10);
  const cardIn = progress(frame, at.assemble, 8);
  const modelP = progress(frame, at.generate, MODEL_IN);
  const outColor = partitionColor(output?.colorIndex ?? 1);

  // ---- dial ----
  const dialP = progress(frame, at.generate + DIAL_AT, DIAL_FRAMES);
  const dialFrac = (v: number) => (dial ? (v - dial.min) / Math.max(1e-9, dial.max - dial.min) : 0);
  const needle = mix(0.5, dialFrac(dial?.value ?? 0), dialP);

  // ---- answer line ----
  const texts = output?.texts ?? [];
  const typed = (() => {
    if (!texts.length || frame < at.generate + OUT_AT) return 0;
    const span = Math.max(1, T.genEnd - (at.generate + OUT_AT));
    return Math.min(1, (frame - (at.generate + OUT_AT)) / span);
  })();
  const altK = frame >= at.alternate ? Math.floor((frame - at.alternate) / ALT_PERIOD) : -1;
  const altFade = frame >= at.alternate ? progress(frame, at.alternate + altK * ALT_PERIOD, ALT_FADE) : 1;
  const textAt = (k: number) => texts[(k + 1 + texts.length) % Math.max(1, texts.length)] ?? "";
  const curText = altK >= 0 && texts.length > 1 ? textAt(altK) : (texts[0] ?? "");
  const prevText = altK >= 0 && texts.length > 1 ? (altK === 0 ? texts[0] : textAt(altK - 1)) : curText;
  const neqP = frame >= at.alternate ? progress(frame, at.alternate, 8) : 0;

  const shimmer = idle === "pulse" && frame > T.fillEnd ? ((t / 2.2) % 1) * 1.4 - 0.2 : -1;
  const resPulse = frame < at.generate && idle === "pulse" ? 0.75 + 0.25 * Math.cos((2 * Math.PI * t) / 0.8) : 1;

  const modelW = Math.min(width * 0.8, 620 * s);
  const modelX = (width - modelW) / 2;
  const modelY = midY + (g.midH - g.modelH) / 2;
  const R = 74 * s;
  const dialC = { x: modelX + modelW - R - 40 * s, y: modelY + g.modelH * 0.62 };

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* Prompt card */}
      {cardIn > 0 && cardFade > 0 ? (
        <div
          style={{
            position: "absolute",
            left: cardX,
            top: cardY,
            width: g.cardW,
            height: g.cardH,
            borderRadius: radius.card,
            background: colors.surface,
            border: `2px solid ${colors.border}`,
            boxSizing: "border-box",
            opacity: cardIn * cardFade,
          }}
        >
          <div style={{ position: "absolute", left: g.pad, top: g.pad - 6 * s, fontFamily: fonts.heading, fontWeight: 900, fontSize: 32 * s, color: colors.text }}>
            {promptLabel}
          </div>
        </div>
      ) : null}
      {/* Part labels */}
      {cardFade > 0
        ? parts.map((part, k) => {
            const first = tk.lines.findIndex((l) => l.part === k);
            const po = partOffset(k);
            if (po.o <= 0 || first < 0) return null;
            const c = partitionColor(part.colorIndex ?? k);
            return (
              <div
                key={`pl${k}`}
                style={{
                  position: "absolute",
                  left: cardX + g.pad + po.dx,
                  top: lineTop(first) - g.partLabelH,
                  fontFamily: fonts.heading,
                  fontWeight: 800,
                  fontSize: 20 * s,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  color: c,
                  opacity: po.o * cardFade,
                }}
              >
                {part.label}
              </div>
            );
          })
        : null}
      {/* Part chips: one solid chip per part until the text splits into tiles */}
      {parts.map((part, k) => {
        const own = tk.tiles.filter((x) => x.part === k);
        if (!own.length) return null;
        const po = partOffset(k);
        const fade = 1 - tokP(own[0].index);
        if (po.o <= 0 || fade <= 0) return null;
        const lines = [...new Set(own.map((x) => x.line))];
        const widest = Math.max(...lines.map((li) => own.filter((x) => x.line === li).reduce((a, x) => a + x.text.length, 0)));
        const c = partitionColor(part.colorIndex ?? k);
        return (
          <div
            key={`pc${k}`}
            style={{
              position: "absolute",
              left: cardX + g.pad - 10 * s + po.dx,
              top: lineTop(lines[0]) - 6 * s,
              width: widest * g.cw + 20 * s,
              height: lines.length * g.lineH - (g.lineH - g.fs * 1.3) + 12 * s,
              borderRadius: radius.chip * 0.7,
              background: alpha(c, 0.14),
              border: `2px solid ${alpha(c, 0.8)}`,
              boxSizing: "border-box",
              opacity: po.o * fade,
            }}
          />
        );
      })}
      {tokenNote ? (
        <div
          style={{
            position: "absolute",
            left: cardX,
            width: g.cardW,
            top: cardY + g.cardH + 12 * s,
            textAlign: "center",
            fontFamily: fonts.body,
            fontWeight: 600,
            fontSize: 26 * s,
            color: colors.textMuted,
            opacity: progress(frame, at.tokenize + TOKENIZE_FRAMES, 10) * cardFade,
          }}
        >
          {tokenNote}
        </div>
      ) : null}

      {/* Context window bar */}
      <div
        style={{
          position: "absolute",
          left: barX,
          top: barY - g.barLabelH,
          fontFamily: fonts.heading,
          fontWeight: 800,
          fontSize: 26 * s,
          letterSpacing: 2,
          textTransform: "uppercase",
          color: colors.textMuted,
          opacity: progress(frame, at.fill === NEVER ? at.tokenize : Math.min(at.fill, at.tokenize), 10),
        }}
      >
        {win.label}
      </div>
      <div
        style={{
          position: "absolute",
          left: barX,
          top: barY,
          width: barW,
          height: g.barH,
          borderRadius: radius.chip,
          background: alpha(colors.surface, 0.8),
          border: `2px solid ${colors.border}`,
          boxSizing: "border-box",
          opacity: progress(frame, at.fill === NEVER ? at.tokenize : Math.min(at.fill, at.tokenize), 10),
          overflow: "hidden",
        }}
      >
        {shimmer >= 0 ? (
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: shimmer * barW - 60 * s,
              width: 120 * s,
              background: `linear-gradient(90deg, transparent, ${alpha(colors.text, 0.12)}, transparent)`,
            }}
          />
        ) : null}
      </div>
      {reserved > 0 ? (
        <div
          style={{
            position: "absolute",
            left: slot(cap - reserved).x + 2 * s,
            top: barY + 4 * s,
            width: reserved * slotW - 4 * s,
            height: g.barH - 8 * s,
            borderRadius: radius.chip * 0.6,
            border: `3px dashed ${outColor}`,
            boxSizing: "border-box",
            opacity: progress(frame, Math.min(at.fill, at.tokenize), 10) * resPulse,
          }}
        />
      ) : null}
      {win.reservedLabel && reserved > 0 ? (
        <div
          style={{
            position: "absolute",
            right: 0,
            top: barY + g.barH + 10 * s,
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 28 * s,
            color: outColor,
            whiteSpace: "nowrap",
            opacity: progress(frame, at.fill + 10, 10) * (frame < at.generate ? resPulse : 1),
          }}
        >
          {win.reservedLabel}
        </div>
      ) : null}

      {/* Prompt tiles: text in the card -> separated tiles -> flying into the bar */}
      {tk.tiles.map((tile) => {
        const po = partOffset(tile.part);
        if (po.o <= 0) return null;
        const c = partitionColor(parts[tile.part].colorIndex ?? tile.part);
        const a = tileRect(tile);
        const L = T.launch(tile.index);
        const fp = progress(frame, L, FLY_FRAMES);
        const z = slot(tile.index);
        const inset = 3 * s;
        const tp = tokP(tile.index);
        const x = mix(a.x + po.dx, z.x + inset / 2, fp);
        const y = mix(a.y, z.y + inset * 2, fp) - Math.sin(fp * Math.PI) * 90 * s;
        const w = mix(a.w, z.w - inset, fp);
        const h = mix(a.h, z.h - inset * 4, fp);
        const bob = idle === "pulse" && tp >= 1 && fp <= 0 ? Math.sin(2 * Math.PI * (t / 2) + tile.index * 0.7) * 2 * s : 0;
        const glint = shimmer >= 0 && fp >= 1 ? Math.max(0, 1 - Math.abs((z.x + z.w / 2) / barW - shimmer) * 6) : 0;
        return (
          <div
            key={tile.index}
            style={{
              position: "absolute",
              left: x,
              top: y + bob,
              width: w,
              height: h,
              borderRadius: 6 * s,
              background: alpha(c, 0.32 * tp + 0.25 * fp + 0.2 * glint),
              border: `${2 * s}px solid ${alpha(c, tp)}`,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              fontFamily: fonts.code,
              fontSize: g.fs,
              color: colors.text,
              whiteSpace: "pre",
              overflow: "hidden",
              opacity: po.o,
              zIndex: fp > 0 && fp < 1 ? 3 : 1,
            }}
          >
            <span style={{ opacity: 1 - Math.min(1, fp * 2.5) }}>{tile.text}</span>
          </div>
        );
      })}

      {/* Model block + dial */}
      {modelP > 0 ? (
        <div
          style={{
            position: "absolute",
            left: modelX,
            top: modelY,
            width: modelW,
            height: g.modelH,
            borderRadius: radius.card,
            background: colors.surface,
            border: `3px solid ${outColor}`,
            boxShadow: `0 0 ${30 * s}px ${alpha(outColor, 0.3)}`,
            boxSizing: "border-box",
            opacity: modelP,
            transform: `scale(${0.85 + 0.15 * modelP})`,
          }}
        >
          <div style={{ position: "absolute", left: 36 * s, top: g.modelH / 2 - 30 * s, fontFamily: fonts.heading, fontWeight: 900, fontSize: 50 * s, color: colors.text }}>
            {model}
          </div>
        </div>
      ) : null}
      {dial && modelP > 0 ? (
        <>
          <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: modelP }}>
            <path
              d={`M${dialC.x - R},${dialC.y} A${R},${R} 0 0 1 ${dialC.x + R},${dialC.y}`}
              fill="none"
              stroke={colors.border}
              strokeWidth={12 * s}
              strokeLinecap="round"
            />
            {(() => {
              const ang = Math.PI * (1 - needle);
              const ex = dialC.x + Math.cos(ang) * (R - 10 * s);
              const ey = dialC.y - Math.sin(ang) * (R - 10 * s);
              const arcEnd = { x: dialC.x + Math.cos(ang) * R, y: dialC.y - Math.sin(ang) * R };
              return (
                <>
                  {needle > 0.01 ? (
                    <path
                      d={`M${dialC.x - R},${dialC.y} A${R},${R} 0 0 1 ${arcEnd.x},${arcEnd.y}`}
                      fill="none"
                      stroke={colors.accent}
                      strokeWidth={12 * s}
                      strokeLinecap="round"
                    />
                  ) : null}
                  <line x1={dialC.x} y1={dialC.y} x2={ex} y2={ey} stroke={colors.accent} strokeWidth={6 * s} strokeLinecap="round" />
                  <circle cx={dialC.x} cy={dialC.y} r={10 * s} fill={colors.accent} />
                </>
              );
            })()}
          </svg>
          <div
            style={{
              position: "absolute",
              left: dialC.x - R - 30 * s,
              width: 2 * R + 60 * s,
              top: dialC.y + 18 * s,
              textAlign: "center",
              fontFamily: fonts.code,
              fontWeight: 700,
              fontSize: 24 * s,
              color: colors.accent,
              opacity: modelP,
              whiteSpace: "nowrap",
            }}
          >
            {dial.label} {dial.value}
          </div>
        </>
      ) : null}

      {/* Output tiles drop into the reserved segment */}
      {Array.from({ length: output?.tiles ?? 0 }, (_, j) => {
        const f0 = T.outDrop(j);
        const p = progress(frame, f0, OUT_FRAMES);
        if (p <= 0) return null;
        const z = slot(cap - reserved + j);
        const inset = 3 * s;
        const from = { x: modelX + modelW / 2 - z.w / 2, y: modelY + g.modelH };
        return (
          <div
            key={`o${j}`}
            style={{
              position: "absolute",
              left: mix(from.x, z.x + inset / 2, p),
              top: mix(from.y, z.y + inset * 2, p),
              width: z.w - inset,
              height: z.h - inset * 4,
              borderRadius: 6 * s,
              background: alpha(outColor, 0.6),
              border: `${2 * s}px solid ${outColor}`,
              boxSizing: "border-box",
            }}
          />
        );
      })}

      {/* Answer line + "≠" */}
      {texts.length && typed > 0 ? (
        <div style={{ position: "absolute", left: 0, top: top, width, height: g.answerH, display: "flex", alignItems: "center", justifyContent: "center", gap: 20 * s }}>
          {neqP > 0 ? (
            <div
              style={{
                width: 76 * s,
                height: 76 * s,
                flex: "none",
                borderRadius: 38 * s,
                background: alpha(semantic.noMatch, 0.2),
                border: `3px solid ${semantic.noMatch}`,
                color: semantic.noMatch,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: fonts.heading,
                fontWeight: 900,
                fontSize: 52 * s,
                transform: `scale(${mix(1.5, 1, neqP) + (idle === "pulse" && neqP >= 1 ? 0.06 * Math.sin(2 * Math.PI * t * 1.25) : 0)})`,
                opacity: neqP,
              }}
            >
              ≠
            </div>
          ) : null}
          <div
            style={{
              position: "relative",
              maxWidth: width - 110 * s,
              padding: `${14 * s}px ${24 * s}px`,
              borderRadius: radius.chip,
              background: colors.surface,
              borderLeft: `6px solid ${outColor}`,
              fontFamily: fonts.body,
              fontWeight: 700,
              fontSize: 34 * s,
              lineHeight: 1.25,
              color: colors.text,
              display: "grid",
            }}
          >
            {/* Both wordings share one grid cell so the box keeps its size while they cross-fade. */}
            {altK >= 0 && texts.length > 1 ? (
              <>
                {/* Out, then in: the two wordings are never legible on top of each other. */}
                <span style={{ gridArea: "1 / 1", opacity: Math.max(0, 1 - altFade * 2) }}>{prevText}</span>
                <span style={{ gridArea: "1 / 1", opacity: Math.max(0, altFade * 2 - 1) }}>{curText}</span>
              </>
            ) : (
              <>
                <span style={{ gridArea: "1 / 1", visibility: "hidden" }}>{texts[0]}</span>
                <span style={{ gridArea: "1 / 1" }}>{texts[0].slice(0, Math.ceil(texts[0].length * typed))}</span>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const tokenWindowCues: CueFn<TokenWindowProps> = (props, { fps, durationInFrames, grid }) => {
  const N = tokenTiles(props).length;
  const T = tokenTiming(props, N, fps, durationInFrames, grid);
  const { at } = T;
  const cues: Cue[] = [];
  const live = (f: number) => f >= 0 && f < NEVER / 2;
  props.parts.forEach((_, k) => live(T.partIn(k)) && cues.push({ frame: T.partIn(k), sound: "slide" }));
  if (live(at.tokenize)) {
    const end = at.tokenize + Math.round(N * 0.5) + TOKENIZE_FRAMES;
    for (let f = at.tokenize; f < end; f += 6) cues.push({ frame: f, sound: "type" });
  }
  if (live(at.fill)) {
    let last = -Infinity;
    for (let i = 0; i < N; i++) {
      const f = T.launch(i) + FLY_FRAMES;
      if (f - last >= 6) {
        cues.push({ frame: f, sound: "tick" });
        last = f;
      }
    }
  }
  if (live(at.generate)) {
    cues.push({ frame: at.generate, sound: "pop" });
    if (props.dial) cues.push({ frame: at.generate + DIAL_AT + 4, sound: "glide" });
    for (let j = 0; j < (props.output?.tiles ?? 0); j++) cues.push({ frame: T.outDrop(j) + OUT_FRAMES, sound: "tick" });
  }
  if (live(at.alternate) && (props.output?.texts?.length ?? 0) > 1) {
    cues.push({ frame: at.alternate, sound: "buzz" });
    cues.push({ frame: at.alternate + ALT_PERIOD, sound: "click" });
  }
  return cues;
};
