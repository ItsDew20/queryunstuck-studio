# qu-005 Fact-check v2: Designing a Clickstream Analytics Pipeline, End to End (9:00 longform)

Checked 2026-10-22 against spec.json and script.md v2 (46 scenes, 540 s), creative.md NEW LINES 1-11,
the lines moved from narration to the screen, and the reworded badges and stamps. Sources were re-opened
on 2026-10-22: Spark APIs on DataFrames/Datasets (watermark section), Kafka 4.3 introduction, BigQuery
partitioned tables + querying partitioned tables, DuckDB Hive partitioning. The DuckDB INSERT page timed
out, so that claim was checked by running DuckDB 1.5.6 directly (see Code). Lines reused word for word
from v1 keep their v1 verdicts.

## Watermark arithmetic (v18-v20), computed from block 2's data

| quantity | computed (DuckDB) | on screen | verdict |
|---|---|---|---|
| wall-clock delay of event 6 (ingest - event) | 09:21:40 - 09:04:00 = 0:17:40 | "17 min 40 s late on the clock" | OK |
| max event time seen when event 6 arrives | 09:06:40 (event 8) | "max seen is 09:06:40" | OK |
| event 6 behind max seen | 0:02:40 | "2 min 40 s in event time" | OK |
| watermark, 10-min threshold | 09:06:40 - 10 min = 08:56:40; 09:04:00 >= 08:56:40 -> inside | "watermark 08:56:40", "guaranteed" | OK |
| watermark, 2-min threshold | 09:06:40 - 2 min = 09:04:40; 09:04:00 < 09:04:40 -> past | "watermark 09:04:40", "best effort" | OK |

Spark guide wording (verbatim): "any data less than 2 hours behind (in terms of event-time) the latest data
processed till then is guaranteed to be aggregated" and "Data delayed by more than 2 hours is not
guaranteed to be dropped; it may or may not get aggregated." Also: watermark "set as (max event time -
'10 mins') at the beginning of every trigger". Event 8 is processed before event 6 arrives, so the
trigger-level watermark gives the same numbers as the row-by-row illustration. "guaranteed" and
"best effort, may or may not be counted" match the guide.

Note (non-blocking, important for QA): the guide's state rule keeps a window open "until (max event time
seen by the engine - late threshold > T)" for window end T. With the 10-min window 09:00-09:10 that v18
sets up and a 2-min threshold, the watermark (09:04:40) is still before 09:10, so real Spark would in fact
still aggregate event 6. "Best effort" is correct as the guarantee level, but no visual may show event 6
as dropped or struck in the 2-min case (v18 amber tint, v19/v20 amber "best effort" are fine).

## Claims: new and changed on-screen lines

| scene | line / overlay | verdict | source | fix |
|---|---|---|---|---|
| v01 | "Your dashboard says 4 clicks. There were 3." / guess [event 3 · event 4 · event 7] / "same event, 44 s apart" / "event 3 counted twice" | OK | blocks 4, 6 (click 4 -> 3); block 0 (clicks are events 3, 4, 7; copy 09:02:01 -> 09:02:45 = 44 s) | - |
| v02 | "And one purchase arrives 17 min 40 s late." / span 09:04:00 -> 09:21:40 | OK | block 1 (0:17:40) | - |
| v03 | "9 rows, 6 problems. Each chapter fixes one." | OK | editorial; block 0 has 9 rows | - |
| v03 ① | "3 users, 1 stream: whose order?" | OK | 3 distinct user_id (101, 102, 103) | - |
| v03 ② | "two clocks: which one counts?" | OK | event_time / ingest_time columns | - |
| v03 ③ | "17 min 40 s late" | OK (note) | block 1 | Optional: "arrives 17 min 40 s late", to match v02. v20 itself argues lateness is 2:40 in event time |
| v03 ④ | "a retry: same event twice" | OK | block 0 (event 3 twice); same framing as v1 s02 "(a retry)" | - |
| v03 ⑤ | "dashboard says 4" | OK | block 4 | - |
| v03 ⑥ | "grows every day" | **FAIL** | Not true of the table: all 9 rows fall on one date (count(distinct date) = 1). Growth is a scenario premise, and the brief requires each tag to be true of the table | Required, see below |
| v04 | "Kafka orders your topic." struck -> "Kafka orders each partition." MYTH | OK | Kafka 4.3 intro: "any consumer of a given topic-partition will always read that partition's events in exactly the same order as they were written" | - |
| v05/v07/v08 | partitions across brokers; same key -> same partition; one consumer per partition; one offset per partition | OK | Kafka 4.3 intro + design (v1 verdicts) | - |
| v07 | "User 101: view → click → purchase, in order" | OK | block 0: user 101's events 1, 4, 6 are written in that order | - |
| v11 | "Let the requirement pick the mode" (from s13) | OK | design advice, v1 | - |
| v12 | "Streaming: keeps processing as rows arrive" / "Batch: processes what has landed, then stops" / badge "a 09:04 purchase shows up at 09:21" | OK | v1 s10/s11; block 1 | - |
| v13 | event 6 -> 09:21 (by ingest_time), 09:04 (by event_time); event 8 -> 09:06 in both | OK | computed: date_trunc('minute') gives 09:21/09:04 for event 6 and 09:06/09:06 for event 8 | - |
| v14 | "Spark: event time is the time inside the data" / "Event 6: 17 min 40 s between the clocks" | OK | Spark getting-started; block 1 | - |
| v15 | offsets + checkpoints, replayable source | OK | v1 s12 | - |
| v17 | "Event 6 finally arrives at 09:21:40." / stamp "Spark: the watermark decides" | OK | block 0; Spark APIs guide | - |
| v18 | "Spark: watermark = max event time seen − threshold" / "Less late than the threshold: guaranteed" / "Later: best effort, may or may not be counted" | OK | Spark APIs guide (quoted above) | - |
| v19 | "Event 6 arrives: max seen is 09:06:40" / guess [17 min 40 s · 2 min 40 s], ✓ 2 min 40 s | OK | block 2 | - |
| v20 | 3 lines + "watermark 08:56:40" / "watermark 09:04:40" / "guaranteed" / "best effort" / badge "watermark moves only with newer events" | OK | computed above; Spark APIs guide | - |
| v21 | "✓ Watermark = max event time − threshold" | **FAIL** | Rule 7. The definition is Spark's (Flink and Beam/Dataflow define watermarks differently), and the board scene must stand alone. v18 scopes it, but this reworded badge drops the scope | Required, see below |
| v22 | guess [18 · 9 · 8], ✓ 8, 18 and 9 struck | OK | block 3 = 8 \| 8. Re-run: 2 plain loads into an unkeyed table = 18; a plain INSERT into the keyed table fails with ConstraintException. No plain-INSERT claim is on screen | - |
| v23 | "DuckDB: PRIMARY KEY (event_id) + ON CONFLICT DO NOTHING" / "ON CONFLICT needs a PRIMARY KEY or UNIQUE constraint" / "event 3 copy: skipped" / "retry: all skipped" / "Result: 8 rows, one per event" | OK | DuckDB 1.5.6: both `ON CONFLICT DO NOTHING` and `ON CONFLICT (event_id) DO NOTHING` without a key fail with a BinderException; block 3; a third load stays 8 and keeps the 09:02:01 copy. Line 2 is scoped by line 1 (DuckDB). Not universal: PostgreSQL accepts target-less DO NOTHING with no constraint, so keep the two lines in one scene | - |
| v24 | "Covers producer retries into Kafka, not every duplicate" | OK | Kafka design (v1 s23) | - |
| v25 | "Spark exactly-once: replayable source + idempotent sink" / "In-stream: dropDuplicates on event_id + event_time" / chip "event_id + event_time · with watermark" | OK | Spark getting-started + APIs guide (dedupe "using both the guid and the event time columns" with watermark) | - |
| v27-v30 | bronze click 4; medallion lines; "No constraint needed; rerun from bronze any time"; "Gold: click 3, page_view 3, purchase 2" / "There were 3."; chip "9 in, 8 out" | OK | Databricks medallion; blocks 4, 5, 6 | - |
| v31 | "Two guards, same 8 events" + card points | OK | block 3 (8 rows), block 5 (8 rows); DuckDB run | - |
| v34 | "Debug this: the query reads every day." / guess ✓ event_date | OK | depends on the event_date partitioning shown in the date tiles and v35 | - |
| v36 | "Here: in-memory table, real result, no real skipping"; chips "101: 1", "102: 1" | OK | block 7 (needs_manual_check) | - |
| v39-v40 | "Data past the watermark is always dropped?" -> MYTH "In Spark: best effort, may or may not be counted" | OK | Spark: "not guaranteed to be dropped; it may or may not get aggregated" | - |
| v41-v42 | "Exactly-once means no duplicates, automatically?" -> MYTH "In Spark: replayable source + idempotent sink" | OK | Spark getting-started | - |
| v43-v44 | "Partitioning always lets the engine skip data?" -> MYTH "BigQuery, DuckDB: only with a filter on the partition column" | OK | BigQuery querying-partitioned-tables: "To limit the partitions that are scanned in a query, filter the partitioning column using a constant expression"; dynamic values and OR with another column prevent pruning. DuckDB Hive partitioning: "Filters on the partition keys are automatically pushed down into the files", and no other partition-skipping mechanism is described. "only with" is stated as a necessary condition, not a sufficient one, so it holds for both. The BigQuery "only" is backed by the querying page, which I added to sources[]. Clustering (BigQuery) and row-group statistics (DuckDB) skip data without partitioning; this line is about partitioning, so it stays true | - |
| v45 | "9 rows in. 3 clicks out." | OK | block 0 + block 6 | - |
| v45 | pipeline Kafka → stream → idempotent sink 'keyed on event_id' → bronze 'raw' → silver 'deduped' | **FAIL** | Internally contradictory. A sink keyed on event_id in front of bronze would already drop the event 3 copy, so bronze could not hold 9 rows or give click 4 (v27, block 4) | Required, see below |
| v46 | "Spark watermarks measure lateness in event time, not wall-clock time." + CTA | OK | Stands alone and is scoped to Spark; guide: "behind (in terms of event-time) the latest data processed" | - |

Unscoped lines where behaviour differs by engine (rule 7): only v21 fails. v23 line 2 and v31's card
point are scoped by DuckDB on the same screen. v36 line 1 is v1 wording, followed by BigQuery and DuckDB lines.

## Code results

Run: `.venv/bin/python scripts/run_snippet.py content/qu-005-clickstream-analytics-pipeline-design --write`
(DuckDB 1.5.6). All 8 blocks OK and match expected_output exactly. Code is unchanged from v1.

| block | v2 scenes | result | verified |
|---|---|---|---|
| 0 | v01, v03, boards | 9 rows in arrival order | true |
| 1 | v14 | event 6 lag 0:17:40; event 3 copy 0:00:45 | true |
| 2 | v19, v20 | event 6: max_seen 09:06:40, behind 0:02:40, guaranteed / best effort | true |
| 3 | v22, v23 | 8 \| 8 | true |
| 4 | v27 | click 4, page_view 3, purchase 2 | true |
| 5 | v29 | 8 rows, first arrival of event 3 kept | true |
| 6 | v30 | click 3/3, page_view 3/3, purchase 2/2 | true |
| 7 | v36 | 101: 1, 102: 1 | true; needs_manual_check (an in-memory table cannot show pruning) |

Extra checks (not on-screen code): watermark values 08:56:40 / 09:04:40 and inside/past flags; minute
buckets for events 6 and 8; 3 users, 8 distinct events, 1 distinct date; plain double load = 18; ON
CONFLICT without a key raises a BinderException. Dialect: DuckDB-specific (strftime, INTERVAL, ON
CONFLICT); DuckDB is the named engine, so the run is a fair test. No block writes files.

## Non-blocking notes

- Spark window state (see the watermark note): never show event 6 as dropped in the 2-min case.
- DuckDB source URLs (`/docs/current/...`) now redirect to `/docs/2.0/...`; the content cited is unchanged.
- v03 ③: "arrives 17 min 40 s late" reads more consistently with the v20 thesis.
- v45 narration "written once" has the same problem as the v45 pipeline order; reword it with the fix below.
- render/thumbnail/music/viewer fields in spec.json are v1 and stale (as the scriptwriter noted).

## v1 (superseded)

### qu-005 Fact-check v1 (loop 3, final): Designing a Clickstream Analytics Pipeline, End to End

Re-checked 2026-10-17 against spec.json (42 scenes, 943 s), script.md and sources[]: Kafka 4.3
intro + design, Spark Structured Streaming getting-started + APIs on DataFrames/Datasets,
Databricks medallion, BigQuery partitioned tables, DuckDB Hive partitioning, DuckDB INSERT.

How I checked for changes: I diffed the current spec.json against the original scripted
spec.json from loop 1. Every difference is one of the loop-1 or loop-2 fixes below, plus the
matching duration tweaks (s01 31->30, s14 7->11, s25 22->20, s26 11->12, s35 9->10;
target_duration_sec 940->943). The only code change is block 3 (`ORDER BY ingest_time`).
sources[] is unchanged. script.md mirrors spec.json for every fixed scene.

#### Claim review by chapter (unchanged scenes keep their loop-1 verdicts)

| chapter | claims | verdict | source |
|---|---|---|---|
| Cold open + Intro | s00 framing ("worth knowing cold", every query run); s01 definitions, append-only framed as convention; s02 9 rows / 8 events, 44 s, 17 min 40 s | OK | blocks 0-1 |
| 1. Kafka | order per partition; partitions across brokers; same key -> same partition; one consumer per partition in a group; one offset per partition | OK | Kafka 4.3 intro + design |
| 2. Batch vs streaming | event time = time embedded in data; Spark offsets + checkpoints; freshness question; bucket by event time | OK | Spark getting-started; block 1 |
| 3. Watermarks | watermark = max event time seen - threshold; strict guarantee inside, best effort outside; lateness in event time; event 6 2:40 behind 09:06:40 | OK | Spark APIs guide; block 2 |
| 4. Idempotency | Kafka idempotent producer (producer ID + sequence); DuckDB enforced key + ON CONFLICT; Spark exactly-once = replayable sources + idempotent sinks; dropDuplicates with event_id + event_time / dropDuplicatesWithinWatermark | OK | Kafka design; DuckDB INSERT; Spark getting-started + APIs guide; block 3 |
| 5. Medallion | bronze / silver / gold per Databricks; 4 -> 3 clicks; ROW_NUMBER dedupe; rebuild silver from bronze | OK | Databricks medallion; blocks 4-6 |
| 6. Pruning | pruning needs a qualifying filter on the partition column; BigQuery fewer bytes; DuckDB Hive pushdown; no partition skipped on user_id filter | OK | BigQuery partitioned tables; DuckDB Hive partitioning; block 7 |
| Recap + Outro | six recap lines; silver partitioned by event_date; CTA | OK | as above |

#### Loop 1 fixes (confirmed)

| scene | issue | now reads | verdict |
|---|---|---|---|
| s01 | immutability stated as fact | "We treat events as append-only: a click that happened, happened." | OK |
| s12 | streaming offsets stated as universal | "Spark tracks how far each stream has read" | OK |
| s19 | watermark sentence wrong for 2-min case | "...so the watermark was still 09:06:40 minus the threshold." | OK |
| s21 | "will run twice / Retries guarantee it" | "Assume your pipeline runs twice." / "Retries make it likely." | OK |
| s24 | key-based dedupe stated as general warehouse practice | "DuckDB: PRIMARY KEY (event_id)"; "In DuckDB, the cleanest guard is an enforced key." | OK |
| s25 | exactly-once stated as universal | "Spark exactly-once: two ingredients"; "Spark's docs describe how Structured Streaming can ensure end-to-end exactly-once"; "In Spark, it's those two properties together." | OK |
| s26 | dropDuplicates("event_id") with watermark | "With watermark: key on event_id + event_time"; narration names dropDuplicatesWithinWatermark; beat `withWatermark("event_time", ...).dropDuplicates("event_id", "event_time")` | OK (both APIs are on the cited Spark APIs page) |
| s38 | "Nothing skipped" | "Filter only on user_id? No partition skipped" | OK |
| s40 | recap said gold partitioned | "And silver is partitioned by event_date, so queries filtering on date skip the other days." | OK |
| s00 / s14 / block 3 (optional) | soft claim / heuristic as fact / scan-order dependence | "worth knowing cold"; "Takeaway: ask how fresh it needs to be"; `ORDER BY ingest_time` | OK |

#### Loop 2 fixes (confirmed)

| scene | issue | now reads (spec.json and script.md) | verdict |
|---|---|---|---|
| s35 | "Partition pruning isn't automatic." contradicted DuckDB ("automatically pushed down") and BigQuery | on-screen "Pruning needs a filter on the partition column." (47) / "Miss it, and no partition is skipped." (37); narration "Partition pruning only kicks in when your query filters on the partition column." | OK (BigQuery: qualifying filter on partitioning column -> skip remaining partitions; DuckDB: filters on partition keys pushed down) |

#### Watermark ruling

The script is correct. Spark's guide measures lateness in event time against the latest data
processed: "any data less than 2 hours behind (in terms of event-time) the latest data processed
till then is guaranteed to be aggregated", and data beyond the threshold "may or may not get
aggregated". Event 6 (09:04:00) arrives when the max event time seen is 09:06:40, so it is
2 min 40 s behind. 10-min threshold: guaranteed. 2-min threshold: best effort. The
17 min 40 s wall-clock delay doesn't matter. research.md section 3 was wrong in loop 1
(it measured by wall clock) and is now corrected by the researcher.

#### Code results

Run: `.venv/bin/python scripts/run_snippet.py content/qu-005-clickstream-analytics-pipeline-design --write` (DuckDB 1.5.6). All 8 blocks OK and match expected.

| block | scene | result | verified |
|---|---|---|---|
| 0 | s02 | 9 rows in arrival order | true |
| 1 | s11 | event 6 lag 0:17:40; event 3 copy 0:00:45 | true |
| 2 | s18 | event 6: max_seen 09:06:40, behind 0:02:40, guaranteed / best effort (illustration, labelled) | true |
| 3 | s24 | 8 \| 8 with ORDER BY ingest_time; first arrival of event 3 kept; third load still 8 | true |
| 4 | s30 | click 4, page_view 3, purchase 2 | true |
| 5 | s31 | 8 rows | true |
| 6 | s32 | click 3/3, page_view 3/3, purchase 2/2 | true |
| 7 | s37 | 101:1, 102:1 | true; needs_manual_check: true (correct: an in-memory table can't show pruning) |

- No block writes to disk: no COPY, EXPORT, ATTACH, INSTALL or file reads.
- Dialect: DuckDB-specific (strftime, INTERVAL, ON CONFLICT). DuckDB is the stated engine, so the run is a fair test.
- On-screen numbers match the outputs: 9 rows / 8 events, 44 s, 17 min 40 s, 09:06:40, 2 min 40 s, 8 rows, click 4 -> 3, page_view 3, purchase 2.

#### Non-blocking notes (downstream)

- Block 7 shows the query result, not pruning. Keep the s37 on-screen caveat, and QA should check the "bytes scanned" bar isn't presented as a measured figure.
- dropDuplicatesWithinWatermark is a newer Spark API. Copy should not imply it exists in old versions.
- s05 "same key, same partition" assumes the partition count is unchanged. Any caveat added later needs a source.
- Captions and descriptions must not reintroduce removed wording ("Retries guarantee it", "exactly-once needs two things", "pruning isn't automatic", "interviewers love").

v1 verdict: PASS (superseded by the v2 verdict above)

## v2 verdict: required fixes (exact wording)

1. **v03 tag ⑥** (on the table title): replace "grows every day" with **"not partitioned yet"**.
2. **v21 on-screen text**: replace "✓ Watermark = max event time − threshold" with
   **"✓ Spark: watermark = max event time − threshold"**. Narration: "Fixed: in Spark, watermark equals max
   event time minus threshold."
3. **v45 pipeline** (beat column): drop the separate sink node in front of bronze, so it reads
   **Kafka → stream → bronze → silver → gold → tile node**, with sublabels Kafka 'key user_id' · stream
   'event_time + watermark' · bronze 'raw, as it arrived' · silver 'deduped on event_id, by event_date' ·
   gold 'aggregated'. Narration: "One click, the whole pipeline. Keyed by user_id, counted by event time,
   guarded by a watermark, kept raw in bronze, deduped on event_id in silver, aggregated in gold. Nine rows
   in, three clicks out."

Everything else passes, including all 8 code blocks. Status stays `scripted` until these three are fixed.

Pass 1 verdict: FAIL (see pass 2 below)

## v2 pass 2 (2026-10-22): re-check after the orchestrator's fixes

Method: `git diff` of script.md and spec.json against HEAD 200945b, plus a scripted comparison of
`on_screen_text` and `narration` for all 46 scenes, spec.json vs the script.md v2 tables.

### Required fixes

| scene | fix | spec.json | script.md | verdict |
|---|---|---|---|---|
| v03 tag ⑥ | "not partitioned yet" | yes | yes | OK: true of the table (in-memory, no partitions); sets up ch 6 |
| v03 tag ③ (optional) | "arrives 17 min 40 s late" | yes | yes | OK: block 1 lag 0:17:40; matches v02 |
| v21 | "✓ Spark: watermark = max event time − threshold" + narration "Fixed: in Spark, watermark equals max event time minus threshold." | yes | yes | OK: Spark APIs guide; rule 7 satisfied |
| v45 | Kafka → stream → bronze → silver → gold → tile; sublabels 'raw, as it arrived', 'deduped on event_id, by event_date'; new narration | yes | yes | OK: consistent with v27 (bronze click 4), block 5 (dedupe on event_id), v35 (event_date partitions) |
| v20 constraint | event 6 never shown dropped or struck | yes (beat ends "FACT-CHECK CONSTRAINT: ...") | **no** (beat unchanged) | **FAIL**: beat drift between files |

The v20 constraint text in spec.json is accurate. The 2.5 s strike in that beat hits the wall-clock bar,
not event 6, so it is compatible.

### spec.json vs script.md v2

- on_screen_text: 46/46 scenes identical. narration: 46/46 identical.
- beat: 45/46 identical; v20 differs (constraint missing from script.md).

### Unrequested change

- **v34 narration** (both files) changed from "Silver grows every day, and this query reads every day."
  to "Silver not partitioned yet, and this query reads every day." This was not requested (it looks like a
  find-and-replace of the tag ⑥ wording), and the sentence is missing a verb. Not on screen, but the
  narration is kept for a future voice track and must be correct.

### Nothing else changed

- script.md: only v03, v21, v34 and v45 rows changed; the v1 (superseded) section is untouched.
- spec.json: only the v03, v20, v21, v34 and v45 scene fields, plus my pass 1 source and history entry and
  the orchestrator's history entry. No earlier history entries were edited. code_blocks are unchanged.
- Code: all 8 blocks re-run (DuckDB 1.5.6), all match expected_output; verified stays true.

### Pass 2 required fixes (exact wording)

1. **v34 narration** (spec.json and script.md): "Debug this. Silver isn't partitioned yet, so this query
   reads every day. It filters on user_id. Which filter lets the engine skip days? Pause. The one on
   event_date."
2. **v20 beat in script.md**: append the same sentence spec.json has: "FACT-CHECK CONSTRAINT: event 6 is
   never shown dropped or struck (in Spark the 09:00-09:10 window is still open at watermark 09:04:40, so it
   would still be counted); only its guarantee level changes."

All on-screen text passes. Status stays `scripted` until these two are fixed.

Pass 2 verdict: FAIL (see pass 3 below)

## v2 pass 3 (2026-10-22): re-check of the two pass 2 fixes

| check | result | verdict |
|---|---|---|
| v34 narration (spec.json and script.md) | exactly "Debug this. Silver isn't partitioned yet, so this query reads every day. It filters on user_id. Which filter lets the engine skip days? Pause. The one on event_date." | OK: true of the unpartitioned table; grammatical |
| v20 beat in script.md | ends with the same FACT-CHECK CONSTRAINT sentence as spec.json | OK |
| spec.json vs script.md v2, scripted comparison | on_screen_text 46/46, narration 46/46, beat 46/46 identical | OK |
| nothing else changed | script.md diff vs HEAD 200945b: only the v03, v20, v21, v34 and v45 rows (v1 section untouched). spec.json: only the v03, v20, v21, v34 and v45 scene fields, the added BigQuery source and appended history; no earlier history edited; "not partitioned yet" appears only in v03 | OK |
| code | all 8 blocks re-run (DuckDB 1.5.6), all match expected_output, verified true (block 7 needs_manual_check) | OK |

Every v2 claim, overlay string and code block passes. Downstream constraint carried into the beat: in the
2-min case event 6 is "best effort", never shown dropped or struck. Status -> `fact-checked`.

VERDICT: PASS
