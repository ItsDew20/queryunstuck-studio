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
scene, at full opacity. Timing and cues are unchanged by this: only the 8 frames around each change look different.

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
| `stamp` | `{at, text?, tone? ("noMatch"), option?, strike?}` or a list | With `option` (and a guess bar): lands on that bar chip, or with `strike: true` crosses it out (`lib/strike.tsx`). Bar stamps carry with the bar. Without `option`: slams into the centre of the anim box (scale 1.3 → 1, short shake) | `ding` (match) / `thud` (noMatch, strikes) / `pop` (active) |
| `camera` | `[{at, to: {x?, y?, scale?}, dur? (0.6)}]` | Pan/zoom of the anim box (plus a tile): `x, y` = focus point 0..1, `scale` 1–2.5, ease in-out; `scale: 1` returns. A negative `at` starts the scene already zoomed | `glide` per move |
| `lineAt` | `number[]` | Reveal time (s) for each supporting line `on_screen_text[1..]` (default: the usual stagger at the start). Space is reserved, so nothing jumps | `pop` per line after 0 |
| `layout` | `"standard" \| "codeTop" \| "fullBleed"` | `codeTop`: the code panel sits above the component. `fullBleed`: no title zone; the component fills the safe area, `on_screen_text[0]` is a large lower third and the other lines are caption chips. On a continuation the table glides to its new box. Other values (e.g. StorageLayout's `"rows"`) are left to the component | – |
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
| `activeIndex` | number | – | Item kept highlighted |

More than 8 items switches to a denser layout.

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

## DataTable
| Prop | Type | Default | Notes |
|---|---|---|---|
| `columns` | string[] | required | |
| `rows` | `Cell[][]` | required | |
| `title` | string | – | Table name above, e.g. `"orders"` |
| `highlightCols` | `(string \| number)[]` | `[]` | Names or indices, drawn in accent |
| `highlightRows` | number[] | `[]` | Tinted with `semantic.active` |
| `revealRows` | boolean | `true` | Rows slide in one by one |

Tables auto-size to their box: up to 1.35× for small tables, shrinking when wide or tall.

## RowHighlight
| Prop | Type | Default | Notes |
|---|---|---|---|
| `columns`, `rows`, `title` | as DataTable | | |
| `steps` | `RowHighlightStep[]` | required | Applied cumulatively |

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
| `nodes` | `{id, label, sublabel?, x, y, tone?}[]` | required | `x`,`y` = node centre as 0..1 of the box; `tone` = SemanticState |
| `edges` | `{from, to, label?, dots?, colorIndex?}[]` | required | `dots` travelling dots (default 2, `0` = none); `colorIndex` into `partitionPalette` (default accent) |
| `reveal` | boolean | `true` | Nodes pop in, then edges draw |
| `dotSpeed` | number | `1.6` | Seconds per edge traversal |

## PartitionGrid
| Prop | Type | Default | Notes |
|---|---|---|---|
| `partitions` | string[] | required | Column labels, coloured from `partitionPalette` |
| `items` | `{label, from, to?}[]` | required | Partition indices; `to` defaults to `from` |
| `beforeLabel` / `afterLabel` | string | – | Caption switches when items start moving |
| `moveAt` | number | ⅓ of the scene | Seconds when the move starts |
| `moveSpan` | number | `0.35` | Fraction of the scene (0.1–0.8) over which partition-crossing moves are staggered |

Only items that **cross partitions** are staggered and get a swoosh; items that just slide to a new
slot inside their partition move together, silently, and items that don't change position stay
put. With the 450 ms swoosh gap, a scene fits about `moveSpan × duration_sec / 0.45` crossings
before the engine slows it down.
| `colorByDestination` | boolean | `true` | `false` = source colour until halfway |

## Comparison
| Prop | Type | Default | Notes |
|---|---|---|---|
| `left`, `right` | `{title, points: string[], tone?}` | required | `tone`: `match` / `noMatch` / `active` |
| `verdict` | string | – | Accent line shown last |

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

## EndCard (full frame)
| Prop | Type | Default | Notes |
|---|---|---|---|
| `headline` | string | – | Takeaway line |
| `cta` | string | `"Follow for more"` | Chip |
| `next` | string | – | "Next: …" teaser |

Always shows `brand.handle` and `brand.tagline`.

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
