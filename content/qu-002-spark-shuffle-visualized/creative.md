# qu-002 creative: v2 concept and rework plan

Inputs: `viewer.md` (Final watch, VIEWER: FAIL, 5.3/10), `spec.json`, `script.md`, `research.md`,
`factcheck.md`, `docs/creative-playbook.md`, `video/src/components/README.md`, the panel contact
sheets in `viewer/`. No earlier `creative.md` exists for any piece. v1 is approved and posts as is;
this is the plan for a v2 re-script and re-render. Status is not changed.

## The surprise
**A shuffle isn't rows flying between machines. Map tasks sort their rows by target and write them
to a file. Reduce tasks then pull their blocks from those files, often over the network.**
Sources: RDD guide (map output "sorted based on the target partition and written to a single file";
reduce tasks "read the relevant sorted blocks"; intermediate files on disk), SBFI (local blocks are
read without a remote fetch, hence "often").
Most people picture one move. There are two halves, and v1 blurred them by moving the rows twice
(s4 and s5). The Working DE called this out: "map writes, reduce pulls" is the one thing that
matters.

Second beat, for the "check the shuffle" payoff: **in Spark SQL the shuffle targets 200 partitions by
default** (`spark.sql.shuffle.partitions`, TUNE). Our 3 keys fill at most 3 of them, and AQE
(on by default) merges the small ones. That gives the Working DE something real to check tomorrow.

## Angle / format twist
**Interview question with a guess freeze** ("Interview Q in 30 s" series). The previous
reel-animated, qu-001, was a contradiction/myth-bust ("You write SELECT first…"), so this angle
doesn't repeat it. The question has a twist answer: "Who moves the rows?" The answer is both, in
two halves: map writes, reduce pulls.

### Why not the Exchange beat the panel suggested
The panel asked for "check the shuffle" to be paid off with the Exchange operator in the physical
plan. **It is not supported by `sources[]`.** research.md lists "explain() output showing Exchange"
under *manual check needed*, and no source covers it. It is **not in v2**. The sourced payoff is
the 200-partition default (s6 below). If Dew wants Exchange later, the researcher has to add the
Spark SQL EXPLAIN reference page first and the fact-checker has to verify real `explain()` output.
That would make a good "Debug this: read the plan" reel of its own.

## Hooks (ranked)
| # | Hook (≤ 10 words) | First frame (frame 0 = cover) | Pays off at |
|---|---|---|---|
| **1 (use)** | **Interview Q: who moves the rows in a shuffle?** | Full-bleed PartitionGrid: P0–P2 with 9 chips already drawn. The 3 A chips pulse in accent and every chip jitters from frame 1. "INTERVIEW Q" badge top-left, the question as a large lower third. No empty frame. | 6 s (map half), 16 s (reduce half, "Both") |
| 2 | Map writes. Reduce pulls. Watch a Spark shuffle. | P0's three chips already stacked inside a "map output file" outline, one A chip mid-flight toward R0. | 6–17 s |
| 3 | Spark SQL: 3 keys, 200 shuffle partitions. By default. | Pulled-back grid: 200 thin columns, 3 coloured, counter reading "N = 200". **NEW LINE: needs fact-check** (TUNE + PHYS). | 26 s, late, so ranked last |

Hook 1 wins. It is a question, it's concrete, and it's answered twice inside 17 s. It also opens the
recurring series beat. It makes no claim, so there's nothing to overstate.

## Beat map (39 s, 8 scenes)
| t (s) | scene | beat | pattern interrupt |
|---|---|---|---|
| 0.0–3.0 | s1 | **Hook.** Scattered chips jitter; A, then B, then C pulse; a dashed "must meet" line threads each key | frame 0 is in motion |
| 3.0–6.0 | s1 | **Tension.** "Pause and guess" freeze: dim grid, options "Map tasks?" / "Reduce tasks?", 3-2-1 ring | 3.0 freeze + countdown |
| 6.0–11.0 | s2 | **Reveal, half 1.** Map tasks tag rows in place, sort by target, snap into one file per task. Stamp "Map writes ✓". SQL panel slides in | 6.0 stamp + code panel; 8.6 camera push-in |
| 11.0–17.0 | s3 | **Reveal, half 2.** FlowGraph: the reducers pull A, then B, then C chips along edges, one key at a time (the others dim). Stamp "Both." | 11.0 new component + focus dim |
| 17.0–21.0 | s4 | **Payoff.** Result table A 21 / B 32 / C 23, with the SQL panel above it stepping SUM → ORDER BY | 17.0 layout flip (code on top) |
| 21.0–26.0 | s5 | **Cost.** Same graph comes back in warning tone: disk, serialization and network badges light up; a spill block drops to disk, "+ GC" | 21.0 colour flip |
| 26.0–31.0 | s6 | **Check this.** Camera pulls back from 3 columns to 200; counter 3 → 200; 3 coloured among 197 empty; AQE merges the small ones (illustrative) | 26.0 zoom-out + counter |
| 31.0–35.0 | s7 | **Fix.** Broadcast: the small table copies to 3 executors, the big side stays put (badge) | 31.0 fan-out |
| 35.0–39.0 | s8 | **Loop.** "Map writes. Reduce pulls." Chips rewind to the s1 layout, so the last frame matches frame 0 | 35.0 rewind |

Interrupts land every 3–6 s (limit 5–8 s). Planned event gaps are ≤ 1.5 s everywhere (limit 3 s).
Roughly 80+ events, so well above 30/min. Component runs: PG, PG, FG, DT, FG, PG, FG, PG, so never
more than 2 in a row (v1 had 3). No TitleCard, no EndCard.

**Exception note (for the panel):** the 3.0–6.0 s guess freeze is deliberate, and it isn't static.
The countdown ring sweeps continuously and ticks once a second, and the grid keeps jittering
underneath. It should pass the static (≤ 2.5 s) and gap (≤ 3 s) limits. If the render stats still
flag it, this is the recorded reason.

## Scene-by-scene rework (v1 → v2)
| v1 scene | decision | v2 scene |
|---|---|---|
| s1-hook (TitleCard) | **cut**: TitleCard opener, empty frame 0, blank flash at 3.0 s | replaced by v2 s1 |
| s2-define (random hops) | **cut**: the hops weren't by key, so the picture didn't match the definition | the definition moves to s8's supporting line |
| s3-setup (still 3.8 s) | **change**: merged into the v2 s1 hook; reading time gets key pulses | v2 s1 |
| s4-map (rows move, labels overlap) | **change**: rows stay put, get tagged, sort and become a file. No crossing, so no overlap | v2 s2 |
| s5-reduce (9 crossing edges) | **change**: payload chips instead of dots, one key at a time with focus | v2 s3 |
| s6-result | **keep**: the panel's most trusted moment. New code-on-top layout and a timed highlight | v2 s4 |
| s7-cost (frozen Callout 4 s) | **change**: badges and a spill on the s3 graph, as originally storyboarded | v2 s5 |
| s8-fix (ListCard) | **change**: AQE-coalesce moves to s6; broadcast animated; skew-split moves to caption only | v2 s7 |
| s9-end (shared EndCard) | **cut**: replaced by a takeaway line and a rewind loop | v2 s8 |
| — | **new**: the sourced "check the shuffle" payoff | v2 s6 |

### s1-hook-guess · 6 s · PartitionGrid · layout `fullBleed` · badge "INTERVIEW Q"
- on_screen_text: `["Interview Q: who moves the rows in a shuffle?", "GROUP BY customer_id"]`
  (line 2 is approved text from v1 s3). Grid caption: "9 orders, 3 partitions" (approved).
- Moves: frame 0 shows the grid fully drawn and the hook as a lower third. Jitter starts at 0.1. A chips
  pulse at 0.4, B at 1.1, C at 1.8. Dashed "must meet" links thread the A chips at 2.3 (the caption
  switches to "All A rows must meet", approved). At 3.0 the `guess` overlay dims the grid to 40%
  and shows "Pause and guess", "Map tasks?", "Reduce tasks?" with the ring counting 3, 2, 1 (ticks at
  3.0/4.0/5.0) and a pop at 5.9.
- Fixes: the TitleCard opener, the empty frame 0, the blank flash at 3.0 (no cut at 3.0, it's one scene), the
  v1 s3 still stretch, and three grids in a row.

### s2-map · 5 s · PartitionGrid (continuation of s1) · code_block 0 · layout standard
- on_screen_text: `["Map side: route rows by key", "Each map task sorts rows by target, writes one file"]`.
  Line 2 is **NEW LINE: needs fact-check**. It promotes the approved v1 s4 narration to on-screen text.
  Source: RDD (`rdd-programming-guide.html#shuffle-operations`, "sorted based on the target partition
  and written to a single file").
- Grid caption: "target = hash(key) mod N" (approved), then "Illustrative: A→R0, B→R1, C→R2" (approved).
- Moves: **no row leaves its column.** 0.3–2.3: each chip in turn gets a "→R0/R1/R2" badge and
  recolours to its destination colour (9 ticks). 2.6: chips re-sort inside each column by target
  (glide). 3.1: an outline snaps around each column's stack, labelled "map output" (approved v1 sublabel,
  3 snaps). 3.6: camera pushes in 1.15× on P0's file, then eases back by 4.6. 4.0: stamp
  "Map writes ✓" over the "Map tasks?" option. SQL panel: line 3 (GROUP BY) active.
- Fixes: rows moving twice, the overlapping "B·20A·7" garble (nothing crosses here), and the P→R relabel
  confusion (P columns stay P; R only exists as a coloured target badge).

### s3-reduce · 6 s · FlowGraph
- on_screen_text: `["Reduce side: fetch your blocks", "Each task pulls its blocks from the map outputs", "Often over the network"]` (all approved).
- Nodes: P0–P2 on the left with `icon: "file"`, sublabel "map output". R0–R2 on the right, sublabels
  "pulls A/B/C" (approved).
- Moves: 0.4 focus R0 (everything else dims to 25%): chips "A·10", "A·7", "A·4" travel P0/P1/P2 → R0
  (3 swooshes, about 0.45 s apart) and stack inside R0. 2.0 focus R1: the B chips. 3.6 focus R2: the C chips.
  4.9 clear the focus, all 9 edges glow once. 5.2 stamp "Both." over the "Reduce tasks?" option.
- **NEW LINE: needs fact-check:** the stamp text "Both." as the answer to "who moves the rows?"
  Source: RDD (map tasks organise and write; reduce tasks read the relevant blocks).
- Fixes: the unreadable 9 crossing edges ("which dot is which key?"). Chips carry their labels and
  only one key moves at a time.

### s4-result · 4 s · DataTable · code_block 0 · layout `codeTop`
- on_screen_text: `["Now each key is in one place", "A = 21 · B = 32 · C = 23"]` (approved).
- Moves: the code panel sits **above** the table (new layout). Rows A/B/C tick in at 0.3/0.6/0.9, the code
  steps "SUM per key" at 1.2 and "ORDER BY" at 2.4, and the `total` column pulses at 3.2. Verified
  output (DuckDB, factcheck.md).

### s5-cost · 5 s · FlowGraph (continuation of s3's nodes; edges drawn, no dots)
- on_screen_text: `["Why it's expensive:", "disk I/O + serialization + network I/O", "Spills add more disk and GC"]` (approved).
  Supporting lines reveal with `lineAt: [0.8, 3.2]` so each one arrives with its picture.
- Moves: the scene opens in warning tone. 0.5 "disk I/O" badge on each P file node (buzz). 1.4
  "serialization" badge on the edge midpoints. 2.3 "network I/O" badge on the edges. 3.0 a disk node
  "spill" fades in under R0 and a block drops from R0 into it (thud). 3.8 "+ GC" badge on R0.
- Fixes: the frozen 4 s Callout. This is the motion the v1 storyboard promised and never shipped.

### s6-check-200 · 5 s · PartitionGrid · layout `fullBleed` · **signature visual**
- on_screen_text: `["What to check: shuffle partitions", "Spark SQL default: 200", "AQE merges small shuffle partitions"]`.
  Lines 1–2 are **NEW LINE: needs fact-check**. Source: TUNE (`sql-performance-tuning.html`,
  `spark.sql.shuffle.partitions` default 200, "number of partitions to use when shuffling data for joins
  or aggregations"). Line 3 is approved (v1 s8); TUNE says AQE is on by default.
- Grid captions: "Our example: N = 3", then "3 keys fill at most 3", then "Illustrative".
  "3 keys fill at most 3" is **NEW LINE: needs fact-check**. Source: PHYS (`partitioning.scala`,
  rows with equal key values go to the same partition, so 3 distinct keys hit ≤ 3 partitions).
- Moves: it opens on R0–R2 holding the grouped A/B/C chips (the end state of the reduce). At 1.0 the camera pulls
  back: columns thin out and multiply to 200, and a counter ticks "N = 3 → 200". The 3 filled columns land
  at scattered, illustrative slots and the chips shrink to dots. At 2.6 the empty columns flash muted.
  At 3.4 the AQE coalesce runs: runs of empty neighbours collapse into a few wide columns (snap). No count
  is shown for the merged result, because the docs don't give one for this case.
- Why it's the signature: 3 bright columns in a field of 200 grey ones is a frame people screenshot, and
  it's the "check this" line the Working DE wanted.

### s7-broadcast · 4 s · FlowGraph
- on_screen_text: `["Small side? Broadcast it (auto ≤ 10 MB by default)", "Big side stays put"]`.
  Line 1 is approved. Line 2 is **NEW LINE: needs fact-check** (on-screen promotion of the approved v1
  s8 beat). Sources: TUNE (`sql-performance-tuning.html`, broadcast to all worker nodes; threshold) and
  JOINS (`joins.scala`, size check). research.md's hook check also says broadcast avoids shuffling the
  large side.
- Nodes: "small table" (`icon: "table"`) top centre; "executor 1/2/3" across the bottom, each holding a
  big-table chip.
- Moves: 0.4 / 0.85 / 1.3 copy chips fan out from the small table to each executor (3 swooshes).
  2.0 "stays put" badge on every big-table chip (ding). 2.8 the "≤ 10 MB" badge pops on the small table.
- Cut: "AQE splits skewed join partitions" stays in the caption only (approved text) to keep the scene
  readable.

### s8-loop · 4 s · PartitionGrid · layout standard · transition `cut` into the loop
- on_screen_text: `["Map writes. Reduce pulls.", "Shuffle = rows regrouped across partitions", "Save this for your next interview"]`.
  Line 1 is **NEW LINE: needs fact-check**. Source: RDD (map output written to a file; reduce
  tasks read their blocks). Lines 2–3 are approved (v1 s9).
- Moves: it opens on the R0–R2 grouped layout. At 0.3 the headers flip R → P (`relabelAt`). From 0.6 to 3.3
  the 6 chips that change partition rewind to their s1 slots on separated arcs (maxInFlight 2). At 3.5 the A
  chips pulse, matching s1's opening state, so the reel loops seamlessly.
- Fixes: the shared EndCard and the missing rewatch pull.

## Signature visual
**s6, "3 of 200":** the camera pulls back from our 3-partition toy to Spark SQL's default 200
shuffle partitions, with 3 lit columns among 197 empty ones, and AQE folds the empties together. It
needs the PartitionGrid `expand` + `coalesce` extensions (below). The library can't draw it today.

## Series fit
**Interview Q in 30 s.** Recurring elements: the "INTERVIEW Q" badge on frame 0, the question as a full-
bleed lower third, the 3-second guess freeze with a countdown ring, and answer stamps on the guessed
options. This is the series' first piece, so these props become its template.

## Not-bland check
- **Not the obvious version:** the obvious shuffle reel says "data moves across the network" and shows
  arrows. v2 splits the move into its two real halves (rows stay put and become files, then reducers
  pull) and asks the viewer to guess first.
- **Gives the working engineer something to check:** the 200-partition default plus AQE is a concrete
  setting to check tomorrow, sourced, and it replaces the generic fixes list.
- **Doesn't look like qu-001/003/004:** no TitleCard open, no EndCard close, two full-bleed scenes, one
  code-on-top layout, a camera push-in and a pull-back, a colour flip, and a rewind loop. v1 and the
  other three all use title-top / animation-middle / code-bottom with a TitleCard and the same EndCard.

## Routing
- scriptwriter: rewrite `scenes[]` text and `script.md` to the v2 table above. Keep every approved line
  verbatim; send the NEW LINES below to the fact-checker.
- fact-checker: verify the 6 NEW LINES against the named sources (no new sources needed).
- animator: build `## Capabilities needed` first; visual-director storyboards against it.
- composer: re-score for 39 s (the drift bed at 60 BPM still fits; the guess ticks should land on beats).

### NEW LINES needing fact-check
| scene | line | source in `sources[]` |
|---|---|---|
| s2 | Each map task sorts rows by target, writes one file | RDD shuffle-operations (map output sorted by target partition, single file) |
| s3 | Both. (answer stamp to "who moves the rows?") | RDD shuffle-operations (map organises/writes; reduce reads blocks) |
| s6 | What to check: shuffle partitions / Spark SQL default: 200 | TUNE `spark.sql.shuffle.partitions` default 200 |
| s6 | 3 keys fill at most 3 | PHYS `HashPartitioning` (equal keys → same partition) |
| s7 | Big side stays put | TUNE broadcast (to all worker nodes) + JOINS; research hook check |
| s8 | Map writes. Reduce pulls. | RDD shuffle-operations |
| (hook 3, only if used) | Spark SQL: 3 keys, 200 shuffle partitions. By default. | TUNE + PHYS |

## Capabilities needed
Each one extends an existing component where possible. All colours come from `brand.json` tokens
(partition colours from `partitionPalette`, empty/dim from `textMuted`/surface, warning from
`semantic.noMatch`). Each one gets a `*Cues` entry and a demo scene, per the README.

### 1. PartitionGrid extensions
| prop | type | behaviour | sfx |
|---|---|---|---|
| `items[].key` | string | Group key (e.g. "A"); used by `pulse`, `links` | – |
| `idle` | `"none" \| "jitter"` (default `none`) | Deterministic per-item jitter (±3 px, ~1.5 Hz, seeded by item index) whenever an item isn't moving, from frame 1 | – |
| `pulse` | `{key: string, at: number, until?: number}[]` | Accent ring pulse (scale 1→1.08, glow) on items with that key | `pop` at start |
| `links` | `{key: string, at: number}[]` | Dashed connector drawn through all items of the key over 0.4 s, stays until the scene ends | `tick` |
| `tag` | `{targets: string[], start?: number, span?: number, sortAt?: number, fileAt?: number, fileLabel?: string}` | **Tag-in-place mode:** items never leave their column. Staggered over `span`, each item gets a badge `→targets[item.to]` and recolours to `partitionPalette[item.to]`. At `sortAt` items re-order inside their column by `to` (silent slide). At `fileAt` a rounded outline snaps around each column's stack, labelled `fileLabel` (default "map output") | `tick` per tag, `glide` on sort, `snap` per file |
| `relabelAt` + `relabelTo` | number + string[] | Column headers flip (0.3 s vertical flip) to the new labels | `click` |
| `expand` | `{at: number, total: number, slots: number[], counterLabel?: string, dur?: number}` | Camera pull-back: columns thin and multiply to `total` (200 must fit portrait at ≥ 3 px each). The existing columns move to the indices in `slots`, chips shrink to dots in their colour, the empty columns draw muted. A counter chip `"{counterLabel} {n}"` ticks from the original count to `total` over `dur` (default 1.2 s) | one `glide`; counter is visual only |
| `coalesce` | `{at: number, groups: [number, number][]}` | Each inclusive index range merges into one wider column (0.5 s ease). The ranges are explicit, not computed, and labelled illustrative by the caption | `snap` |
| crossing motion (fix) | `maxInFlight?: number` (default 2) | Crossing items travel on arcs with per-item lane offsets. Landing slots are computed up front. No two in-flight chip boxes may intersect on any frame: stagger is at least travel time / `maxInFlight`. In-flight chips get a background-colour outline. This fixes the v1 "B·20A·7" garble | `swoosh` (existing) |
| continuation | – | Two consecutive PartitionGrid scenes with equal `partitions` and `items` (labels and `from`) form a continuation: no fade, no whoosh, end state carried over (like DataTable today) | – |
| layout fix | – | Columns size to their content, not the full anim-zone height (v1 left about 60% of each column empty) | – |

### 2. FlowGraph extensions
| prop | type | behaviour | sfx |
|---|---|---|---|
| `nodes[].icon` | `"file" \| "disk" \| "table" \| "task"` | Small stroke glyph left of the label, brand stroke colour | – |
| `edges[].payload` | string[] | Labelled chips travel the edge instead of dots, one after another, coloured by `colorIndex`. On arrival they stack inside the target node (the node grows to fit up to 3 chips) | `swoosh` per chip, gap-respecting |
| `edges[].at` | number | Start time for that edge's draw/payload (overrides the even spread) | – |
| `focus` | `{at: number, nodes: string[] \| null}[]` | Nodes not listed, and edges not touching a listed node, fade to 25% over 0.25 s; `null` clears | `click` |
| `tone` | `"default" \| "warning"` | Whole-graph tint: edge and node strokes switch to `semantic.noMatch` (the colour flip) | – |
| `badges` | `{target: string, text: string, tone?: SemanticState \| "warning", at: number}[]` | `target` = node id or `"edge:<i>"` (pinned at the edge midpoint). The chip pops in and stays | `pop`; `buzz` for warning |
| `drops` | `{from: string, to: string, label: string, at: number}[]` | A block falls from `from` to `to` (gravity ease, 0.5 s, small bounce). `to` can be a node that fades in at `at` | `thud` |
| continuation | – | Consecutive FlowGraphs with equal `nodes` (ids + positions) form a continuation: no re-reveal, edges stay drawn | – |

### 3. Scene overlays (reserved props in `FromSpec`, usable over any non-full-frame component)
| prop | type | behaviour | sfx |
|---|---|---|---|
| `guess` | `{at: number, seconds?: number (3), prompt?: string ("Pause and guess"), options: string[]}` | Dims the component to 40% (it keeps animating underneath). Prompt plus option chips are centred in the anim zone. A ring sweeps continuously and the numerals count down once a second. At the end the options shrink into a **guess bar** at the top of the anim zone that persists into later scenes until a scene sets `guess: null` | `tick` per second, `pop` at end |
| `stamp` | `{text: string, tone?: "match" \| "noMatch" \| "active", at: number, option?: number, strike?: boolean}` | A stamp slams in (scale 1.3→1, 0.2 s, slight rotation). With `option`, it lands on that guess-bar chip. `strike: true` draws a line through the option instead (the playbook's crossed-out wrong answer) | `ding` (match) / `thud` (noMatch) |
| `camera` | `{at: number, to: {x: number, y: number, scale: number}, dur?: number}[]` | Pan/zoom of the anim zone (x,y = focus centre 0..1, scale 1–1.5, ease in-out, default 0.6 s); `scale: 1` returns | – |
| `layout` | `"standard" \| "codeTop" \| "fullBleed"` | `codeTop`: the code panel goes above the anim zone. `fullBleed`: the title zone collapses, the component fills the safe area, `on_screen_text[0]` draws as a large lower third over the bottom of the anim zone, and the other lines draw as caption chips under it. All are drawn on frame 0 when it's the opening scene | – |
| `lineAt` | number[] | Reveal time (s) for each supporting line `on_screen_text[1..]` (default: all at the start) | `pop` |
| `badge` | string | Series chip top-left in the title zone (or top-left of the frame in `fullBleed`). It's drawn on frame 0 | – |

### 4. Engine: transitions and loop
- **No blank frames between scenes:** a whoosh transition overlaps outgoing and incoming scenes by ≥ 6
  frames (crossfade), never fading through the empty background. `engagement_stats` should flag any frame
  whose anim zone is empty after 0.0 s. This fixes the 3.0 s flash and the s4/s5 fade-ins from empty
  visible in the v1 contact sheets.
- **Loop end:** `transition: "cut"` on the last scene skips the end fade. The piece may end without an
  EndCard. The handle stays visible via the watermark.

Most of this is reusable across pieces: `guess`, `stamp` (+ `strike`), `camera`, `layout`, `lineAt`,
`badge`, FlowGraph `payload/focus/badges/drops` and the PartitionGrid continuation. The
piece-specific ones are PartitionGrid `tag`, `expand` and `coalesce`, and they still fit any partitioning
story (Kafka keys in qu-005, for example).

## Storyboard audit
2026-10-22, v2 storyboard (visual-director 12:16). Evidence: `engagement_stats.py` (39 s, 72 events = 110.8/min,
longest gap 2.5 s at 0:27 in s6, max same-component run 2, 3 kinds, 125 words), stills in `viewer/sb/`, plus extra
frames 12, 50, 505, 515, 755, 840, 860, 899, 1045 and 1168 rendered from this spec.

**Pacing vs playbook:** first motion 0 s (jitter; first event 0.4 s) passes. Longest gap 2.5 s passes (limit 3 s).
110.8 events/min passes (min 30). Same-component run 2 passes. Interrupts every 3–6 s pass. The s1 3.0–6.0 s guess freeze
is the recorded exception above (the ring sweeps and ticks, so it's never static).
**Hook frame:** it matches the plan (INTERVIEW Q badge, 9 chips on frame 0, question as the lower third, GROUP BY chip)
with one exception: the grid sits low, the top ~600 px are empty and the lower-third scrim dims the bottom chip
row (C·5, C·12, A·4) on the cover. See M2.
**Signature (3 → 200):** it landed. Counter 3 → 196 → 200, three lit columns among the grey (frame 840/860). Two
problems: the band is only ~300 px tall (M2), and after the AQE merge the four merged empty columns draw as big
accent-outlined boxes, so the end frame reads as "4 big partitions" with the 3 data columns reduced to slivers (M3).

### Workarounds reported by the visual-director: rulings
| # | workaround | ruling |
|---|---|---|
| 1 | s1 dormant `tag` (start 60 s) + `startAt` 1.0 | **Accept.** Nothing crosses, frame 0 is built, and the 9 dormant tag ticks fall past the scene end and are dropped (`FromSpec` filters cues to `0 ≤ frame < d`). Pulse/link times are in component time (+1.0), so they land at 0.4/1.1/1.8/2.3 s as planned |
| 2 | s6 "empty columns flash" dropped | **Replace, don't drop:** pulse the 3 lit keys instead (M3). Pointing at the 3 is a better beat than flashing the 197, and it fills the 2.5 s gap at 0:27 |
| 3 | s6 captions merged ("3 keys fill at most 3 · Illustrative") | **Accept.** Both texts are approved, "Illustrative" stays on screen through the merge |
| 4 | s4 RowHighlight instead of DataTable | **Accept.** It adds the row tick-ins and cell pulses the plan asked for, and it's the only non-PG/FG scene, so it adds variety |
| 5 | s5 spill from R2, not R0 | **Accept.** R2 is the bottom node, so the disk drops straight down and no claim depends on which reducer spills. Fix the stale beat text (O5) |
| 6 | s5 R nodes empty (no travelling chips) | **Accept for the panel preview.** s4 sits between s3 and s5, so no one expects a continuation; the cost badges are the message. Optional polish in O2 |
| 7 | Badge on all 8 scenes | **Accept.** It's small and stays in the title zone, and keeping it on s8 makes the loop cut to frame 0 seamless. Dropping it mid-piece would add a pop-in for nothing |

### Issues
| # | issue | scene | owner | fix | when |
|---|---|---|---|---|---|
| M1 | The hook's answer, "Both.", is a ~25 px sticker on the bar chip, on screen for 0.8 s (stamp at 5.2 s of 6, then s4 clears the bar). The payoff of the hook is barely visible | s3 | visual-director | Retime: A edges 0.4/0.8/1.2; focus R1 + B edges 1.8/2.2/2.6; focus R2 + C edges 3.1/3.5/3.9; clear focus 4.3. `stamp` becomes a list: `{at: 4.4, option: 1, text: "Reduce pulls ✓", tone: "match"}` (approved s8 wording, same claim) and `{at: 4.5, text: "Both.", tone: "active"}` with no `option`, so it slams into the centre of the box, large, and holds 1.5 s | **before panel** |
| M2 | `fullBleed` centres the component in the whole box behind the lower third: the grid sits low, the top ~35% of the frame is empty, and the lower-third scrim dims the bottom chip row on frame 0 (the cover). Same in s6: the 200-column band is ~300 px tall | s1, s6, (s8 after M4) | animator | In `fullBleed`, lay out the component in the area **above** the lower third (no scrim over it), and let PartitionGrid `fit: "content"` raise the 84 px chip cap to fill that area (expanded columns take the full height). Re-render frame 0 and frame 860 to confirm | **before panel** |
| M3 | Signature end state: the coalesced empty columns draw as accent-outlined boxes and dominate. The 3 data columns become slivers, so the frame reads as "4 partitions". The gap 1.0 → 3.4 s has no event (dropped flash) | s6 | animator + visual-director | Animator: coalesced columns draw muted (`textMuted` outline, surface fill, no accent), so the 3 partition-coloured columns stay the brightest thing on screen. Visual-director: add `pulse` A/B/C `{at: 2.6, until: 3.4}` (the replacement for the flash beat) | **before panel** |
| M4 | The loop doesn't loop: s8 is `standard` (title on top, grid at y≈800–1350, taller columns with empty space below), while frame 0 is `fullBleed` (grid at y≈820–1125, caption "9 orders, 3 partitions"). The cut from 1168 → 0 jumps the grid. Chip order and colours do already match | s8 | visual-director + animator | Visual-director: s8 `layout: "fullBleed"` (line 0 becomes the lower third, lines 1–2 caption chips), `afterLabel: "9 orders, 3 partitions"`. Animator: in `maxInFlight` mode the column height eases to the end-state slot count after the last landing, so the final frame equals a freshly drawn grid of the same items. Check: frames 1168 and 0 side by side, with the grid in the same place at the same size | **before panel** |
| O1 | The crossfade overlaps both title zones: at frame 515 "Reduce side…" and "Now each key…" print over each other, and the code panel sits over the graph (~6 frames) | s3→s4 (engine, every boxed cut) | animator | The title zone fades out over the first half of the overlap and in over the second; the anim zone keeps its crossfade | optional |
| O2 | Reducers are empty in the cost graph after we just watched them fill | s5 | visual-director | R0/R1/R2 `value`: "A·10 A·7 A·4" / "B·20 B·3 B·9" / "C·5 C·12 C·6" (existing approved chip labels) | optional |
| O3 | The numbers appear three times at once (subtitle, step-label chip "C = 23", table) | s4 | visual-director | Drop `label` from the three row steps; keep "total" on the cell-pulse step | optional |
| O4 | The "stays put" badge sits beside the "copy" chip, so it can read as "the copy stays put". exec 1/2 render nearly touching with the exec 3 edge threaded between them | s7 | visual-director | Put the three executors in one row (y 0.8, x 0.17/0.5/0.83) so the fan-out is symmetric, and target the badges at the sublabel side (or the node bottom) away from the copy chip. Verify with a still at 2.8 s | optional |
| O5 | Stale text in beats: s5 says spill/GC under R0 (it's R2); s6 still lists the 2.6 s flash | s5, s6 | visual-director | Update `beat` to match the props (and M3) | optional |
| O6 | "Interview Q" appears twice on the cover (badge + lower third) | s1 | scriptwriter | Leave it for this preview. If the panel flags the cover as wordy, the lower third becomes "Who moves the rows in a Spark shuffle?" (`hook` too; no claim changes) | optional |

**Repetition check:** PartitionGrid 4×, FlowGraph 3×, RowHighlight 1×, never 3 in a row. Layouts: 2 fullBleed (3 after M4),
1 codeTop, the rest standard, plus a warning-tone colour flip in s5. s3 and s5 being the same graph is the planned callback.
Nothing here repeats qu-001's opener beyond the shared series template (badge + guess freeze + stamps), which is intended.

Route M1–M4 before the audience-panel preview; the O items can ride along if cheap, or go after the panel.
