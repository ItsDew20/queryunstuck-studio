# qu-002 Fact-check v2: Interview Q, who moves the rows in a Spark shuffle?

## v2 pass 2 (2026-10-22, after commit 200945b)

I checked the files on disk at `phase-3/batch-2` 200945b (`spec.json`, `script.md`); I did not rely on
the coordinator's summary. Pass 1 had covered every scene (s1–s8), the beat/prop text and the narration.
Nothing was left unfinished, so pass 2 verifies the three fixes and re-checks the edited scenes.

### Fix verification

| # | Pass 1 required fix | What is on disk now | Verdict |
|---|---|---|---|
| 1 | s2 "sorts" becomes "groups" (on screen, narration, beat) | `scenes[s2-map].on_screen_text[1]` = "Each map task groups rows by target, writes one file". Narration: "Map side first. Each map task tags its rows by key, groups them by target, and writes one file." Beat: "2.6 group by target in each column". script.md s2 row matches. | PASS. RDD's "sorted based on the target partition and written to a single file" implies grouping by target. The bypass-merge path (CONF `spark.shuffle.sort.bypassMergeThreshold` 200; SSM "write numPartitions files directly and just concatenate them") also produces one file grouped by target. True on both Spark write paths. |
| 2 | Hook/s1 scoped to "Spark shuffle" | `spec.hook`, `hook_options[0]`, `scenes[s1-hook-guess].on_screen_text[0]` = "Interview Q: who moves the rows in a Spark shuffle?". The s1 narration and the script.md title, hook line and s1 row all match. | PASS. "Spark" is now on screen from frame 0, which scopes the Spark map/reduce lines in s2, s3 and s8 for muted viewers (CLAUDE.md non-negotiable 7). |
| 3 | BHJ source for "Big side stays put" | `sources[]` has `https://github.com/apache/spark/blob/v4.2.0/sql/core/src/main/scala/org/apache/spark/sql/execution/joins/BroadcastHashJoinExec.scala` (primary, accessed 2026-10-22) with the pass-1 claim text. I re-opened it: the URL returns HTTP 200, and lines 71/73 read `BroadcastDistribution(mode) :: UnspecifiedDistribution :: Nil` / `UnspecifiedDistribution :: BroadcastDistribution(mode) :: Nil`. | PASS. A planned broadcast hash join requires no distribution of the streamed (big) side, so no exchange is added for it. The line sits under "auto ≤ 10 MB by default", which is the planning-time path. "Big side stays put", the "stays put" badge and the s7 narration are now supported. |

### Re-check of edited scenes (s1, s2, s7) and the rest of v2

| Scene | Text | Verdict |
|---|---|---|
| s1 | "Interview Q: who moves the rows in a Spark shuffle?" / "GROUP BY customer_id"; overlay "Pause and guess" / "Map tasks?" / "Reduce tasks?" | PASS (a question, scoped, no claim) |
| s2 | "Map side: route rows by key" (v1) / "Each map task groups rows by target, writes one file"; captions "target = hash(key) mod N", "Illustrative: A→R0, B→R1, C→R2"; stamp "Map writes ✓" | PASS |
| s3 | "Reduce side: fetch your blocks" / "Each task pulls its blocks from the map outputs" / "Often over the network"; stamp "Both." | PASS (unchanged since pass 1; RDD + SBFI) |
| s4 | "Now each key is in one place" / "A = 21 · B = 32 · C = 23" | PASS (code block below) |
| s5 | cost lines; badges "spill", "+ GC" | PASS (RDD) |
| s6 | "What to check: shuffle partitions" / "Spark SQL default: 200" / "AQE merges small shuffle partitions"; captions "Our example: N = 3", "3 keys fill at most 3", "Illustrative" | PASS (TUNE, PHYS) |
| s7 | "Small side? Broadcast it (auto ≤ 10 MB by default)" / "Big side stays put"; badges "stays put", "≤ 10 MB"; narration | PASS (TUNE, JOINS, BHJ) |
| s8 | "Map writes. Reduce pulls." / "Shuffle = rows regrouped across partitions" / "Save this for your next interview" | PASS (RDD, SBFI) |

Every narration line matches its on-screen text. No new claims were introduced by the fixes.

### Code results (pass 2)

`.venv/bin/python scripts/run_snippet.py content/qu-002-spark-shuffle-visualized --write`

```
[0] sql: OK; matches expected: True
customer_id | total
A | 21
B | 32
C | 23
```

| Block | Lang / dialect | Result | verified |
|---|---|---|---|
| 0 | sql / duckdb | Output matches expected_output exactly | true |

DuckDB is a fair proxy for this portable GROUP BY / SUM / ORDER BY. No `needs_manual_check` is needed.

### Non-blocking notes (stale internal notes in script.md; not on screen, not narrated)

- script.md "Lines for the fact-checker" table, s7 row: it still cites "research.md hook check" as the source. It should cite BHJ (`BroadcastHashJoinExec.scala` v4.2.0).
- script.md "Also new …" paragraph: it still quotes the old hook "who moves the rows in a shuffle?".
- script.md claim notes: "sort by target partition + single file". Better: "grouped by target partition (sorted, or concatenated on the bypass-merge path) + single file".
- Visual-director: keep the "Illustrative" chip visible through the s6 AQE coalesce beat (see pass 1).

Pass 2 required fixes: none.

## v2 pass 1 (2026-10-22, FAIL, superseded by pass 2)

Pass 1 verdict: FAIL. All three required fixes were applied in 200945b and verified above.

Checked 2026-10-22 against the live Spark 4.2.0 docs and Spark v4.2.0 source. I opened each page and
did not rely on research.md. Scope: the lines script.md marks as NEW in v2, the new beat/prop text, and
the new narration. Lines reused word for word from v1 were not re-litigated. The one exception is the
Spark scoping check below, which v2 itself made necessary.

Source keys: **RDD** rdd-programming-guide.html#shuffle-operations · **TUNE** sql-performance-tuning.html ·
**PHYS** catalyst/plans/physical/partitioning.scala · **JOINS** catalyst/optimizer/joins.scala ·
**SBFI** ShuffleBlockFetcherIterator.scala (all in `sources[]`). Also opened, but **not** in `sources[]`:
**CONF** configuration.html (`spark.shuffle.sort.bypassMergeThreshold`) · **SSM** core/.../shuffle/sort/SortShuffleManager.scala +
SortShuffleWriter.scala · **SEE** sql/core/.../exchange/ShuffleExchangeExec.scala · **BHJ**
sql/core/.../joins/BroadcastHashJoinExec.scala (all v4.2.0).

### Requested line checks (on-screen)

| # | Scene | Line | Verdict | Source (what the page actually says) | Fix |
|---|---|---|---|---|---|
| 1 | s2 | "Each map task sorts rows by target, writes one file" | **FAIL (overgeneralised; wrong for this reel's own example)** | RDD: map results "are sorted based on the target partition and written to a single file". But CONF: `spark.shuffle.sort.bypassMergeThreshold` default 200, "avoid merge-sorting data if there is no map-side aggregation and there are at most this many reduce partitions". SSM `registerShuffle`: in that case Spark "write[s] numPartitions files directly and just concatenate[s] them at the end" (BypassMergeSortShuffleWriter, no sort). SEE: the Spark SQL exchange builds its `ShuffleDependency` with no aggregator, so `mapSideCombine` = false. So the reel's own case (Spark SQL GROUP BY with N = 3, or the default 200) takes the **no-sort** path. "One file" holds on both paths. | On screen: **"Each map task groups rows by target, writes one file"**. Narration: **"Each map task tags its rows by key, groups them by target, and writes one file."** Beat: "2.6 re-sort by target" becomes "2.6 group by target". "Grouped" is implied by RDD's "sorted by target partition" and is also true of the bypass concatenation. No new source is needed, but the researcher should add CONF/SSM to research.md as the caveat. |
| 2 | s3 | Stamp "Both." answering "who moves the rows?" | PASS | RDD: "map tasks to organize the data, and a set of reduce tasks to aggregate it"; map output "written to a single file"; "On the reduce side, tasks read the relevant sorted blocks." The two halves of the stamp, "Map writes ✓" then "Both.", match those two roles. | none |
| 3a | s6 | "What to check: shuffle partitions" | PASS | TUNE lists `spark.sql.shuffle.partitions` among the tuning options: "Configures the number of partitions to use when shuffling data for joins or aggregations." This is advice, not a claim about frequency. | none |
| 3b | s6 | "Spark SQL default: 200" | PASS | TUNE: `spark.sql.shuffle.partitions`, Default **200**, since 1.1.0. Scoped to Spark SQL. | none (claim notes already say defaults can differ by version/vendor) |
| 4 | s6 | Grid caption "3 keys fill at most 3" | PASS | PHYS, HashPartitioning doc comment: "All rows where `expressions` evaluate to the same values are guaranteed to be in the same partition." So 3 distinct keys fill ≤ 3 partitions. "At most" is correct, because hash collisions can put 2 keys in 1 partition. | none |
| 5 | s7 | "Big side stays put" | **FAIL (unsupported by `sources[]`)** | TUNE's broadcast wording, verbatim: `autoBroadcastJoinThreshold` "Configures the maximum size in bytes for a table that will be broadcast to all worker nodes when performing a join." The hints section says only that the hinted side becomes "the build side". TUNE **never says the other or large side is not shuffled.** The only nearby text is in the AQE conversion section: "read shuffle files locally to save network traffic". That describes a big side that *was* already shuffle-written, which is the opposite of "stays put". JOINS (`canBroadcastBySize`) only covers the size check. research.md's "hook check" is an unsourced note, not a source. The claim **is true** in Spark v4.2.0 source: BHJ `requiredChildDistribution` gives the streamed side `UnspecifiedDistribution` (and the build side `BroadcastDistribution`), so the planner adds no exchange on the big side for that join. That file is not in `sources[]`. | Researcher adds to `sources[]`: `https://github.com/apache/spark/blob/v4.2.0/sql/core/src/main/scala/org/apache/spark/sql/execution/joins/BroadcastHashJoinExec.scala`, claim "BroadcastHashJoinExec requires BroadcastDistribution on the build side and UnspecifiedDistribution on the streamed side, so a planned broadcast hash join adds no shuffle of the big side (Spark v4.2.0 source)". With that source, the wording **"Big side stays put"** is acceptable as is. It sits under "auto ≤ 10 MB by default", which is the planning-time path, not AQE conversion. If the source is not added, the line must be cut. |
| 6 | s8 | "Map writes. Reduce pulls." | PASS | RDD: map output "written to a single file"; "On the reduce side, tasks read the relevant sorted blocks." SBFI: reduce tasks fetch blocks (remote, or local without a remote fetch), so "pulls" is a fair word for "read/fetch". | none |

### Spark scoping (CLAUDE.md non-negotiable 7)

| Item | Verdict | Reason | Fix |
|---|---|---|---|
| Hook / s1 on_screen_text[0] / `spec.hook` / `hook_options[0]`: "Interview Q: who moves the rows in a shuffle?" | **FAIL (unscoped)** | v2 drops the TitleCard, and the series badge is "INTERVIEW Q". The word "Spark" first appears on screen at s6, 26 s in. A muted viewer sees s2 "Each map task …", s3 "Each task pulls its blocks …" and s8 "Map writes. Reduce pulls." stated as universal shuffle behaviour. They are Spark behaviour (RDD; Spark's map/reduce task naming "comes from MapReduce"). Other engines, and Spark's own push-based shuffle, differ. | On screen + `spec.hook` + `hook_options[0]`: **"Interview Q: who moves the rows in a Spark shuffle?"** Narration s1: **"Interview question: who moves the rows in a Spark shuffle? …"** (rest unchanged). This single word scopes s1–s5 and s8. s6/s7 are scoped already ("Spark SQL default", and the broadcast line follows it). |

### Overstatement check (beat/props text and new narration)

| Text | Verdict | Note |
|---|---|---|
| Hook question (claim-free apart from the scoping above) | PASS after scoping fix | It asks rather than asserts. "Interview Q" is a format label, not a claim that interviewers ask it. |
| "Pause and guess" / "Map tasks?" / "Reduce tasks?" | PASS | Options, not claims. The answer "Both." is supported (row 2). |
| Stamp "Map writes ✓" | PASS | RDD "written to a single file". |
| "target = hash(key) mod N" (reused) / "Illustrative: A→R0, B→R1, C→R2" | PASS | Labelled illustrative. Spark SQL uses `Pmod(Murmur3Hash(keys), N)` (PHYS). |
| Caption "Our example: N = 3" | PASS | Honest framing of the toy. Spark SQL would use 200 by default, and the next beat ("N = 3 → 200") shows exactly that. |
| Caption "Illustrative" on the 200 grid; AQE coalesce collapsing empty runs, no count shown | PASS | TUNE: coalesce "contiguous shuffle partitions according to the target size … to avoid too many small tasks". Slots and ranges are labelled illustrative, and no merged count is claimed. Note for visual-director: with data this small, real AQE would likely merge everything into very few partitions. Keep the "Illustrative" chip visible for the whole AQE beat. |
| Badge "stays put" (s7 big-table chips) | Same as row 5 | Passes once the BHJ source is in `sources[]`. |
| Badge "≤ 10 MB" | PASS | TUNE default 10485760 (10 MB); JOINS `sizeInBytes <= threshold` (inclusive, on estimated stats). "by default" is on screen in line 1 of the same scene. |
| Badge "spill" (under R0) | PASS | RDD: "When data does not fit in memory Spark will spill these tables to disk". `'ByKey` ops build their structures on the reduce side, so placing it under R0 is fine. |
| Badge "+ GC" | PASS | RDD: "increased garbage collection". |
| s3 narration "Then each reduce task pulls its blocks from those map outputs, often over the network. So who moves the rows? Both." | PASS | RDD + SBFI, as on screen. |
| s6 narration "What to check: Spark SQL uses 200 shuffle partitions by default. Our three keys fill at most three. AQE merges the small ones." | PASS | TUNE + PHYS. "Uses 200 … by default" matches the config meaning, and the next sentence covers AQE coalescing. |
| s7 narration "Small side? Broadcast it. Up to 10 megabytes is automatic by default. The big side stays put." | Same as row 5 | Passes once the BHJ source is in `sources[]`. |
| s2 narration "… sorts them by target …" | FAIL | Covered by row 1's rewording. |
| s8 narration "Map writes. Reduce pulls. Save this for your next interview." | PASS | RDD. |

Data consistency: the setup puts one A, one B and one C in each of P0 (1–3), P1 (4–6) and P2 (7–9). So
R0 receives A·10, A·7, A·4 (= 21), 6 chips change partition in s8, and Spark SQL's partial
aggregation would not change the chip count. The visuals and the SQL agree.

### Code results

`.venv/bin/python scripts/run_snippet.py content/qu-002-spark-shuffle-visualized --write`

```
[0] sql: OK; matches expected: True
customer_id | total
A | 21
B | 32
C | 23
```

| Block | Lang / dialect | Result | verified |
|---|---|---|---|
| 0 | sql / duckdb | Output matches expected_output exactly | true |

DuckDB is a fair proxy for this portable GROUP BY / SUM / ORDER BY: Spark SQL returns the same rows.
DuckDB does not model the shuffle, so I checked the animation against the docs and source instead.
No `needs_manual_check` is needed.

### Required fixes (v2)

1. **s2** on_screen_text[1]: "Each map task sorts rows by target, writes one file" becomes **"Each map task groups rows by target, writes one file"**. Narration: **"Map side first. Each map task tags its rows by key, groups them by target, and writes one file."** Beat "re-sort by target" becomes "group by target". (Scriptwriter)
2. **s1 / hook**: "Interview Q: who moves the rows in a shuffle?" becomes **"Interview Q: who moves the rows in a Spark shuffle?"** in s1 on_screen_text[0], `spec.hook`, `hook_options[0]` and script.md. s1 narration: **"Interview question: who moves the rows in a Spark shuffle? Every A row has to meet. Pause and guess. Map tasks, or reduce tasks?"** (Scriptwriter)
3. **s7** "Big side stays put" (line, badge, narration): add the BroadcastHashJoinExec.scala v4.2.0 source to `sources[]` (claim text in row 5). Then the wording stays as is. Otherwise cut the line, the badge and the narration sentence. (Researcher)

After these fixes, re-run the fact-checker only on s1, s2 and s7.

## v1 (superseded)


Checked 2026-10-17 against Spark 4.2.0 docs and Spark v4.2.0 source code (all listed in `sources[]`).
I re-read the on-screen text, beats (spec.json) and narration (script.md). Source keys:
- **RDD** = rdd-programming-guide.html#shuffle-operations
- **TUNE** = sql-performance-tuning.html
- **PART** = core/.../Partitioner.scala (HashPartitioner)
- **PHYS** = sql/catalyst/.../physical/partitioning.scala (HashPartitioning)
- **JOINS** = sql/catalyst/.../optimizer/joins.scala (canBroadcastBySize)
- **SBFI** = core/.../storage/ShuffleBlockFetcherIterator.scala

### Loop 1 fixes

| # | Pass 1 issue | New text | Verdict |
|---|---|---|---|
| 1 | s1 hook "Often, it's the shuffle." had no source for how often; `spec.hook` did not match s1 | "Slow JOIN or GROUP BY? / Check the shuffle." (spec.hook matches) | PASS. This is advice, not a claim about how often. TUNE: shuffles happen "for joins or aggregations". |
| 2 | s2 "Rows get copied between executors" had no qualifier | "Usually copied across executors and machines" | PASS. RDD: "This typically involves copying data across executors and machines". "Usually" means the same as "typically", and the rest is almost word for word. |
| 3 | s5 "Each task reads from every map file" | "Each task pulls its blocks from the map outputs" | PASS. RDD: "tasks read the relevant sorted blocks". |
| 4 | s5 "Over the network" | "Often over the network" | PASS. RDD lists network I/O as a cost. SBFI reads local blocks without a remote fetch, so "often" is correct. |
| 5 | s8 "auto < 10 MB" | "auto ≤ 10 MB by default". The beat adds "by estimated size". The narration says "By default, up to 10 megabytes is automatic". | PASS. TUNE: maximum size, default 10485760 (10 MB). JOINS: `sizeInBytes <= threshold` on plan stats. |
| 6 | s9 "regrouped by key, across machines" | "Shuffle = rows regrouped across partitions / usually across machines" | PASS. RDD definition plus "typically". It now agrees with s2. |
| 7 | script.md out of sync | Narration and claim notes are updated | PASS. The narration matches the on-screen text in every scene. |

### Claims (full pass)

| Scene | Claim (on screen / narration) | Verdict | Source | Fix |
|---|---|---|---|---|
| s1 | "Slow JOIN or GROUP BY? / Check the shuffle." | PASS | TUNE (`spark.sql.shuffle.partitions`: shuffling "for joins or aggregations"); RDD ("complex and costly") | none |
| s2 | "Shuffle = regroup data across partitions" | PASS | RDD: "re-distributing data so that it's grouped differently across partitions" | none |
| s2 | "Usually copied across executors and machines" | PASS | RDD: "typically involves copying data across executors and machines" | none |
| s3 | "9 orders, 3 partitions / GROUP BY customer_id / All A rows must meet" | PASS | RDD (values for a key "must be co-located"). The setup data has A, B and C in every partition of 3 rows. | none |
| s4 | "Map side: route rows by key" | PASS | RDD (map tasks organise data); PHYS (equal keys go to the same partition) | none |
| s4 | "target = hash(key) mod N" | PASS (simplified) | PART: `nonNegativeMod(key.hashCode, N)`; PHYS: `Pmod(Murmur3Hash(keys), N)` | none |
| s4 | "Illustrative: A→R0, B→R1, C→R2" | PASS | Labelled illustrative | none |
| s4 beat/narration | sort by target, write one file | PASS | RDD: "sorted based on the target partition and written to a single file" | none |
| s5 | "Reduce side: fetch your blocks" | PASS | RDD | none |
| s5 | "Each task pulls its blocks from the map outputs" | PASS | RDD ("relevant sorted blocks") | none |
| s5 | "Often over the network" | PASS | RDD (network I/O); SBFI (local blocks read locally) | none |
| s5 beat | R0 pulls A rows from P0, P1, P2 | PASS | This matches the example data: A is in all 3 input partitions. | none |
| s6 | "Now each key is in one place" | PASS | PHYS / RDD | none |
| s6 | "A = 21 · B = 32 · C = 23" | PASS | DuckDB run below | none |
| s7 | "disk I/O + serialization + network I/O" | PASS | RDD: "involves disk I/O, data serialization, and network I/O" | none |
| s7 | "Spills add more disk and GC" | PASS | RDD: spill incurs "additional overhead of disk I/O and increased garbage collection" | none |
| s8 | "Small side? Broadcast it (auto ≤ 10 MB by default)" | PASS | TUNE (`autoBroadcastJoinThreshold` 10485760 (10 MB), maximum size, broadcast to all worker nodes); JOINS (inclusive, uses stats) | none |
| s8 | "AQE merges small shuffle partitions" | PASS | TUNE: AQE on by default since 3.2.0; `coalescePartitions.enabled` true, "to avoid too many small tasks" | none |
| s8 | "AQE splits skewed join partitions" | PASS | TUNE: `skewJoin.enabled` true; splits skewed partitions in sort-merge join | Optional: "sort-merge" for precision |
| s9 | "Shuffle = rows regrouped across partitions / usually across machines" | PASS | RDD | none |
| s9 | "Save this for your next interview" | n/a (CTA) | none | none |

I found no new unsupported claims in the beats, the narration or the script.md claim notes.

### Code results

`.venv/bin/python scripts/run_snippet.py content/qu-002-spark-shuffle-visualized --write`

```
[0] sql: OK; matches expected: True
customer_id | total
A | 21
B | 32
C | 23
```

| Block | Lang / dialect | Result | verified |
|---|---|---|---|
| 0 | sql / duckdb | Output matches expected_output exactly | true |

Is DuckDB a fair proxy? Yes for the result: the GROUP BY / SUM / ORDER BY query is portable, and
Spark SQL returns the same rows. DuckDB does not reproduce the shuffle, so I checked the map/reduce
animation against the docs and source code instead. No `needs_manual_check` is needed.

### Required fixes

None.

v1 verdict (2026-10-17, superseded): PASS


VERDICT: PASS
