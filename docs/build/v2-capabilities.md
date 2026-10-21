# v2 engine build: capabilities for the qu-001 to qu-005 rework

The full specs live in each piece's `content/<id>/creative.md`, section "## Capabilities needed".
This file says who builds what, settles the overlaps, and sets the shared rules.

## Decisions (orchestrator, 2026-10-22)
- **One series badge.** qu-001's `seriesBadge` and qu-002's `badge` are the same feature: a reserved
  scene prop `badge` (text + optional tone). It is drawn top-left on frame 0. When `counter` is also
  set, both sit on one row (badge first).
- **Series names:** qu-001 is "GUESS THE OUTPUT", qu-002 is "INTERVIEW Q", qu-003/qu-004 are
  "N MUST-KNOW", qu-005 is "ONE TABLE". Two pieces in a row may both use a guess countdown, but they
  must not share a badge.
- **One guess mechanism.** The `GuessTimer` component (full frame) and the `guess` overlay (on top
  of any scene) share one implementation: a ring that drains on every frame, a numeral counting N→1
  with a tick per second, and the options. `speaker`/`pointAt` (qu-005) and `persist` are options on it.
- **One strike mechanism.** `StrikeSwap`, `Callout.strike`, the `stamp` overlay's `strike`, FlowGraph
  node strikes and `tile` strikes all use one shared helper in `lib/` (red line draws through, then the
  replacement arrives).
- **`startAt`** (reserved, any component): the component's clock starts at that many seconds, so
  frame 0 shows a built state. This replaces ad-hoc "already drawn on frame 0" flags.
- Carousel: one new slide kind, `scene` (qu-004's name). It covers qu-003's `diagram` too: `component`,
  `props`, `at` (seconds or `"end"`), plus title above and up to 5 lines below.

## Assignment (four animators work in parallel, each in its own worktree branch)
| track | builds | main files |
|---|---|---|
| **A: engine and overlays** | reserved props `badge`, `counter`, `tile` (qu-005 Q5-2), `spotlight` (qu-004), `guess` overlay, `stamp` overlay, `camera` (pan/zoom), `lineAt`, `layout` (standard/codeTop/fullBleed), `startAt`; scene transitions that overlap ≥ 6 frames instead of fading through an empty background; `transition: "cut"`; carousel slide kind `scene` + schema; the shared guess and strike helpers in `lib/` (track B reuses them) | `compositions/FromSpec.tsx`, `compositions/Carousel.tsx`, `lib/`, schema (scene-level props, carousel) |
| **B: new components I** | `GuessTimer` (+ `speaker`, `pointAt`), `StrikeSwap`, `GroupCollapse` (with `gate`), `TimeAxis` (Q5-1) | new files in `components/` |
| **C: new components II** | `StorageLayout`, `FileLayer`, `TokenWindow` | new files in `components/` |
| **D: extensions** | FlowGraph (qu-002, qu-004, qu-005 lists: icons, payload chips, dashed/hidden nodes, steps, focus, warning tone, badges, drops, brackets, tile nodes, fail/loop packets, continuation), PartitionGrid (qu-002 list + Q5-6 `light`, crossing-motion fix), RowHighlight (`tally`, `idle`, `tags`/`retag`, `cells`, `compact`), CodePanel `reorder`, EndCard (`variant: "recap"`, `series`), Callout `strike`, ListCard (`sweep`, `groups`, `headline`, `cta`), Comparison (`stamp`, corner tag, subtitle) | existing files in `components/` |

The shared helpers already exist on the base commit; every track uses them, and none rewrites them:
- `lib/guess.tsx`: `GuessRing`, `guessTicks`, `guessCues` (ring drains every frame, N→1, tick per second, ding at the end).
- `lib/strike.tsx`: `Strike` (line drawn across its parent), `STRIKE_FRAMES`, `strikeCue` (thud).
Extend them if needed (add optional props only).

## Working setup
Each track runs in its own git worktree. Before building, link the dependencies:
`ln -s /Users/dewangshishodia/Desktop/queryunstuck-studio/video/node_modules video/node_modules`
(remove the link before your final commit; it must not be committed). Shared registry files
(`components/index.ts`, the maps in `FromSpec.tsx`, the schema enum, README) will conflict between
tracks: keep your edits there small and append-only, so the orchestrator can merge them.

## Rules for every track
1. **Brand tokens only** (`src/brand.ts`); no new colours or fonts. Deterministic: no
   `Math.random`; use a seeded helper.
2. **Sound:** every component exports a `CueFn` (`<name>Cues`) next to the component, and every
   visible action has a cue from the existing sound set (`lib/sfx.tsx`), with the same timing helpers
   (`stepStarts`, beat `grid`, `coarseGrid` for swooshes). Nothing plays without a visible action.
3. **No static holds:** after the last step, keep a gentle idle motion (pulse or sweep) unless
   `idle: "none"`. Everything must work at frame 0 with `startAt`.
4. **Register everything:** `components/index.ts`, the component map and cue map in
   `FromSpec.tsx`, the component enum in `schemas/content-spec.schema.json`, and a README section
   (props table, example, sound table). Keep existing props backwards-compatible: approved v1 specs
   must still render unchanged.
5. **Prove it:** add a demo spec in `video/src/demos/` that uses every new prop, render stills at
   key frames (`npx remotion still ...`) in portrait and landscape, and Read them. Run
   `./node_modules/.bin/tsc --noEmit -p .` and `npm run -s timeline -- <demo> --json` (cues line up).
6. Commit on your branch with clear messages. Do not edit `content/`.
