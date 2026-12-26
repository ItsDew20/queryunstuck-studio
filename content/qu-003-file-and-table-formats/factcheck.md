# qu-003 Fact-check v2: 10 Must-Know File & Table Formats (reel-list + carousel)

> Current verdict: see "## v2 pass 3" at the end of this file.

Checked 2026-10-22 by the fact-checker against the v2 script (script.md v2, spec.json scenes + carousel).
I downloaded and searched the primary pages for every new line: RFC 4180 (rfc-editor.org .txt), the raw Avro spec,
the raw Iceberg `format/spec.md` (main), the raw Delta `PROTOCOL.md` (master), and hudi.apache.org
`docs/write_operations`, `docs/table_types` and `docs/overview` (site shows Version 1.2.1).
Lines reused word for word from v1 passed in v1 and were not re-litigated. They are listed only where their position or role changed.

## New lines (blocking review)

| # | Where | On-screen line | Verdict | Source (exact text) | Fix |
|---|---|---|---|---|---|
| 1 | s2 | "Row formats store whole records" | Supported | RFC 4180 s.2: "Each record is located on a separate line"; Avro spec, Object Container Files: "all objects stored in the file must be written according to that schema"; Records: "a record is encoded as just the concatenation of the encodings of its fields" | none (plain JSON is only loosely row-based, same caveat as v1 #4, acceptable) |
| 2 | s4, slide 4 | "Iceberg's spec allows Parquet, Avro or ORC files" | Supported | Iceberg spec: "manage large analytic tables using immutable file formats: Parquet, Avro, and ORC"; data file `file_format`: "`avro`, `orc`, or `parquet`" | none. "allows" (not "only") is correct, since `puffin` exists for delete/stat files |
| 3 | s5 | "Readers see a consistent snapshot" | Supported, scoped to Delta | Delta PROTOCOL.md goals: "Snapshot Isolation for Reads - readers can read a consistent snapshot of a Delta table, even in the face of concurrent writes." | none, on the condition that the visual-director renders it as the note line attached to the Delta Lake chip and not as a free-standing line. Unattached, it reads as a claim about all table formats |
| 4 | s5 | "A commit swaps in a new snapshot atomically" | **FAIL: overgeneralised** | Iceberg spec: "All changes to table state create a new metadata file and replace the old metadata with an atomic swap. The table metadata file tracks ... snapshots". The atomic unit is the **metadata file**. Not every commit adds a snapshot. Schema-evolution and property changes commit new metadata with no new snapshot, and "schema evolution" is the line right above this one on the same screen. Data writes do produce a snapshot ("the list of manifests always changes to produce a new snapshot") | Reword to **"A write commits a new snapshot via atomic metadata swap"** (55 chars). Optional narration: "Iceberg commits each write as a new snapshot, with one atomic metadata swap, and the old one is still there for time travel." |
| 5 | s6 | "upsert" / "update #2" / "insert #4" | Supported | Hudi write_operations, UPSERT: "the default operation where the input records are first tagged as inserts or updates by looking up the index." Key 2 exists in the sample `orders` table, so it is tagged as an update. Key 4 does not, so it is an insert. The tags show the outcome of the index lookup. The scene's Hudi chip scopes them to Hudi | none. Script/spec still say "source pending"; that note is now stale (see housekeeping) |
| 6 | s6 | "incremental run: only new changes" | **FAIL: unscoped + drops the anchor** | Hudi table_types: "Incremental queries only return new data written to the table since an instant on the timeline." The source's meaning depends on "since an instant", and the label drops it ("new" relative to what?). Hudi calls this an incremental **query**, not a "run". "Changes" is also loose: the Latest State incremental query returns the inserted/updated records' latest values, and deletes are not returned (that is the CDC mode). The label is a reader glyph that floats away from the Hudi chip, so a muted viewer can read it as generic behaviour | Reword to **"Hudi incremental query: new data since a given time"** (51 chars). Optional narration: "Hudi does upserts and deletes, and a Hudi incremental query reads only new data since a given time." |
| 7 | slide 2 | "CSV gotcha: RFC 4180 is 'Informational', not a standard" | Supported | RFC 4180 header: "Category: Informational"; Status of This Memo: "It does not specify an Internet standard of any kind." | none |

## Other on-screen copy (new position or role)

| # | Where | Line | Verdict | Source | Fix |
|---|---|---|---|---|---|
| 8 | s3 title | "Parquet and ORC store columns on disk" | Supported | parquet.apache.org overview: "column-oriented data file format"; orc.apache.org: columnar file format (v1 #10, #11) | none |
| 9 | s4, slide 4 | "Table formats sit on top of data files like Parquet" | Supported | Iceberg spec (above); Delta PROTOCOL.md (data files + `_delta_log`, Parquet checkpoints/type mappings); Hudi overview: "keeping your data in open file formats" | none |
| 10 | s4, slide 4 | Myth "Iceberg replaces Parquet" (struck) | Acceptable as the wrong claim | Contradicted by #2 and #9 | In the reel the "Myth" label must be visible from s4 frame 0, before the strike draws at 0.5 s, and the strike and dim must hold to the end of the scene (QA check). Slide 4's title "Myth: Iceberg replaces Parquet" carries the label in the same string, so it is acceptable. When `scene` slides land, render it struck as in the reel |
| 11 | s5 | "S1 · time travel" (ghost) | Supported (label) | Iceberg spec, Point in Time Reads (Time Travel): uses "snapshot-log" to find the snapshot at a time; iceberg.apache.org "Time-travel enables reproducible queries" | none. Non-blocking: snapshots can be expired ("Table snapshots expire and are removed from metadata"). Avoid "always" in any caption/narration |
| 12 | s5 | region tags "file format" (tiles) / "table format" (layer) | Supported | v1 #17-#18 (Parquet = file format; Iceberg/Delta = table format) | none. The tags must sit on the Parquet tiles and the layer respectively |
| 13 | s1 | "So what is it?" / "Iceberg ?" | No claim (question) | n/a | none |
| 14 | s7 | "All 10. Screenshot this." / "1-4: CSV, JSON, JSON Lines, Avro" / "5-7: Parquet, ORC, Arrow" / "8-10: Delta Lake, Iceberg, Hudi" | Supported | Grouping matches v1 #4, #9, #13. The card item notes are word for word v1 #5-#8, #10-#12, #14-#16 (checked against script.md) | none |
| 15 | s8 | "N MUST-KNOW" / "Files store data. Tables track files." / "Save this for your next interview" | Series chip / v1 #19 / CTA | v1 | none |
| 16 | slides 1, 3, 5, 6, 7 | cover, items 5-7, items 8-10, file vs table, takeaway | Reused v1 lines | v1 #1-#2, #10-#20 | none |

Line lengths: longest current reel line is 51 chars. Both required rewordings are 55 and 51 chars. Scene durations sum to 29.0 s = `target_duration_sec`.

## Code results

`code_blocks` is empty, so nothing is shown on screen as code. `.venv/bin/python scripts/run_snippet.py content/qu-003-file-and-table-formats` exit 0, no output. No `verified` flags apply.

## Housekeeping (non-blocking, scriptwriter)

- script.md s6 and spec.json s6 `beat` still say the Hudi lines are "source pending". Both sources are now in `sources[]`; remove the stale notes.
- `carousel.urls` has 6 URLs for 7 slides (renderer will regenerate; flagging so it is not shipped mismatched).
- Narration for s5/s6 should follow the reworded lines (suggested text in #4 and #6).

## Required fixes (scriptwriter), exact wording

1. s5: replace "A commit swaps in a new snapshot atomically" with **"A write commits a new snapshot via atomic metadata swap"** (spec.json `scenes[s5-layer].on_screen_text[4]` and script.md).
2. s6: replace "incremental run: only new changes" with **"Hudi incremental query: new data since a given time"** (spec.json `scenes[s6-hudi].on_screen_text[5]`, the s6 beat label, and script.md).

Everything else passes. Re-check needed only for these two lines after the fix.

Pass 1 verdict: FAIL. (Pass 2 is at the end of this file.)

## v1 (superseded)

## qu-003 Fact-check (pass 2): 10 Must-Know File & Table Formats (CSV to Iceberg)

Re-checked 2026-10-17 by fact-checker after scriptwriter loop 1. Re-read spec.json and script.md. Sources are the same as pass 1: every URL in `sources[]` was opened, including the raw Avro, Iceberg and Delta specs on GitHub and the Arrow FAQ.

### Loop 1 fixes

| Item | Pass 1 | Now | Status |
|---|---|---|---|
| s3 Arrow (blocking) | "Arrow: columnar in memory, not storage" | "Arrow: columnar in memory, built for compute". Narration and beat updated | Fixed. Supported by the Arrow FAQ: "in-memory format meant primarily for direct and efficient use for computational purposes" |
| s3 Parquet | "column-oriented file, compressed" | "column-oriented file, built-in compression" (51 chars) | Fixed. Parquet overview: "provides high performance compression and encoding schemes" |
| s2 Avro narration | "Avro, which embeds its schema" | "Avro files, which embed their schema" | Fixed. Avro spec: container file header `avro.schema` "(required)" |
| s1 hook | "10 formats, one screen." | "10 formats, 25 seconds." | Fixed. Scene durations sum to 25 s, which equals `target_duration_sec` |

No other on-screen text changed. Longest line is 51 chars (limit 60).

### Claims

| # | Scene | On-screen claim | Verdict | Source | Fix |
|---|---|---|---|---|---|
| 1 | s1 | "Parquet is a file format." | Supported | parquet.apache.org/docs/overview: "column-oriented data file format" | none |
| 2 | s1 | "Iceberg is not." | Supported | iceberg.apache.org: "The open table format for analytic datasets"; Iceberg spec: "This table format tracks individual data files" | none |
| 3 | s1 | "10 formats, 25 seconds." | Supported | spec.json scenes: 2+6+5+6+3+3 = 25 s; 10 items listed | none |
| 4 | s2 | "Row-based files" (header) | Acceptable | RFC 4180, jsonlines.org, Avro spec (blocks of serialized records) | Plain JSON is only loosely row-based. A common shorthand, acceptable. |
| 5 | s2 | "CSV: plain-text rows, comma-separated" | Supported | RFC 4180: one record per line, fields "separated by commas", `text/csv` | none |
| 6 | s2 | "JSON: text format for structured data" | Supported | RFC 8259: "text-based ... portable representation of structured data" | none |
| 7 | s2 | "JSON Lines: one JSON value per line" | Supported | jsonlines.org: "any JSON value is permitted", `\n` terminator | none |
| 8 | s2 | "Avro: binary rows, schema embedded" | Supported (scoped to files by header) | Avro spec, Object Container Files: `avro.schema` required in header | none |
| 9 | s3 | "Columnar + in-memory" | Supported | Parquet overview, ORC docs, Arrow home | none |
| 10 | s3 | "Parquet: column-oriented file, built-in compression" | Supported | Parquet overview | none |
| 11 | s3 | "ORC: columnar file, created for Hive" | Supported | orc.apache.org/docs: "we created ORC files as part of the initiative to massively speed up Apache Hive" | none |
| 12 | s3 | "Arrow: columnar in memory, built for compute" | Supported | arrow.apache.org: "columnar memory format ... organized for efficient analytic operations"; arrow.apache.org/faq | none |
| 13 | s4 | "Table formats: metadata over data files" | Supported | Iceberg spec; Delta PROTOCOL.md; Hudi overview ("open table format") | none |
| 14 | s4 | "Delta Lake: ACID transaction log" | Supported | Delta PROTOCOL.md: data files + transaction log in `_delta_log`, "maintaining ACID semantics" | none |
| 15 | s4 | "Iceberg: snapshots, schema evolution, time travel" | Supported | Iceberg spec (snapshots, "full schema and partition spec evolution"); iceberg.apache.org ("Time-travel enables reproducible queries") | none |
| 16 | s4 | "Hudi: upserts, deletes, incremental processing" | Supported | hudi.apache.org/docs/overview: "efficient upserts/deletes", "efficient incremental batch pipelines" | none |
| 17 | s5 | "File format: how bytes sit in a file" | Supported (definitional) | Parquet / ORC / Avro specs define the on-file layout | none |
| 18 | s5 | "Table format: which files form the table" | Supported (simplified) | Iceberg spec: "tracks individual data files in a table"; Delta protocol | none |
| 19 | s6 | "Files store data. Tables track files." | Supported (slogan) | Same as rows 17-18 | none |
| 20 | s6 | "Save this for your next interview" | CTA, no claim | n/a | none |

Narration lines (optional voice-over) were also checked. "Parquet and ORC store columns on disk" and "Table formats sit on top of data files like Parquet" are supported by the same sources.

### Code results

`code_blocks` is empty, so there is nothing to execute. `.venv/bin/python scripts/run_snippet.py content/qu-003-file-and-table-formats --write` was re-run: exit code 0, no output. No `verified` flags apply.

### Non-blocking note

- `hook_options[2]` still says "10 formats, one screen." It is not on screen, but the copywriter should not reuse it unless the storyboard really shows all 10 items on one card.

v1 verdict: PASS (superseded by v2 above)

## v2 pass 2

Re-checked 2026-10-22 after the orchestrator applied the pass 1 rewordings. I diffed spec.json and script.md against HEAD (200945b).

### Fix verification

| Item | spec.json | script.md | Status |
|---|---|---|---|
| s5 on-screen "A write commits a new snapshot via atomic metadata swap" | `on_screen_text[4]` exact, 55 chars | v2 table + source mapping exact | Fixed |
| s6 on-screen "Hudi incremental query: new data since a given time" | `on_screen_text[5]` exact, beat reader label exact | v2 table exact | Fixed |
| s5 narration | new `narration` field = suggested text exactly | **NOT updated**: still "Iceberg commits a new snapshot in one swap, and the old one is still there for time travel." | Mismatch |
| s6 narration | new `narration` field = suggested text exactly | **Wrong**: "Hudi does upserts and deletes, and an Hudi incremental query reads only the new changes." That is a find-replace artifact. It has "an Hudi", and it keeps "only the new changes", the unanchored claim that failed in pass 1 | **FAIL** |
| Carousel | no slide carried the Hudi line; slides 2-6 unchanged | n/a | OK |

### Unrequested changes found

- spec.json carousel slide 1 (cover) and slide 7 (takeaway) gained `"lines": []`. They hold no text, so nothing changes on screen. The validator accepts them. Not blocking, but it was not part of the stated fix.
- spec.json scenes s5/s6 gained a `narration` field (schema allows it). Its content is correct.
- No other on-screen text, scene, duration, source or carousel line changed. Longest reel line is 55 chars. Scenes total 29.0 s.

### Still stale (non-blocking, flagged in pass 1)

- script.md Fallbacks still say "It is NOT in `sources[]` yet. The researcher must add it before fact-check." and "The researcher must add it. If not added, shorten the label to ...". These contradict the new "source added 2026-10-22" headers. Delete those sentences.
- spec.json s6 `beat` still ends "The upsert tags and reader label are NEW LINES that need sources added by the researcher (see script.md)." Replace it with "Sources: hudi write_operations + table_types (added 2026-10-22)."
- `carousel.urls` has 6 URLs for 7 slides (renderer).

### Code results

`code_blocks` is empty. `run_snippet.py` exit 0. `validate_spec.py`: 0 errors.

### Required fixes (exact wording)

script.md is the scriptwriter's and narrator's reference and now disagrees with spec.json. Its s6 narration also brings back the claim that failed in pass 1. Make the script.md "optional narration" cells match spec.json word for word:

1. s5: "Iceberg commits each write as a new snapshot, with one atomic metadata swap, and the old one is still there for time travel."
2. s6: "Hudi does upserts and deletes, and a Hudi incremental query reads only new data since a given time."

All on-screen copy (reel and carousel) now passes. After these two script.md edits, pass 3 is a text-match check only.

Pass 2 verdict: FAIL.

## v2 pass 3

Re-checked 2026-10-22. I diffed spec.json and script.md against HEAD (200945b) and against the pass 2 state.

| Check | Result |
|---|---|
| s5 narration | script.md cell ends with "Iceberg commits each write as a new snapshot, with one atomic metadata swap, and the old one is still there for time travel." This matches spec.json `narration` word for word. script.md also keeps the two lead-in sentences ("A table format is metadata over data files. Delta keeps an ACID transaction log."), which are supported by v1 #13-#14. spec.json `narration` holds only the Iceberg sentence. Not a fact issue, but the voice-over owner should use one version |
| s6 narration | "Hudi does upserts and deletes, and a Hudi incremental query reads only new data since a given time." is identical in both files. "an Hudi" is gone | 
| s6 beat | stale sentence replaced with "sourced (Hudi write_operations, table_types; added 2026-10-22)". Accurate |
| script.md Fallbacks | "NOT in `sources[]` yet" replaced with "Added to `sources[]` on 2026-10-22." One stale clause remains in the table_types bullet: "The researcher must add it. If not added, shorten the label to ..." Non-blocking, delete when convenient |
| Anything else | No other on-screen line, scene, duration, source or carousel line changed since pass 2. Earlier history entries are unedited. Longest reel line is 55 chars. Scenes total 29.0 s |
| Code | `code_blocks` is empty; nothing to execute |

All on-screen copy (reel and carousel) and both narration cells are supported by `sources[]`. No blocking issues remain.

VERDICT: PASS
