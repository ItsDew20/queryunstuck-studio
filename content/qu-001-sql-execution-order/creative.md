# qu-001 creative: v2 concept and rework plan

Creative director, 2026-10-22. Input: `viewer.md` § Final watch (VIEWER: FAIL, 5.7/10), spec.json, script.md,
research.md, factcheck.md, playbook, component README. v1 stays posted. This is the plan for a v2 cut, and for the
template that qu-002 to qu-004 copied.

## The surprise
**Ben's orders add up to 65, and `HAVING SUM(amount) > 50` still drops him.** WHERE runs before GROUP BY, so his 15
is gone before any group exists. HAVING only ever sees 50, and 50 > 50 is false. (research.md, "Note: without WHERE,
Ben = 65 would survive HAVING"; I re-ran it in DuckDB 1.5.6: without the WHERE, Asha 120, Chen 100, Ben 65 all pass.)
v1 already had this data and never used it. The logical order is the *answer*, not the topic.

Second surprise, for the Working DE: **`WHERE total > 50` fails even in DuckDB**, the engine that lets WHERE reuse
SELECT aliases. `total` is a SUM, and DuckDB answers "WHERE clause cannot contain aggregates!" (my run, DuckDB 1.5.6).

**Rejected panel line.** The panel suggested "WHERE can't see `total` in PostgreSQL/SQL Server. DuckDB and Snowflake
allow it." That is **false for this query**: DuckDB rejects it, because `total` is an aggregate. research.md also
marks Snowflake alias behaviour as UNVERIFIED. The line is not used, and neither is Snowflake.

## Angle / format twist
**Guess-the-output** in the **Interview Q in 30 s** series. v1 and qu-002 (the last reel-animated) were both
"X, visualized" walkthroughs, so this is a new angle. The 7-step walk stays, but it is told as one customer's path:
it has to explain the drop the viewer just guessed wrong.

## Hooks (ranked)
| # | hook (on screen) | words | first frame (frame 0 = feed cover) |
|---|---|---|---|
| 1 | **"Ben's orders total 65." / "Does HAVING SUM > 50 keep him?"** | 10 | Joined-rows table already drawn, Ben's 3 rows tinted active, a tally badge counting 0 → 65 from frame 0 ("20 + 30 + 15"), HAVING line 6 lit in the code panel, "INTERVIEW Q" badge top-left |
| 2 | "This query drops a customer with 65. Why?" | 8 | Same table; Ben's rows flash red, then the tally shows 65 |
| 3 | "WHERE total? Error. ORDER BY total? Fine." | 7 | Code panel: line 7 `total` ticks green, then a red strike draws on a ghost `WHERE total > 50` |

Use hook 1. It is a real question with a guessable answer, both cohorts stop for it, and the answer needs the whole
reel. The Working DE who "knows the order" guesses KEEP (65 > 50) and is wrong.

## Beat map (35.5 s)
| s | scene | role | interrupt |
|---|---|---|---|
| 0.0-3.0 | s1 hook: tally counts to 65, HAVING lit | hook | motion at frame 0 |
| 3.0-6.0 | s2 pause-and-guess 3-2-1, KEEP / DROP | tension | full-frame layout + colour flip (primary fill) |
| 6.0-9.0 | s3 "65" struck → "50", DROPPED stamp | reveal | crossed-out wrong answer |
| 9.0-12.0 | s4 query lines physically re-stack into logical order | why | full-frame code, lines move |
| 12.0-15.0 | s5 JOIN arrows + row counter | replay 1 | new component |
| 15.0-18.0 | s6 WHERE strikes 10 and 15; Ben tally 65 → 50 | replay 2 | count-down |
| 18.0-21.5 | s7 GROUP BY rows slide and merge, sums count up | replay 3 (signature) | merge motion |
| 21.5-24.5 | s8 HAVING gate sweeps; Ben's 50 bounces off "> 50" | payoff | gate sweep |
| 24.5-28.0 | s9 SELECT names total, ORDER BY swap, LIMIT 1 → Asha 120 | close the query | row swap |
| 28.0-33.0 | s10 same alias, two clauses (WHERE ✕ / ORDER BY ✓, engine-scoped) | DE payoff | split cards |
| 33.0-35.5 | s11 recap end card | one line to remember + CTA | new end layout |

Pattern interrupts land at 3, 6, 9, 12, 15, 18, 21.5, 24.5, 28 and 33 s, so none are more than 5 s apart. Max same
component in a row: 2 (s7-s8 GroupCollapse, a deliberate continuation). Planned events ≈ 50 (≈ 85/min). Every
scene has a cue at most 1.5 s before it ends.

**Deliberate exception (s2, 3.0-6.0 s):** a 3 s "pause and guess" freeze. The question and options stay put, but
the countdown ring drains on every frame and the numeral changes once a second, so the render is never static and
the gap between events is 1 s. If `engagement_stats.py` still flags it, this note is the recorded exception.

## Scene-by-scene rework
Data, code block 0 and verified numbers are unchanged unless marked. "Existing" = text already PASS in factcheck.md.

| v2 scene | v1 source | decision | on screen (text) | what moves |
|---|---|---|---|---|
| **s1-hook** 3.0 s, RowHighlight + code panel | s1 (CodePanel) | **change**: opens on data, not code | "Ben's orders total 65." / "Does HAVING SUM > 50 keep him?" **NEW LINE** | frame 0: table drawn (7 joined rows; v1 s4 data), Ben rows 2, 3, 6 active, `tally` counts 0 → 65 over 0.0-0.8 s with "20 + 30 + 15" under it; code panel line 6 active at 0.0, line 6 pulses at 1.8 s. Series badge "INTERVIEW Q" top-left |
| **s2-guess** 3.0 s, GuessTimer (full frame) | none | **new** | "Keep Ben or drop him?" / options KEEP · DROP, label "PAUSE AND GUESS" | countdown ring drains continuously, numeral 3 → 2 → 1 (tick each), options pulse alternately; `primary` fill, the only full-bleed colour block in the reel |
| **s3-answer** 3.0 s, StrikeSwap + code panel | none | **new** | "Dropped. HAVING never saw 65." **NEW LINE** / note "WHERE ran first: his 15 was gone. 50 > 50 is false." **NEW LINE** | "65" big at 0; red strike draws at 0.4 s (thud); "50" slides up in noMatch at 1.0 s; "DROPPED" stamp at 1.4 s; note at 1.8 s; code panel jumps to line 4 (WHERE) at 1.0 s, so the eye finds the culprit |
| **s4-order** 3.0 s, CodePanel (full) | s1 + s2 (Timeline) | **change**: v1 s2 Timeline **cut** (the order was shown twice); its job moves here | "Written order ≠ logical order" **NEW LINE** / "Logical order. The optimizer may reorder physically." (existing) | code drawn in written order at 0; at 0.4 s lines glide into logical order (FROM+JOIN together, then WHERE, GROUP BY, HAVING, SELECT moves furthest, ORDER BY, LIMIT); step badges 1-7 pop in order (note scale) to 2.4 s. Header note "logical order (not runnable)". Fallback if `reorder` isn't built: existing `steps` lighting 2-3, 4, 5, 6, 1, 7, 8 with notes "1".."7" |
| **s5-join** 3.0 s, JoinMatcher + code panel | s3 | **keep, faster** (4.5 → 3.0 s); the panel's favourite motion | "1. FROM + JOIN builds the rows" / "7 orders matched to 3 customers" (existing) | as v1: arrows draw per order, row counter 0 → 7. Visual-director: drop `country` from customers so the tables render larger (v1 rows were unreadable on a phone) |
| **s6-where** 3.0 s, RowHighlight + code panel | s4 | **change**: hold cut 3.8 s → ≤ 1.2 s; add tally | "2. WHERE drops rows first" **NEW LINE** (adds "first") / "amount >= 20: the 10 and 15 go" (existing) | strike 106 and 107 at 0.4 s (thud); Ben's tally re-counts 65 → 50 at 1.0 s with "15" struck in the formula **NEW LINE (badge "Ben 65 → 50")**; survivors pulse from 1.8 s |
| **s7-group-by** 3.5 s, GroupCollapse + code panel | s5 | **change**: the 7 → 3 jump becomes the signature merge | "3. GROUP BY collapses rows" / "Asha 120 · Ben 50 · Chen 90" (existing) | the 5 survivors slide into blocks by name (0.4 s), each block merges into one row and its sum counts up (50 + 70 → 120, 20 + 30 → 50, 90) 1.0-2.2 s, then settles (snap) at 2.4 s |
| **s8-having** 3.0 s, GroupCollapse (continuation) + code panel | s6 | **change**: no third identical table; a gate sweeps instead | "4. HAVING drops whole groups" / "SUM > 50: Ben (50) is out" (existing) | opens collapsed; accent gate bar "SUM > 50" sweeps down from 0.4 s; Asha ding, Ben bumps back and is struck (thud) at about 1.2 s, Chen ding; Ben fades and the stack closes up by 2.2 s |
| **s9-result** 3.5 s, RowHighlight + code panel | s7 + s8 | **merge** two scenes into one (8.5 s → 3.5 s) | "5-7. SELECT, ORDER BY, LIMIT 1" **NEW LINE** / "Result: Asha \| 120" (existing) | header renames to `total` at 0.4 s (code line 1), rows swap at 1.2 s (glide, line 7), Chen struck at 2.0 s and removed at 2.5 s (line 8) |
| **s10-alias** 5.0 s, Comparison + code panel | s7 line 3 | **change**: the half-answer "ORDER BY can use the alias" becomes the full contrast | title "Same alias. Two clauses." **NEW LINE**; left (noMatch) "WHERE total > 50" · "PostgreSQL, SQL Server: alias not visible" · "DuckDB: no aggregates in WHERE" **NEW LINES**; right (match) "ORDER BY total" · "SELECT already ran" **NEW LINE** (rewords existing "ORDER BY can use the alias") | left card slides in at 0.3 s, points tick in at 1.0 and 1.8 s, right card at 2.6 s, its point at 3.2 s; code panel line 4 at 0.4 s, line 7 at 2.6 s. Text-heavy: 24 words over 5 s, revealed in 5 pieces |
| **s11-end** 2.5 s, EndCard `variant: "recap"` | s9 | **change**: 4 s → 2.5 s, new layout, not the shared pill | headline "WHERE filters rows. HAVING filters groups." **NEW LINE** / CTA "Guessed DROP? Comment it." | headline pops at 0; 7 step chips light left → right 0.3-1.2 s with Ben's chip at HAVING turning red; CTA at 1.4 s; outro cue |

Length 35.5 s (v1 41 s). Words on screen ≈ 120, and no scene above 5 words/s.

## Signature visual
**The HAVING gate (s7 → s8).** Ben's two surviving rows merge into a single "Ben 50", the gate bar labelled
"SUM > 50" sweeps down, and Ben bounces off it by exactly zero. That is the screenshot: the boundary case that most
viewers just got wrong, with numbers that came from rows they watched merge. It needs `GroupCollapse` (new, below).
It is also the thumbnail frame (≈ 22.7 s).

## Series fit
**Interview Q in 30 s**, and this is its first episode. The recurring elements are: the "INTERVIEW Q" badge on frame
0, a concrete question with numbers, the 3 s `GuessTimer` at 3.0 s, and a StrikeSwap reveal at 6.0 s. Each later
episode keeps that opening beat and badge.

## Not-bland check
- The obvious version lists the 7 clauses. This one asks a question the order *answers*, and the viewer stakes a
  guess before seeing it. The list becomes evidence, not the content.
- The DE gets a fact they probably don't know: even DuckDB's alias-friendly WHERE can't use an aggregate alias. It is
  engine-scoped and was run, unlike the generic "can't use alias in WHERE" posts (including our own panel's
  suggested line, which was wrong).
- It doesn't look like qu-002 to qu-004 (TitleCard open, title/table/code template throughout, the same EndCard
  pill). It opens on live data, has a full-bleed guess freeze, moves the query lines, merges rows and ends on a recap
  strip.

## NEW LINES for the fact-checker
| scene | line | source in `sources[]` | how to verify |
|---|---|---|---|
| s1 | "Ben's orders total 65." | sources[7] (DuckDB local run); research.md worked-example note | `SELECT SUM(amount) FROM orders WHERE customer_id = 2` → 65 |
| s1 | "Does HAVING SUM > 50 keep him?" | code block 0, line 6 | question only; check it matches line 6 |
| s3 | "Dropped. HAVING never saw 65." / "WHERE ran first: his 15 was gone. 50 > 50 is false." | sources[1] (PG: WHERE before GROUP BY/HAVING), sources[0] (T-SQL order); factcheck s6 row | the existing run gives Ben 50 at HAVING; order 107 (15) removed by WHERE |
| s4 | "Written order ≠ logical order" + reordered display of code block 0 | sources[0], sources[1] | display only; header must read "logical order (not runnable)" so the reordered text isn't taken as a query |
| s6 | "2. WHERE drops rows first" and badge "Ben 65 → 50" | sources[1]; sources[7] | 65 without WHERE, 50 with it |
| s9 | "5-7. SELECT, ORDER BY, LIMIT 1" | sources[0], sources[1] | numbering consistent with DISTINCT greyed (v1 advisory) |
| s10 | "WHERE total > 50" + "PostgreSQL, SQL Server: alias not visible" | sources[0] (T-SQL: aliases not referenceable by earlier clauses), sources[2] (PG: output names not in WHERE/HAVING) | **docs-only**: there is no PostgreSQL or SQL Server here (`psql` not installed). The fact-checker decides whether docs are enough. Fallback: drop that point and keep only the DuckDB line, scoped "In DuckDB" |
| s10 | "DuckDB: no aggregates in WHERE" | sources[5] (DuckDB friendly SQL: aliases usable in WHERE), sources[7] (local run) | add a `code_blocks[1]` with the failing query and `expected_output` = DuckDB's `Binder Error: WHERE clause cannot contain aggregates!` (I reproduced it in DuckDB 1.5.6) |
| s10 | "ORDER BY total" / "SELECT already ran" | sources[0], sources[2]; existing s7 PASS | bare alias only (factcheck note: no `total + 1`) |
| s11 | "WHERE filters rows. HAVING filters groups." | research.md misconceptions; sources[1] (PG steps 3-4) | wording check |

Do not add: Snowflake alias behaviour (UNVERIFIED), "always/never" alias rules, or "Without WHERE, Ben passes" on
screen (true and verified by my run, but it has no slot and would push s3 over 5 words/s).

## Capabilities needed
Priority order for the animator. P1 = v2 can't ship without it. All of them use tokens only, are pure functions of
props + frame, and export `<name>Cues`.

### 1. `GuessTimer` (new, full frame), P1
Pause-and-guess freeze, reusable by every Interview Q episode.
| prop | type | default | notes |
|---|---|---|---|
| `question` | string | – | big heading (also allowed via `on_screen_text[0]`) |
| `options` | string[] (≤ 3) | `[]` | cards, e.g. `["KEEP","DROP"]` |
| `seconds` | number | `3` | countdown length; should equal `duration_sec` |
| `label` | string | `"PAUSE AND GUESS"` | chip above the ring |
| `fill` | `"background" \| "primary" \| "surfaceAlt"` | `"primary"` | brand colour token for the full-bleed fill (the colour flip) |
Behaviour: everything drawn at the scene's first frame. A ring around a large numeral drains linearly (accent
stroke) over `seconds`, so motion runs on every frame. The numeral steps N → 1 on each whole second with a 1.0 → 1.12
→ 1.0 scale pop. Option cards breathe alternately (scale 1 ↔ 1.05, 0.5 s period, out of phase). At the end the
ring is empty and the numeral becomes "?". Cues: `tick` per second, `pop` on "?". `engagement_stats` should count
each second as an event.

### 2. `StrikeSwap` (new, anim zone; works with a code panel), P1
Crossed-out wrong answer → right answer. Reusable for myth-busts ("65" → "50", "always" → "in Spark").
| prop | type | default | notes |
|---|---|---|---|
| `from` | string | required | the wrong value/claim, drawn large at frame 0 |
| `to` | string | required | the right one |
| `label` | string | – | small caption above, e.g. "Ben's total at HAVING" |
| `toTone` | SemanticState | `"match"` | colour of `to` (`noMatch` for this piece) |
| `stamp` | string | – | rotated chip, e.g. "DROPPED" |
| `stampTone` | SemanticState | `"noMatch"` | |
| `note` | string | – | muted line under `to` |
| `strikeAt` / `swapAt` | number (s) | `0.4` / `1.0` | |
Behaviour: at `strikeAt` a noMatch line draws across `from` left → right over 0.25 s. `from` then dims to 40% and
moves up and shrinks to 55%. At `swapAt`, `to` slides up 40 px with a scale overshoot (1.15 → 1.0). The stamp
rotates in (-8°, scale 1.4 → 1) at `swapAt + 0.4`, the note fades in at `swapAt + 0.8`, and `to` then breathes
(1 ↔ 1.03) so holds aren't static. Cues: `thud` at strike; at swap, `buzz` if `toTone` is noMatch, `ding` if match;
`pop` for the stamp.

### 3. `GroupCollapse` (new, anim zone), P1, the signature
GROUP BY as motion, plus an optional HAVING gate. Values are **computed from the rows**, never typed in.
| prop | type | default | notes |
|---|---|---|---|
| `columns`, `rows`, `title` | as DataTable | required | input rows (here, the 5 survivors: order_id, name, amount) |
| `groupBy` | string \| number | required | key column |
| `value` | string \| number | required | aggregated column |
| `aggregate` | `sum \| count \| min \| max \| avg` | `"sum"` | |
| `outputColumn` | string | `<AGG>(<col>)` | e.g. `"SUM(amount)"` |
| `label` | string | – | chip, e.g. `"GROUP BY name"` |
| `collapseAt` | number (s) | `0.4` | |
| `showFormula` | boolean | `true` | "50 + 70" shown during the count-up |
| `startCollapsed` | boolean | `false` | open already grouped (continuation scene) |
| `gate` | `{op: ">" \| ">=" \| "<" \| "<=" \| "=", value: number, label?: string, at?: number}` | – | HAVING filter on the output |
Behaviour: (1) at `collapseAt`, rows glide into contiguous blocks by key, in first-appearance order, each tinted
from `partitionPalette`, with one `swoosh` per block move. (2) At +0.6 s each block's rows converge onto one row.
Columns other than key and value fade out, the value cells fly into the output cell, and it counts up through the
partial sums (ease-out, 0.5 s per group, staggered 0.3 s) with a `tick` per partial sum. (3) A `snap` when settled.
(4) Gate: at `gate.at` (default 0.4 s), an accent bar labelled `gate.label` sweeps top → bottom across the group
rows. As it passes each row, the comparison is evaluated exactly (50 > 50 is false). Passing rows flash `match` with
a `ding`. Failing rows nudge back 12 px, turn `noMatch` and are struck through, with a `thud`, then fade and the
stack closes up (like RowHighlight `order`). Continuation rule: same `columns` and `rows` as the previous scene →
no fade, no whoosh.

### 4. `RowHighlight` extensions, P1
- **`tally`** on `RowHighlightStep`: `{label: string, column: string | number, rows: number[]}`. A badge pinned to
  the table's right edge, level with the first listed row, showing `label` and the SUM of `column` over the listed
  rows that aren't `noMatch` at that step. It counts from its previous value to the new one over 0.6 s and shows
  the formula ("20 + 30 + 15") underneath, with struck rows' terms drawn struck-through. A tally given at step 0
  with `at: 0` starts counting on frame 0, which is the hook's first motion. Cue: `tick` per change, `thud` when
  the value drops. Computed, never typed.
- **`idle`**: `"pulse" | "none"` (default `"pulse"`). After the last step, the tint of rows in `active`/`match`
  state oscillates (alpha 0.15 ↔ 0.35, 0.8 s period). That clears `engagement_stats`' motion threshold, so no hold
  reads as static. The same idle rule should go into `DataTable` and `Comparison`.

### 5. `CodePanel` extension `reorder`, P2 (fallback: existing `steps`)
`reorder: {groups: number[][], order: number[], at?: number, badges?: (string | number)[], note?: string}`.
`groups` = 1-based line groups that move together (e.g. `[[1],[2,3],[4],[5],[6],[7],[8]]`); `order` = new order of
the groups by index; `badges` = chip per new slot (e.g. `1..7`); `note` = header text (e.g. "logical order (not
runnable)"). Behaviour: the panel draws in written order at frame 0. At `at`, groups glide to their new slots (FLIP,
0.5 s ease-in-out, staggered 0.12 s). The group that travels furthest (SELECT) gets the accent highlight and moves
last. Original line numbers stay attached to their lines, and badges pop beside them in the new order. Cues:
`glide` per moving group, `note` scale per badge. The code text is never edited.

### 6. `EndCard` variant `"recap"`, P2
New props: `variant: "standard" | "recap"` (default `"standard"`), `steps?: string[]` (≤ 8 chips),
`markStep?: {index: number, tone: SemanticState}`. Recap layout: headline at the top (drawn at 0), a horizontal
strip of step chips that light left → right (0.12 s stagger, `note` scale), the `markStep` chip turning its tone
(here HAVING → noMatch), then the CTA chip, with handle and tagline in a smaller footer. It replaces the shared "SAVE
THIS FOR YOUR NEXT INTERVIEW" pill look, which every reel has used so far.

### 7. Reserved scene prop `seriesBadge`, P2
`"seriesBadge": "INTERVIEW Q"` on any scene draws a small accent chip top-left of the titleZone (mirroring the
watermark), drawn on frame 0 with no fade when the scene is first. It gives the series its recurring element
(playbook §4) without a TitleCard.

Reused unchanged: `JoinMatcher` (s5), `Comparison` (s10), `CodePanel` steps (fallback for s4).

## Storyboard audit
2026-10-22, v2 storyboard (visual-director 12:31). Evidence: `engagement_stats.py` (37.0 s after auto-stretch, 60
events = 97.3/min, longest gap 2.5 s at 0:31.5 in s10, max same-component run 2, 8 kinds, 151 words), stills in
`viewer/sb/`, and extra frames 8, 24, 262, 355, 445, 696, 708 and 1010 in `viewer/sb/audit/`. Some `viewer/sb/` stills
predate the last spec edit (s3_2 still shows a StrikeSwap note and s4_0/s4_2 a doubled header), so re-render them after
the fixes. To test the music grid I rendered frames 355 and 445 from a scratch copy of the spec with `music.sync: false`.
Read against `docs/build/storyboard-lessons.md` (qu-002 loop 1).

**Pacing vs playbook:** all checks pass. First event at 0.0 s, longest gap 2.5 s (limit 3 s), 97.3 events/min (min 30),
same-component run 2 (s7-s8 GroupCollapse, the planned continuation), and an interrupt every 3-5 s. The s2 freeze from
3.0 to 6.0 s is the exception already recorded above. Words/s: s3 and s6 are at 5.67, over this plan's 5/s ceiling, and
the fixes below bring both down.

**Hook frame vs plan:** the cover fails. Frame 0 reads **"BEN 0"** under the headline "Ben's orders total 65.", and
Ben's rows aren't tinted until the tally starts. As the feed cover, it contradicts itself (lesson 4). The badge reads
GUESS THE OUTPUT, not the INTERVIEW Q in "Series fit" above. That was the caller's decision at the script stage, and
the series section of `docs/creative-playbook.md` needs a matching entry (outside this folder, so not done here).

**Music grid (root cause of two timing bugs):** `music` is still the v1 bed (drift, `sync: true`, a 0.5 s grid, written
for the 41 s cut). Its collision rule pushes every step to the next 0.5 s line. **s5:** at frame 445 (2.83 s in) the
counter reads **"result rows: 4"** under the line "7 orders matched to 3 customers". The scene cuts before the join is
done, so the screen contradicts its own line. With sync off the same frame shows 7. **s4:** the LIMIT badge (7) hasn't
popped by frame 355, even with sync off (the badges start only after every line has landed, 6 frames apart).

**Signature (s7 → s8 HAVING gate):** it made it in and it works: the gate sweeps, Ben is struck and the stack closes
up. It is too small for a thumbnail, though. The table is about 380 px wide with about 270 px of empty band above it,
and at 1.2 s (frame 696) the struck "Ben 50" can't be read on a phone. s8 also keeps s7's chip "GROUP BY NAME" and
title "after WHERE", so the HAVING scene is labelled as the GROUP BY step.

**First 6 s vs qu-002 v2 (INTERVIEW Q):** they're different enough, so no change. qu-002 opens on 9 chips in a
full-bleed PartitionGrid with the question as a lower third and no code, and its 3-6 s guess is an overlay card on the
dark grid with outlined options. qu-001 opens on a data table with a live tally, the title on top and the SQL panel,
then hard-cuts at 3.0 s to a **primary-blue full-bleed** GuessTimer with big filled KEEP/DROP cards. They share the
yellow badge pill (different text), the "PAUSE AND GUESS" chip, the ring and the 3.0-6.0 s slot. That shared part is
the freeze template. Rule from here on: GUESS THE OUTPUT owns the full-bleed colour-flip freeze and INTERVIEW Q owns
the overlay card. Don't swap them.

**Decisions on the visual-director's gaps:**
1. s3 stamp: use the new StrikeSwap `stampPosition: "center"` (M3).
2. s9 header rename: **accepted as highlight-only.** The rows come out of HAVING already ordered Asha, Chen, and seeding
   them in another order just to show a swap would imply an order the query doesn't produce (lesson 8). The rename
   gets readable through the step label (S3).
3. s10 repeated text: **drop `on_screen_text[1..5]`** and keep only "Same alias. Two clauses." All five lines also
   appear as card titles and points, and lines 4-5 never even fit in the title zone. The card props already carry the
   exact fact-checked strings. Nothing new is added, so no fact-check is needed (M5).
4. Small tables: **s8 (and s7, the same component) must be fixed** because it's the signature and thumbnail (M4). s1/s6
   are readable (≈ 36 px type, the tally fills the right side), so they stay. s5 is the smallest table in the reel but
   isn't a payoff, so it's a should-fix (S2).
5. s10 card timing: use Comparison per-point `at` (M5).

| # | issue | scene | owner | fix | before panel? |
|---|---|---|---|---|---|
| M1 | Cover reads "BEN 0" under "Ben's orders total 65."; Ben's rows untinted on frame 0 | s1 | visual-director | First step `at: -1` with the tally and the `active` rows, so frame 0 shows the tint and "BEN 65 / 20 + 30 + 15". Motion from 0.3 s: the HAVING code step moves from 0 to 0.3 (note "HAVING"), and the idle pulse runs. Re-run stats: first event ≤ 0.5 s. The counting tally is traded for a readable cover | **MUST** |
| M2 | v1 music grid (0.5 s, sync) delays steps: s5 cuts at "result rows: 4" under "7 orders matched"; s4 badge 7 (LIMIT) never shows | s4, s5, all | composer, then visual-director | Composer re-scores v2 (37 s) with a grid ≤ 0.25 s or `sync: false`. VD then re-times s4 (reorder `at` 0.4 → 0.2, or s4 3.0 → 3.5 s) so badge 7 is on screen ≥ 0.5 s before the cut, and checks that s5 reaches 7 by 2.4 s. Then re-check frames 355 and 445 | **MUST** |
| M3 | Payoff "DROPPED" is a small chip off-centre (lesson 1) | s3 | animator (building it), visual-director | `stampPosition: "center"` on the stamp, over the "50", stamp at 1.4 s. Lengthen s3 3.0 → 3.5 s so the stamp holds ≥ 1.5 s after any grid snap; that also brings s3 to 4.9 words/s | **MUST** |
| M4 | Signature table too small (≈ 380 px wide, 270 px empty band above); struck "Ben 50" unreadable; s8 labelled "GROUP BY NAME" / "after WHERE" | s7, s8 | animator, visual-director | Animator: GroupCollapse `fit: "content"` (scale to fill the anim zone, as PartitionGrid does). Aim for row type ≥ 56 px and the table ≥ 70% of the zone width. VD, s8: `label` "HAVING", `title` "after GROUP BY". The thumbnail moves to about 23.2 s (frame 696), once Ben is struck, after the fix | **MUST** |
| M5 | Card text repeated in the title zone, and the right-card lines never shown there; points revealed all at once | s10 | visual-director | `on_screen_text` = ["Same alias. Two clauses."] only; the card props keep the exact fact-checked wording. Comparison per-point `at`: left card 0.3, points 1.0 and 1.8, right card 2.6, its point 3.2. Regenerate `captions.srt` afterwards (copywriter/renderer); `make_captions.py` asserts against `on_screen_text` | **MUST** |
| M6 | No teaser through the freeze for the expert (lesson 7); the Working DE scored the v1 hook 4 | s2 | animator, scriptwriter, fact-checker | Animator: GuessTimer `teaser?: string`, a muted line in the empty bottom third, drawn at 0. Scriptwriter: s2 `on_screen_text[3]` = "Then: why WHERE total > 50 fails, even in DuckDB". It's a new line: the fact-checker checks the wording against s10 / code_blocks[1] and sources[5] (DuckDB allows SELECT aliases in WHERE). If it can't pass, use the claim-free "Then: WHERE total vs ORDER BY total" | **MUST** |
| S1 | "Ben 65 → 50" says what the tally already shows (5.67 words/s) | s6 | visual-director | Drop `on_screen_text[2]`; the computed tally carries it | should |
| S2 | JoinMatcher type ≈ 22 px; the join chip wraps to 2 uppercase lines | s5 | visual-director | Shorter chip (or none; code lines 2-3 are lit), and larger tables if the component allows | should |
| S3 | Rename to `total` isn't visible | s9 | visual-director | Step 1 label "SUM(amount) AS total" (verbatim from code line 1) instead of "SELECT name, total" | should |
| S4 | Full-frame code panel sits in the middle third (about 26 px type, top and bottom thirds empty) | s4 | animator (backlog) | CodePanel `reorder`: grow the line gap to fill `codeMain`. Not blocking: the motion carries the scene | should |

Fix order: M2 (composer) and the engine pieces (M3 stamp, M4 fit, M5 per-point `at`, M6 teaser) run in parallel. The
visual-director then applies M1, M3-M5 and S1-S3, re-runs `engagement_stats.py` and re-renders frame 0 plus 3 stills
per scene into `viewer/sb/`. Only then does the panel preview run. No exceptions to pacing limits are added beyond the
s2 freeze.
