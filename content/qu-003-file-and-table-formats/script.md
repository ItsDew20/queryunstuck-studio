# qu-003 Script v2: 10 Must-Know File & Table Formats (reel-list + carousel)

**Series:** N MUST-KNOW (badge top-left on frame 0, counter pill 0/10 -> 10/10, EndCard series chip).
**Hook:** Parquet is a file format. Iceberg is not. (+ "So what is it?") Complete on frame 0.
**Angle:** one-table story. The same 3 `orders` rows, (1, A, 9.5) (2, B, 4.0) (3, A, 7.0), go through all 10
formats: row bytes -> columns -> memory -> a metadata layer over Parquet files.
**Signature visual:** s5 at 4.0 s, every pointer arrow swaps from snapshot S1 to S2 in one frame; S1 stays as a ghost "S1 · time travel".

Total: 29.0 s (reel-list ≤ 30 s). No code blocks. Plan: `creative.md`. If engine auto-stretch pushes it past
30 s, trim s3 to 5.0 s first, then s2 to 3.5 s.

| scene id | seconds | on-screen title/text | what moves on screen | optional narration |
|---|---|---|---|---|
| s1-hook | 2.0 | Parquet is a file format. Iceberg is not.<br>So what is it?<br>(layer label) Iceberg ? | Frame 0: text drawn, badge "N MUST-KNOW" + counter "0/10", two striped Parquet tiles (part-0.parquet, part-1.parquet) at the bottom, dashed "Iceberg ?" layer already sliding down. Stops ~70% of the way at 0.8 s; "?" pulses and arrow stubs flicker twice. | Parquet is a file format. Iceberg is not. So what is it? |
| s2-rows | 4.0 | Row-based files<br>Row formats store whole records **[NEW]**<br>chips: CSV: plain-text rows, comma-separated / JSON: text format for structured data / JSON Lines: one JSON value per line / Avro: binary rows, schema embedded | 0.0-0.6 nine cells fly from the mini `orders` table into one strip, record by record (colours interleave, record dividers). New chip every ~0.9 s. At Avro a "schema" block slides into the front and pushes the chips right. Counter 1->4. | Row formats store whole records. CSV, JSON, JSON Lines. Avro files embed their schema. |
| s3-columns | 5.5 | Parquet and ORC store columns on disk<br>chips: Parquet: column-oriented file, built-in compression / ORC: columnar file, created for Hive / Arrow: columnar in memory, built for compute | 0.2 every chip arcs to its column slot: three solid colour blocks, brackets order_id / customer / amount. 2.8 the amount block brightens and grows, the other two dim to 30% under a cursor sweep (visual only, no text chip). 4.2 the strip lifts from the "on disk" lane to the "in memory" lane. Counter 5->7. | Same rows, sorted into columns. Parquet and ORC store columns on disk. Arrow is columnar in memory, built for compute. |
| s4-myth | 2.0 | Myth<br>~~Iceberg replaces Parquet~~<br>Table formats sit on top of data files like Parquet<br>Iceberg's spec allows Parquet, Avro or ORC files **[NEW]** | Wrong claim in large type. 0.5 red strike draws left to right, text dims. 1.0 green correction pops in, detail fades in under it. The colours flip from the blue/yellow strip to red/green. | "Iceberg replaces Parquet"? No. Table formats sit on top of data files like Parquet. |
| s5-layer | 6.5 | Table formats: metadata over data files<br>tags: file format / table format<br>Delta Lake: ACID transaction log + Readers see a consistent snapshot **[NEW]**<br>Iceberg: snapshots, schema evolution, time travel + A write commits a new snapshot via atomic metadata swap **[NEW]**<br>ghost: S1 · time travel | 0.2 dashed layer drops onto part-0/part-1, arrows draw (S1). 0.8 region tags pop. 1.6 `_delta_log` in the layer gains "commit 1". 3.4 part-2.parquet slides up. **4.0 every arrow switches to S2 in one frame, layer flashes.** 4.8 S1 arrows stay as dashed ghosts labelled "S1 · time travel". Counter 8->9. | A table format is metadata over data files. Delta keeps an ACID transaction log. Iceberg commits each write as a new snapshot, with one atomic metadata swap, and the old one is still there for time travel. |
| s6-hudi | 4.0 | Table formats: metadata over data files (continued)<br>Hudi: upserts, deletes, incremental processing<br>tags: upsert / update #2 / insert #4 **[NEW, source added 2026-10-22]**<br>reader: Hudi incremental query: new data since a given time **[NEW, source added 2026-10-22]** | Opens in s5's end state. 0.3 Hudi chip. 0.9 a small "changes" file slides in with two tags under "upsert". 1.6 a reader enters from the right; its arrow goes only to the new file, the older tiles dim. Counter 10/10, tick burst. | Hudi does upserts and deletes, and a Hudi incremental query reads only new data since a given time. |
| s7-cheatsheet | 2.5 | All 10. Screenshot this.<br>1-10, each name + its checked note (same wording as the chips above) | All 10 on one dense card at once, then a highlight sweeps 1->10, so the frame never freezes. | All ten. Screenshot this. |
| s8-end | 2.5 | N MUST-KNOW (series chip)<br>Files store data. Tables track files.<br>Save this for your next interview | EndCard with the series chip above the headline and the save CTA. No counter. | Files store data. Tables track files. Save this for your next interview. |

s7 card items, word for word: 1. CSV: plain-text rows, comma-separated · 2. JSON: text format for structured data ·
3. JSON Lines: one JSON value per line · 4. Avro: binary rows, schema embedded · 5. Parquet: column-oriented file,
built-in compression · 6. ORC: columnar file, created for Hive · 7. Arrow: columnar in memory, built for compute ·
8. Delta Lake: ACID transaction log · 9. Iceberg: snapshots, schema evolution, time travel · 10. Hudi: upserts,
deletes, incremental processing. (`scenes[].on_screen_text` for s7 lists only the three groups, because the schema
caps a scene at 6 lines.)

## Carousel v2 (7 slides)
| # | intended kind | title | lines | status in spec.json |
|---|---|---|---|---|
| 1 | cover | Parquet is a file format.\nIceberg is not. | subtitle: 10 must-know file & table formats, CSV to Iceberg | cover (kept) |
| 2 | scene (StorageLayout end state: rows + schema block) | Row-based files | 1-4 as in v1 + "CSV gotcha: RFC 4180 is 'Informational', not a standard" **[NEW]** | list, start 1 |
| 3 | scene (StorageLayout end state: columns, amount bright, others dim) | Columnar + in-memory | 5-7 as in v1 (the SUM(amount) line is cut, see Fallbacks) | list, start 5 |
| 4 | scene (Callout strike end state) | Myth: Iceberg replaces Parquet | Table formats sit on top of data files like Parquet / Iceberg's spec allows Parquet, Avro or ORC files **[NEW]** | list |
| 5 | scene (FileLayer after the S2 swap + `_delta_log` entry + Hudi file) | Table formats: metadata over data files | 8-10 as in v1 | list, start 8 |
| 6 | scene (FileLayer annotated: leader lines to "File format: how bytes sit in a file" and "Table format: which files form the table") | File format vs table format | none once it's a diagram (the two annotation texts are lines for now) | list |
| 7 | takeaway | Files store data. Tables track files. | subtitle: Save this for your next interview | takeaway (kept) |

The schema has no `scene` slide kind yet, and `additionalProperties: false` blocks `component`/`props`. Slides 2-6
stay `list` until the schema lands (engine track A). Then the visual-director switches them to `scene` and adds
component/props/`at: "end"`. When slide 6 becomes a diagram, drop its `lines`, because the annotations carry the text.

## Fallbacks applied (creative.md)
- **s3 / slide 3 "SUM(amount) can skip the other columns": CUT.** parquet.apache.org/docs/overview only says
  "column-oriented ... efficient data storage and retrieval" and does not state column skipping. The dim-only
  visual stays, with no text chip. It can come back if the researcher adds a Parquet doc that states it.
- **s6 upsert tags ("upsert", "update #2", "insert #4"): source added 2026-10-22.** creative.md's fallback is that the
  researcher adds Hudi's write-operations page. https://hudi.apache.org/docs/write_operations says UPSERT input
  records "are first tagged as inserts or updates". Added to `sources[]` on 2026-10-22.
- **s6 reader "Hudi incremental query: new data since a given time": source added 2026-10-22.** The overview in `sources[]` only says
  "efficient incremental batch pipelines". https://hudi.apache.org/docs/table_types says "Incremental queries only
  return new data written to the table since an instant on the timeline". The researcher must add it. If not
  added, shorten the label to "Hudi incremental query".

## Source mapping (new lines)
- Row formats store whole records: RFC 4180 ("Each record is located on a separate line") + Avro spec (container file of serialized objects).
- RFC 4180 'Informational': rfc-editor.org/rfc/rfc4180 ("Category: Informational").
- Iceberg's spec allows Parquet, Avro or ORC: iceberg.apache.org/spec + raw spec ("immutable file formats: Parquet, Avro, and ORC").
- Readers see a consistent snapshot: Delta PROTOCOL.md ("readers can read a consistent snapshot of a Delta table").
- A write commits a new snapshot via atomic metadata swap: Iceberg spec ("All changes to table state create a new metadata file and replace the old metadata with an atomic swap"; the metadata tracks snapshots).
- All other lines are the v1 fact-checked lines (factcheck.md #1-#20) or v1 narration the fact-checker noted as supported.
- Still omitted: benchmarks, superlatives, company usage, engine support, ORC ACID, Iceberg v2/v3, Delta UniForm, Avro+Kafka.

## v1 (superseded)

**Hook:** Parquet is a file format. Iceberg is not. 10 formats, 25 seconds.

Total: 25 s. Single dense cheat-sheet; full list is repeated in the caption. No code blocks.

| scene id | seconds | on-screen title/text | what moves on screen | optional narration |
|---|---|---|---|---|
| s1-hook | 2 | Parquet is a file format.<br>Iceberg is not.<br>10 formats, 25 seconds. | Title snaps in; "is not" pops on Iceberg. | Parquet is a file format. Iceberg is not. Ten formats, twenty-five seconds. |
| s2-row | 6 | Row-based files<br>CSV: plain-text rows, comma-separated<br>JSON: text format for structured data<br>JSON Lines: one JSON value per line<br>Avro: binary rows, schema embedded | ListCard, items 1-4 reveal one by one under the "Row-based files" header. | Row formats store whole records. CSV, JSON, JSON Lines, and Avro files, which embed their schema. |
| s3-columnar | 5 | Columnar + in-memory<br>Parquet: column-oriented file, built-in compression<br>ORC: columnar file, created for Hive<br>Arrow: columnar in memory, built for compute | ListCard continues numbering at 5; items 5-7 reveal; Arrow gets an "in memory" tag. | Parquet and ORC store columns on disk. Arrow is columnar in memory, built for compute. |
| s4-table | 6 | Table formats: metadata over data files<br>Delta Lake: ACID transaction log<br>Iceberg: snapshots, schema evolution, time travel<br>Hudi: upserts, deletes, incremental processing | ListCard continues numbering at 8; items 8-10 reveal above a strip of data-file blocks. | Table formats sit on top of data files like Parquet. Delta, Iceberg, Hudi. |
| s5-diff | 3 | File format: how bytes sit in a file<br>Table format: which files form the table | Two-line comparison; the second line highlights. | File format: bytes in a file. Table format: which files make the table. |
| s6-end | 3 | Files store data. Tables track files.<br>Save this for your next interview | EndCard with takeaway and save prompt. | Files store data. Tables track files. Save this for your next interview. |

### Source mapping
- CSV: RFC 4180. JSON: RFC 8259. JSON Lines: jsonlines.org. Avro: Avro specification (embedded schema, binary).
- Parquet: parquet.apache.org overview (column-oriented, compression). ORC: orc.apache.org docs (columnar, created for Hive).
- Arrow: arrow.apache.org (columnar memory format).
- Delta Lake: delta-intro (ACID) + PROTOCOL.md (data files + _delta_log). Iceberg: iceberg.apache.org + spec (snapshots, schema evolution, time travel, tables over Parquet/Avro/ORC files). Hudi: hudi overview (upserts/deletes, incremental processing).
- Deliberately omitted: benchmarks, superlatives, company usage, engine support, ORC ACID, Iceberg v2/v3, Delta UniForm, Avro+Kafka.
