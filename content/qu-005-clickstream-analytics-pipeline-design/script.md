# qu-005 Script v2: Designing a Clickstream Analytics Pipeline, End to End (longform)

**Hook (creative.md rank 1):** Your dashboard says 4 clicks. There were 3.

Total: 540 s (9:00), 46 scenes, 8 code blocks (DuckDB, unchanged from v1). Series: **One Table, Whole Pipeline**, episode 1; badge **ONE TABLE**. Built to work with no voice: on-screen text stands alone; the narration column is kept complete so a voice can be added later (scene lengths then become minimums).

Angle: one 9-row table with 6 problems. The cold open tags the problems, each chapter fixes one in its own shape, and a 4 s board beat ticks the 'fixed n/6' counter. The 4 → 3 loop opened at 0:00 pays off at 6:21 (v30); the signature two-clocks frame lands at 3:58 (v20).

Rules applied: no answer sits in `on_screen_text` of a question scene before its reveal (delayed lines are marked `lineAt` in the beat); overlay strings (tags, badges, chips, stamps, guess options) are quoted in the beat column so the fact-checker can see every visible string.

## Chapters

| chapter (YouTube title) | start | length | scenes | shape |
|---|---|---|---|---|
| Cold open: 4 clicks, there were 3 | 0:00 | 28 s | 3 | hook + tension + problem board |
| 1. Kafka: whose order? | 0:28 | 73 s | 6 | myth-bust (strike-through) |
| 2. Batch vs streaming: which clock? | 1:41 | 80 s | 7 | interviewer question + race |
| 3. The 17-minute-late purchase | 3:01 | 76 s | 5 | failure replay + signature |
| 4. Run it twice, get it once | 4:17 | 74 s | 5 | guess the output |
| 5. Bronze, silver, gold: 4 clicks → 3 | 5:31 | 97 s | 7 | build it live (tile flips 4 → 3) |
| 6. Debug this: partition pruning | 7:08 | 62 s | 5 | debug this |
| Lightning round | 8:10 | 28 s | 6 | 3 myths: guess, strike |
| Recap | 8:38 | 22 s | 2 | click tour + CTA |


## Cold open: 4 clicks, there were 3

| scene id | start | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|---|
| v01-four-clicks | 0:00 | 10 | Your dashboard says 4 clicks. There were 3.<br>Which click is counted twice?<br>event 3 · event 4 · event 7 | Frame 0: the 9-row events table in arrival order (block 0) on the left, a dashboard tile 'clicks' reading 4 on the right, the title and the badge 'ONE TABLE' already drawn. 0.3/0.6/0.9/1.2 s: the click rows (event 3, event 4, the event 3 copy, event 7) light one by one with count chips 1-4 (tick each). 3.0 s: guess bar 'Which click is counted twice?' [event 3 · event 4 · event 7], 3 s ring. 6.2 s: stamp on 'event 3'. 6.5 s: both event 3 rows tagged 'same event, 44 s apart', the copy struck (noMatch). 8.0 s: tile note 'event 3 counted twice'. Idle pulse to the end. No answer text before 6.2 s. | Your dashboard says four clicks. There were three. Pause: which click is counted twice? Event 3. Same event, arriving twice, 44 seconds apart. |  |
| v02-two-clocks | 0:10 | 9 | And one purchase arrives 17 min 40 s late. | TimeAxis 09:00 → 09:22 with two lanes: 'event_time: when it happened' and 'ingest_time: when it reached us'. The 9 markers drop on both lanes in pairs, one pair every 0.3 s (pop, rising notes); the 1 s gaps draw as tiny spans. 5.0 s: event 6's span draws 09:04:00 → 09:21:40 and its label counts up to '17 min 40 s' (computed). 7.0 s: badge on event 6 'counted? dropped? wrong minute?'. | Every row has two clocks: when it happened, and when it reached us. And one purchase arrives seventeen minutes forty seconds late. |  |
| v03-problem-board | 0:19 | 9 | 9 rows, 6 problems. Each chapter fixes one. | Camera pulls back (0-0.6 s) to the compact table; tile 'clicks 4' stays; badge 'ONE TABLE' and counter 'fixed 0/6' top-left. Tags ① to ⑥ pop 1.2 s apart (pop, rising): ① on the user_id header '3 users, 1 stream: whose order?'; ② on the two time headers 'two clocks: which one counts?'; ③ on event 6 'arrives 17 min 40 s late'; ④ on the event 3 copy 'a retry: same event twice'; ⑤ on the tile 'dashboard says 4'; ⑥ on the table title 'not partitioned yet'. | Nine rows, six problems. Each chapter fixes one, and the counter keeps score. |  |

## 1. Kafka: whose order?

| scene id | start | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|---|
| v04-kafka-myth | 0:28 | 7 | Kafka orders your topic.<br>Kafka orders each partition.<br>MYTH<br>Problem ① of 6 | StrikeSwap. from 'Kafka orders your topic.' → to 'Kafka orders each partition.'. Strike at 0.4 s (thud), swap at 1.0 s, stamp 'MYTH' at 1.4 s, note 'Problem ① of 6' at 1.8 s, then the `to` line breathes. | Problem one. Kafka does not keep your whole topic in order. It keeps each partition in order. |  |
| v05-kafka-partitions | 0:35 | 20 | A topic is split into partitions across brokers<br>Inside one partition: read in the order written<br>Across partitions: no order promised | PartitionGrid: topic 'clicks' → 3 partitions on 3 brokers. The 8 events cross into the lanes (swoosh, staggered over 0-9 s). 10 s: pulse on one lane's stack, chip 'in order'. 14 s: a link across two lanes with a '?' chip (no order promised). Idle pulse. | Our clicks land in a topic called clicks. A topic is split into partitions, spread across the brokers. Inside one partition, a consumer reads events in the order they were written. Across partitions, there's no such promise. |  |
| v06-guess-order | 0:55 | 4 | How do you keep one user's events in order? | GuessTimer, 3 s ring, numerals 3 → 2 → 1 pop (tick each), '?' at 3 s. Interview Q freeze. No answer on screen. | Interview question. How do you keep one user's events in order? |  |
| v07-kafka-keys | 0:59 | 16 | Key by user_id: same key, same partition<br>User 101: view → click → purchase, in order | PartitionGrid, items coloured by user_id. Line 1 pops at 0.3 s (lineAt), after the v06 guess. Events re-route by key (swoosh each). 9 s: pulse user 101's stack. 12 s: links through view → click → purchase (events 1, 4, 6). | With the key. Same key, same partition. Key by user_id, and user 101's page view, click and purchase land in one partition, read in the order they were written. |  |
| v08-consumer-group | 1:15 | 22 | Consumer group: one consumer per partition<br>Position: one offset per partition | FlowGraph: 3 partitions → 3 consumers in one group. Dots flow (kept from v1). Offset values tick on each partition node every ~2 s (illustrative, label 'offsets'). 12 s: focus on one partition → one consumer. 16 s: badge 'replay starts here (ch 4)'. | Consumers read as a consumer group. Within the group, each partition is consumed by exactly one consumer, which is why per-partition order survives. The group's position is small: one offset per partition. That offset is what makes replay possible in chapter four. |  |
| v09-fix-1 | 1:37 | 4 | ✓ Key by user_id: order lives in the partition | Board scene: the compact 9-row table (problem-board layout) opens in the previous board's end state, badge 'ONE TABLE' then counter top-left. Tag ① retags ✓ and its text crossfades to the on-screen line (ding); counter ticks 'fixed 0/6' → '1/6'. | Fixed: key by user_id. Order lives in the partition. |  |

## 2. Batch vs streaming: which clock?

| scene id | start | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|---|
| v10-guess-mode | 1:41 | 4 | Batch or streaming for this dashboard?<br>Batch · Streaming | GuessTimer with speaker chip 'Interviewer': the question sits in a speech bubble whose tail points at the two option cards [Batch · Streaming]. Ring 3 s, numerals pop. No answer on screen. | The interviewer asks: batch or streaming for this dashboard? Pause. |  |
| v11-ask-first | 1:45 | 6 | Pick one<br>Ask first: how fresh must the numbers be?<br>Let the requirement pick the mode | StrikeSwap. from 'Pick one' → to 'Ask first: how fresh must the numbers be?'. Strike 0.4 s (thud), swap 1.0 s, note 'Let the requirement pick the mode' at 1.8 s, breathe. | Don't pick yet. Ask how fresh the numbers must be, and let the requirement pick. |  |
| v12-race | 1:51 | 22 | Same 9 rows, two triggers<br>Streaming: keeps processing as rows arrive<br>Batch: processes what has landed, then stops | TimeAxis, wall-clock axis 09:00 → 09:22, lanes labelled with lines 2 and 3. A playhead sweeps 0-16 s with a live HH:MM:SS chip. The streaming lane pops each row as the playhead passes its arrival (9 pops). At 09:21:40 event 6 lands with badge 'a 09:04 purchase shows up at 09:21'. 17 s: the batch run sweeps its lane and collects all 9 at once, chip 'batch run' (chime). | Same nine rows, two triggers. Streaming keeps processing as rows arrive, so a 09:04 purchase shows up at 09:21. Batch processes what has landed, then stops. It just sees all nine at once. |  |
| v13-wrong-minute | 2:13 | 15 | Bucket by arrival time:<br>the late purchase lands in the wrong minute | TimeAxis, lanes 'bucket by ingest_time' / 'bucket by event_time', 1-minute buckets. The two purchases drop: event 8 into 09:06 in both lanes; event 6 into 09:21 in the top lane and 09:04 in the bottom lane. Bucket count chips tick. 9 s: the top event 6 marker is struck, tag 'wrong minute' (thud); the bottom one gets ✓ (ding). | Now count purchases per minute. Bucket by arrival time and event 6 lands in 09:21, the wrong minute. Bucket by event time and it lands in 09:04, where it happened. |  |
| v14-lag-sql | 2:28 | 16 | Spark: event time is the time inside the data<br>Event 6: 17 min 40 s between the clocks | RowHighlight of the block 1 result + code panel (block 1). Lag cells fill row by row, about one per 1.2 s (tick). The event 3 copy's 0:00:45 tints; event 6's 0:17:40 pulses twice. Code steps: the lag line, then ORDER BY. | Spark's docs define event time as the time embedded in the data, not when it arrived. Most rows lag one second. The event 3 copy lags 45. Event 6 lags seventeen minutes forty. | 1 |
| v15-replayable | 2:44 | 13 | Spark tracks how far each stream has read<br>Offsets + checkpoints: a replayable source | FlowGraph: Kafka offsets → checkpoint → job. Packets flow. 4 s: the job turns noMatch, strike 'crash' (thud). 7 s: restart; a packet travels checkpoint → job (swoosh), tone match (ding). 10 s: flow resumes. | A streaming job also has to survive restarts. Spark tracks how far it has read with offsets and checkpoints, so after a crash the source replays from the checkpoint. |  |
| v16-fix-2 | 2:57 | 4 | ✓ Count by event_time; ask how fresh first | Board scene: the compact 9-row table (problem-board layout) opens in the previous board's end state, badge 'ONE TABLE' then counter top-left. Tag ② retags ✓ (ding); counter 1/6 → 2/6. | Fixed: count by event time, and ask how fresh first. |  |

## 3. The 17-minute-late purchase

| scene id | start | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|---|
| v17-replay | 3:01 | 11 | Event 6 finally arrives at 09:21:40.<br>Counted or dropped? | TimeAxis on event time with a wall-clock chip. Rows replay in arrival order: the clock chip ticks and markers drop at their event-time positions (8 pops in 2.5 s), event 6 drops last. 3.5 s: guess bar 'Counted or dropped?' [counted · dropped], 3 s ring. 6.7 s: stamp across both options 'Spark: the watermark decides'. | Back to event 6. It finally arrives at 09:21:40. Counted, or dropped? Pause. In Spark, the watermark decides. |  |
| v18-wm-rule | 3:12 | 20 | Spark: watermark = max event time seen − threshold<br>Less late than the threshold: guaranteed<br>Later: best effort, may or may not be counted | TimeAxis with a 09:00-09:10 window box: its right edge is dashed and pulses, chip 'when is it finished?'. Rows replay: the 'max event time seen' cursor glides to each new max; a watermark line (2 min threshold, labelled 'example') trails it and its HH:MM:SS chip updates (computed). Markers behind the line tint amber. 15 s: event 6 lands, amber. | Say we count in ten-minute windows. When is the 09:00 window finished? Spark asks for a threshold. The watermark is the max event time seen, minus that threshold. Less late than the threshold: guaranteed. Later: best effort. It may or may not be counted. |  |
| v19-wm-sql | 3:32 | 26 | Illustration in SQL, not Spark itself<br>Event 6 arrives: max seen is 09:06:40<br>How far behind is event 6? | RowHighlight of the block 2 result + code panel (block 2). max_seen cells fill in arrival order (tick each, 0-8 s); code steps window → CASE. Line 2 appears at 8 s (lineAt). 10 s: guess bar 'How far behind is event 6?' [17 min 40 s · 2 min 40 s], 3 s ring. 13.2 s: stamp ✓ on '2 min 40 s', strike on '17 min 40 s'; event 6's behind cell (0:02:40) pulses. 17 s: its t_10min cell 'guaranteed' turns green. 20 s: its t_2min cell 'best effort' turns amber. Line 3 is the guess question only; the answer is never in on_screen_text. | Here's the arithmetic as plain SQL, not Spark itself. Walk the rows in arrival order and track the max event time seen. When event 6 arrives, the max seen is 09:06:40, from event 8. So how far behind is event 6? Two minutes forty. Ten-minute threshold: guaranteed. Two minutes: best effort. | 2 |
| v20-two-clocks | 3:58 | 15 | 17 min 40 s late on the clock. 2 min 40 s in event time.<br>Spark: lateness in event time, not wall-clock delay<br>Illustration of the rule, not Spark itself | SIGNATURE. TimeAxis 09:00 → 09:22, lanes 'wall clock' and 'event time'. 0.5 s: bar 09:04:00 → 09:21:40 on the wall-clock lane, label '17 min 40 s' (computed). 2.5 s: strike (thud). 3.2 s: the bar slides to the event-time lane and shrinks to 09:04:00 → 09:06:40, label rolls to '2 min 40 s' (swoosh). 6 s: camera push-in. 7.5 s: line 'watermark 08:56:40' (10-min threshold); event 6 is inside → green 'guaranteed'. 10 s: line 'watermark 09:04:40' (2-min threshold); event 6 is past it → amber 'best effort'. 12 s: badge 'watermark moves only with newer events'. FACT-CHECK CONSTRAINT: event 6 is never shown dropped or struck (in Spark the 09:00-09:10 window is still open at watermark 09:04:40, so it would still be counted); only its guarantee level changes. | That's the trap. Seventeen minutes forty late on the wall clock, but only two minutes forty in event time. The watermark is built from event times, and it moves only when newer events arrive. |  |
| v21-fix-3 | 4:13 | 4 | ✓ Spark: watermark = max event time − threshold | Board scene: the compact 9-row table (problem-board layout) opens in the previous board's end state, badge 'ONE TABLE' then counter top-left. Tag ③ retags ✓ (ding); counter 2/6 → 3/6. | Fixed: in Spark, watermark equals max event time minus threshold. |  |

## 4. Run it twice, get it once

| scene id | start | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|---|
| v22-guess-retry | 4:17 | 11 | Assume your pipeline runs twice.<br>Load 9 rows. Run the same load again.<br>Rows in the table? | CodePanel (block 3). Code steps highlight PRIMARY KEY (0.5 s), the first INSERT (1.5 s), the second INSERT (2.5 s). 3.5 s: guess bar 'Rows in the table?' [18 · 9 · 8], 3 s ring. 6.7 s: stamp ✓ on 8, strikes on 18 and 9. 8 s: the SELECT line highlights. No claim about what a plain INSERT would return. | Assume your pipeline runs twice. Retries make it likely. Load nine rows, then run the same load again. How many rows end up in the table? Eight. | 3 |
| v23-on-conflict | 4:28 | 26 | DuckDB: PRIMARY KEY (event_id) + ON CONFLICT DO NOTHING<br>ON CONFLICT needs a PRIMARY KEY or UNIQUE constraint<br>Result: 8 rows, one per event | RowHighlight (9 incoming rows) + code panel (block 3, continues from v22) + tile 'events_clean rows'. First load: rows go active one by one (0-9 s), the tile rolls 1 → 8; the event 3 copy is struck with tag 'event 3 copy: skipped' (thud). 14 s: code steps to the retry INSERT; all rows flash pending, tag 'retry: all skipped'; the tile pulses and stays 8. 20 s: code steps to SELECT. | In DuckDB, the cleanest guard is an enforced key: a primary key on event_id, plus ON CONFLICT DO NOTHING. ON CONFLICT needs a primary key or unique constraint to check against. The first load skips the copy of event 3. The retry is skipped entirely. Eight rows, one per event. | 3 |
| v24-producer | 4:54 | 16 | Kafka idempotent producer: producer ID + sequence number<br>Covers producer retries into Kafka, not every duplicate | FlowGraph producer → broker. Packet 'seq 7' travels, then ✕ 'timeout' (buzz) at 4 s. Resend 'seq 7' at 6 s. Broker badge 'duplicate: kept one' at 9 s (ding). 12 s: a second source node lights, dashed, with '?' and label 'duplicates from elsewhere'. | Kafka handles one source of duplicates for you. The idempotent producer gives each message a producer ID and a sequence number, so the broker dedupes a resend. But that only covers producer retries into Kafka, not every duplicate. |  |
| v25-exactly-once | 5:10 | 17 | Spark exactly-once: replayable source + idempotent sink<br>In-stream: dropDuplicates on event_id + event_time | FlowGraph replayable source ⇄ idempotent sink. Sink value '8 rows'. 4 s: a replay packet loops back (swoosh), the sink stays 8 (pulse). 9 s: a second replay, still 8. 12 s: a chip 'event_id + event_time · with watermark' slides onto the stream edge. | Spark's docs describe end-to-end exactly-once as two properties together: a replayable source and an idempotent sink. Replay all you like, the sink stays at eight. Inside the stream, Spark can dropDuplicates on event_id plus event time, with a watermark. |  |
| v26-fix-4 | 5:27 | 4 | ✓ Assume every step runs twice; key on event_id | Board scene: the compact 9-row table (problem-board layout) opens in the previous board's end state, badge 'ONE TABLE' then counter top-left. Tag ④ retags ✓ (ding); counter 3/6 → 4/6. | Fixed: assume every step runs twice. Key on event_id. |  |

## 5. Bronze, silver, gold: 4 clicks → 3

| scene id | start | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|---|
| v27-bronze | 5:31 | 14 | Bronze: raw, unvalidated, as it arrived<br>Count straight from bronze: click 4 | DataTable of the block 4 result + code panel (block 4) + tile 'clicks' at 4. Result rows reveal. 3 s: the click row highlights. 5 s: tile pulses, note 'event 3 counted twice'. Code steps GROUP BY → COUNT. | Back to the dashboard. Bronze is raw, unvalidated data, as it arrived. Count clicks straight from bronze and you get four. Event 3 is counted twice. | 4 |
| v28-layers | 5:45 | 14 | Medallion (Databricks): bronze → silver → gold<br>Silver: cleaned, validated, deduplicated<br>Gold: aggregated for dashboards and BI | FlowGraph bronze → silver → gold → tile node. The click dot: a 'click' packet travels bronze → silver → gold → tile, one hop per beat, lighting each layer (swoosh, pop). The tile node still holds 4. | The medallion architecture, as Databricks describes it. Bronze: raw. Silver: cleaned, validated, deduplicated. Gold: aggregated for dashboards and BI. Follow one click through. |  |
| v29-silver | 5:59 | 22 | Silver: ROW_NUMBER() per event_id, keep rn = 1<br>No constraint needed; rerun from bronze any time | RowHighlight + code panel (block 5). rn cells fill (tick). 8 s: both event 3 rows active, rn 1 and 2. 11 s: rn 2 struck (thud). 13 s: that row drops out and the table shrinks 9 → 8 (swoosh). 17 s: chip '9 in, 8 out'. | Silver removes the duplicate. ROW_NUMBER, per event_id, ordered by ingest time, numbers every copy. Keep row one, the first arrival. Nine rows in, eight out. It's just a query, so no constraint is needed, and you can rerun it from bronze any time. | 5 |
| v30-gold-flip | 6:21 | 16 | Gold: click 3, page_view 3, purchase 2<br>There were 3. | DataTable of the block 6 result + code panel (block 6) + tile 'clicks'. Rows reveal. 5 s: camera pushes in to the tile. 6.5 s: PAYOFF: 4 is struck and rolls to 3 (thud → ding). Line 2 'There were 3.' appears at 8 s (lineAt). 10 s: camera back. | Gold groups silver by date and event type. Three clicks, three page views, two purchases. The dashboard now reads deduplicated silver. There were three. | 6 |
| v31-two-guards | 6:37 | 12 | Two guards, same 8 events | Comparison. Left card 'DuckDB sink: PRIMARY KEY + ON CONFLICT', points 'needs PRIMARY KEY or UNIQUE', 'retry: all skipped', '8 rows'. Right card 'Silver query: ROW_NUMBER(), rn = 1', points 'no constraint needed', 'rerun from bronze', '8 rows'. Points reveal in turn. 9 s: stamp '=' (match). | Two guards, same result. The DuckDB sink needs a primary key or unique constraint. The silver query needs none. Both give eight events. |  |
| v32-rebuild | 6:49 | 15 | Why keep bronze? Rules change.<br>Fix the query, rebuild silver from raw | FlowGraph bronze → silver → gold. 2 s: badge 'dedupe rule bug' on silver (hypothetical), silver struck (thud). 5 s: patch chip. 7 s: a packet re-flows from the untouched bronze (bronze pulses 'kept'), then silver and gold rebuild (tone match, ding). | Why keep bronze at all? Because rules change. Find a bug in your dedupe, fix the query, and rebuild silver from the raw events you kept. |  |
| v33-fix-5 | 7:04 | 4 | ✓ Bronze keeps, silver fixes, gold answers | Board scene: the compact 9-row table (problem-board layout) opens in the previous board's end state, badge 'ONE TABLE' then counter top-left. Tag ⑤ retags ✓ (ding); the tile shows 3; counter 4/6 → 5/6. | Fixed: bronze keeps, silver fixes, gold answers. |  |

## 6. Debug this: partition pruning

| scene id | start | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|---|
| v34-debug-prune | 7:08 | 14 | Debug this: the query reads every day.<br>WHERE user_id = 101<br>Which filter lets the engine skip days? | PartitionGrid of date tiles (one tile per event_date), badge 'DEBUG THIS'. 0.5-3 s: every tile lights in a sweep (tick each). 6 s: guess bar 'Which filter lets the engine skip days?' [user_id = 101 · event_date = …], 3 s ring. 9.2 s: stamp ✓ on event_date, strike on user_id. | Debug this. Silver isn't partitioned yet, so this query reads every day. It filters on user_id. Which filter lets the engine skip days? Pause. The one on event_date. |  |
| v35-partition-by-date | 7:22 | 12 | Partition silver by event_date<br>Each day stored in its own partition<br>Lake: event_date=2026-10-19/ folders | PartitionGrid: the 8 silver rows drop into the 2026-10-19 tile (swoosh, staggered); the other tiles hold 'earlier days' stacks. 9 s: folder label chip 'event_date=2026-10-19/'. | Partition silver by event_date, so each day is stored in its own partition. In a data lake, that's often folders like event_date equals 2026-10-19. |  |
| v36-prune-fix | 7:34 | 20 | Pruning needs a filter on the partition column<br>BigQuery: fewer bytes processed<br>DuckDB: filter pushed into Hive partitions<br>Here: in-memory table, real result, no real skipping | FlowGraph date tiles + code panel (block 7). Code steps WHERE → AND → GROUP BY. 6 s: every tile except 2026-10-19 dims, one by one (tick). 12 s: result chips '101: 1', '102: 1'. No bytes-scanned bar (not measured). | Pruning needs a filter on the partition column. BigQuery then scans only the matching partitions, so fewer bytes are processed. DuckDB pushes the filter into Hive partitions. Here it's an in-memory table: the result is real, the skipping isn't. | 7 |
| v37-before-after | 7:54 | 12 | Partition by what you filter by | Comparison. Left 'WHERE user_id = 101': every tile lit, point 'no partition skipped'. Right 'WHERE event_date = …': one tile lit. 8 s: stamp ✓ on the right. | Filter only on user_id and no partition is skipped. Filter on event_date and only that day is read. Partition by what you filter by. |  |
| v38-fix-6 | 8:06 | 4 | ✓ Partition by what you filter by | Board scene: the compact 9-row table (problem-board layout) opens in the previous board's end state, badge 'ONE TABLE' then counter top-left. Tag ⑥ retags ✓ (ding); counter 5/6 → 6/6 and turns match (chime). | Fixed. Six out of six. |  |

## Lightning round

| scene id | start | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|---|
| v39-lr-watermark-q | 8:10 | 4 | Data past the watermark is always dropped?<br>true · false | GuessTimer, badge 'LIGHTNING ROUND', numerals carry '1/3'. Ring 3 s. No answer on screen. | Lightning round. Data past the watermark is always dropped? |  |
| v40-lr-watermark-a | 8:14 | 5 | Always dropped<br>In Spark: best effort, may or may not be counted<br>MYTH | StrikeSwap. from 'Always dropped' → to 'In Spark: best effort, may or may not be counted'. Strike 0.4 s (thud), swap 1.0 s, stamp 'MYTH' 1.4 s. | Myth. In Spark it's best effort: it may or may not be counted. |  |
| v41-lr-exactly-once-q | 8:19 | 4 | Exactly-once means no duplicates, automatically?<br>true · false | GuessTimer, badge 'LIGHTNING ROUND', '2/3'. Ring 3 s. No answer on screen. | Exactly-once means no duplicates, automatically? |  |
| v42-lr-exactly-once-a | 8:23 | 5 | Automatic<br>In Spark: replayable source + idempotent sink<br>MYTH | StrikeSwap. from 'Automatic' → to 'In Spark: replayable source + idempotent sink'. Strike, swap, stamp 'MYTH'. | Myth. In Spark: a replayable source plus an idempotent sink. |  |
| v43-lr-pruning-q | 8:28 | 4 | Partitioning always lets the engine skip data?<br>true · false | GuessTimer, badge 'LIGHTNING ROUND', '3/3'. Ring 3 s. No answer on screen. | Partitioning always lets the engine skip data? |  |
| v44-lr-pruning-a | 8:32 | 6 | Always<br>BigQuery, DuckDB: only with a filter on the partition column<br>MYTH | StrikeSwap. from 'Always' → to 'BigQuery, DuckDB: only with a filter on the partition column'. Strike, swap, stamp 'MYTH', then breathe. | Myth. In BigQuery and DuckDB, only with a filter on the partition column. |  |

## Recap

| scene id | start | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|---|
| v45-click-tour | 8:38 | 14 | 9 rows in. 3 clicks out. | FlowGraph: Kafka → stream → bronze → silver → gold → tile node. The click dot from v1's s00, built: the 'click' packet travels the whole pipeline, one hop per ~1.5 s; each node lights with its fix as its sublabel (Kafka 'key user_id' · stream 'event_time + watermark' · bronze 'raw, as it arrived' · silver 'deduped on event_id, by event_date' · gold 'aggregated'). The tile rolls to 3 (ding). Loops back to the hook. | One click, the whole pipeline. Keyed by user_id, counted by event time, guarded by a watermark, kept raw in bronze, deduped on event_id in silver, aggregated in gold. Nine rows in, three clicks out. |  |
| v46-cta | 8:52 | 8 | Spark watermarks measure lateness in event time,<br>not wall-clock time.<br>More visual explanations: queryunstuck.in | EndCard, series 'One Table, Whole Pipeline'. Standard EndCard motion. | Spark watermarks measure lateness in event time, not wall-clock time. More visual explanations at queryunstuck.in. |  |

## Lines for the fact-checker

Code is unchanged: the 8 blocks only need a re-run. Check the creative.md NEW LINES 1-11, the lines promoted from v1 narration, and the five wording deviations listed in the spec history entry.


## v1 (superseded)

### qu-005 Script: Designing a Clickstream Analytics Pipeline, End to End (longform)

**Hook:** Every click becomes a dashboard number. Here are the 6 design steps in between.

Total: 943 s (~15 min 43 s), 42 scenes, 8 code blocks (DuckDB). Every chapter opens with its own one-line hook and closes with a takeaway so it can be cut into a standalone reel.

### Chapters

- Cold open: 25 s
- Intro: clickstream events: 73 s
- 1. Kafka topics, partitions, consumer groups: 138 s
- 2. Batch vs streaming: 136 s
- 3. Late data and watermarks: 138 s
- 4. Idempotent pipelines: 151 s
- 5. Medallion architecture: 131 s
- 6. Partition pruning: 100 s
- Recap: 39 s
- Outro: 12 s


### Cold open

| scene id | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|
| s00-cold-open | 25 | Every click becomes a dashboard number<br>6 steps in between<br>Kafka, streaming, watermarks<br>Idempotency, medallion, pruning | Title line lands in the first second; a single click dot travels left to right through six labelled boxes and ends as a number on a dashboard tile. | Every click on a website becomes a number on a dashboard. Between the click and the number are six design decisions worth knowing cold: Kafka partitions, batch versus streaming, late data and watermarks, idempotent writes, bronze, silver and gold, and partition pruning. We'll build the whole pipeline on one nine-row table, and every query you see was actually run. |  |

### Intro: clickstream events

| scene id | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|
| s01-what-is-clickstream | 30 | Clickstream: one row per user action<br>event_id, user_id, event_type<br>event_time: when it happened<br>ingest_time: when we received it | A page view, a click and a purchase each drop out of a browser icon as a row card; the two timestamp fields highlight one after the other. | A clickstream is the log of what users do: page views, clicks, purchases. Each action becomes one event. We treat events as append-only: a click that happened, happened. So every action is a new row. Two timestamps matter. event_time is when the action happened. ingest_time is when our pipeline received it. Keep those two apart, because half of this video depends on the gap between them. |  |
| s02-events-table | 43 | Our events table: 9 rows, 8 events<br>Event 3 arrives twice (a retry)<br>Event 6 arrives 17 min 40 s late | DataTable of all 9 rows in arrival order; the second copy of event 3 flashes, then event 6 slides to the bottom with its arrival time highlighted. | Here's the table we'll use for the whole video, in the order rows arrived. Three users: 101, 102 and 103. Most events land about a second after they happen. Two rows are trouble. Event 3, a click by user 102, shows up twice, the second copy 44 seconds after the first, like a retry. And event 6, a purchase by user 101, happened at 09:04 but only arrived at 09:21:40. Nine rows, but only eight real events. Every chapter fixes one problem in this table. | 0 |

### 1. Kafka topics, partitions, consumer groups

| scene id | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|
| s03-kafka-hook | 13 | Kafka doesn't order your topic.<br>It orders each partition. | Hook card; the word 'topic' is struck through and replaced by 'partition'. | Kafka does not keep your whole topic in order. It keeps each partition in order. That one sentence answers a lot of Kafka interview questions. |  |
| s04-kafka-partitions | 31 | Topic: a named stream of events<br>Split into partitions across brokers<br>One partition: read in the order written<br>Across partitions: no order promised | PartitionGrid: a 'clicks' topic splits into three partition lanes on three broker boxes; events drop into lanes and stay in sequence inside each lane. | Our click events land in a Kafka topic, say one called clicks. A topic is split into partitions, and those partitions are spread across the brokers in the cluster. Inside one partition, a consumer reads events in exactly the order they were written. Across partitions there's no such promise. An event in partition zero and an event in partition two have no defined order relative to each other. |  |
| s05-kafka-keys | 34 | Same key, same partition<br>Key = user_id<br>User 101: view, click, purchase in order | Events colour-coded by user_id route into lanes; all of user 101's events stack in one lane in sequence: page_view, click, purchase. | So how do you get the order you actually need? With the key. Events with the same key go to the same partition. If we key by user_id, every event from user 101 lands in the same partition, and a consumer reads page view, then click, then purchase, in the order they were written. Different users can sit on different partitions, and that's fine, because 'what did this user do next' is a per-user question. |  |
| s06-consumer-groups | 30 | Consumer group: consumers sharing a topic<br>Each partition: one consumer in the group<br>Position: one offset per partition | Three consumer boxes in one group each attach to one partition lane; an offset pointer ticks forward on each lane. | Now reading. Consumers subscribe as a consumer group. Within the group, each partition is consumed by exactly one consumer. That's how Kafka splits the work, and it's why per-partition order survives: one partition, one reader in the group. The group's position is small: one offset per partition, which marks how far it has read. Remember that offset. It's what makes replay possible in chapter four. |  |
| s07-kafka-interview | 19 | Q: How do you keep a user's events in order?<br>A: key by user_id<br>Order is per partition, not per topic | Comparison: left 'whole topic ordered' with a red cross, right 'ordered per partition, keyed by user_id' with a tick. | Interview version. 'How do you guarantee a user's events are processed in order?' Key the events by user_id. Same key, same partition. Ordering is per partition, not per topic, and one consumer in the group reads each partition. |  |
| s08-kafka-takeaway | 11 | Takeaway: order lives in the partition<br>Pick the key that matches your question | Callout takeaway card. | Takeaway: order lives in the partition, so pick the key that matches the question you need answered in order. |  |

### 2. Batch vs streaming

| scene id | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|
| s09-batch-hook | 8 | Batch or streaming?<br>First decide which clock you trust. | Hook card with two clocks: 'event_time' and 'ingest_time'. | Batch or streaming? Before you pick, decide which clock your numbers follow. |  |
| s10-batch-vs-stream | 25 | Batch: process what has landed, then stop<br>Streaming: keep processing as events arrive<br>Same events, different trigger | Comparison: left a bucket of rows processed once and closed; right a conveyor of rows processed continuously. | Batch means: take the events that have already landed, say all of yesterday, process them, and finish. Streaming means the job keeps running and processes events as they arrive. Same events, same business logic. The difference is when the work runs, and how much of the data has shown up when it runs. |  |
| s11-event-time-lag | 41 | Event time: the time inside the data<br>Ingest time: when it reached us<br>Event 6: 17 min 40 s between them | DataTable with event_at, arrived_at and lag columns; the lag column fills in row by row and event 6's 0:17:40 is highlighted. | This is where the clocks matter. Spark's docs define event time as the time embedded in the data itself, not the time it arrived. Look at the lag column. Most events arrive a second after they happen. Event 6, a purchase, took seventeen minutes and forty seconds. A batch job that runs after it has landed simply sees it. A streaming job counting purchases per minute has to decide what to do when a 09:04 purchase shows up at 09:21. | 1 |
| s12-replayable | 23 | Spark tracks how far each stream has read<br>Offsets + checkpoints: a replayable source<br>Restart: pick up from the checkpoint | FlowGraph: Kafka offsets feed a checkpoint box; the job box crashes, restarts, and resumes from the checkpoint marker. | A streaming job also has to survive restarts. Spark Structured Streaming tracks how far it has read with source offsets and checkpoints, so after a failure the source can be replayed from where the job was. Hold on to that. It's half of exactly-once in chapter four. |  |
| s13-batch-interview | 28 | Ask first: how fresh must the numbers be?<br>Let the requirement pick the mode<br>Either way: count by event_time | Callout: a question bubble 'freshness?' points to two cards, batch and streaming; both cards share a footer 'GROUP BY event_time'. | In an interview, don't declare a winner. Ask how fresh the numbers need to be, and let that requirement pick the mode. We won't quote cost or latency figures here, because those depend on your system. What doesn't depend on your system: if you bucket by arrival time instead of event time, a late purchase lands in the wrong minute. |  |
| s14-batch-takeaway | 11 | Takeaway: ask how fresh it needs to be<br>Event time picks the bucket | Callout takeaway card. | Takeaway: ask how fresh the numbers need to be, and let that pick the mode. Event time picks the bucket. |  |

### 3. Late data and watermarks

| scene id | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|
| s15-wm-hook | 10 | Late data isn't automatically dropped.<br>The watermark decides. | Hook card; a late row approaches a dashed watermark line and pauses. | Late data is not automatically dropped. A watermark decides, and it doesn't use the wall clock. |  |
| s16-wm-why | 21 | When is the 09:00 window finished?<br>A straggler could always show up<br>Threshold: how late can data be? | Timeline: a 09:00-09:10 window box stays open while dots keep trickling in from the right. | Say you count purchases per ten-minute window. When is the 09:00 window finished? A straggler could always show up. A job that never ends can't wait forever, so Spark asks you for a threshold: how late can data be and still be counted? |  |
| s17-wm-rule | 30 | watermark = max event time seen - threshold<br>Less late than threshold: guaranteed<br>Later than that: best effort, may drop | Timeline: a 'max event time' marker moves right; a watermark line trails it by the threshold; rows left of the line turn amber, not red. | Here's the rule from the Spark docs. The watermark is the maximum event time the engine has seen, minus your threshold. Data that is less late than the threshold is guaranteed to be processed. Data later than that may be dropped, or may still be counted. Spark only promises best effort there. So never say 'late data is dropped'. Say 'data beyond the watermark isn't guaranteed'. |  |
| s18-wm-walkthrough | 42 | Illustration in SQL, not Spark itself<br>Event 6 arrives: max seen is 09:06:40<br>Only 2 min 40 s behind in event time<br>10 min threshold: guaranteed<br>2 min threshold: best effort | CodePanel with the query; DataTable fills in arrival order; event 6's 'behind' cell pulses, then its t_10min and t_2min cells light up green and amber. | Let's run the rule on our table as plain SQL. This illustrates the arithmetic; it is not Spark's engine. Go through events in arrival order and track the max event time seen so far. When event 6 finally arrives at 09:21:40, the latest event time seen is 09:06:40, from event 8. Event 6 happened at 09:04. So it's only two minutes forty seconds behind in event time. With a ten-minute threshold, it's inside: guaranteed. With a two-minute threshold, it's outside: best effort. | 2 |
| s19-wm-trap | 26 | Lateness is measured in event time<br>Not wall-clock delay<br>Watermark moves only with newer events | Comparison: left '17 min 40 s delay (wall clock)', right '2 min 40 s behind (event time)'; the right one gets the tick. | That's the trap. Event 6 was delayed seventeen minutes on the wall clock, but the watermark is built from event times. Nothing newer than 09:06:40 had arrived, so the watermark was still 09:06:40 minus the threshold. What counts is how far behind the latest event time a row is, not how long it spent in transit. |  |
| s20-wm-takeaway | 9 | Takeaway: watermark = max event time - threshold<br>Inside: guaranteed. Outside: best effort. | Callout takeaway card. | Takeaway: watermark equals max event time minus threshold. Inside it, guaranteed. Outside it, best effort. |  |

### 4. Idempotent pipelines

| scene id | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|
| s21-idem-hook | 9 | Assume your pipeline runs twice.<br>Make twice look like once. | Hook card; a 'run' button is pressed twice and the output counter stays the same. | Assume your pipeline runs twice. Retries make it likely. Make twice look exactly like once. |  |
| s22-idem-definition | 24 | Idempotent: run twice = run once<br>Retries and replays are normal<br>Event 3 already arrived twice | RowHighlight on the events table: both copies of event 3 glow, with '44 s apart' between them. | Idempotent means running a step twice gives the same result as running it once. You need it because retries are normal: a network blip, a producer resend, a job replayed from its last checkpoint. Our table already shows it. Event 3, the click by user 102, arrived twice, 44 seconds apart. |  |
| s23-idem-producer | 31 | Kafka idempotent producer<br>Producer ID + sequence number<br>Broker spots the resend and dedupes it | FlowGraph: producer sends message seq 7, times out, resends seq 7; the broker box stamps the second copy 'duplicate' and keeps one. | Kafka handles one source of duplicates for you. With the idempotent producer, each producer has an ID and every message it sends carries a sequence number. If it resends after a timeout, the broker recognises the same producer ID and sequence number and dedupes it. But that only covers producer retries into Kafka. Duplicates can still come from elsewhere, so the sink has to defend itself too. |  |
| s24-idem-on-conflict | 46 | DuckDB: PRIMARY KEY (event_id)<br>INSERT ... ON CONFLICT DO NOTHING<br>Load 9 rows, then retry the load<br>Result: 8 rows, one per event | CodePanel with the CREATE TABLE and both INSERTs; a row counter runs 0 -> 8 on the first load and stays at 8 on the retry. | In DuckDB, the cleanest guard is an enforced key. Give the table a primary key on event_id and insert with ON CONFLICT DO NOTHING. In DuckDB, ON CONFLICT needs a primary key or unique constraint to check against. We load all nine raw rows, then run the exact same load again, like a retried job. The duplicate copy of event 3 is skipped the first time, and the whole retry is skipped the second time. Eight rows, eight unique events. Run it a third time and nothing changes. That's idempotent. | 3 |
| s25-exactly-once | 20 | Spark exactly-once: two ingredients<br>1. Replayable source (offsets, checkpoints)<br>2. Idempotent sink<br>Replay safely, write safely | FlowGraph: source box labelled 'replayable' and sink box labelled 'idempotent' light up; a replay arrow loops back without changing the sink's row count. | Spark's docs describe how Structured Streaming can ensure end-to-end exactly-once: replayable sources, tracked with offsets and checkpoints, plus idempotent sinks. The source lets you redo work after a failure. The sink makes redoing it harmless. In Spark, it's those two properties together. |  |
| s26-stream-dedupe | 12 | Inside the stream: dropDuplicates<br>With watermark: key on event_id + event_time | CodePanel shows withWatermark("event_time", ...).dropDuplicates("event_id", "event_time") next to a watermark line. | You can also dedupe inside the stream. With a watermark, Spark dedupes on event_id plus event time, or with dropDuplicatesWithinWatermark on event_id. |  |
| s27-idem-takeaway | 9 | Takeaway: assume every step runs twice<br>Key on event_id. Make the sink idempotent. | Callout takeaway card. | Takeaway: assume every step runs twice. Key on event_id, and make the sink idempotent. |  |

### 5. Medallion architecture

| scene id | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|
| s28-medallion-hook | 9 | Your dashboard says 4 clicks.<br>There were 3. | Hook card; a dashboard tile shows 4, which flips to 3. | Your dashboard says four clicks. There were three. Here's the layering that fixes it. |  |
| s29-medallion-layers | 20 | Bronze: raw, unvalidated, as it arrived<br>Silver: cleaned, validated, deduplicated<br>Gold: aggregated for dashboards and BI | FlowGraph: three stacked layers, bronze, silver, gold, fill in from left to right. | The medallion architecture, as Databricks describes it, has three layers. Bronze holds raw, unvalidated data, as it arrived. Silver is cleaned, validated and deduplicated. Gold is aggregated, business-level data for analytics and reporting. Our nine-row events table, duplicate and all, is bronze. |  |
| s30-bronze-count | 18 | Count clicks straight from bronze<br>click: 4 (event 3 counted twice) | CodePanel + DataTable; the click count of 4 is circled and both event 3 rows are traced back to it. | Count straight from bronze and you get four clicks. The retry of event 3 is counted twice. That's the four from the hook. | 4 |
| s31-silver | 33 | ROW_NUMBER() per event_id<br>Keep rn = 1: the first arrival<br>9 rows in, 8 rows out | CodePanel; the two event 3 rows get rn 1 and 2; rn 2 fades out and the table shrinks to 8 rows. | Silver removes the duplicate. ROW_NUMBER, partitioned by event_id and ordered by ingest_time, numbers every copy of an event. Keep row number one, the first arrival, and drop the rest. Nine rows in, eight out. Unlike ON CONFLICT, this is just a query, so it needs no constraint, and you can rerun it from bronze whenever your cleaning rules change. | 5 |
| s32-gold | 25 | GROUP BY event_date, event_type<br>click 3, page_view 3, purchase 2<br>Distinct users with COUNT(DISTINCT) | CodePanel; silver rows collapse into three gold rows; the click tile on the dashboard updates to 3. | Gold is what the dashboard reads. Group silver by event date and event type, and count events and distinct users. Three clicks, three page views, two purchases. Now the dashboard says three, because it reads from deduplicated silver, not raw bronze. | 6 |
| s33-keep-bronze | 20 | Why keep bronze?<br>Rules change: rebuild silver from raw | FlowGraph: a 'fix dedupe rule' patch is applied to the silver step; silver and gold rebuild from the untouched bronze layer. | Why keep bronze at all? Because cleaning rules change. If you find a bug in your dedupe, you fix the query and rebuild silver from bronze. If you had cleaned on the way in, the raw events would be gone. |  |
| s34-medallion-takeaway | 6 | Takeaway: bronze keeps, silver fixes,<br>gold answers. | Callout takeaway card. | Takeaway: bronze keeps, silver fixes, gold answers. |  |

### 6. Partition pruning

| scene id | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|
| s35-prune-hook | 10 | Pruning needs a filter on the partition column.<br>Miss it, and no partition is skipped. | Hook card; a grid of date partitions where only one tile lights up. | Partition pruning only kicks in when your query filters on the partition column. |  |
| s36-prune-what | 20 | Partition silver by event_date<br>Each day stored in its own partition<br>Lake: event_date=2026-10-19/ folders | PartitionGrid: a month of date tiles; rows drop into the tile for their event_date. | Our silver table grows every day, so we partition it by event_date: each day's rows are stored in their own partition. In BigQuery that's a partitioned table. In a data lake it's often Hive-style folders, one per value, like event_date equals 2026-10-19. |  |
| s37-prune-query | 41 | WHERE event_date = DATE '2026-10-19'<br>Filter on partition column: skip the rest<br>BigQuery: fewer bytes processed<br>DuckDB: filter pushed into Hive partitions | CodePanel with the query; on the PartitionGrid every tile except 2026-10-19 greys out; a 'bytes scanned' bar shrinks. | Now a query that filters on the partition column. BigQuery's docs call this pruning: with a qualifying filter on the partitioning column, it scans only the matching partitions and skips the rest, which reduces the bytes processed. DuckDB does the same with Hive-partitioned files: filters on the partition keys are pushed down, so non-matching partitions are skipped. Here we run the query on an in-memory table, so the result is real, but the skipping only happens on partitioned storage. | 7 |
| s38-prune-trap | 23 | Filter only on user_id? No partition skipped<br>The filter must hit the partition column<br>Partition by what you filter by | Comparison: left 'WHERE user_id = 101' lights up every tile; right 'WHERE event_date = ...' lights up one. | The trap: filter only on user_id and there's no qualifying filter on event_date, so every day's partition still has to be read. Partitioning helps the queries that filter on the partition column. So pick that column from how the table is actually queried. For our dashboard, that's the date. |  |
| s39-prune-takeaway | 6 | Takeaway: partition by what you filter by | Callout takeaway card. | Takeaway: partition by what you filter by. |  |

### Recap

| scene id | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|
| s40-recap | 39 | Kafka: key by user_id, order per partition<br>Clock: count by event_time<br>Watermark: max event time - threshold<br>Idempotent: replayable source + keyed sink<br>Medallion: bronze, silver, gold<br>Pruning: filter on event_date | ListCard: the six chapter cards stack while the click dot from the cold open retraces the full pipeline from Kafka to the dashboard tile. | Let's recap the whole pipeline. Clicks go into Kafka, keyed by user_id, so each user's events stay ordered within a partition. Whether you run batch or streaming, you count by event time. Late events are handled by a watermark: max event time seen minus a threshold, guaranteed inside, best effort outside. Every write is idempotent: a replayable source plus a sink keyed on event_id. Data flows bronze to silver to gold. And silver is partitioned by event_date, so queries filtering on date skip the other days. |  |

### Outro

| scene id | seconds | on-screen title/text | what moves on screen | narration | code |
|---|---|---|---|---|---|
| s41-cta | 12 | More visual explanations: queryunstuck.in<br>Data & AI Engineering, visualized. | EndCard with the website and tagline; watermark queryunstuck. | That's the clickstream pipeline, end to end, on nine rows. If this helped, you'll find more visual explanations like it at queryunstuck.in. |  |

### Code blocks

All blocks run in an in-memory DuckDB via `scripts/run_snippet.py`; each `setup` creates the shared 9-row `events` table (bronze).

### Block 0

Intro: the shared table in arrival order.

```sql
SELECT event_id, user_id, event_type,
       strftime(event_time, '%H:%M:%S')  AS event_at,
       strftime(ingest_time, '%H:%M:%S') AS arrived_at
FROM events
ORDER BY ingest_time;
```

Expected output:

```
event_id | user_id | event_type | event_at | arrived_at
1 | 101 | page_view | 09:00:05 | 09:00:06
2 | 102 | page_view | 09:01:10 | 09:01:11
3 | 102 | click | 09:02:00 | 09:02:01
4 | 101 | click | 09:02:30 | 09:02:31
3 | 102 | click | 09:02:00 | 09:02:45
5 | 103 | page_view | 09:03:15 | 09:03:16
7 | 103 | click | 09:05:20 | 09:05:21
8 | 102 | purchase | 09:06:40 | 09:06:41
6 | 101 | purchase | 09:04:00 | 09:21:40
```

### Block 1

Ch 2: event time vs ingest time lag.

```sql
SELECT event_id, event_type,
       strftime(event_time, '%H:%M:%S')  AS event_at,
       strftime(ingest_time, '%H:%M:%S') AS arrived_at,
       ingest_time - event_time          AS lag
FROM events
ORDER BY ingest_time;
```

Expected output:

```
event_id | event_type | event_at | arrived_at | lag
1 | page_view | 09:00:05 | 09:00:06 | 0:00:01
2 | page_view | 09:01:10 | 09:01:11 | 0:00:01
3 | click | 09:02:00 | 09:02:01 | 0:00:01
4 | click | 09:02:30 | 09:02:31 | 0:00:01
3 | click | 09:02:00 | 09:02:45 | 0:00:45
5 | page_view | 09:03:15 | 09:03:16 | 0:00:01
7 | click | 09:05:20 | 09:05:21 | 0:00:01
8 | purchase | 09:06:40 | 09:06:41 | 0:00:01
6 | purchase | 09:04:00 | 09:21:40 | 0:17:40
```

### Block 2

Ch 3: watermark arithmetic. ILLUSTRATION of the rule (max event time seen - threshold), not Spark engine behaviour (a simplified row-by-row model).

```sql
-- Illustration of the watermark rule, not Spark itself
WITH seen AS (
  SELECT *, MAX(event_time) OVER (ORDER BY ingest_time) AS max_seen
  FROM events
)
SELECT event_id,
       strftime(event_time, '%H:%M:%S') AS event_at,
       strftime(max_seen, '%H:%M:%S')   AS max_seen_at,
       max_seen - event_time            AS behind,
       CASE WHEN max_seen - event_time < INTERVAL 10 MINUTE
            THEN 'guaranteed' ELSE 'best effort' END AS t_10min,
       CASE WHEN max_seen - event_time < INTERVAL 2 MINUTE
            THEN 'guaranteed' ELSE 'best effort' END AS t_2min
FROM seen
ORDER BY ingest_time;
```

Expected output:

```
event_id | event_at | max_seen_at | behind | t_10min | t_2min
1 | 09:00:05 | 09:00:05 | 0:00:00 | guaranteed | guaranteed
2 | 09:01:10 | 09:01:10 | 0:00:00 | guaranteed | guaranteed
3 | 09:02:00 | 09:02:00 | 0:00:00 | guaranteed | guaranteed
4 | 09:02:30 | 09:02:30 | 0:00:00 | guaranteed | guaranteed
3 | 09:02:00 | 09:02:30 | 0:00:30 | guaranteed | guaranteed
5 | 09:03:15 | 09:03:15 | 0:00:00 | guaranteed | guaranteed
7 | 09:05:20 | 09:05:20 | 0:00:00 | guaranteed | guaranteed
8 | 09:06:40 | 09:06:40 | 0:00:00 | guaranteed | guaranteed
6 | 09:04:00 | 09:06:40 | 0:02:40 | guaranteed | best effort
```

### Block 3

Ch 4: idempotent load. CREATE + both INSERT ... ON CONFLICT statements are in `code` (runner executes multi-statement SQL and returns the last SELECT) so the on-screen panel shows them. Both INSERTs use ORDER BY ingest_time so the first arrival of event 3 is the copy kept.

```sql
CREATE TABLE events_clean (
  event_id INTEGER PRIMARY KEY, user_id INTEGER,
  event_type VARCHAR, event_time TIMESTAMP, ingest_time TIMESTAMP
);
-- load once, then retry the exact same load
INSERT INTO events_clean
SELECT * FROM events ORDER BY ingest_time
ON CONFLICT (event_id) DO NOTHING;
INSERT INTO events_clean
SELECT * FROM events ORDER BY ingest_time
ON CONFLICT (event_id) DO NOTHING;
SELECT COUNT(*)                 AS rows_in_table,
       COUNT(DISTINCT event_id) AS unique_events
FROM events_clean;
```

Expected output:

```
rows_in_table | unique_events
8 | 8
```

### Block 4

Ch 5: counting from bronze (shows the double-counted click).

```sql
-- bronze = events exactly as they arrived
SELECT event_type, COUNT(*) AS bronze_rows
FROM events
GROUP BY event_type
ORDER BY event_type;
```

Expected output:

```
event_type | bronze_rows
click | 4
page_view | 3
purchase | 2
```

### Block 5

Ch 5: silver dedupe with ROW_NUMBER().

```sql
SELECT event_id, user_id, event_type,
       strftime(event_time, '%H:%M:%S') AS event_at
FROM (
  SELECT *,
         ROW_NUMBER() OVER (
           PARTITION BY event_id ORDER BY ingest_time
         ) AS rn
  FROM events
)
WHERE rn = 1
ORDER BY event_id;
```

Expected output:

```
event_id | user_id | event_type | event_at
1 | 101 | page_view | 09:00:05
2 | 102 | page_view | 09:01:10
3 | 102 | click | 09:02:00
4 | 101 | click | 09:02:30
5 | 103 | page_view | 09:03:15
6 | 101 | purchase | 09:04:00
7 | 103 | click | 09:05:20
8 | 102 | purchase | 09:06:40
```

### Block 6

Ch 5: gold aggregate from silver (setup builds silver_events with event_date).

```sql
SELECT event_date, event_type,
       COUNT(*)                AS events,
       COUNT(DISTINCT user_id) AS users
FROM silver_events
GROUP BY event_date, event_type
ORDER BY event_date, event_type;
```

Expected output:

```
event_date | event_type | events | users
2026-10-19 | click | 3 | 3
2026-10-19 | page_view | 3 | 3
2026-10-19 | purchase | 2 | 2
```

### Block 7

Ch 6: needs_manual_check. Query shape only: the in-memory table is not partitioned, so pruning itself is not demonstrated; it applies to BigQuery partitioned tables / Hive-partitioned files per the sourced docs. No COPY/PARTITION_BY to avoid writing files.

```sql
-- Conceptual: in BigQuery or Hive-partitioned files, partitioned
-- by event_date, this filter lets the engine skip other days.
SELECT user_id, COUNT(*) AS purchases
FROM silver_events
WHERE event_date = DATE '2026-10-19'   -- partition column
  AND event_type = 'purchase'
GROUP BY user_id
ORDER BY user_id;
```

Expected output:

```
user_id | purchases
101 | 1
102 | 1
```

### Source mapping
- Kafka partitions, keys, per-partition order: kafka.apache.org/43 introduction.
- Consumer groups (one consumer per partition), offsets, idempotent producer (producer ID + sequence number): kafka.apache.org/43 design.
- Event time definition; exactly-once = replayable sources (offsets, checkpoints) + idempotent sinks: Spark Structured Streaming getting started.
- Watermark rule, strict inside / best effort outside, dropDuplicates with watermark: Spark APIs on DataFrames and Datasets.
- Bronze / silver / gold definitions: Databricks medallion docs.
- Partition pruning: BigQuery partitioned tables; DuckDB Hive partitioning filter pushdown.
- ON CONFLICT requires PRIMARY KEY / UNIQUE: DuckDB INSERT docs.
- Design reasoning (not sourced claims, phrased as advice): ask for freshness requirements; keep bronze so silver can be rebuilt; choose partition column from query patterns.
- Deliberately omitted: throughput/latency/cost numbers, company usage, Iceberg hidden partitioning, Flink, Kafka transactions, micro-batch vs continuous modes.

