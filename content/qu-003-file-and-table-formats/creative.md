# qu-003 creative: v2 concept and rework plan (reel + carousel)

Author: creative-director, 2026-10-22. Input: `viewer.md` (Final watch, VIEWER: FAIL, 5.3/10), spec.json,
script.md, research.md, factcheck.md, `docs/creative-playbook.md`, `video/src/components/README.md`.
No earlier piece has a `creative.md`; cross-piece comparison is from the specs and viewer notes of qu-001, qu-002, qu-004.

v1 accuracy is fine (fact-check PASS). The panel's problem is the shape: a TitleCard opener with an empty frame 0,
three identical ListCards (18 s with no pattern interrupt), the one real idea shown only as text (twice), and the
same skeleton as qu-001/002/004. v2 keeps the facts and redraws the piece around two pictures: **row vs column
bytes** and **a metadata layer pointing at Parquet files**.

## The surprise
**A table format does not replace Parquet. It sits on top of it.** An Iceberg, Delta Lake or Hudi table is still
data files (often Parquet). The "table" is a metadata layer that records which files make up the table right now
(research.md "Common misconceptions"; Iceberg spec: "tracks individual data files", data files may be Parquet,
Avro or ORC). Most beginners think Iceberg is a newer, better Parquet. Second, smaller surprise for the working
DE: row vs columnar is the same bytes in a different order, and that order decides what a query has to read.

## Angle / format twist
Series format stays **N Must-Know** (the cheat-sheet is the series promise). The twist is **one-table story**:
the same 3 `orders` rows from research.md, `(1, A, 9.5) (2, B, 4.0) (3, A, 7.0)`, are carried through all 10
formats. They are laid out as row bytes (CSV, JSON, JSON Lines, Avro), re-sorted into columns (Parquet, ORC),
lifted into memory (Arrow), then wrapped by a metadata layer (Delta, Iceberg, Hudi). qu-004, the other reel-list,
used the plain grouped-list angle, so the angle changes, and the list becomes something that moves.

## Hooks (ranked)
| # | Hook (≤ 10 words) | First frame (frame 0 = cover) |
|---|---|---|
| **1 (use)** | **Parquet is a file format. Iceberg is not.** (8) | Text fully drawn on frame 0 in the title zone, line 2 "So what is it?". Below it, two Parquet file tiles (each striped in 3 column colours) sit in the lower half, and a dashed box labelled "Iceberg ?" is already sliding down toward them. The "?" pulses. Counter pill "0/10" top-left. |
| 2 | Same 3 rows. 10 formats. Watch the bytes move. (9) | A 3-row `orders` table with its cells already flying out into one horizontal strip. |
| 3 | Iceberg doesn't replace Parquet. It sits on top. (8) | "Iceberg replaces Parquet" in large type, red strike drawing across it. (Ranked last: it gives the answer away in the first second.) |

Hook 1 is the line two of the three panel viewers already stopped for. v1 lost it to a blank frame 0 and no
question. v2 shows it complete on frame 0, adds the open question, and the moving "Iceberg ?" box sets up the
signature visual 13 s later.

## Beat map (29.0 s target, reel-list ≤ 30 s)
| time | beat | what happens | pattern interrupt |
|---|---|---|---|
| 0.0-2.0 | **Hook** | Contradiction + "So what is it?"; "Iceberg ?" box drops toward two Parquet tiles, then stops just short. | frame 0 motion |
| 2.0-6.0 | **Tension 1: rows** | The 3 rows fly into one byte strip, record after record (colours interleave). Labels step through CSV → JSON → JSON Lines → Avro; for Avro a "schema" block slides into the front of the strip. Counter 1→4. | 2.0 new layout (horizontal strip) |
| 6.0-11.5 | **Reveal 1: columns** | Same chips re-sort into three solid colour blocks (Parquet 5, ORC 6). `SUM(amount)` lights only the amount block, the others dim. Then the strip lifts from an "on disk" lane to an "in memory" lane (Arrow 7). | 6.2 re-sort; 8.8 dim/zoom; 10.2 lift |
| 11.5-13.5 | **Tension 2: the myth** | "Iceberg replaces Parquet" struck through in red; correction pops in green. | 11.5 colour flip, full statement |
| 13.5-20.0 | **Reveal 2 (signature)** | Metadata layer drops onto the Parquet tiles, pointer arrows draw. Delta (8): commit entry added to `_delta_log`. Iceberg (9): a new file appears and every arrow swaps to snapshot S2 in the same frame; S1 stays as a ghost "S1 · time travel". Counter 8→9. | 13.5 vertical layout; 17.4 atomic swap |
| 20.0-24.0 | **Payoff** | Hudi (10): a small new file tagged "update #2 · insert #4" (upsert); an "incremental run" reader reads only that file, older files dim. Counter 10/10. | 20.0 relabel; 21.6 reader |
| 24.0-26.5 | **Save frame** | All 10 on one dense card, highlight sweeps 1→10. "Screenshot this." | 24.0 grid layout |
| 26.5-29.0 | **Loop / CTA** | EndCard "Files store data. Tables track files." + series chip "N Must-Know" + save CTA. | 26.5 end |

Longest planned gap between events: ≤ 1.6 s (s5). Pattern interrupts are never more than 5 s apart. No
deliberate exceptions to the pacing limits are needed or granted. If engine auto-stretch pushes the total over
30 s, trim s3 to 5.0 s first, then s2 to 3.5 s.

## Scene-by-scene rework
Old ids: s1-hook, s2-row, s3-columnar, s4-table, s5-diff, s6-end. Claim numbers refer to the table in factcheck.md.

| v2 scene | from v1 | verdict | sec | component | on-screen text (claim status) | what moves |
|---|---|---|---|---|---|---|
| s1-hook | s1-hook | **change** (no TitleCard) | 2.0 | **FileLayer** (`teaser: true`) | [0] "Parquet is a file format. Iceberg is not." (#1, #2). [1] "So what is it?" (question, no claim). Tiles: "part-0.parquet", "part-1.parquet" (sample names). Layer: "Iceberg ?" | Frame 0: text drawn, tiles drawn, layer already moving down (`layerAt: 0`). 0.0-0.8 layer slides to 70% of the way down; 0.8-2.0 "?" pulses, arrow stubs flicker twice. Counter "0/10". |
| s2-rows | s2-row | **change** (ListCard → strip) | 4.0 | **StorageLayout** `layout: rows` | [0] "Row-based files" (#4). [1] "Row formats store whole records" **NEW LINE: needs fact-check** (sources: RFC 4180, Avro spec; was v1 narration). Step chips: "CSV: plain-text rows, comma-separated" (#5), "JSON: text format for structured data" (#6), "JSON Lines: one JSON value per line" (#7), "Avro: binary rows, schema embedded" (#8) | 0.0-0.6 nine cells fly from the mini table into the strip in record order, colours interleaved (blue-yellow-green ×3) with record dividers. Step chip every 0.9 s. At the Avro step a "schema" block slides in at the front of the strip and pushes the chips right. Counter 1→4. |
| s3-columns | s3-columnar | **change** (ListCard → same strip, re-sorted) | 5.5 | **StorageLayout** (same data) | [0] "Parquet and ORC store columns on disk" (factcheck narration note: supported). Step chips: "Parquet: column-oriented file, built-in compression" (#10), "ORC: columnar file, created for Hive" (#11), "SUM(amount) can skip the other columns" **NEW LINE: needs fact-check** (source: parquet.apache.org/docs/overview, research.md "readers fetch only needed columns"; if that page doesn't state it, cut the chip and keep the dim-only visual), "Arrow: columnar in memory, built for compute" (#12) | 0.2 every chip arcs to its column slot: three solid colour blocks with brackets `order_id`, `customer`, `amount` (glide). 2.8 `read: [amount]`: amount block brightens and scales 1.15×, others dim to 30% with a cursor sweep. 4.2 strip lifts from the "on disk" lane to the "in memory" lane (swoosh). Counter 5→7. |
| s4-myth | (new; from s4-table's heading + research misconception) | **new** | 2.0 | **Callout** with `strike` | text "Iceberg replaces Parquet" (shown as the wrong claim), label "Myth". correction "Table formats sit on top of data files like Parquet" (factcheck narration note: supported). detail "Iceberg's spec allows Parquet, Avro or ORC files" **NEW LINE: needs fact-check** (source: Iceberg spec raw, `raw.githubusercontent.com/apache/iceberg/main/format/spec.md`) | 0.0 statement in large type. 0.5 red strike draws left to right (thud), text dims. 1.0 correction pops in green (ding), detail fades in under it. Colour flip from the blue/yellow strip to red/green. |
| s5-layer | s4-table + s5-diff | **change** (ListCard + Comparison → signature visual) | 6.5 | **FileLayer** | [0] "Table formats: metadata over data files" (#13). Region tags: "file format" on the tiles, "table format" on the layer (from #17, #18). Step chips: "Delta Lake: ACID transaction log" (#14) + note "Readers see a consistent snapshot" **NEW LINE: needs fact-check** (source: Delta PROTOCOL.md, both `github.com/delta-io/delta/blob/master/PROTOCOL.md` and the raw copy); "Iceberg: snapshots, schema evolution, time travel" (#15) + note "A commit swaps in a new snapshot atomically" **NEW LINE: needs fact-check** (source: `iceberg.apache.org/spec/`, "atomic swap commits"). Ghost label "S1 · time travel" (#15) | 0.2 layer drops onto tiles part-0, part-1 (thud), arrows draw (snapshot S1). 0.8 region tags pop. 1.6 Delta step: `_delta_log` stack in the layer gains "commit 1" (note). 3.4 Iceberg step: part-2.parquet slides up (pop). 4.0 all arrows switch to S1+part-2 in one frame (S2), layer flashes (ding). 4.8 S1 arrows stay as dashed ghosts with the label "S1 · time travel". Counter 8→9. |
| s6-hudi | s4-table (Hudi item) | **change** | 4.0 | **FileLayer** (continuation, same files) | [0] same title as s5 (continuation). Step chip "Hudi: upserts, deletes, incremental processing" (#16). File tags "update #2" and "insert #4" under the label "upsert" **NEW LINE: needs fact-check** (implies upsert = update existing key or insert new; source: `hudi.apache.org/docs/overview`; if it doesn't define upsert, the researcher adds Hudi's write-operations docs page to sources[]). Reader label "incremental run: only new changes" **NEW LINE: needs fact-check** (source: `hudi.apache.org/docs/overview`, "efficient incremental batch pipelines") | 0.0 opens in s5's end state. 0.3 Hudi chip. 0.9 small file "changes" slides in with two tags (pop ×2). 1.6 a reader glyph enters from the right; its arrow travels only to the new file (swoosh), older tiles dim. Counter 10/10 with a tick burst. |
| s7-cheatsheet | (new; series save frame) | **new** | 2.5 | **ListCard** (`stagger: false`, `sweep: true`) | title "All 10. Screenshot this." Items 1-10, each name + the checked v1 note (#5-#8, #10-#12, #14-#16). The factcheck note on "one screen" is now met: all 10 are on one card. | All 10 at once (denser >8 layout), then the highlight sweeps 1→10 (tick each), so the frame never freezes. |
| s8-end | s6-end | **keep + extend** | 2.5 | **EndCard** (`series`) | headline "Files store data. Tables track files." (#19). cta "Save this for your next interview" (#20). series chip "N Must-Know" | Standard EndCard build. The series chip marks this as the reel-list ending, not the shared ending used by every piece. |
| ~~s5-diff~~ | s5-diff | **cut** | | | Its two lines become the region tags in s5 and the annotated diagram on carousel slide 6. | |

Component sequence: FileLayer → StorageLayout ×2 → Callout → FileLayer ×2 → ListCard → EndCard. Max 2 in a row.
ListCard is used once.

**Look vs qu-001 / qu-002 / qu-004** (all four were: title on top, one centred component or card, same EndCard):
- The frame 0 cover is a diagram with the question, not a title building on an empty grid.
- s2-s3 use a full-width horizontal band, and colour is the message: interleaved stripes become solid blocks. No
  earlier piece uses colour this way.
- s4 is a large-type statement with a red strike: the first crossed-out wrong answer on the channel.
- s5-s6 are a vertical stack (layer on top, files below) that fills the empty lower 40% the panel flagged.
- s7 is a dense full-frame grid with a moving highlight. s8 has a series chip.
- The persistent `0/10 → 10/10` counter is the N Must-Know recurring element (qu-004 should adopt it too).

## Signature visual
**s5 at 4.0 s: the atomic snapshot swap.** A dashed "table format" layer sits over three Parquet tiles. All
pointer arrows jump from S1 to S2 in one frame, and S1 stays as a ghost labelled "time travel". It shows the
surprise (the table is files plus metadata), ACID (a commit lands all at once) and time travel in one image, and
it is the frame to screenshot. The library can't draw it today (FlowGraph has no timed steps and looks like
qu-004), so it needs **FileLayer** below. The row-vs-column re-sort in s3 is the second capability
(**StorageLayout**).

`needs_new_component`: FileLayer, StorageLayout (+ the small extensions listed below).

## Series fit
**N Must-Know** (reel-list + carousel). The recurring elements, set here for the series:
1. Frame 0 shows a contradiction with the counter pill at `0/N`.
2. The counter ticks with every item.
3. A dense "Screenshot this" card shows all N before the end.
4. EndCard with the "N Must-Know" series chip.

## Not-bland check
- **Obvious version:** a glossary of 10 names with one-liners, which is exactly v1. v2 runs one 3-row table
  through all 10, so every format is a visible change to the same data, not a new line of text.
- **The working-DE gotchas are on screen:** a column read skipping the other columns, the "Iceberg replaces Parquet"
  myth crossed out, an atomic snapshot swap, and an incremental reader that touches one file. ACID, upserts and
  incremental processing are now drawn, not just named.
- **Against qu-001/002/004:** a different opener (a diagram + question instead of a TitleCard or CodePanel), the
  first strike-through, the first colour-as-meaning strip, and a series-specific save card and end chip instead of
  the shared skeleton.

## Carousel v2 (7 slides; v1 had 6)
Lead with the carousel for reach-by-saves (viewer.md). The reel is the discovery hook that points to it.

| # | kind | content | change |
|---|---|---|---|
| 1 | cover | Keep: "Parquet is a file format.\nIceberg is not." / "10 must-know file & table formats, CSV to Iceberg" | keep |
| 2 | **diagram** | StorageLayout end state (rows + schema block). Title "Row-based files". Lines 1-4 (v1). Extra line "CSV gotcha: RFC 4180 is 'Informational', not a standard" **NEW LINE: needs fact-check** (source: `rfc-editor.org/rfc/rfc4180`) | change: diagram added |
| 3 | **diagram** | StorageLayout end state (columns, amount read, others dim). Title "Columnar + in-memory". Lines 5-7 (v1) + "SUM(amount) can skip the other columns" (NEW, as s3) | change |
| 4 | **diagram** | Callout strike end state: "Iceberg replaces Parquet" struck / correction / detail (as s4) | new |
| 5 | **diagram** | FileLayer after the S2 swap with the `_delta_log` entry and the Hudi file. Title "Table formats: metadata over data files". Lines 8-10 (v1) | change |
| 6 | **diagram** | **Fix for v1 slide 5.** FileLayer annotated: a leader line from a tile to "File format: how bytes sit in a file" (#17) and a leader line from the layer to "Table format: which files form the table" (#18). Title "File format vs table format". No lines. | rebuilt |
| 7 | takeaway | Keep: "Files store data. Tables track files." / "Save this for your next interview" | keep |

## Hand-off
- **scriptwriter:** rewrite script.md and `scenes[]` text for the 8 scenes above. Use only checked lines plus the
  NEW LINES marked here, each flagged for the fact-checker. The hook stays "Parquet is a file format. Iceberg is
  not." Remove "10 formats, 25 seconds" (the duration changes) and update `hook` / `hook_options`.
- **fact-checker:** the 8 NEW LINES above (6 reel + RFC 4180 carousel line + the s3 line reused on slide 3).
- **visual-director:** storyboard with the components below. Counter values per scene as in the beat map.
- **animator:** build the union list in "Capabilities needed".
- Status stays as is. This plan is for a v2 re-cut.

## Storyboard audit
Creative-director, 2026-10-22 12:41. Inputs: `engagement_stats.py` (28.2 s, 38 events, 80.9/min, longest gap 2.7 s
in s8, max 2 same component, 72 words), 22 fresh reel stills and a fresh carousel render from the current spec.json
(most stills in `viewer/sb/` are from 12:33-12:34, before the on_screen_text trim at 12:35; `sb/s1c.png` still shows
the removed "Iceberg ?" title line). Checked against `docs/build/storyboard-lessons.md` and the playbook.

**Pacing:** passes every limit (first motion 0.0 s, gap 2.7 s ≤ 3, 80.9/min ≥ 30, max 2 in a row, the longest scene
s5 is 6.4 s so interrupts stay inside 5-8 s). No pacing exceptions are granted. After fix M1 the total is about 29.7 s,
still ≤ 30.

**VD report item 1 (trimmed on_screen_text):** confirmed safe. All 36 fact-checked reel lines are still drawn. s2/s3
chips draw name and note as two lines ("CSV" / "plain-text rows, comma-separated"), with the same words and no colon,
and s7 repeats all ten verbatim. s1 "Iceberg ?" is drawn in the layer. The s4-s6 lines are drawn by props. The one
exception is visibility, not presence: the s4 detail line appears about 0.1 s before the cut (see M1).

**Payoff:** the end line "Files store data. Tables track files." is centred, large and held 2.7 s, so it works. The
snapshot swap (s5, 4.0 s) is **not** the biggest moment yet. It is a layer glow plus a 22 px note, smaller than the
title above it (lesson 1). **Frame 0:** hook complete, question, badge, counter and moving layer are all there, so it
works as a cover, but the bottom 30% is empty and the tiles are small (lesson 4). **Carousel alone:** the story reads
(cover → rows → columns → myth → layer → file vs table → takeaway), but slide 4's title contradicts the slide and
the slide 5 diagram can't be read.

| # | issue | scene | owner | fix | when |
|---|---|---|---|---|---|
| **M1** | Surprise not readable: s4 is 1.83 s on the timeline; correction lands at ~1.0 s, the detail line "Iceberg's spec allows Parquet, Avro or ORC files" is visible only ~0.1 s before the cut | s4-myth | visual-director | `duration_sec` 2.0 → 3.5 (correction held ≥ 2 s, detail ≥ 1.5 s). Nothing else changes; total ≈ 29.7 s | **must, before panel** |
| **M2** | Signature swap is not the biggest moment (lesson 1): a glow plus a 22 px note | s5-layer | animator + visual-director | Animator: add a FileLayer step `stamp` (centre stamp, same look as the Comparison/RowHighlight stamp, one `ding`). VD: at 4.0 s stamp "atomic metadata swap" (a fragment of the checked s5 line), held to 5.8 s, then the ghost step | **must** |
| **M3** | Accuracy implication: the `_delta_log` box stays inside the layer through the Iceberg and Hudi steps, so it reads as if Iceberg and Hudi keep a `_delta_log` (lesson 8) | s5, s6, carousel 5 | animator + visual-director | Animator: step field `log: null` fades the log box out (one cue). VD: set it on the s5 Iceberg step (3.4 s); s6 starts without the log; carousel slide 5 without the log | **must** |
| **M4** | Reader glyph overlaps "…since a given time" (VD #2); the label runs edge to edge in small yellow type | s6-hudi | animator | Put the glyph left of the label (or the label above the glyph), keep 16 px clear, wrap the label to 2 lines at ≥ 30 px | **must** |
| **M5** | Empty lower thirds and small diagrams (lesson 4, VD #3/#4/#5): frame 0/s1 bottom 30% empty; s5/s6 bottom 25-30% empty with 22 px notes; tile labels "part-0.parquet part-1.parquet" read as one string; s2/s3 strip chips small with the bottom third empty; carousel slide 5 diagram unreadable | s1, s2, s3, s5, s6, carousel 5 | animator + visual-director | Animator: `fit: "content"` on FileLayer and StorageLayout (scale to fill the anim zone; tiles about 1.5×, step-chip note ≥ 32 px, tile gap ≥ 28 px or labels wrap under each tile). VD: s1 tiles to ~60-75% of the frame height so the cover is full; carousel slide 5 = s6 end state (with the Hudi "changes" file, no log, no step chip) at full width, lines below | **must** |
| **M6** | Carousel slide 4 title "Iceberg vs Parquet" (VD's wording, VD #6) frames them as rivals, which is the myth the slide crosses out | carousel 4 | visual-director → fact-checker | Title "So what is Iceberg?" (echoes the reel's "So what is it?"; no claim). Fact-checker text-only check | **must** |
| S1 | Slide 2 lines are unnumbered while slides 3 and 5 are numbered 5-7 and 8-10, so 1-4 look missing | carousel 2 | visual-director | `start: 1` on lines 1-4; move "CSV gotcha: RFC 4180 is 'Informational', not a standard" to the slide `subtitle` (the scene kind renders it) | should |
| S2 | Slide 3 dims order_id/customer with nothing on the slide saying why (the SUM line was cut; lesson 6) | carousel 3 | visual-director | Drop the `read` step on slide 3; show the plain column blocks | should |
| S3 | "Myth" title plus the "MYTH" card label say the same word twice | s4 | visual-director | Remove the Callout `label` (keep the title as the colour-flip beat) | should |
| S4 | After the Arrow lift the "on disk" lane is empty, which suggests the file left disk | s3 | animator | Leave a dimmed copy of the blocks in the on-disk lane when `tier: memory` | should |
| S5 | "upsert" note floats above the layer, away from the update #2 / insert #4 tags; the "FILE FORMAT" region tag sits at the far left, away from the tiles | s5, s6 | animator | Anchor the note beside the tag stack; anchor the region tag to the tile row | should |
| S6 | Slide 6 leader line ends on the "part-0.parquet" text | carousel 6 | animator | Anchor the annotation at the tile's top-right corner | should |
| S7 | Stale stills in `viewer/sb/` (pre-trim); `carousel.urls` lists 6 slides for 7 | viewer/sb, spec | visual-director; renderer | VD: re-render `sb/` after fixes. Renderer: 7 urls at render | should (urls at render) |

Kept as is: s7 cheat sheet (dense, sweep moves, all 10 verbatim), s8 EndCard (payoff line centred, series chip). The
ending fades rather than cutting back to the hook, so the lesson 5 loop match does not apply. Re-run the stats and
stills after M1-M5, then go to the panel preview.

## Capabilities needed
Seven items. Two are new components, five are small extensions. All use brand tokens only (`partitionPalette`
for column colours, `semantic.*` for states), export `<name>Cues`, register in `index.ts` + schema + `types.ts`,
and add a demo scene. Everything must be a pure function of props + frame, so the carousel can render end states.

### 1. `StorageLayout` (new): row vs column byte layout
Shows how the same table's cells sit in a file: record by record or column by column.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `columns` | string[] | required | |
| `rows` | `Cell[][]` | required | Small (≤ 4 rows × ≤ 4 cols) |
| `title` | string | – | Mini table name, e.g. `"orders"` |
| `layout` | `"rows" \| "columns"` | `"rows"` | Initial strip order |
| `showTable` | boolean | `true` | Mini source table above the strip. At scene start the cells fly from it into the strip (motion from frame 0, done by 0.6 s). `false` = strip already built (continuations) |
| `tierLabels` | [string, string] | `["on disk", "in memory"]` | Lane labels, drawn only once a step uses `tier` |
| `steps` | `StorageStep[]` | `[]` | Cumulative, timed like other components (`at`, negative = applied silently before the scene) |

`StorageStep`: `{ at?, label?, note?, layout?, header?: string | null, read?: (string|number)[] | null, tier?: "disk" | "memory" }`
- **Strip:** one horizontal band across the anim zone, wrapping to 2 lines if needed. Each cell is a chip filled with
  `partitionPalette[columnIndex]` (alpha fill + solid border) showing the value (`null` → italic NULL). In `rows`
  order, thin dividers separate records. In `columns` order, brackets under each block show the column name.
- **`layout` change:** each chip travels on a short arc to its new slot, 30 ms stagger, about 0.6 s in total. One `glide` cue.
- **`header`:** a neutral block with this text (e.g. `"schema"`) slides into slot 0 and the chips shift right (`pop`). `null` removes it.
- **`read`:** chips of the listed columns stay full and scale 1.15×. All others dim to 30%. A cursor sweeps across the
  chips that are read (one `tick` per chip, deduped). In `rows` layout the cursor visibly has to skip across every
  record, which is the contrast with `columns`. `null` clears it.
- **`tier`:** two horizontal lanes appear and the strip translates to the named lane (`swoosh`).
- **`label` / `note`:** a chip above the strip (bold label, muted note) that crossfades per step, with `note` cues pitched by step index.
- Continuations: two consecutive scenes with equal `columns` + `rows` keep the strip in place (no fade, no whoosh), like DataTable.

### 2. `FileLayer` (new, signature): metadata layer over data files
Draws data files as dog-eared file tiles in a bottom row, and a table-format metadata layer above them with
pointer arrows to the files in the current snapshot.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `files` | `{id, label, sublabel?, stripes?: number, hidden?: boolean}[]` | required | `stripes` = vertical colour bands from `partitionPalette` (columnar hint, default 3, 0 = plain). `hidden` files appear via `addFiles`. Wrap to 2 rows when > 5 |
| `layer` | `{label, sublabel?}` | required | Dashed accent box spanning the file row |
| `layerAt` | number | `0.2` | Drop-in time. `0` = moving on frame 0, negative = already in place |
| `teaser` | boolean | `false` | Layer stops 70% of the way down, `?` after the label pulses, arrows only flicker as stubs (hook) |
| `snapshots` | `{id, label, files: string[]}[]` | `[]` | |
| `snapshot` | string | first snapshot | Drawn from the start (after `layerAt`) |
| `log` | `{title: string, entries?: string[]}` | – | Small stacked list inside the layer's right side (e.g. `_delta_log`) |
| `regionTags` | `{files?: string, layer?: string}` | – | Small persistent tags (e.g. "file format" / "table format") |
| `steps` | `FileLayerStep[]` | `[]` | Cumulative, timed |

`FileLayerStep`: `{ at?, label?, note?, addFiles?: string[], snapshot?: string, ghost?: {snapshot: string, label: string}, logEntry?: string, tagFiles?: {id, text}[], dimFiles?: string[] | null, reader?: {label, files: string[]} | null, annotations?: {target: "layer" | fileId, text, side?: "left"|"right"}[], focus?: "layer" | "files" | null }`
- **Arrows:** from the layer's bottom edge to each file in the current snapshot. They draw in over 0.3 s (`swoosh`)
  with optional travelling dots, as in FlowGraph.
- **`snapshot` change = atomic swap:** every arrow switches to the new file set **in one frame**, the layer flashes
  once, and the snapshot label chip updates (`ding`). No staggering: the simultaneity is the point.
- **`ghost`:** the named old snapshot's arrows stay as dashed, 40%-opacity lines with a label (e.g. "S1 · time travel").
- **`addFiles`:** the tile slides up from below into its slot (`pop`). **`logEntry`:** pushes an entry onto `log` (`note`).
- **`tagFiles`:** small chips under a tile (`pop` each). **`dimFiles`:** dims tiles to 30%.
- **`reader`:** a reader glyph with a label enters from the right edge, and an arrow travels only to the listed files
  (`swoosh`). Non-listed files dim.
- **`annotations`:** leader-line callouts from the target to a text box (`sparkle`), used for the carousel diagram.
- **`focus`:** 0.5 s ease to 1.15× zoom centred on that region.
- `label` / `note` chip at the top of the component (as in StorageLayout).
- Continuation rule: equal `files` + `layer` across consecutive scenes = no fade, no whoosh, and the next scene opens in the previous end state (use negative `at`).

### 3. `Callout` extension: `strike` (crossed-out wrong answer)
`strike?: { at?: number (default 0.5), correction?: string, detail?: string }`. When set:
- `text` renders large (heading font, 1.4× normal).
- At `at`, a `semantic.noMatch` line draws left to right through the text over 0.35 s (`thud`), and the text dims to 50%.
- 0.5 s later `correction` pops in below in `semantic.match` (`ding`), with `detail` as a muted line under it.
- The default `label` becomes "Myth".

### 4. Reserved scene prop `counter` (engine, `FromSpec`)
`counter?: { value: number, total: number, steps?: {at: number, value: number}[] }`
- Drawn as a pill top-left inside the safe area (opposite the watermark), "value/total", in heading font with an accent number.
- When `steps` fire, the number counts up with a `tick` and a 1.1× bump.
- It persists without fading across consecutive scenes that set `counter`, and it is never drawn on full-frame `EndCard`.
- Stripped from the component's props like `codeHighlight`. It is drawn on frame 0 when the opening scene has it.

### 5. `ListCard` extension: `sweep`
`sweep?: boolean` (default false). Once all items are visible (immediately with `stagger: false`), the `activeIndex`
highlight walks items 1→N evenly over the remaining scene time minus a 0.4 s hold (`tick` each, deduped), then
settles on `activeIndex` if set, otherwise none. This keeps dense cheat-sheet cards from freezing.

### 6. `EndCard` extension: `series`
`series?: string`: an accent-outline chip above the headline (e.g. "N Must-Know"), so each series has its own ending.

### 7. Carousel `diagram` slide kind (schema + `compositions/Carousel.tsx`)
Schema: `kind` gains `"diagram"`, plus `component` (component enum), `props` (object), `duration_sec?` (number,
default 6) and `at?` (number seconds, or `"end"`, default `"end"`). Existing `title`, `subtitle`, `lines` (≤ 5 when a diagram is present) and `start` still apply.
- Renders the component as a still: wrapped in the same scene context `FromSpec` uses (box = slide width minus
  margins × about 55% of the height, shrinking as `lines` grow), at frame `at × fps`, or the last frame for `"end"`.
- Layout: title on top, diagram in the middle, numbered `lines` below (same `Line` style as list slides).
- Sound cues are ignored.
