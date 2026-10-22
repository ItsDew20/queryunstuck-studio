# qu-002 Script v2: Interview Q, who moves the rows in a Spark shuffle?

Format: reel-animated, 1080x1920, 39 s, 8 scenes. Watermark `queryunstuck`. Series badge
**"INTERVIEW Q"** (frame 0, top-left). Plan: `creative.md` (hook rank 1, beat map, scene-by-scene).
Hook: **"Interview Q: who moves the rows in a Spark shuffle?"** The question is on screen on frame 0
over an already-moving grid. It makes no claim. It is answered at 6 s (map half) and 17 s ("Both.").
No TitleCard, no EndCard. The last frame rewinds to the frame-0 layout, so the reel loops.
The Exchange / `explain()` beat is left out on purpose: no source in `sources[]` covers it (see creative.md).

| Scene | Sec | On-screen text (lines) | What moves on screen | Narration (optional) |
|---|---|---|---|---|
| s1-hook-guess | 6 (0–6) | Interview Q: who moves the rows in a Spark shuffle? / GROUP BY customer_id. Grid caption: 9 orders, 3 partitions, then All A rows must meet. Guess overlay at 3.0: Pause and guess / Map tasks? / Reduce tasks? | Full-bleed grid P0–P2, 9 chips drawn on frame 0, jittering from 0.1. A chips pulse at 0.4, B at 1.1, C at 1.8. Dashed "must meet" links thread the A chips at 2.3. At 3.0 the grid dims to 40% (still jittering), the guess overlay shows, and the ring counts 3-2-1 (ticks at 3/4/5), pop at 5.9. | Interview question: who moves the rows in a Spark shuffle? Every A row has to meet. Pause and guess. Map tasks, or reduce tasks? |
| s2-map | 5 (6–11) | Map side: route rows by key / Each map task groups rows by target, writes one file. Grid caption: target = hash(key) mod N, then Illustrative: A→R0, B→R1, C→R2. Stamp: Map writes ✓ | Same grid continues; **no row leaves its column**. 0.3–2.3 each chip gets a →R0/R1/R2 badge and recolours (9 ticks). 2.6 chips group by target inside each column. 3.1 an outline snaps around each stack, labelled "map output". 3.6 camera pushes in on P0's file, eases back by 4.6. 4.0 stamp "Map writes ✓" on the "Map tasks?" chip. SQL panel slides in, GROUP BY line active. | Map side first. Each map task tags its rows by key, groups them by target, and writes one file. |
| s3-reduce | 6 (11–17) | Reduce side: fetch your blocks / Each task pulls its blocks from the map outputs / Often over the network. Stamp: Both. | FlowGraph: P0–P2 file nodes ("map output") left, R0–R2 right ("pulls A/B/C"). 0.4 focus R0, others dim: chips A·10, A·7, A·4 swoosh in and stack. 2.0 focus R1 (B chips). 3.6 focus R2 (C chips). 4.9 focus clears, all 9 edges glow. 5.2 stamp "Both." on the "Reduce tasks?" chip. | Then each reduce task pulls its blocks from those map outputs, often over the network. So who moves the rows? Both. |
| s4-result | 4 (17–21) | Now each key is in one place / A = 21 · B = 32 · C = 23 | Layout flips: code panel on top, table below. Rows A/B/C tick in at 0.3/0.6/0.9. Code steps "SUM per key" at 1.2, "ORDER BY" at 2.4. `total` column pulses at 3.2. | Now each key is in one place. A is 21, B 32, C 23. |
| s5-cost | 5 (21–26) | Why it's expensive: / disk I/O + serialization + network I/O / Spills add more disk and GC | s3 graph returns in warning tone. 0.5 "disk I/O" badges on the file nodes. 1.4 "serialization" badges on edge midpoints. 2.3 "network I/O" badges. 3.0 a "spill" disk node fades in under R0 and a block drops into it. 3.8 "+ GC" badge on R0. Line 2 at 0.8, line 3 at 3.2. | That's why it's expensive: disk, serialization, network. Spills add more disk and GC. |
| s6-check-200 | 5 (26–31) | What to check: shuffle partitions / Spark SQL default: 200 / AQE merges small shuffle partitions. Grid captions: Our example: N = 3, then 3 keys fill at most 3, then Illustrative | **Signature "3 of 200".** Full-bleed grid opens on R0–R2 with the grouped chips. 1.0 camera pulls back: columns thin and multiply to 200, counter "N = 3 → 200". The 3 filled columns land at scattered illustrative slots, chips shrink to dots. 2.6 empty columns flash muted. 3.4 AQE coalesce: runs of empty neighbours collapse into a few wide columns. No merged count shown. | What to check: Spark SQL uses 200 shuffle partitions by default. Our three keys fill at most three. AQE merges the small ones. |
| s7-broadcast | 4 (31–35) | Small side? Broadcast it (auto ≤ 10 MB by default) / Big side stays put | FlowGraph: "small table" top centre, executor 1/2/3 along the bottom, each holding a big-table chip. 0.4 / 0.85 / 1.3 copies fan out to each executor. 2.0 "stays put" badge on every big-table chip. 2.8 "≤ 10 MB" badge pops on the small table. | Small side? Broadcast it. Up to 10 megabytes is automatic by default. The big side stays put. |
| s8-loop | 4 (35–39) | Map writes. Reduce pulls. / Shuffle = rows regrouped across partitions / Save this for your next interview | Grid opens on the R0–R2 grouped layout. 0.3 headers flip R → P. 0.6–3.3 the 6 chips that changed partition rewind to their s1 slots on separated arcs. 3.5 A chips pulse, matching frame 0. Hard cut into the loop. | Map writes. Reduce pulls. Save this for your next interview. |

Total: 6 + 5 + 6 + 4 + 5 + 5 + 4 + 4 = 39 s.

Muted check: the question, both halves of the answer (stamps), the cost, the 200 default and the
takeaway are all on-screen text. Narration only repeats them.

## Code panel (code_blocks[0], DuckDB-verifiable, unchanged from v1)

```sql
SELECT customer_id, SUM(amount) AS total
FROM orders
GROUP BY customer_id
ORDER BY customer_id;
```

Expected: A 21, B 32, C 23 (verified in v1 factcheck.md).

## Lines for the fact-checker (NEW in v2, everything else is v1-approved verbatim)
| scene | line | source in `sources[]` |
|---|---|---|
| s2 | Each map task groups rows by target, writes one file | RDD shuffle-operations (map output sorted by target partition, written to a single file) |
| s3 | Both. (stamp answering "who moves the rows?") | RDD shuffle-operations (map tasks organise/write; reduce tasks read the relevant sorted blocks) |
| s6 | What to check: shuffle partitions | TUNE `spark.sql.shuffle.partitions` |
| s6 | Spark SQL default: 200 | TUNE `spark.sql.shuffle.partitions` default 200 |
| s6 | 3 keys fill at most 3 (grid caption) | PHYS `HashPartitioning` (equal key values go to the same partition) |
| s7 | Big side stays put | TUNE broadcast + JOINS `canBroadcastBySize`; research.md hook check (broadcast skips shuffling the large side) |
| s8 | Map writes. Reduce pulls. | RDD shuffle-operations |

Also new (no technical claim, check for overstatement only): hook "Interview Q: who moves the rows
in a shuffle?"; guess overlay "Pause and guess" / "Map tasks?" / "Reduce tasks?"; stamp "Map writes ✓";
grid caption "Our example: N = 3"; FlowGraph badges "stays put", "≤ 10 MB", "spill", "+ GC".
New narration lines to check: s6 "Spark SQL uses 200 shuffle partitions by default", s3 "So who moves
the rows? Both.", s7 "The big side stays put."

## Claim notes (all in sources[], Spark 4.2.0 docs/source)
- Map/reduce halves, sort by target partition + single file, reduce tasks read their blocks, cost
  (disk I/O, serialization, network I/O, spills/GC): RDD programming guide, shuffle operations.
- "Often over the network": SBFI (local and host-local blocks are read without a remote fetch).
- 200 default, AQE on by default and coalescing small shuffle partitions, broadcast 10 MB default:
  SQL performance tuning. Size check is inclusive and uses estimates: JOINS. Defaults can differ by version.
- hash(key) mod N, A→R0/B→R1/C→R2, the 3 lit slots among 200 and the coalesce ranges are illustrative.
- Left out on purpose: Exchange in `explain()` output (not in sources[]); AQE skew split (caption only).

## v1 (superseded)

### qu-002 Script: How a Spark Shuffle Works, Visualized

Format: reel-animated, 1080x1920, 42 s total. Watermark `queryunstuck`.
Hook: **"Slow JOIN or GROUP BY? Check the shuffle."** This keeps the hook honest: it points at
what to check without claiming how often the shuffle is the cause (broadcast joins skip
shuffling the large side).

| Scene | Sec | On-screen text (lines) | What moves on screen | Narration (optional) |
|---|---|---|---|---|
| s1-hook | 3 | Slow JOIN or GROUP BY? / Check the shuffle. | Grid of rows in 3 partitions starts to shake, a few rows jump between columns. | Slow join or group by? Check the shuffle. |
| s2-define | 5 | Shuffle = regroup data across partitions / Usually copied across executors and machines | Partitions sit inside 2 machine boxes; some rows lift and cross the gap. | A shuffle regroups data across partitions, usually copying rows across executors and machines. |
| s3-setup | 5 | 9 orders, 3 partitions / GROUP BY customer_id / All A rows must meet | P0, P1, P2 hold the 9 orders; A, B, C rows sit in every partition. SQL panel (code_blocks[0]) slides in at the bottom. | Nine orders, three partitions. To group by customer, every A row has to end up in one place. |
| s4-map | 6 | Map side: route rows by key / target = hash(key) mod N / Illustrative: A→R0, B→R1, C→R2 | Each map task tags its rows with a target colour, sorts them by target and stacks them into one file block. Label: "illustrative". | Map tasks send each row by key: hash of the key, mod the partition count. Rows get sorted by target and written to one file. |
| s5-reduce | 6 | Reduce side: fetch your blocks / Each task pulls its blocks from the map outputs / Often over the network | R0 pulls the A rows from P0, P1, P2; R1 pulls B; R2 pulls C. Arrows fan in across machine boxes. | Each reduce task pulls its blocks from the map outputs, often over the network. |
| s6-result | 4 | Now each key is in one place / A = 21 · B = 32 · C = 23 | Rows in each reduce partition collapse into one sum; result table matches the SQL panel. | Now each key is in one place, and the sums are easy. |
| s7-cost | 5 | Why it's expensive: / disk I/O + serialization + network I/O / Spills add more disk and GC | Three cost badges light up on the s5 arrows; a spill icon drops a block to disk. | That's why it's expensive: disk, serialization, network. Spills add more disk and GC. |
| s8-fix | 5 | Small side? Broadcast it (auto ≤ 10 MB by default) / AQE merges small shuffle partitions / AQE splits skewed join partitions | Small table (by estimated size) copies to every executor while the big side stays put; tiny partitions merge; one fat partition splits in two. | Small table? Broadcast it. By default, up to 10 megabytes is automatic. And adaptive query execution merges tiny partitions and splits skewed ones. |
| s9-end | 3 | Shuffle = rows regrouped across partitions / usually across machines / Save this for your next interview | End card, takeaway line, save CTA. | Shuffle: rows regrouped across partitions, usually across machines. Save this for your next interview. |

#### Code panel (code_blocks[0], DuckDB-verifiable)

```sql
SELECT customer_id, SUM(amount) AS total
FROM orders
GROUP BY customer_id
ORDER BY customer_id;
```

Expected: A 21, B 32, C 23.

#### Claim notes (all in sources[], Spark 4.2.0 docs)
- Definition, map/reduce behaviour, sort by target partition + single file, cost (disk I/O,
  serialization, network I/O, spills/GC): RDD programming guide, shuffle operations.
- Joins and aggregations shuffle (spark.sql.shuffle.partitions): SQL performance tuning.
- Broadcast threshold 10 MB default (inclusive, by estimated size); AQE coalesce and skew-join split (sort-merge join), on by
  default in 4.2.0: SQL performance tuning. Defaults can differ by version.
- hash(key) mod N and the A→R0, B→R1, C→R2 assignment are illustrative only, not real hash values.
- Left out on purpose (UNVERIFIED): DISTINCT/ORDER BY shuffles, coalesce behaviour, map-side
  partial aggregation in Spark SQL, narrow/wide stage-boundary framing.
