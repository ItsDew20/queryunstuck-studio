# qu-002 Fact-check v3: How a Spark Shuffle Works

Checked 2026-12-27 against the current spec.json, caption.md, youtube.md, captions.srt, the cover and
frames of `video/out/qu-002-reel-v3.mp4`. Earlier verdicts are superseded (see git history).
Re-checked the same day after the 02:21 re-render (caption line, counter label, s8) and the 02:24 re-render (s6, s8).
Sources re-opened today: Spark docs `latest`, now 4.3.0 (**RDD** programming guide, **TUNE** SQL tuning).
Spark v4.2.0 source files (**PHYS**, **SBFI**) were checked in October; those claims have not changed.

Re-checked again after the 02:26 render (audience-panel fixes). Changed: s2 loses the SQL panel (still shown
in s4), stamps are "Map ✓" / "Reduce ✓", s4/s5/s6 text and timing, s8 pulses A, B, C in turn. The s6
"Illustrative" chip still covers the whole merge. New cover crop keeps the "Illustrative" label.

## Claims

| Where | Claim | Verdict | Source | Fix |
|---|---|---|---|---|
| s1 (new) | "Customer A's rows are in 3 different partitions." | PASS | Sample data: A is in P0 (10), P1 (7), P2 (4) | none |
| s1 (new) | "To total them, they must meet. Who moves them?" | PASS | RDD: values for a key "must be co-located to compute the result" | none |
| s1 (new) | "Spark shuffle · GROUP BY customer_id" | PASS | Visible from frame 0, so the engine is named for muted viewers (rule 7) | none |
| s1 | "9 orders, 3 partitions" / "All A rows must meet" / guess overlay | PASS | Sample data; RDD | none |
| s2 | "Map side: route rows by key" / "Each map task groups rows by target, writes one file" | PASS | RDD: "sorted based on the target partition and written to a single file"; "groups" also holds on the bypass-merge path | none |
| s2 | "target = hash(key) mod N" / "Illustrative: A→R0, B→R1, C→R2" | PASS | PHYS: Pmod(Murmur3Hash(keys), N); mapping labelled illustrative | none |
| s3 | "Reduce side: fetch your blocks" / "Each task pulls its blocks from the map outputs" / "Often over the network" / "Both." | PASS | RDD: reduce "tasks read the relevant sorted blocks"; SBFI: local blocks need no remote fetch | none |
| s4 (edited) | "Now each key is in one place" / "A = 21 · B = 32 · C = 23 · Next: the cost" | PASS | PHYS; code run below | none |
| s5 (edited) | "disk I/O + serialization + network I/O" / "Spills add more disk and GC"; disk box moved, spill still leaves R2 | PASS | RDD: "involves disk I/O, data serialization, and network I/O"; spill adds "disk I/O and increased garbage collection" | none |
| s6 | "What to check: shuffle partitions" / "Spark SQL default: 200" | PASS | TUNE: spark.sql.shuffle.partitions = 200 | none |
| s6 | "3 keys fill at most 3 · Illustrative" | PASS | PHYS: equal keys share a partition. The chip stays visible for the whole merge | none |
| s6 (reworded) | "Adaptive Query Execution (AQE) merges small ones" | PASS | TUNE: coalesces "contiguous shuffle partitions ... to avoid too many small tasks"; on by default. "Ones" reads as shuffle partitions from the headline | none |
| s6 (fixed) | "Configured N = 200" chip stays up after the merge | PASS | TUNE: 200 is the configured setting, so the label stays true after AQE merges partitions | none |
| s8 | "Map writes. Reduce pulls." / "Shuffle = rows regrouped across partitions" | PASS | RDD | none |
| s8 (fixed) | "Grouped by key" held grid: R0 = A·10 A·7 A·4, R1 = B·20 B·3 B·9, R2 = C·5 C·12 C·6 | PASS | PHYS: equal keys go to the same partition; matches s3, s4 and s6 (21, 32, 23) | none |
| Cover | "Who really moves your rows?" + badge "SPARK SHUFFLE" | PASS | A question; engine named in the badge | none |
| caption (reworded) | "AQE is on by default since Spark 3.2." | PASS | TUNE: AQE "is enabled by default since Apache Spark 3.2.0" | none |
| caption, youtube | All other lines | PASS | Same sources as above | none |

Note: Spark SQL also pre-aggregates on the map side for SUM. Each partition here holds one row per key,
so the number of chips moved is still right.

## Code results

`.venv/bin/python scripts/run_snippet.py content/qu-002-spark-shuffle-visualized` (no `--write`): OK, matches expected.

| Block | Result | verified |
|---|---|---|
| 0 (sql, duckdb) | A 21, B 32, C 23 | true |

DuckDB is a fair proxy for the result of this portable query. It does not model the shuffle, which was checked against the Spark docs.

## Required fixes

None.

Cosmetic: the "Configured N = 200" chip overlaps the A and B columns.

VERDICT: PASS
