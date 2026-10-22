import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, interpolate, Sequence, useCurrentFrame } from "remotion";
import { alpha, brand, colors, layout } from "../brand";
import { CodePanel, codePanelCues, CodeStep } from "../components/CodePanel";
import { cueRegistry, FULL_FRAME, registry } from "../components";
import { fonts } from "../fonts";
import { enter, progress } from "../lib/anim";
import { SceneProvider } from "../lib/scene";
import { Cue, dedupe, minGapFrames, SfxTrack, tightestGap } from "../lib/sfx";
import type { Grid } from "../lib/anim";
import { beatFrames, musicFor, MusicTrack } from "../lib/music";
import type { CodeBlock, Scene, Spec } from "../types";

type Orientation = "portrait" | "landscape";

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Reserved scene.props key that drives the bottom/side code panel. Not passed to the component. */
export interface CodeHighlight {
  steps?: CodeStep[];
  activeLines?: number[];
  title?: string;
}

export const sceneFrames = (scene: Scene, fps: number) => Math.max(1, Math.round(scene.duration_sec * fps));

interface PlannedScene {
  scene: Scene;
  from: number;
  /** Frames actually played: duration_sec, stretched if its swooshes would crowd together. */
  durationInFrames: number;
  cues: Cue[];
  links: Links;
  /** Music beat grid for this scene (undefined when there's no synced music). */
  grid?: Grid;
  /** True when crowded movement forced a slow-down (not just rounding to whole beats). */
  stretched: boolean;
}

/** How a scene connects to its neighbours; continuations skip the fade and the whoosh. */
export interface Links {
  /** Previous / next scene shows the same table (same columns + rows), just a new step on it. */
  prevSameData: boolean;
  nextSameData: boolean;
  /** Previous / next scene keeps the same side/bottom code panel. */
  prevSameCode: boolean;
  nextSameCode: boolean;
}

const zoned = (s?: Scene) => !!s?.component && !FULL_FRAME.has(s.component) && s.component !== "CodePanel";

const sameData = (a?: Scene, b?: Scene) => {
  if (!zoned(a) || !zoned(b)) return false;
  const pa = a!.props ?? {};
  const pb = b!.props ?? {};
  // TimeAxis continues when the axis (range + lanes) is the same.
  if (a!.component === "TimeAxis" && b!.component === "TimeAxis")
    return JSON.stringify([pa.range, pa.lanes]) === JSON.stringify([pb.range, pb.lanes]);
  return (
    pa.columns !== undefined &&
    JSON.stringify(pa.columns) === JSON.stringify(pb.columns) &&
    JSON.stringify(pa.rows) === JSON.stringify(pb.rows)
  );
};

const sameCode = (a?: Scene, b?: Scene) =>
  zoned(a) && zoned(b) && a!.code_block !== undefined && a!.code_block === b!.code_block;

export const sceneLinks = (scenes: Scene[], i: number): Links => ({
  prevSameData: sameData(scenes[i - 1], scenes[i]),
  nextSameData: sameData(scenes[i], scenes[i + 1]),
  prevSameCode: sameCode(scenes[i - 1], scenes[i]),
  nextSameCode: sameCode(scenes[i], scenes[i + 1]),
});

/**
 * Lay scenes out on the timeline. A scene whose swoosh cues are closer than
 * brand.audio.minGapMs.swoosh is slowed down (up to brand.audio.maxStretch x) so movements
 * get room to breathe; any swooshes still too close are merged by `dedupe`.
 */
export const planScenes = (spec: Spec, fps: number): PlannedScene[] => {
  const codeBlocks = spec.code_blocks ?? [];
  const pitches = linePitches(spec.scenes ?? []);
  const target = minGapFrames("swoosh", fps);
  const scenes = spec.scenes ?? [];
  const music = musicFor(spec);
  // With synced music, scenes start on whole beats and steps snap to eighth notes.
  const beat = music?.sync ? beatFrames(music.bpm, fps) : 0;
  let from = 0;
  let beatsSoFar = 0;
  return scenes.map((scene, i) => {
    const links = sceneLinks(scenes, i);
    const base = sceneFrames(scene, fps);
    const lengthFor = (frames: number) => {
      if (!beat) return { d: frames, beats: 0 };
      const beats = Math.max(1, Math.round(frames / beat));
      return { d: Math.round((beatsSoFar + beats) * beat) - Math.round(beatsSoFar * beat), beats };
    };
    const grid: Grid | undefined = beat ? { offset: from, step: beat / 2 } : undefined;
    let { d, beats } = lengthFor(base);
    let cues = sceneCues(scene, i, links, codeBlocks, pitches, fps, d, grid);
    let stretched = false;
    for (let k = 1.05; k <= brand.audio.maxStretch + 1e-9 && tightestGap(cues, "swoosh") < target; k += 0.05) {
      ({ d, beats } = lengthFor(Math.round(base * k)));
      cues = sceneCues(scene, i, links, codeBlocks, pitches, fps, d, grid);
      stretched = true;
    }
    const planned = { scene, from, durationInFrames: d, cues, links, grid, stretched };
    from += d;
    beatsSoFar += beats;
    return planned;
  });
};

export const calculateSpecMetadata =
  (orientation: Orientation): CalculateMetadataFunction<Spec> =>
  ({ props }) => {
    const L = orientation === "portrait" ? layout.reel : layout.landscape;
    const total = planScenes(props, L.fps).reduce((a, p) => a + p.durationInFrames, 0);
    return { durationInFrames: Math.max(1, total), fps: L.fps, width: L.width, height: L.height };
  };

// ---------- layout: every rect is derived from brand.layout ----------
interface SceneRects {
  full: Rect;
  title: Rect;
  anim: Rect;
  code: Rect | null;
  /** Anim rect when there is no code panel. */
  animNoCode: Rect;
  /** Rect for a CodePanel that is the scene's main component. */
  codeMain: Rect;
}

const rects = (o: Orientation): SceneRects => {
  if (o === "portrait") {
    const L = layout.reel;
    const m = L.margin;
    const [t0, t1] = L.titleZone;
    const [a0, a1] = L.animZone;
    const [c0, c1] = L.codeZone;
    const top = 150; // clears the watermark row
    const inner = L.width - m * 2;
    return {
      full: { x: m, y: top, w: inner, h: L.height - L.safeBottom - top },
      title: { x: m, y: Math.max(t0, top - 20), w: inner, h: t1 - Math.max(t0, top - 20) },
      anim: { x: m, y: a0 + 20, w: inner, h: a1 - a0 - 40 },
      code: { x: m, y: c0, w: L.width - m - L.safeRight, h: c1 - c0 },
      animNoCode: { x: m, y: a0 + 20, w: inner, h: c1 - a0 - 20 },
      codeMain: { x: m, y: a0 + 20, w: L.width - m - L.safeRight, h: c1 - a0 - 20 },
    };
  }
  const L = layout.landscape;
  const m = L.margin;
  const [t0, t1] = L.titleZone;
  const [c0, c1] = L.contentZone;
  const inner = L.width - m - L.safeRight;
  const gap = 48;
  const codeW = Math.round(inner * L.codeSplit);
  return {
    full: { x: m, y: 110, w: inner, h: L.height - L.safeBottom - 110 },
    title: { x: m, y: t0 + 40, w: inner - 360, h: t1 - t0 - 40 },
    anim: { x: m, y: c0, w: inner - codeW - gap, h: c1 - c0 },
    code: { x: m + inner - codeW, y: c0, w: codeW, h: c1 - c0 },
    animNoCode: { x: m, y: c0, w: inner, h: c1 - c0 },
    codeMain: { x: m, y: c0, w: inner, h: c1 - c0 },
  };
};

// ---------- chrome ----------
const Background: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: colors.background }}>
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(${alpha(colors.border, 0.22)} 2px, transparent 2px), linear-gradient(90deg, ${alpha(
          colors.border,
          0.22,
        )} 2px, transparent 2px)`,
        backgroundSize: "72px 72px",
        maskImage: "radial-gradient(ellipse at 50% 35%, black 10%, transparent 75%)",
        WebkitMaskImage: "radial-gradient(ellipse at 50% 35%, black 10%, transparent 75%)",
      }}
    />
    <AbsoluteFill
      style={{ background: `radial-gradient(circle at 50% 0%, ${alpha(colors.primary, 0.55)} 0%, transparent 55%)` }}
    />
  </AbsoluteFill>
);

const Watermark: React.FC<{ o: Orientation }> = ({ o }) => {
  // Kept small and light (brand.watermarkStyle): Instagram's ranking docs say watermarked reels
  // can be shown less, so the handle stays present but unobtrusive.
  const w = brand.watermarkStyle;
  const right = o === "portrait" ? layout.reel.safeRight : layout.landscape.safeRight;
  const top = o === "portrait" ? 64 : 48;
  return (
    <div
      style={{
        position: "absolute",
        top,
        right,
        display: "flex",
        alignItems: "center",
        gap: 9,
        fontFamily: fonts.heading,
        fontWeight: w.fontWeight,
        fontSize: o === "portrait" ? w.fontSizeReel : w.fontSizeLandscape,
        letterSpacing: 0.5,
        color: alpha(colors.text, w.opacity),
        zIndex: 10,
      }}
    >
      <div style={{ width: w.dotSize, height: w.dotSize, borderRadius: 3, background: alpha(colors.accent, w.opacity + 0.2) }} />
      {brand.watermark}
    </div>
  );
};

const GridCtx = React.createContext<Grid | undefined>(undefined);

const Box: React.FC<{ r: Rect; o: Orientation; durationInFrames: number; children: React.ReactNode }> = ({
  r,
  o,
  durationInFrames,
  children,
}) => {
  const grid = React.useContext(GridCtx);
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }}>
      <SceneProvider value={{ width: r.w, height: r.h, orientation: o, durationInFrames, grid }}>{children}</SceneProvider>
    </div>
  );
};

/** Title-zone typography: sizes, and the height the block needs at those sizes. */
const titleMetrics = (text: string[], r: Rect, o: Orientation, availableH: number) => {
  const [title = "", ...rest] = text;
  const lines = rest.slice(0, 3);
  const portrait = o === "portrait";
  const lineFs0 = (portrait ? [38, 34, 30] : [32, 30, 28])[Math.max(0, lines.length - 1)];
  // Montserrat Black averages ~0.66em per glyph; shrink long titles to one line where possible.
  const maxFs = (portrait ? 80 : 66) - (lines.length >= 2 ? 12 : 0);
  const titleFs0 = Math.max(portrait ? 54 : 46, Math.min(maxFs, r.w / Math.max(1, title.length * 0.66)));
  const rows = (t: string, fs: number, glyph: number) => Math.max(1, Math.ceil((t.length * glyph * fs) / r.w));
  const heightAt = (k: number) =>
    rows(title, titleFs0 * k, 0.66) * titleFs0 * k * 1.08 +
    lines.reduce((acc, l, i) => acc + (i === 0 ? 16 : 6) + rows(l, lineFs0 * k, 0.55) * lineFs0 * k * 1.25, 0);
  // Shrink only if the block still doesn't fit the (possibly enlarged) zone; never below ~85%.
  let fit = 1;
  while (fit > 0.86 && heightAt(fit) > availableH - 8) fit -= 0.02;
  return { title, lines, titleFs: titleFs0 * fit, lineFs: lineFs0 * fit, needed: heightAt(1) + 8 };
};

/**
 * Zoned layouts: if the title block needs more height than the title zone, grow the zone and push
 * the component (and code panel) down by the same amount, up to a cap, instead of overlapping.
 */
const MAX_TITLE_GROW = { portrait: 140, landscape: 200 } as const;
const growForTitle = (R: ReturnType<typeof rects>, text: string[], o: Orientation) => {
  const need = titleMetrics(text, R.title, o, Infinity).needed;
  const grow = Math.max(0, Math.min(MAX_TITLE_GROW[o], need - R.title.h));
  if (!grow) return R;
  const shift = (r: Rect): Rect => ({ ...r, y: r.y + grow, h: r.h - grow });
  return {
    ...R,
    title: { ...R.title, h: R.title.h + grow },
    anim: shift(R.anim),
    code: R.code ? shift(R.code) : R.code,
    animNoCode: shift(R.animNoCode),
    codeMain: shift(R.codeMain),
  };
};

const SceneTitle: React.FC<{ r: Rect; o: Orientation; text: string[]; instant?: boolean }> = ({ r, o, text, instant }) => {
  // The opening scene's header is fully drawn on frame 0: that frame is the feed cover and the hook.
  const frame = useCurrentFrame() + (instant ? 30 : 0);
  // Every on_screen_text line is fact-checked as on-screen copy, so all of them are drawn:
  // [0] is the title, [1..3] are supporting lines (definition, caveat) in decreasing emphasis.
  const { title, lines, titleFs, lineFs } = titleMetrics(text, r, o, r.h);
  if (!title) return null;
  const portrait = o === "portrait";
  return (
    <div
      style={{
        position: "absolute",
        left: r.x,
        top: r.y,
        width: r.w,
        height: r.h,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: portrait ? "center" : "flex-start",
        textAlign: portrait ? "center" : "left",
      }}
    >
      <div
        style={{
          fontFamily: fonts.heading,
          fontWeight: 900,
          fontSize: titleFs,
          lineHeight: 1.08,
          color: colors.text,
          letterSpacing: -0.5,
          ...enter(progress(frame, 0, 12), 24),
        }}
      >
        {title}
      </div>
      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            marginTop: i === 0 ? 16 : 6,
            fontFamily: fonts.body,
            fontWeight: i === 0 ? 600 : 500,
            fontSize: lineFs,
            lineHeight: 1.25,
            color: colors.textMuted,
            ...enter(progress(frame, 5 + i * 4, 12), 16),
          }}
        >
          {line}
        </div>
      ))}
    </div>
  );
};

/** Scene with no component: show on_screen_text as big centred lines. */
const TextOnly: React.FC<{ text: string[] }> = ({ text }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", gap: 24 }}>
      {text.map((t, i) => (
        <div
          key={i}
          style={{
            fontFamily: fonts.heading,
            fontWeight: i === 0 ? 900 : 600,
            fontSize: i === 0 ? 80 : 44,
            color: i === 0 ? colors.text : colors.textMuted,
            ...enter(progress(frame, i * 5, 12), 24),
          }}
        >
          {t}
        </div>
      ))}
    </AbsoluteFill>
  );
};

// ---------- scene ----------
/** Separate reserved keys (`codeHighlight`, `sfx`, `transition`) from the component's own props. */
const splitProps = (scene: Scene) => {
  const { codeHighlight, sfx, transition, ...props } = (scene.props ?? {}) as {
    codeHighlight?: CodeHighlight;
    sfx?: boolean;
    transition?: "whoosh" | "none";
  } & Record<string, unknown>;
  return { codeHighlight, sfx, transition, props };
};

/**
 * Whoosh only on a real change of view: not on the first scene, not when the same table carries
 * on, and not into the EndCard (its outro already marks the moment). `props.transition` overrides.
 */
const wantsWhoosh = (scene: Scene, index: number, links: Links): boolean => {
  const { transition } = splitProps(scene);
  if (transition) return transition === "whoosh";
  return index > 0 && !links.prevSameData && scene.component !== "EndCard";
};

/** code_block index -> line number -> scale degree. */
type LinePitches = Map<number, Map<number, number>>;

/**
 * Give every highlighted code line one pitch for the whole video: the first time a line is
 * highlighted it takes the next note up; whenever it lights up again it replays that note.
 * So a walkthrough climbs the scale, and later scenes "quote" it consistently.
 */
const linePitches = (scenes: Scene[]): LinePitches => {
  const out: LinePitches = new Map();
  for (const scene of scenes) {
    if (scene.code_block === undefined) continue;
    const { codeHighlight, props } = splitProps(scene);
    const steps = (scene.component === "CodePanel" ? (props.steps as CodeStep[] | undefined) : codeHighlight?.steps) ?? [];
    const map = out.get(scene.code_block) ?? new Map<number, number>();
    for (const st of steps) {
      const line = st.lines[0];
      if (line !== undefined && !map.has(line)) map.set(line, map.size);
    }
    out.set(scene.code_block, map);
  }
  return out;
};

const pitchOf =
  (pitches: LinePitches, block: number | undefined) =>
  (step: CodeStep, index: number): number =>
    (block !== undefined ? pitches.get(block)?.get(step.lines[0]) : undefined) ?? index;

/** All sound cues for one scene, in scene-relative frames. */
const sceneCues = (
  scene: Scene,
  index: number,
  links: Links,
  codeBlocks: CodeBlock[],
  pitches: LinePitches,
  fps: number,
  d: number,
  grid?: Grid,
): Cue[] => {
  const { codeHighlight, sfx, props } = splitProps(scene);
  if (sfx === false) return [];
  const ctx = { fps, durationInFrames: d, grid };
  const block = scene.code_block !== undefined ? codeBlocks[scene.code_block] : undefined;
  const cues: Cue[] = wantsWhoosh(scene, index, links) ? [{ frame: 0, sound: "whoosh" }] : [];
  const name = scene.component;
  if (name === "CodePanel") {
    const noteOf = pitchOf(pitches, scene.code_block);
    cues.push(...codePanelCues({ ...(block ? { code: block.code } : {}), ...props, noteOf } as never, ctx));
  } else if (name) {
    cues.push(...cueRegistry[name](props, ctx));
    if (block && !FULL_FRAME.has(name) && codeHighlight?.steps) {
      cues.push(
        ...codePanelCues({ code: block.code, steps: codeHighlight.steps, noteOf: pitchOf(pitches, scene.code_block) }, ctx),
      );
    }
  } else {
    cues.push({ frame: 0, sound: "pop" });
  }
  // Steps timed before the scene starts (at < 0) set an initial state silently.
  return cues.filter((c) => c.frame >= 0 && c.frame < d);
};

/** Code lines highlighted at the end of a scene (last step, or its static activeLines). */
const lastCodeLines = (scene: Scene): number[] | undefined => {
  const h = splitProps(scene).codeHighlight;
  return h?.steps?.length ? h.steps[h.steps.length - 1].lines : h?.activeLines;
};

const SceneView: React.FC<{
  scene: Scene;
  codeBlocks: CodeBlock[];
  o: Orientation;
  durationInFrames: number;
  links: Links;
  /** Previous scene, used to carry the code highlight across a continuation. */
  prev?: Scene;
  grid?: Grid;
  /** First scene of the video: no fade-in, header drawn on frame 0. */
  first?: boolean;
}> = ({ scene, codeBlocks, o, durationInFrames, links, prev, grid, first }) => {
  const frame = useCurrentFrame();
  const R = scene.component && !FULL_FRAME.has(scene.component) ? growForTitle(rects(o), scene.on_screen_text, o) : rects(o);
  const fadeIn = first ? 1 : interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });
  // Parts that carry on into the neighbouring scene stay put instead of blinking.
  const fade = (keepIn: boolean, keepOut: boolean) => Math.min(keepIn ? 1 : fadeIn, keepOut ? 1 : fadeOut);
  const opacity = fade(false, false);
  const animOpacity = fade(links.prevSameData, links.nextSameData);
  const codeOpacity = fade(links.prevSameCode, links.nextSameCode);

  const { codeHighlight, props } = splitProps(scene);
  const block = scene.code_block !== undefined ? codeBlocks[scene.code_block] : undefined;
  const name = scene.component;

  let body: React.ReactNode;
  if (!name) {
    body = (
      <Box r={R.full} o={o} durationInFrames={durationInFrames}>
        <TextOnly text={scene.on_screen_text} />
      </Box>
    );
  } else if (FULL_FRAME.has(name)) {
    const C = registry[name];
    // GuessTimer's question may come from on_screen_text[0].
    const full = name === "GuessTimer" && props.question === undefined ? { ...props, question: scene.on_screen_text[0] } : props;
    body = (
      <Box r={R.full} o={o} durationInFrames={durationInFrames}>
        <C {...full} />
      </Box>
    );
  } else if (name === "CodePanel") {
    const merged = { ...(block ? { code: block.code, lang: block.lang } : {}), ...props };
    body = (
      <>
        <SceneTitle r={R.title} o={o} text={scene.on_screen_text} instant={first} />
        <Box r={R.codeMain} o={o} durationInFrames={durationInFrames}>
          <CodePanel {...(merged as unknown as React.ComponentProps<typeof CodePanel>)} />
        </Box>
      </>
    );
  } else {
    const C = registry[name];
    body = (
      <>
        <div style={{ opacity }}>
          <SceneTitle r={R.title} o={o} text={scene.on_screen_text} instant={first} />
        </div>
        <div style={{ opacity: animOpacity }}>
          <Box r={block && R.code ? R.anim : R.animNoCode} o={o} durationInFrames={durationInFrames}>
            <C {...props} />
          </Box>
        </div>
        {block && R.code ? (
          <div style={{ opacity: codeOpacity }}>
            <Box r={R.code} o={o} durationInFrames={durationInFrames}>
              <CodePanel
                code={block.code}
                lang={block.lang}
                title={codeHighlight?.title}
                steps={codeHighlight?.steps}
                activeLines={codeHighlight?.activeLines}
                initialLines={links.prevSameCode && prev ? lastCodeLines(prev) : undefined}
              />
            </Box>
          </div>
        ) : null}
      </>
    );
    return <AbsoluteFill>{body}</AbsoluteFill>;
  }
  return <AbsoluteFill style={{ opacity }}>{body}</AbsoluteFill>;
};

const SceneWithGrid: React.FC<React.ComponentProps<typeof SceneView>> = (props) => (
  <GridCtx.Provider value={props.grid}>
    <SceneView {...props} />
  </GridCtx.Provider>
);

const SpecPlayer: React.FC<{ spec: Spec; o: Orientation }> = ({ spec, o }) => {
  const fps = o === "portrait" ? layout.reel.fps : layout.landscape.fps;
  const plan = planScenes(spec, fps);
  const end = plan.reduce((a, p) => a + p.durationInFrames, 0);
  const allCues = plan.flatMap((p) => p.cues.map((c) => ({ ...c, frame: c.frame + p.from })));
  const finalCues = dedupe(allCues, fps, end);
  const music = musicFor(spec);
  return (
    <AbsoluteFill>
      <Background />
      {plan.map(({ scene, from, durationInFrames: d, links, grid }, i) => (
        <Sequence key={scene.id} from={from} durationInFrames={d} name={`${scene.id} · ${scene.component ?? "text"}`}>
          <SceneWithGrid
            scene={scene}
            codeBlocks={spec.code_blocks ?? []}
            o={o}
            durationInFrames={d}
            links={links}
            prev={plan[i - 1]?.scene}
            grid={grid}
            first={i === 0}
          />
        </Sequence>
      ))}
      <Watermark o={o} />
      <SfxTrack cues={finalCues} fps={fps} />
      {music ? <MusicTrack music={music} cues={finalCues} total={end} fps={fps} /> : null}
    </AbsoluteFill>
  );
};

export const FromSpec: React.FC<Spec> = (spec) => <SpecPlayer spec={spec} o="portrait" />;
export const FromSpecLandscape: React.FC<Spec> = (spec) => <SpecPlayer spec={spec} o="landscape" />;
