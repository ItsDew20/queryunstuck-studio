# QueryUnstuck components

Every component is a **pure function of its props + the current frame**. Colours and fonts come
only from `brand/brand.json` (via `src/brand.ts` / `src/fonts.ts`). Components never contain a
piece's content: everything comes from `scene.props` in `spec.json`.

## How a scene is laid out (`compositions/FromSpec.tsx`)

| Scene | Portrait (1080×1920) | Landscape (1920×1080) |
|---|---|---|
| Full-frame components: `TitleCard`, `ListCard`, `EndCard` | whole safe area (below the watermark, above `safeBottom`) | whole safe area |
| Any other component | `on_screen_text[0]` = title, `[1..3]` = supporting lines (definition, caveat) in **titleZone**, all drawn; component in **animZone** | title + lines in **titleZone**; component on the left of **contentZone** |
| …with `code_block` set | synced `CodePanel` in **codeZone** (right inset = `safeRight`) | `CodePanel` on the right (`codeSplit` of the width) |
| …without `code_block` | animZone extends down through codeZone | component uses the full contentZone |
| `component: "CodePanel"` | title + panel across anim+code zones; `code`/`lang` default to `code_blocks[code_block]` | same, full contentZone |
| No `component` | `on_screen_text` lines, large and centred | same |

The watermark (`brand.watermark`) sits top-right on every frame, inset by `safeRight`.

### Reserved prop: `codeHighlight`
On any non-CodePanel scene with a `code_block`, `props.codeHighlight` drives the side/bottom code
panel. It is stripped before the component's own props are passed.

```json
"codeHighlight": { "activeLines": [3] }
"codeHighlight": { "steps": [{ "lines": [4], "note": "GROUP BY" }, { "lines": [1], "note": "SELECT" }], "title": "query.sql" }
```

### Reserved prop: `sfx`
`"sfx": false` in a scene's props silences that scene (including its transition whoosh).

### Reserved prop: `transition`
`"transition": "whoosh"` or `"none"` overrides the automatic scene-change whoosh.

### Continuations
When two consecutive scenes show the **same table** (equal `columns` and `rows`), the second is
treated as a continuation: the table doesn't fade, there is no whoosh, and only the title crossfades.
Likewise a side/bottom code panel with the same `code_block` stays on screen, carrying over its last
highlighted lines until the next step. Give both scenes the same `title` so the table doesn't move.

### Sound effects
Every component exports a `<name>Cues(props, {fps, durationInFrames})` function beside it. It
calls the same timing helpers as the visuals (`listStarts`, `joinStarts`, `windowStarts`, …), so
sounds stay in sync by construction. `FromSpec` gathers all cues and adds a `whoosh` only on a real
change of view (not on continuations, not into the EndCard, whose `outro` marks it). When cues land
within 100 ms of each other only the most important plays (outro > chime > ding > buzz > thud >
sparkle > whoosh > glide > swoosh > slide > snap > note > blip > click > pop > type > tick); repeats of one sound closer than `brand.audio.dedupeMs` are merged.

**Auto slow-down:** if a scene's swooshes land closer than `brand.audio.minGapMs.swoosh` (450 ms),
that scene is stretched (up to `brand.audio.maxStretch`, 1.5×) so movements get room to breathe.
`duration_sec` is therefore a minimum; anything still too close after the cap is merged.

| Sound | Takes | Used for |
|---|---|---|
| `whoosh` | 2 | real change of view between scenes |
| `pop` | 3 | title words, kicker, nodes, info callouts appearing |
| `sparkle` | 1 | accent (`highlight`) words in a TitleCard, `tip` callouts |
| `tick` | 3 | table rows, comparison points, partition items appearing |
| `note` | 8 | **ordered steps**: code highlight steps, list items, timeline events climb a C-major pentatonic scale |
| `type` | 3 | CodePanel `typeIn` |
| `click` | 1 | generic RowHighlight step (no state / order change) |
| `blip` | 1 | JoinMatcher scanning a left row |
| `ding` | 1 | match: rows kept, join hit, `success` callouts |
| `thud` | 1 | no-match / rows dropped |
| `buzz` | 1 | `warning` callouts (gotcha) |
| `glide` | 1 | sort: same rows, new order |
| `swoosh` | 1 | things leaving or travelling: rows removed, partition moves, flow edges |
| `slide` | 1 | window frame sliding, Comparison cards sliding in |
| `snap` | 1 | everything settled (end of a partition shuffle) |
| `chime` | 1 | conclusion: Comparison verdict |
| `outro` | 1 | EndCard |

Multi-take sounds rotate through their takes so repeats never sound identical; `note` takes are
chosen by step index (`noteFor(i)`) so pitch always means progress.

Files in `public/sfx/` (`<sound>-<take>.wav` + `manifest.json` with durations) are **synthesised from scratch** by `npm run sfx:generate`
(`scripts/gen_sfx.py`, standard library only, fixed seed), so they are original audio. Master volume,
per-sound mix, dedupe window and on/off live in `brand.audio`. The video must still make sense
muted; sound only reinforces what's on screen.

### Background music and beat sync
A spec may set `music` (chosen by the composer agent):

```json
"music": { "bed": "study", "gain_db": -10, "duck_db": 4, "sync": true, "rationale": "..." }
```

- **Beds** are original loops in `video/public/music/` generated by `video/scripts/gen_music.py`
  (`npm run music:generate`). `manifest.json` lists each bed's `bpm`, loop length, loudness and
  `phone_share` (fraction of energy above 200 Hz, i.e. audible on phone speakers).
- **Exact length:** `scripts/render_music.py <spec>` renders `public/music/pieces/<id>.wav` at the
  video's exact length (whole loops, so the beat never shifts, ending on a resolving C-major chord
  that starts on a downbeat) and sets `music.track`; the engine plays it straight through. Without a
  track the engine lays loop copies end to end as a fallback.
- **Level:** loops are stored at about -20 dBFS RMS; `gain_db` (default `brand.audio.musicGainDb`,
  -10) puts the bed just audible under the sound effects. It fades in/out and **ducks** by
  `duck_db` (default 4) under every effect, so speech-like clarity of the effects is kept.
- **Beat sync** (`sync`, default true): scenes start on whole beats, and every step (code highlight,
  list item, timeline event, join scan, window slide, flow node/edge, partition crossing) snaps to
  the bed's eighth-note grid, visuals and sound together. Swoosh-carrying moves use the smallest
  beat multiple that still respects `brand.audio.minGapMs.swoosh`. Fast micro-sound runs (title
  word pops, row/item ticks, typing) keep their own pace by design.
- Check with `npm run -s timeline -- <spec>`: the header shows the bed and tempo, and any cue more
  than a frame off the grid is tagged `(off-beat)`.

### Timing convention
Components with sequential steps accept an optional `at` (seconds from scene start) on each step.
A negative `at` (e.g. `-1`) applies that step instantly and silently before the scene begins, which is
how a continuation scene opens in the previous scene's end state (e.g. already sorted).
Without `at`, steps spread evenly between a ~0.5 s lead-in and a ~1.2 s hold at the end, so
scene length (`duration_sec`) controls the pace.

### Shared types
- `Cell` = `string | number | null` (`null` renders as italic `NULL`).
- `SemanticState` = `"active" | "match" | "noMatch" | "pending"` → `brand.semantic` colours.
- Row indices are **0-based**. Code line numbers are **1-based**.

---

## TitleCard (full frame)
| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | string | required | Words pop in one by one |
| `subtitle` | string | – | Muted line under the accent bar |
| `kicker` | string | – | Chip above the title, e.g. `"SQL"` |
| `highlight` | string[] | `[]` | Words of `title` drawn in accent (case-insensitive, punctuation ignored) |

## ListCard (full frame)
| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | string | – | |
| `items` | `(string \| {text, note?})[]` | required | `note` is muted text after the item |
| `numbered` | boolean | `true` | Accent number badges |
| `start` | number | `1` | First badge number, to continue a list across cards (e.g. `5`) |
| `stagger` | boolean | `true` | `false` = whole list at once (reel-list cheat-sheet) |
| `activeIndex` | number | – | Item kept highlighted (and where `sweep` settles) |
| `groups` | `{title, items}[]` | – | Used instead of `items`; numbering continues across groups from `start`. Group titles are accent caps ≥ 30 px |
| `headline` | string | – | Takeaway line above the list in large white type (shrinks first when dense) |
| `sweep` | boolean | `false` | Once every item is visible, an accent bar (18% alpha) walks items 1 → N evenly over the remaining time minus 0.4 s, `tick` each |
| `sweepEnd` | `"none" \| "last"` | `"none"` | Where the sweep rests when `activeIndex` isn't set |
| `cta` | string | – | Chip under the list, e.g. "Screenshot this sheet" |

More than 8 items switches to a denser layout.

**v2 layout** (any of `groups`, `headline`, `sweep`, `cta`): a dense fit that keeps item text ≥ 28 px and
wraps at most 2 lines: 15 items + 4 group titles + a headline fit 1080×1920 in one column; landscape uses
two columns when there are more than 8 items. With `stagger: false` everything (headline included) is drawn
on frame 0, so the first and last frames are the full cheat-sheet. Without those props the v1 layout is
untouched.

## CodePanel
| Prop | Type | Default | Notes |
|---|---|---|---|
| `code` | string | required* | *Taken from `code_blocks[code_block]` when it is the scene component |
| `lang` | `sql \| python \| dax \| yaml \| bash \| text` | `"sql"` | Built-in tokenizer, colours from `brand.syntax` |
| `title` | string | language name | Header label (e.g. a file name) |
| `activeLines` | number[] | – | Static highlighted lines (1-based) |
| `steps` | `{lines: number[], note?: string, at?: number}[]` | – | Timed highlights; `note` appears in the header. Non-active lines dim |
| `typeIn` | boolean | `false` | Reveal lines one by one |
| `showLineNumbers` | boolean | `true` | |
| `maxFontSize` | number | `46` | Text shrinks to fit the box; the panel hugs its content and is centred vertically |
| `reorder` | `{groups, order, at?, badges?, note?}` | – | Line groups glide into new slots; **the code text is never edited** and line numbers stay attached. See below |

`reorder` (when CodePanel is the scene component): `groups` = 1-based line groups that move together
(e.g. `[[1],[2,3],[4]]`), `order` = new order of the groups by index, `at` (0.5 s) = start, `badges` = chip
per new slot, `note` = header text from `at` (e.g. "logical order (not runnable)"). The panel draws in
written order at frame 0; groups glide (0.5 s ease-in-out, 0.12 s apart, shortest trips first). The group
that travels furthest is lifted (opaque, accent, on top) from `at` and moves last, so lines sliding under it
never garble. Badges pop in the new order once everything has landed. Uncovered lines keep their place.
Sounds: `glide` per moving group (repeats inside 150 ms merge), rising `note` per badge (0.2 s apart).

```json
"reorder": { "groups": [[1],[2],[3],[4],[5],[6],[7]], "order": [1,2,3,4,0,5,6], "at": 0.8, "badges": [1,2,3,4,5,6,7], "note": "logical order (not runnable)" }
```

## DataTable
| Prop | Type | Default | Notes |
|---|---|---|---|
| `columns` | string[] | required | |
| `rows` | `Cell[][]` | required | |
| `title` | string | – | Table name above, e.g. `"orders"` |
| `highlightCols` | `(string \| number)[]` | `[]` | Names or indices, drawn in accent |
| `highlightRows` | number[] | `[]` | Tinted with `semantic.active` |
| `revealRows` | boolean | `true` | Rows slide in one by one |
| `idle` | `"pulse" \| "none"` | `"none"` | After the reveal, `highlightRows` tints breathe (alpha 0.15 ↔ 0.35, 0.8 s) |

Tables auto-size to their box: up to 1.35× for small tables, shrinking when wide or tall.

## RowHighlight
| Prop | Type | Default | Notes |
|---|---|---|---|
| `columns`, `rows`, `title` | as DataTable | | |
| `steps` | `RowHighlightStep[]` | required | Applied cumulatively |
| `idle` | `"pulse" \| "none"` | `"none"` | After the last step, `active`/`match` row tints breathe (alpha 0.15 ↔ 0.35, 0.8 s) so holds never read as static |
| `compact` | boolean | `false` | Table ≤ 58% of the width on the left; tags/tally get the right-hand column (problem boards) |

**Idle default.** `idle` defaults to `"none"` here, in DataTable and in Comparison (`lib/idle.ts` →
`IDLE_DEFAULT`), so approved v1 specs render unchanged. v2 specs set `"idle": "pulse"`; flip the constant
once v1 re-renders no longer matter.

The step chip band and title also fit by **height** (at most 40% of a short box, e.g. landscape `codeTop`
with a tile), not just width.

`RowHighlightStep`:
| Field | Type | Notes |
|---|---|---|
| `label` | string | Chip above the table for this step |
| `rows` | number[] | Rows whose state changes |
| `state` | SemanticState | Default `"active"`. `noMatch` rows are struck through and dimmed |
| `reset` | boolean | Clear all states first |
| `order` | number[] | New display order (original indices). Rows left out fade away and the table shrinks. Use it for ORDER BY / LIMIT / filtered results |
| `highlightCols` | `(string \| number)[]` | Columns emphasised from this step on |
| `at` | number | Seconds from scene start |
| `tally` | `{label, column, rows}` | Badge right of the table, level with the first listed row: `label` and the **computed** SUM of `column` over `rows` that aren't `noMatch` at that step. Later steps recompute it; it counts from the previous value over 0.6 s, with the terms underneath ("20 + 30 + 15") and struck rows' terms struck. At step 0 with `at: 0` it counts from 0 on frame 0 |
| `tags` | `{id, row, col?, text, tone?, badge?}[]` | Chip with a 1.5 px leader: `row` = index (right edge of that row), `"header"` (above column `col`) or `"title"`. `tone` = SemanticState or `"warning"`; `badge` = round number chip. Slides in from the right (0.2 s); side tags auto-stack so none overlap |
| `retag` | `{id, text?, tone?, check?}[]` | Text crossfades (0.3 s), tone animates, `check` draws a ✓ in `match` |
| `untag` | string[] | Fade those tags out |
| `cells` | `{row, col, state, pulse?}[]` | Single-cell tints (cumulative); `pulse` = two 1 → 1.12 pulses on the cell text |

Boards open in the previous board's end state with negative-`at` steps (tags placed, ✓s drawn).

| Sound | When |
|---|---|
| `ding` / `thud` / `click` | step rows turn match / noMatch / other (as before) |
| `swoosh` / `glide` | `order` drops rows / re-sorts |
| `tick` / `thud` | tally counts up / drops |
| `pop` / `buzz` | tag appears (`buzz` for warning) |
| `ding` / `click` | retag with ✓ / without |
| `tick` | `cells` step |

## JoinMatcher
| Prop | Type | Default | Notes |
|---|---|---|---|
| `left`, `right` | `{name, columns, rows, key}` | required | `key` = column name or index |
| `joinType` | `"inner" \| "left"` | `"inner"` | Unmatched left rows → `noMatch` (inner, ✕) or `pending` with `NULL` (left) |
| `label` | string | auto `INNER JOIN ON a.k = b.k` | Chip text |
| `showCount` | boolean | `true` | Running "result rows" counter |

Matches are **computed from the data** (equality on key, `NULL` never matches), one left row per
step, with connector lines to every matching right row.

## WindowFrame
| Prop | Type | Default | Notes |
|---|---|---|---|
| `columns`, `rows` | | required | Rows must already be in ORDER BY order (grouped by partition if used) |
| `valueColumn` | string \| number | required | Column the aggregate reads |
| `aggregate` | `sum \| avg \| count \| min \| max` | required | |
| `preceding` | number \| `"unbounded"` | required | ROWS-based frame start |
| `following` | number \| `"unbounded"` | `0` | `0` = CURRENT ROW |
| `partitionColumn` | string \| number | – | Frame never crosses partition boundaries |
| `outputColumn` | string | `<agg>_<col>` | Header of the computed column |
| `decimals` | number | `2` | For `avg` |
| `label` | string | – | Chip, e.g. `"ROWS 2 PRECEDING → CURRENT ROW"` |

Output values are **computed**, never typed in by hand, so they cannot drift from the frame shown.

## FlowGraph
| Prop | Type | Default | Notes |
|---|---|---|---|
| `nodes` | `FlowNode[]` | required | see below |
| `edges` | `FlowEdge[]` | required | see below |
| `reveal` | `boolean \| "steps"` | `true` | `true`: nodes pop in, then edges draw. `false`: drawn on frame 0. `"steps"`: everything drawn dim (pending outline, 35%) until a step lights it |
| `dotSpeed` | number | `1.6` | Seconds per edge traversal |
| `steps` | `FlowStep[]` | `[]` | Timed changes, see below. Negative `at` = applied silently before the scene |
| `focus` | `{at, nodes: string[] \| null}[]` | `[]` | Nodes not listed, and edges not touching a listed node, fade to 25% over 0.25 s; `null` clears |
| `tone` | `"default" \| "warning"` | `"default"` | `warning` switches node/edge strokes and arrowheads to `semantic.noMatch` (the colour flip) |
| `badges` | `{target, text, tone?, at}[]` | `[]` | `target` = node id (chip on its top-right corner) or `"edge:<i>"` (edge midpoint). `tone` = SemanticState or `"warning"` |
| `drops` | `{from, to, label, at}[]` | `[]` | A block falls from `from` onto `to` (gravity, 0.5 s, small bounce) and stays there. A `hidden` `to` node fades in at `at` |

`FlowNode`: `{id, label, sublabel?, x, y, tone?, icon?, style?, hidden?, kind?, value?}`
- `x`,`y` = node centre as 0..1 of the box; `tone` = SemanticState.
- `icon`: `file | disk | table | task | doc | chunks | vector | index | question | model | answer | shield | test` (stroke glyph left of the label, token colours).
- `style: "dashed"` = off-path/offline. `hidden: true` = in the layout, drawn once a step `show`s it.
- `kind: "tile"` = dashboard metric tile (small caps label, big value). `value` = value line under the label (big on tiles).

`FlowEdge`: `{from, to, label?, dots?, colorIndex?, payload?, at?, style?}`
- `dots` travelling dots (default 2, `0` = none); `colorIndex` into `partitionPalette` (default accent).
- `payload: string[]`: labelled chips travel the edge one after another instead of dots and stack inside the
  target node, which grows to fit 3 (more show as `+n`). Departures across all edges keep the swoosh gap.
- `at`: seconds when this edge draws (overrides the even spread). `style: "dashed"`. Labels are ≥ 32 px.

`FlowStep` (cumulative; edge ids are `"from>to"`):
| Field | Effect | Sound |
|---|---|---|
| `light: string[]` | nodes/edges to full opacity with a 1 → 1.08 → 1 pulse | `pop` |
| `tone: {id: SemanticState}` | animated colour change | `thud` noMatch / `ding` match / `click` |
| `strike: string[]` | strike line through the label (`lib/strike`), node dims to 60% | `thud` |
| `show: string[]` | hidden nodes slide in from the nearest frame edge | `slide` |
| `move: {id: {x, y}}` | node glides to a new centre (12 frames) | `glide` |
| `packet: {label?, path, colorIndex?, fail?, loop?}` | chip (or dot) hops node to node, one edge per swoosh-safe beat, lighting each node on arrival. `fail: {edge, label}` stops at that edge's midpoint, turns noMatch and shows ✕ label, then fades. `loop: true` = last hop returns to the start on a dashed arc | `swoosh` per hop, `buzz` on fail |
| `camera: {x, y, zoom}` | viewport pan/zoom over 18 frames (text stays crisp); carries on until changed | `whoosh` if zoom changes by > 0.5 |
| `bracket: {nodes, label}` | rounded accent outline around the nodes, drawn on, with a label chip | `chime` |
| `value: {id: value}` | odometer roll of the node value (0.25 s) | `tick` |
| `strikeValue: string[]` | those nodes' old values are struck before rolling | `thud` |

**Continuation** (`CONTINUATION_KEYS`: `nodes`, `edges`): consecutive FlowGraph scenes with equal `nodes` and
`edges` are one view: no fade, no whoosh, no re-reveal (`useScene().continued`). Carry state over with a negative-`at` first step (lights, tones,
camera, shown nodes).

```json
"steps": [
  { "at": -1, "light": ["q", "q>idx", "idx"], "camera": { "x": 0.3, "y": 0.7, "zoom": 1.6 } },
  { "at": 1.0, "packet": { "label": "chunk 7", "path": ["idx", "llm", "ans"] } },
  { "at": 2.4, "bracket": { "nodes": ["llm", "ans"], "label": "generate" } }
]
```

## PartitionGrid
| Prop | Type | Default | Notes |
|---|---|---|---|
| `partitions` | string[] | required | Column labels, coloured from `partitionPalette` |
| `items` | `{label, from, to?, key?}[]` | required | Partition indices; `to` defaults to `from`; `key` groups items for `pulse`/`links` |
| `beforeLabel` / `afterLabel` | string | – | Caption switches when items start moving |
| `moveAt` | number | ⅓ of the scene | Seconds when the move starts. Negative = already moved (continuations) |
| `moveSpan` | number | `0.35` | Fraction of the scene (0.1–0.8) over which partition-crossing moves are staggered |
| `colorByDestination` | boolean | `true` | `false` = source colour until halfway |
| `maxInFlight` | number | – (v1 motion) | **Crossing fix**, v2 specs set `2`. Crossers travel on separate arcs (lanes), land below their target's original stack, never overlap another chip in flight on any frame (departures pushed later until clear), fly opaque with a background-coloured outline, then each column compacts upwards. End order per partition: stayers, then arrivals, each in item order |
| `fit` | `"box" \| "content"` | `"box"` | `content`: columns hug their stacks and the grid is centred (v1 filled the box) |
| `idle` | `"none" \| "jitter"` | `"none"` | Items not moving wobble ±3 px at ~1.5 Hz (seeded per item) from frame 1 |
| `pulse` | `{key, at, until?}[]` | `[]` | Accent ring pulse (scale 1 → 1.08, glow, 0.6 s period) on items with that key |
| `links` | `{key, at}[]` | `[]` | Dashed connector drawn through all items of the key over 0.4 s; stays |
| `tag` | `{targets, start?, span?, sortAt?, fileAt?, fileLabel?}` | – | **Tag-in-place:** items never leave their column. Over `span` s from `start` each item gets a `→targets[to]` badge and recolours to `partitionPalette[to]`; at `sortAt` items re-order in their column by `to`; at `fileAt` an outline snaps round each column's stack labelled `fileLabel` (default "map output") |
| `relabelAt` + `relabelTo` | number + string[] | – | Column headers flip (0.3 s) to new labels |
| `expand` | `{at, total, slots, counterLabel?, dur?}` | – | Pull back to `total` columns (200 fit portrait at ≥ 3 px). Existing columns move to `slots`, chips shrink to glowing dots, new columns draw muted; a counter chip `"{counterLabel} {n}"` counts up over `dur` (1.2 s) |
| `coalesce` | `{at, groups: [from, to][]}` | – | Each inclusive index range (in expanded space when expanded) merges into one wider accent column (0.5 s). Ranges are explicit, not computed |
| `light` | `{at, partitions: number[] \| "all", state: SemanticState \| "dim", sweep?}[]` | `[]` | Tint whole columns (cumulative); `dim` fades column + items to 30%; `sweep` applies left → right 80 ms apart |

Only items that **cross partitions** are staggered and get a swoosh; items that just slide to a new
slot inside their partition move together, silently, and items that don't change position stay
put. With the 450 ms swoosh gap, a scene fits about `moveSpan × duration_sec / 0.45` crossings
before the engine slows it down.

**Continuation** (`CONTINUATION_KEYS`: `partitions`, `items`): equal `partitions` and `items` = one view
(no fade, no whoosh, items don't re-appear). Use `moveAt: -1` to open in the moved end state.

| Sound | When |
|---|---|
| `tick` | item appears, tag, `light` column, `links` |
| `swoosh` | each crossing |
| `snap` | settled; each `fileAt` outline; coalesce |
| `glide` | `sortAt`; `expand` |
| `click` | relabel |
| `pop` | `pulse` start |

## Comparison
| Prop | Type | Default | Notes |
|---|---|---|---|
| `left`, `right` | `{title, points: string[], tone?, tag?, subtitle?}` | required | `tone`: `match` / `noMatch` / `active`; `tag` = small muted corner tag (e.g. "illustrative"); `subtitle` = muted line under the title |
| `stamp` | `{text, at, tone?}` | – | Large glyph (e.g. "≠") drops 1.4× → 1× between the cards with a 2-frame shake; the gutter widens so it never covers text. `tone`: `noMatch` (default, `buzz`) or `active` (`pop`). Routed to the component via `OWN_PROPS` (not the scene `stamp` overlay) |
| `verdict` | string | – | Accent line shown last |
| `idle` | `"pulse" \| "none"` | `"none"` | After the last point/verdict, toned cards' glow and the verdict breathe |

## Timeline
| Prop | Type | Default | Notes |
|---|---|---|---|
| `events` | `{label, detail?, marker?, dim?, at?}[]` | required | `marker` defaults to 1-based index; `dim: true` greys out a step that isn't used in this example |
| `cumulative` | boolean | `true` | Past events stay lit (green); current = accent |

## Callout
| Prop | Type | Default | Notes |
|---|---|---|---|
| `text` | string | required | |
| `tone` | `tip \| warning \| info \| success` | `"tip"` | accent / noMatch / textMuted / match |
| `label` | string | per tone | e.g. "Interview tip", "Gotcha" |
| `detail` | string | – | Muted second line |
| `strike` | `{at?, correction?, detail?}` | – | Crossed-out wrong answer: `text` is drawn large (1.4×); at `at` (0.5 s) a `semantic.noMatch` line draws through every word (`lib/strike`) and the text dims to 50%; 0.5 s later `correction` pops in below in `semantic.match` (then breathes), `detail` muted under it. Default `label` becomes "Myth". Sounds: `thud` at the strike, `ding` on the correction |

## EndCard (full frame)
| Prop | Type | Default | Notes |
|---|---|---|---|
| `headline` | string | – | Takeaway line |
| `cta` | string | `"Follow for more"` | Chip |
| `next` | string | – | "Next: …" teaser |
| `series` | string | – | Accent-outline series chip above the headline (e.g. "N MUST-KNOW"), so each series ends its own way |
| `variant` | `"standard" \| "recap"` | `"standard"` | `recap`: headline drawn on frame 0, a strip of step chips that light left → right, the `markStep` chip turning its tone, then the CTA (which then breathes); handle + tagline in a small footer |
| `steps` | string[] (≤ 8) | – | Recap chips, e.g. `["FROM","WHERE","GROUP BY","HAVING","SELECT","ORDER BY","LIMIT"]` |
| `markStep` | `{index, tone}` | – | Recap chip that turns `tone` after the strip lights |

Always shows `brand.handle` and `brand.tagline`. With `series` or `recap` the card also fits by height (landscape).

| Sound | When |
|---|---|
| `outro` | frame 0 |
| `note` (rising) | each recap chip lights (5 frames apart) |
| `thud` / `ding` / `pop` | `markStep` turns noMatch / match / other |
| `pop` | recap CTA |

---

## Adding a component
1. Create `src/components/<Name>.tsx`. Read time from `useScene()` and size from the scene box; use tokens only.
2. Register it in `src/components/index.ts` and add the name to the `component` enum in
   `schemas/content-spec.schema.json` and `src/types.ts`.
3. Export a `<name>Cues` function that reuses the component's timing helpers, and add it to `cueRegistry`.
4. Document its props here and add a scene to `src/demos/demo-components.json`.
5. `npm run typecheck`, then render a still.
