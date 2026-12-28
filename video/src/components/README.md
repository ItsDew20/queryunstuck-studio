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
`"transition": "cut"` is a hard cut into the scene (no crossfade, no whoosh); on the last scene it also
skips the end fade, so a looping piece can end on a full frame without an EndCard.

### Scene changes overlap
A scene never fades through the empty background. The outgoing scene keeps drawing for `XFADE`
(8) frames after its slot while the incoming scene fades in on top of it; parts that carry on
(continuation tables, code panels, and the persistent overlays below) are drawn only by the incoming
scene, at full opacity. Text zones (the title or lower third, and a code panel that doesn't carry on) never
overprint: the outgoing one is gone by the middle of the overlap (4 frames) and the incoming one fades in over
the second half. Components keep the full 8-frame crossfade. Timing and cues are unchanged by this: only the
8 frames around each change look different.

### Reserved props (v2 engine): overlays, layout, clock
These keys in `scene.props` are handled by `FromSpec` (timing helpers in `lib/reserved.ts`, visuals in
`lib/overlays.tsx`, one helper for both, so sound and picture cannot drift) and stripped before the
component gets its props. Overlays draw over any non-full-frame component (CodePanel included);
`badge` and `counter` also draw on full-frame scenes (`counter` never on EndCard).

| Prop | Shape | What it draws | Sound |
|---|---|---|---|
| `badge` | `"INTERVIEW Q"` or `{text, tone?}` | Series chip top-left, drawn on frame 0; carried without a fade into consecutive scenes with the same text | – |
| `counter` | `{value, total, steps?: [{at, value}]}` | `value/total` pill on the same row as the badge (badge first); counts up with a 1.1× bump | `tick` per step |
| `tile` | `{label, steps: [{at?, value, tone?, strike?, note?}], position?: "right" \| "topRight"}` | Dashboard metric card. `right` (default without `code_block`) is vertically centred; `topRight` (default with one) is top-aligned. Either way the component narrows so the tile never covers it. Value rolls like an odometer; `strike: true` strikes the old value first; `note` pops a chip under it. After the last step the value breathes (unless the component's `idle` is `"none"`) | roll `tick` (`ding` when the new tone is `match`), strike `thud`, note `pop` |
| `spotlight` | `{total, badge?, items: [{at?, n, term, def, note?}]}` | Lower-third term card (bottom zone; the component box shrinks to make room) plus a `badge · n/total` chip that ticks and turns `match` at `n = total`. `n` carries across scenes. An `on_screen_text` line equal to `"<n>. <term>: <def>"` is drawn only through the spotlight | `note` rising with `n`; `ding` at `n = total` |
| `guess` | `{at, options (≤ 3), seconds? (3), prompt? ("Pause and guess"), persist? (true), speaker?, pointAt?}` or `null` | Dims the component to 40% (it keeps animating) and shows a countdown panel: prompt, `GuessRing` from `lib/guess.tsx` (drains every frame, N→1), option chips. Then the options shrink into a **guess bar** at the top of the anim box, and the component glides down to make room. The bar persists into later scenes until a scene sets `guess: null`; `persist: false` drops it at the scene end. `speaker` draws the prompt as a speech bubble with that chip, its tail pointing at the options or at option `pointAt` | `guessCues`: `tick` per second, `ding` at the end |
| `stamp` | `{at, text?, tone? ("noMatch"), option?, strike?}` or a list | With `option` (and a guess bar): a sticker (≥ 40 px portrait, 34 px landscape) hangs from that bar chip's bottom edge, or with `strike: true` crosses it out (`lib/strike.tsx`). Bar stamps carry with the bar. Without `option`: **the payoff**: slams into the centre of the component box, large (120–168 px portrait, 96–140 px landscape; words wrap onto up to 3 lines rather than drop below the minimum), scale-pop 1.6 → 0.94 → 1, a short shake, a soft dim behind it, and a tone glow that breathes while it holds to the scene end. Several centre stamps split the box into equal bands | `ding` (match) / `thud` (noMatch, strikes) / `pop` (active) |
| `camera` | `[{at, to: {x?, y?, scale?}, dur? (0.6)}]` | Pan/zoom of the anim box (plus a tile): `x, y` = focus point 0..1, `scale` 1–2.5, ease in-out; `scale: 1` returns. A negative `at` starts the scene already zoomed | `glide` per move |
| `lineAt` | `number[]` | Reveal time (s) for each supporting line `on_screen_text[1..]` (default: the usual stagger at the start). Space is reserved, so nothing jumps | `pop` per line after 0 |
| `layout` | `"standard" \| "codeTop" \| "fullBleed"` | `codeTop`: the code panel sits above the component. `fullBleed`: no title zone; `on_screen_text[0]` is a large lower third and the other lines are caption chips, in their own band at the bottom of the safe area (above a spotlight, if any; height from `lowerThirdLayout`). The component is laid out only in the area above that band, with no scrim over it. On a continuation the table glides to its new box. Other values (e.g. StorageLayout's `"rows"`) are left to the component | – |
| `startAt` | seconds | The component's clock starts this far in, so frame 0 shows a built state; its cues before that are dropped. Overlays keep scene time. Components must read time through `useScene()` | – |

`stamp` is a component prop for `Comparison` and `StrikeSwap`, so on those scenes it is passed through
(`OWN_PROPS` in `lib/reserved.ts`).

```json
"props": {
  "badge": "GUESS THE OUTPUT",
  "counter": { "value": 0, "total": 6, "steps": [{ "at": 3.5, "value": 1 }] },
  "tile": { "label": "clicks", "steps": [{ "at": -1, "value": 4 }, { "at": 7.6, "value": 3, "strike": true, "tone": "match", "note": "event 3 counted twice" }] },
  "guess": { "at": 3.0, "options": ["event 3", "event 4", "event 7"], "prompt": "Which click is counted twice?" },
  "stamp": [{ "at": 6.2, "option": 0, "tone": "match" }, { "at": 6.5, "option": 2, "strike": true }],
  "camera": [{ "at": 5, "to": { "x": 0.8, "y": 0.4, "scale": 1.3 } }, { "at": 9, "to": { "scale": 1 } }],
  "lineAt": [8.0],
  "layout": "fullBleed",
  "startAt": 1.2
}
```

**Carry-over rules** (computed once from the scene list, `planCarry` in `FromSpec.tsx`): a tile keeps
its last value for later scenes with the same label (before its first step it shows that value, or
the first step's value on frame 0 if nothing carries). A guess bar carries until `guess: null`, a new
`guess`, or `persist: false`. The spotlight `n` carries. Badge, counter, tile, bar and spotlight chip
don't fade when the neighbouring scene draws them too. All demoed in `src/demos/demo-overlays.json`.

### Continuations
When two consecutive scenes show the **same table** (equal `columns` and `rows`), the second is
treated as a continuation: the table doesn't fade, there is no whoosh, and only the title crossfades.
Likewise a side/bottom code panel with the same `code_block` stays on screen, carrying over its last
highlighted lines until the next step. Give both scenes the same `title` so the table doesn't move.
Components listed in `CONTINUATION_KEYS` (`components/index.ts`) use their own keys instead, for
consecutive scenes of the same component: FileLayer (`files` + `layer`), TokenWindow (`parts` + `window`).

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
- **`bandHeight`** (number, px, `fullBleed` only): minimum height of the lower-third band. Give two scenes the same value when their component must sit in exactly the same box (e.g. a loop's last scene and the hook), whatever their text wraps to.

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
| `maxInFlight` | number | – (v1 motion) | **Collision-free moves**, v2 specs set `2`. A short sequence of moves is searched on the grid's cells (columns × rows plus 2 empty transit rows under the stacks; the bins grow to show them while chips move, inside the grid), each chip following free adjacent cells; a chip whose goal is still taken first steps aside. Every cell is reserved only while a chip touches it, so no two chips overlap on any frame and none leaves the grid. At most `maxInFlight` move at once; crossings depart at least the swoosh gap (and `moveSpan × duration / crossings`) apart. Chips keep their **origin colour** while waiting and moving and take the destination colour as they land. After the last landing the bins ease to the end-state row count, so the last frame equals a freshly drawn grid of the end state. If the plan would overrun the scene it is compressed in time (the engine may then stretch the scene for the swoosh gap). End order per partition: stayers, then arrivals, each in item order, unless items set `toSlot` |
| `fit` | `"box" \| "content"` | `"box"` | `content`: columns hug their stacks and the grid is centred (v1 filled the box). Chips may grow past the 84 px cap up to 150 px to use the box height (type grows with them, up to 1.6×); with `maxInFlight` the grid is centred on the end state and grows downwards. With `expand`, the expanded columns use the full box height |
| `enter` | `"stagger" \| "none"` | `"stagger"` | `none`: headers and items are drawn on frame 0, no appear ticks. Use it to start a scene in a carried-over state (e.g. R0–R2 grouped) that then moves |
| `items[].toSlot` | number | – | `maxInFlight` only: the item's end slot in its column (others fill the remaining slots in the default order) |
| `idle` | `"none" \| "jitter"` | `"none"` | Items not moving wobble ±3 px at ~1.5 Hz (seeded per item) from frame 1 |
| `pulse` | `{key, at, until?}[]` | `[]` | Accent ring pulse (scale 1 → 1.08, glow, 0.6 s period) on items with that key |
| `links` | `{key, at}[]` | `[]` | Dashed connector drawn through all items of the key over 0.4 s; stays |
| `tag` | `{targets, start?, span?, sortAt?, fileAt?, fileLabel?}` | – | **Tag-in-place:** items never leave their column. Over `span` s from `start` each item gets a `→targets[to]` badge and recolours to `partitionPalette[to]`; at `sortAt` items re-order in their column by `to`; at `fileAt` an outline snaps round each column's stack labelled `fileLabel` (default "map output") |
| `relabelAt` + `relabelTo` | number + string[] | – | Column headers flip (0.3 s) to new labels |
| `expand` | `{at, total, slots, counterLabel?, dur?}` | – | Pull back to `total` columns (200 fit portrait at ≥ 3 px). Existing columns move to `slots`, chips shrink to glowing dots, new columns draw muted; a counter chip `"{counterLabel} {n}"` counts up over `dur` (1.2 s) |
| `coalesce` | `{at, groups: [from, to][]}` | – | Each inclusive index range (in expanded space when expanded) merges into one wider column (0.5 s), drawn **muted** (`textMuted` outline, surface fill) so the partition-coloured data columns stay the focus and the merged blocks don't read as extra partitions. Ranges are explicit, not computed |
| `light` | `{at, partitions: number[] \| "all", state: SemanticState \| "dim", sweep?}[]` | `[]` | Tint whole columns (cumulative); `dim` fades column + items to 30%; `sweep` applies left → right 80 ms apart |

Only items that **cross partitions** are staggered and get a swoosh; items that just slide to a new
slot inside their partition move together, silently, and items that don't change position stay
put. With the 450 ms swoosh gap, a scene fits about `moveSpan × duration_sec / 0.45` crossings
before the engine slows it down.

**Continuation** (`CONTINUATION_KEYS`: `partitions`, `items`): equal `partitions` and `items` = one view
(no fade, no whoosh, items don't re-appear). Use `moveAt: -1` to open in the moved end state.

| Sound | When |
|---|---|
| `tick` | item appears (not with `enter: "none"` or a continuation), tag, `light` column, `links` |
| `swoosh` | each move that changes column (in-column slides are silent) |
| `snap` | settled; each `fileAt` outline; coalesce |
| `glide` | `sortAt`; `expand` |
| `click` | relabel |
| `pop` | `pulse` start |

## Comparison
| Prop | Type | Default | Notes |
|---|---|---|---|
| `left`, `right` | `{title, points: (string \| {text, at?})[], tone?, tag?, subtitle?}` | required | `tone`: `match` / `noMatch` / `active`; `tag` = small muted corner tag (e.g. "illustrative"); `subtitle` = muted line under the title. A point given as `{text, at}` appears at `at` s (beat-snapped); plain strings keep the even spread by row (both columns together). One `tick` per reveal moment (`comparisonFrames()`) |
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

## StorageLayout
Row vs column byte layout: the same table's cells as chips in one strip, record by record or column
by column. Chips are coloured by column (`partitionPalette[col]`).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `columns` | string[] | required | |
| `rows` | `Cell[][]` | required | Small: up to 4 × 4 |
| `title` | string | – | Mini table name, e.g. `"orders"` |
| `layout` | `"rows" \| "columns"` | `"rows"` | Initial strip order |
| `showTable` | boolean | `true` | Mini source table above the strip; cells fly from it into the strip from frame 0 (done by 0.6 s). `false` = strip already built (continuations) |
| `tierLabels` | `[string, string]` | `["on disk", "in memory"]` | Lane labels, drawn once a step uses `tier` |
| `steps` | `StorageStep[]` | `[]` | Cumulative, timed (`at`, negative = applied silently) |
| `idle` | `"pulse" \| "none"` | `"pulse"` | Gentle chip wave + glow on read chips |
| `fit` | `"box" \| "content"` | `"box"` | `"content"`: scales the diagram to fill the box (up to 1.6×), caption notes ≥ 32 px, and the strip wraps to 2 lines like text (line 2 starts under line 1) when that makes chips ≥ 1.3× wider. Still a function of `columns`, `rows` and the box only, so continuations line up (set it on both scenes) |
| `keepDiskCopy` | boolean | `false` | After a `tier: "memory"` lift, a dimmed (30%, dashed) copy of the chips stays in the "on disk" lane, so the file doesn't look like it left disk. Fades in with the lift (same `swoosh`, no extra cue) |

`StorageStep`: `{ at?, label?, note?, layout?, header?: string | null, read?: (string|number)[] | null, tier?: "disk" | "memory" }`
- `layout`: every chip arcs to its new slot (30 ms stagger, about 0.6 s). Rows get record dividers; columns get a bracket with the column name.
- `header`: a neutral block (e.g. `"schema"`) slides into slot 0 and the chips shift right. `null` removes it.
- `read`: listed columns stay full and scale 1.15×, others dim to 30%. A cursor walks the strip slot by slot at constant speed, so in `rows` it has to cross every record and in `columns` it finishes in one block.
- `tier`: two lanes appear (memory above, disk below, the table's area becomes the memory lane) and the strip moves to the named lane.
- The geometry depends only on `columns`, `rows` and the box, so a continuation scene (same `columns` + `rows`, `showTable: false`, negative-`at` steps for the old state) keeps the strip exactly in place.

```json
{ "component": "StorageLayout", "props": { "title": "orders", "columns": ["order_id", "customer", "amount"],
  "rows": [[1, "A", 9.5], [2, "B", "4.0"], [3, "A", "7.0"]],
  "steps": [{ "at": 0.6, "label": "CSV", "note": "plain-text rows, comma-separated" },
            { "at": 3.3, "label": "Avro", "header": "schema" }] } }
```

| Sound | When |
|---|---|
| `tick` | cells landing in the strip (≥ 150 ms apart); each read chip the cursor reaches |
| `note` (pitched by step) | each `label` / `note` caption |
| `glide` | `layout` change |
| `pop` / `click` | `header` added / removed; `click` also when `read` is cleared |
| `swoosh` | `tier` change |

## FileLayer
Data files as dog-eared tiles (vertical colour bands = columnar hint) in a bottom row, a dashed
metadata layer above them, and pointer arrows from the current snapshot chip to its files.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `files` | `{id, label, sublabel?, stripes?, hidden?}[]` | required | `stripes` default 3, 0 = plain. `hidden` files appear via `addFiles`; visible tiles re-centre smoothly. Wraps to 2 rows above 5 |
| `layer` | `{label, sublabel?}` | required | Dashed accent box over the file row |
| `layerAt` | number | `0.2` | Drop-in (s). `0` = moving on frame 0; negative = already built (layer, arrows, tags) |
| `teaser` | boolean | `false` | Hook: layer stops 70% of the way down, a `?` pulses after the label, arrows only flicker as stubs |
| `snapshots` | `{id, label, files}[]` | `[]` | Without snapshots, arrows point at every visible file |
| `snapshot` | string | first | Snapshot drawn from the start |
| `log` | `{title, entries?}` | – | Stacked list in the layer's right side (last 3 shown) |
| `regionTags` | `{files?, layer?}` | – | Small persistent tags ("file format" / "table format") |
| `arrowDots` | number | `1` | Travelling dots per arrow (idle motion) |
| `steps` | `FileLayerStep[]` | `[]` | Cumulative, timed |
| `idle` | `"pulse" \| "none"` | `"pulse"` | Dots, marching dashes, tile bob |
| `fit` | `"box" \| "content"` | `"box"` | `"content"`: the diagram scales to fill the box (tiles up to 1.6×), caption notes ≥ 32 px, filenames keep ≥ 28 px apart (a long name splits at its last `.` onto 2 lines under the tile). Caption, tag and reader rows are always reserved so continuation scenes line up (set `fit` on both); `teaser` scenes reserve only the layer and tiles |
| `filesAt` | number (0–1) | – | With `fit: "content"`: top of the tile row as a fraction of the component's height (e.g. `0.6` = tiles in the lower part of a cover). Clamped so the rows below still fit |

`FileLayerStep`: `{ at?, label?, note?, addFiles?, snapshot?, ghost?: {snapshot, label}, logEntry?, log?: null, tagFiles?: {id, text}[], dimFiles?: string[] | null, reader?: {label, files} | null, annotations?: {target: "layer" | fileId, text, side?}[], focus?: "layer" | "files" | null }`
- **`snapshot` = atomic swap:** the whole arrow set is replaced in one frame (no draw-in, no stagger), the layer flashes solid accent and the snapshot chip bumps. Frame `at·fps − 1` shows the old set, frame `at·fps` the new one.
- `log: null`: the `log` box fades out (0.33 s) and stays gone, so a vendor-specific log (e.g. `_delta_log`) never sits inside the layer during another format's step. A continuation scene that should start without it simply omits the `log` prop.
- `ghost`: the old snapshot's arrows stay as dashed 40% lines from their own dashed chip (its `label`, e.g. "S1 · time travel").
- `addFiles`: tile slides up into its slot; it gets an arrow only once a snapshot that lists it is current. `tagFiles`: chips under the tile. `dimFiles`: 30% opacity.
- `reader`: a magnifier glyph + label slides in from the right below the files; arrows draw only to the listed files, which glow; the rest dim. The glyph sits left of the label with at least 16 px clear; the group centres under the read files (clamped to the box); the label is at least 30 px and wraps to at most 2 lines.
- `annotations`: leader-line callouts; `layer` boxes sit above the layer, file boxes below the files (`side` = left/right alignment). Used for the carousel diagram.
- `focus`: 0.5 s ease to 1.15× on that region.
- Continuation: equal `files` + `layer` in consecutive FileLayer scenes = no fade, no whoosh. Open the next scene with `layerAt: -1` and negative-`at` steps that rebuild the old state.

```json
{ "component": "FileLayer", "props": { "files": [{"id": "p0", "label": "part-0.parquet"}, {"id": "p1", "label": "part-1.parquet"},
  {"id": "p2", "label": "part-2.parquet", "hidden": true}], "layer": {"label": "Table format"},
  "snapshots": [{"id": "s1", "label": "S1", "files": ["p0", "p1"]}, {"id": "s2", "label": "S2", "files": ["p0", "p1", "p2"]}],
  "steps": [{"at": 3.4, "addFiles": ["p2"]}, {"at": 4.0, "snapshot": "s2"}, {"at": 4.8, "ghost": {"snapshot": "s1", "label": "S1 · time travel"}}] } }
```

| Sound | When |
|---|---|
| `slide` / `tick` | teaser: layer moving on frame 0 / each stub flicker |
| `thud` → `swoosh` | layer lands, then arrows draw |
| `pop` | region tags, `addFiles`, each `tagFiles` chip |
| `note` | captions (pitched by step) and `logEntry` |
| `ding` | snapshot swap |
| `swoosh` | `ghost` arrows; reader arrow travelling |
| `slide` | reader entering; `focus` change |
| `click` | `dimFiles`, reader cleared, `log: null` |
| `sparkle` | each annotation |

## TokenWindow
Prompt → tokens → context window → generate. Token boundaries come from a seeded generator (1-5
characters, ignoring words and spaces), so no real tokenizer or tokens-per-word ratio is implied.
**No counts, sizes or percentages are ever displayed.**

| Prop | Type | Default | Notes |
|---|---|---|---|
| `parts` | `{label, text, colorIndex?}[]` | required | Prompt parts (instructions, question, retrieved chunk) |
| `window` | `{label, capacity, reservedLabel?}` | required | `capacity` = slots in the bar (visual only). `reservedLabel` labels the empty end segment |
| `output` | `{tiles, texts?, colorIndex?}` | – | `tiles` fill the reserved segment; `texts` = answer wordings (default colour `partitionPalette[1]`) |
| `dial` | `{label, value, min, max}` | – | Semicircular gauge on the model block, shown as "label value" |
| `steps` | `{at?, phase}[]` | required | `phase`: `assemble`, `tokenize`, `fill`, `generate`, `alternate`. A phase skipped before a later one counts as already done |
| `promptLabel` / `model` | string | `"Prompt"` / `"Model"` | Card and block labels |
| `tokenNote` | string | – | Muted line under the tiles after `tokenize` (e.g. "Splits vary by model") |
| `seed` | number | from the text | Tile boundaries |
| `idle` | `"pulse" \| "none"` | `"pulse"` | Tile bob, reserved-segment pulse (0.8 s), bar shimmer |

- `assemble`: part chips slide in alternately from left and right into the Prompt card.
- `tokenize`: the chips break into tiles, which separate with a small gap.
- `fill`: tiles arc into the bar left to right; the dashed reserved segment pulses until `generate`.
- `generate`: model block pops in, needle sweeps to `value`, output tiles drop one at a time while the answer line types `texts[0]`.
- `alternate`: the answer swaps wording every 0.8 s (fade out, then in), and a red "≠" chip pops; it loops for the rest of the scene.
- Continuation: equal `parts` + `window` = one view. Start the second scene with `{ "at": -1, "phase": "fill" }`.

```json
{ "component": "TokenWindow", "props": {
  "parts": [{"label": "question", "text": "How long do refunds take?", "colorIndex": 4}],
  "window": {"label": "Context window", "capacity": 48, "reservedLabel": "The answer counts too"},
  "output": {"tiles": 8, "texts": ["Refunds take 5 business days.", "Refunds are processed within 5 business days."]},
  "dial": {"label": "temperature", "value": 0, "min": 0, "max": 1},
  "steps": [{"at": 0, "phase": "assemble"}, {"at": 1.6, "phase": "tokenize"}, {"at": 2.6, "phase": "fill"}] } }
```

| Sound | When |
|---|---|
| `slide` | each part chip arriving |
| `type` | run while tiles split (every 200 ms) |
| `tick` | tiles landing in the bar (≥ 200 ms apart); each output tile |
| `pop` / `glide` | model block / needle sweep |
| `buzz` / `click` | "≠" chip / second wording swap |

Demo: `src/demos/demo-track-c.json` (qu-003's `orders` rows and table-format story, qu-004's refund example).

## ChunkCutter
A document split into retrievable chunks: the signature "the splitter cut in the wrong place" beat.
The lines are a document; dashed cut lines drop between them, one chunk is highlighted, then that
chunk lifts out as a single concatenated piece. Every value comes from props; no content is baked in.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `lines` | string[] | required | Each document line as a row (code font), in order |
| `title` | string | – | Filename/header above the document, e.g. `"refund-policy.md"` |
| `cuts` | `{after, at}[]` | `[]` | Dashed cut line drawn **after** 0-based line `after`, drawing in from the centre at `at` s (beat-snapped) |
| `highlight` | `{lines, at, tone?}` | – | Colour-fills a contiguous range of 0-based `lines` from `at` s; `tone` default `noMatch` |
| `lift` | `{lines, at, label?}` | – | The signature beat: at `at` s the `lines` block separates from the rest with a gap, scales 1 → 1.08, and shows its content as one label (default: the lines joined with two spaces; `label` overrides) |

Timing: `chunkCutterTiming()` (shared by visuals and cues).

| Sound | When |
|---|---|
| `swoosh` | each cut drops |
| `thud` / `ding` / `click` | chunk highlighted (`noMatch` / `match` / other tone) |
| `pop` | chunk lifts out |

```json
{ "component": "ChunkCutter", "props": {
  "title": "policy.md",
  "lines": ["Section A", "detail for A", "Section B", "detail for B"],
  "cuts": [{ "after": 1, "at": 1.0 }, { "after": 3, "at": 1.5 }],
  "highlight": { "lines": [1, 2], "at": 2.6, "tone": "noMatch" },
  "lift": { "lines": [1, 2], "at": 3.2 } } }
```

---

## Carousel slide kind `scene` (`compositions/Carousel.tsx`)
```json
{ "kind": "scene", "title": "The retrieval path", "component": "FlowGraph", "props": { "nodes": [], "edges": [] },
  "at": "end", "duration_sec": 6, "lines": ["Chunking: split documents into passages"], "start": 1 }
```
Draws any registered component as a still under the title, in the same scene context FromSpec uses
(box = slide width minus margins × about 56% of the height, shrinking as `lines` grow, ≤ 5 lines).
`at` is seconds into a `duration_sec` scene (default 6), or `"end"` (default) for the final state
(all steps applied). `lines` use the list-slide style, numbered when `start` is set. Reserved scene
props in `props` are ignored and sound cues don't apply.

---

## Adding a component
1. Create `src/components/<Name>.tsx`. Read time from `useScene()` and size from the scene box; use tokens only.
2. Register it in `src/components/index.ts` and add the name to the `component` enum in
   `schemas/content-spec.schema.json` and `src/types.ts`.
3. Export a `<name>Cues` function that reuses the component's timing helpers, and add it to `cueRegistry`.
4. Document its props here and add a scene to `src/demos/demo-components.json`.
5. `npm run typecheck`, then render a still.

---

## GuessTimer (full frame)
Pause-and-guess freeze. Uses the shared countdown in `lib/guess.tsx` (same ring as the `guess` overlay):
the ring drains on every frame, the numeral pops N → 1 once a second, then turns into "?".
Everything is drawn on frame 0.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `question` | string | `on_screen_text[0]` | Big heading |
| `options` | string[] (≤ 3) | `[]` | Cards; they breathe (1 ↔ 1.05, 0.5 s period, neighbours out of phase) |
| `seconds` | number | `3` | Countdown length; set `duration_sec` ≥ `seconds` (one extra second shows the "?") |
| `label` | string | `"PAUSE AND GUESS"` | Chip above the question |
| `fill` | `"background" \| "primary" \| "surfaceAlt"` | `"primary"` | Brand colour for the full-bleed fill (the colour flip) |
| `speaker` | string | – | Question drawn in a speech bubble with this chip, e.g. `"Interviewer"`; 2 px wobble with each numeral pop |
| `pointAt` | `"options" \| number` | `"options"` | Bubble tail target: the option row or option `n` (0-based) |
| `idle` | `"pulse" \| "none"` | `"pulse"` | `none` stops the cards breathing after the countdown |
| `teaser` | string | – | Muted line (34 px, `textMuted`) centred in the empty bottom of the frame, fading in at `teaserAt`; gives the viewer who already knows the answer a reason to wait. On-screen copy, so it goes through fact-check |
| `teaserAt` | number (s) | `0.5` | When the teaser fades in |

```json
{ "component": "GuessTimer", "duration_sec": 4, "on_screen_text": ["Keep Ben or drop him?"],
  "props": { "options": ["KEEP", "DROP"], "seconds": 3, "fill": "primary" } }
```
| Sound | When |
|---|---|
| `tick` | each whole second (N → 1) |
| `pop` | numeral turns into "?"; the teaser appears |

## StrikeSwap
Crossed-out wrong answer → right answer. The strike is the shared `lib/strike.tsx` helper.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `from` | string | required | Wrong value or claim, large on frame 0 |
| `to` | string | required | The right one |
| `label` | string | – | Muted chip above, e.g. "Ben's total at HAVING" |
| `toTone` | SemanticState | `"match"` | Colour of `to` |
| `stamp` | string | – | Rotated chip by `to`, e.g. "DROPPED" |
| `stampTone` | SemanticState | `"noMatch"` | |
| `stampPosition` | `"corner" \| "center"` | `"corner"` | `center`: the payoff treatment of the reserved centre stamp (`CenterStamp` in `lib/overlays.tsx`): ≥ 120 px portrait, scale-pop 1.6 → 0.94 → 1, short shake, held breathing glow in the stamp tone; centred in the space under `to` (and its note), or over the whole box when that space is under 200 px |
| `note` | string | – | Muted line under `to` |
| `strikeAt` / `swapAt` | number (s) | `0.4` / `1.0` | Stamp at `swapAt + 0.4`, note at `swapAt + 0.8` (all beat-snapped) |
| `idle` | `"pulse" \| "none"` | `"pulse"` | `to` breathes (1 ↔ 1.03) after the last step |

After the strike, `from` dims to 40%, shrinks to 55% and moves up; `to` slides up 40 px with a 1.15 → 1 overshoot.
Long claims wrap and shrink to fit. Timing: `strikeSwapTiming()`.
| Sound | When |
|---|---|
| `thud` | strike lands |
| `buzz` / `ding` / `pop` | swap: `toTone` noMatch / match / other |
| `pop` | stamp |
| `tick` | note |

## GroupCollapse
GROUP BY as motion, with an optional HAVING-style `gate`. **Every value is computed from `rows`**
(`groupModel()`): groups in first-appearance order, partial results, formulas, and the gate verdict.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `columns`, `rows`, `title` | as DataTable | required | Input rows |
| `groupBy` | string \| number | required | Key column |
| `value` | string \| number | required | Aggregated column |
| `aggregate` | `sum \| count \| min \| max \| avg` | `"sum"` | |
| `outputColumn` | string | `<AGG>(<col>)` | Header the value column turns into |
| `label` | string | – | Chip above, e.g. `"GROUP BY name"` |
| `collapseAt` | number (s) | `0.4` | Rows start gathering |
| `showFormula` | boolean | `true` | Terms beside each merged group ("50 + 70") |
| `startCollapsed` | boolean | `false` | Open already grouped (continuation scene) |
| `fit` | `"box" \| "content"` | `"box"` | `content`: once grouped (as the other columns fold, or from frame 0 with `startCollapsed`), the table zooms up to use the box: as tall as the box allows (up to 1.8× the v1 row height, so rows are well over 56 px) and as wide as the formulas beside it allow (≥ 70% of the zone width in a portrait anim zone). Formulas and the gate bar keep their size; the gate chip moves onto the bar when there's no room left of the table. Timing and sounds are unchanged |
| `gate` | `{op: ">" \| ">=" \| "<" \| "<=" \| "=", value, label?, at?}` | – | Sweep evaluates each group exactly (50 > 50 is false). `at` default 0.4 s, never before the collapse settles |
| `idle` | `"pulse" \| "none"` | `"pulse"` | Row tints oscillate after the last step |

Motion: rows whose slot changes glide into contiguous blocks (one swoosh per moving block, spaced by the
swoosh gap), tinted from `partitionPalette`. 0.6 s later each block converges onto its first row,
non-key/value columns fold away, and the value counts up through the partial results (0.5 s per group,
staggered 0.3 s). Gate: an accent bar sweeps the group rows; passing rows flash `match`, failing rows
bounce 12 px, turn `noMatch` and are struck, then fade while the stack closes up. Two consecutive scenes
with equal `columns` + `rows` are a continuation (use `startCollapsed` on the second). Timing:
`groupCollapseTiming()`.
```json
{ "component": "GroupCollapse", "props": { "columns": ["order_id", "name", "amount"], "rows": [[101, "Asha", 50], [102, "Asha", 70], [103, "Ben", 20], [104, "Ben", 30], [105, "Chen", 90]],
  "groupBy": "name", "value": "amount", "outputColumn": "SUM(amount)", "startCollapsed": true,
  "gate": { "op": ">", "value": 50, "label": "SUM > 50" } } }
```
| Sound | When |
|---|---|
| `swoosh` | each block that has to move (`click` if no row moves) |
| `tick` | each partial result as a term lands |
| `snap` | groups settled |
| `slide` | gate bar enters |
| `ding` / `thud` | group passes / fails the gate |
| `swoosh` | failing groups leave |

## TimeAxis
A horizontal time axis with 1-3 lanes. **Every position, duration, cursor value, watermark and bucket
count is computed from the `HH:MM:SS` strings** (`timeAxisTiming()`, `parseHMS`, `fmtHMS`, `fmtDuration`).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `range` | `{from, to}` | required | Axis span |
| `tickEvery` | number (s) | auto | 10 s / 30 s / 1 / 2 / 5 / 10 / 15 / 30 / 60 min, ≤ 10 labels |
| `lanes` | `{id, label?}[]` | one lane | Stacked; label muted above each lane |
| `markers` | `{id, t, lane?, label?, tone?, arrive?, at?}[]` | `[]` | Dot at `t`. Appears at `at` (beat-snapped; negative = already there), or when `clock` reaches `arrive`; without either it is drawn from frame 0. Drop-in pop 0 → 1.15 → 1 |
| `ordered` | boolean | `true` | Marker cues climb the note scale; `false` = `pop` |
| `clock` | `{from, to, start, end, mode?: "line" \| "chip", label?}` | – | Wall clock runs `from` → `to` between scene seconds `start` and `end`. `line` = playhead on the axis; `chip` = chip only |
| `cursor` | `{lane, label?}` | – | Max `t` of the visible markers in `lane`; glides 0.3 s to each new max; chip shows the computed time |
| `thresholds` | `{seconds, label?, tone?, at?}[]` | `[]` | Watermark line at cursor − `seconds`, following the cursor, with a shaded band to the cursor and a computed "watermark HH:MM:SS" chip. Off-axis lines clamp to the edge, dashed, with "◀". From `at`, cursor-lane markers tint `match` (guaranteed) or `pending` (best effort) |
| `windows` | `{from, to, lane?, label?, at?, closeAt?}[]` | `[]` | Box; dashed pulsing right edge while open, solid from `closeAt` |
| `buckets` | `{lane, size, at?}[]` | `[]` | Count chip under each bucket that holds visible markers; dividers every `size` s |
| `spans` | `{id, lane, from, to, label?, tone?, at, strikeAt?, morph?}[]` | `[]` | Bar with end caps, drawn over 0.4 s. Label defaults to the computed duration ("17 min 40 s"), counting up while drawing; `""` hides it. `strikeAt`: strike + 50% dim. `morph: {lane?, from, to, label?, tone?, at}` animates the ends/lane over 0.6 s and rolls the label; the strike clears |
| `runs` | `{lane, at, label}[]` | `[]` | Batch brush sweeps the lane in 0.6 s; markers pulse as it passes; chip at the end |
| `badges` | `{target, text, tone?, at}[]` | `[]` | Chip with a leader above a marker id or below/at a span id |
| `idle` | `"pulse" \| "none"` | `"pulse"` | Newest marker and open windows pulse after the last event |

**Tint rule (matches `MAX(event_time) OVER (ORDER BY ingest_time)`):** each cursor-lane marker is judged
against the max event time seen *when it arrived* (itself included), in arrival order (`at`/`arrive`, then
array order): `t > maxSeen − seconds` → guaranteed, otherwise best effort. The newest threshold that has
appeared decides. So in qu-005's data only event 6 (09:04:00, max seen 09:06:40) is best effort at 2 min.

Continuation: consecutive TimeAxis scenes with equal `range` and `lanes` don't fade or whoosh; give
markers a negative `at` to start in place.
| Sound | When |
|---|---|
| `note` (rising) / `pop` | marker drops (`ordered`) |
| `glide` | cursor moves to a new max (4 frames after the marker lands, so both are heard) |
| `slide` | watermark line appears; span starts drawing |
| `pop` / `snap` | window appears / closes |
| `tick` | bucket count changes; clock starts |
| `thud` / `swoosh` | span struck / morphs |
| `swoosh` + `chime` | run starts / ends |
| `sparkle` / `buzz` | badge (noMatch = buzz) |

Demo: `src/demos/demo-v2-track-b.json` (qu-001 and qu-005 data, every prop above).

## ScoreCards
Large stacked cards for ranked search results or a test check: rank badge, text (use "\n" for lines),
big value on the right, optional tag. Use it instead of a table when the numbers are the point.

```json
{ "component": "ScoreCards", "props": {
  "title": "Query: ...", "note": "one model, sample data", "valuesAt": 1.0,
  "cards": [{ "text": "first piece", "value": "0.91" }, { "text": "second piece", "value": "0.67" }],
  "marks": [{ "at": 2.0, "card": 0, "tone": "noMatch", "rank": 1, "tag": "goes into the prompt" }]
} }
```
