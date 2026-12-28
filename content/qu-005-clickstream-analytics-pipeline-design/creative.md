# qu-005 creative: v2 concept and rework plan

v1 = 15:43, 42 scenes, no voice, VIEWER: FAIL 3.3/10, 0/3 finish. The facts and the 8 DuckDB blocks are
solid (VERDICT: PASS). The packaging is what's broken: it opens on an agenda, the best line lands at 11:01,
all six chapters have the same shape, and 78% of the runtime is static.
v2 = **9:00, 46 scenes, built to work with no voice** (longform without voice: static ≤ 5 s, storyboard gap
≤ 6 s, ≥ 20 events/min, an interrupt every 30 s). The narration column stays in script.md, so a voice can
be added later without restructuring (scene lengths become minimums, and the with-voice limits apply).

## The surprise
**Event 6 is 17 min 40 s late on the wall clock, but only 2 min 40 s late to a Spark watermark.** Lateness
is measured against the newest event time seen (09:06:40), not against arrival delay. So with a 10-min
threshold this "17-minute-late" purchase is guaranteed to be counted, and with a 2-min threshold it's best
effort (Spark APIs guide; factcheck "Watermark ruling"; block 2). Most people reason in wall-clock delay.

The stakes that carry the whole video: **9 rows, 8 events. One retry turns 3 clicks into 4** on a raw count
(blocks 0, 4, 6). The hook opens on that, and the payoff (the tile flipping 4 → 3) lands at 6:21.

## Angle / format twist
**One-table story: "9 rows, 6 problems".** The cold open tags six problems on the table, each chapter fixes
one, and a 4 s "fix tick" beat closes each chapter. Each chapter also gets a **different shape**, so the
template never repeats:

| ch | problem tag | shape |
|---|---|---|
| 1 Kafka | ① 3 users, 1 stream: whose order? | myth-bust (strike-through) |
| 2 Batch vs streaming | ② two clocks: which one counts? | interviewer question + **race** (two lanes, one clock) |
| 3 Watermarks | ③ 17 min 40 s late | **failure replay** ("what happens when event 6 arrives?") + the signature |
| 4 Idempotency | ④ a retry: same event twice | **guess the output** (run the load twice: how many rows?) |
| 5 Medallion | ⑤ dashboard says 4 clicks | **build it live** (bronze → silver → gold, tile flips 4 → 3) |
| 6 Pruning | ⑥ grows every day | **debug this** (the query reads every day) |
| close | | lightning round: 3 myths, guess, strike |

This is our first longform, so there's no previous longform angle to avoid. It differs from the reels
before it: qu-001 is an interview Q, qu-002 a shuffle explainer, qu-003 a comparison, qu-004 a list.

## Hooks (ranked)
| # | hook (≤ 10 words) | first-frame visual (frame 0 = cover; motion by 0.3 s) |
|---|---|---|
| **1 (use)** | **Your dashboard says 4 clicks. There were 3.** | The 9-row events table fills the left of the frame, a dashboard tile on the right reads **clicks 4**, and the title is drawn on frame 0. From 0.3 s the four click rows light one by one with count chips 1·2·3·4 (tick each). At 3.0 s the guess ring starts. |
| 2 | 17:40 late by the clock. 2:40 in event time. | TimeAxis with the 17 min 40 s bar already drawn. At 0.5 s it is struck and starts collapsing to 2:40. Strong, but it spends the ch3 reveal in the first second. |
| 3 | 9 rows. 6 problems. One pipeline fixes them. | Table with problem tags ① to ⑥ popping from 0.2 s. Honest, but less concrete than hook 1. |

Hook 1 wins: everyone has trusted a dashboard number, the claim is checked (s28), and it gives a question
("which click?") the viewer can answer in 3 s.

## Beat map (9:00)
| time | beat | chapter (YouTube chapter title) |
|---|---|---|
| 0:00 | **hook**: 4 clicks, there were 3; guess which click is counted twice | Cold open: 4 clicks, there were 3 |
| 0:10 | **tension**: one purchase arrives 17 min 40 s late; two clocks | |
| 0:19 | **promise**: 6 problems tagged on the table | |
| 0:28 | fix ①: Kafka orders partitions, not topics | 1. Kafka: whose order? |
| 1:41 | fix ②: which clock; batch vs streaming race | 2. Batch vs streaming: which clock? |
| 3:01 | fix ③ + **reveal** (signature at 3:58): 17:40 → 2:40 | 3. The 17-minute-late purchase |
| 4:17 | fix ④: run the load twice, still 8 rows | 4. Run it twice, get it once |
| 5:31 | fix ⑤ + **payoff** at 6:21: tile flips 4 → 3 | 5. Bronze, silver, gold: 4 clicks → 3 |
| 7:08 | fix ⑥: debug the query that reads every day | 6. Debug this: partition pruning |
| 8:10 | lightning round: 3 myths, 3 s each | Lightning round |
| 8:38 | **loop**: the click travels the whole pipeline, tile reads 3 | Recap |
| 8:52 | CTA | |

Pattern interrupts (≤ 30 s apart; the longest gap is 22 s, 1:15 → 1:37 and 6:49 → 7:04 + boards):
0:03 guess · 0:10 axis · 0:19 tags · 0:28 strike · 0:45 lanes split · 0:55 guess · 1:15 graph · 1:37 tick ·
1:41 guess · 1:45 strike · 2:05 batch run · 2:13 wrong-minute strike · 2:28 SQL · 2:44 crash · 2:57 tick ·
3:04 guess · 3:20 watermark line · 3:42 guess · 3:58 signature · 4:13 tick · 4:20 guess · 4:42 retry ·
4:58 timeout ✕ · 5:15 replay loop · 5:27 tick · 5:45 click packet · 6:10 rn=2 struck · 6:21 tile flip ·
6:37 stamp · 6:52 bug patch · 7:04 tick · 7:14 guess · 7:22 · 7:40 tiles grey · 7:54 · 8:06 · 8:10-8:38
rounds · 8:38 tour · 8:52 end.

Pause-and-guess freezes (written here as a deliberate pattern, so the panel doesn't fail them): 0:03,
0:55, 1:41, 3:04, 3:42, 4:20, 7:14, 8:10, 8:19, 8:28. Each one dims the scene for 3 s while the ring
drains and the numerals pop every second, so the frame is never static. **No pacing-limit exceptions are
requested.**

## Signature visual: "two clocks" (v20, 3:58)
One time axis, 09:00 → 09:22, with two lanes: **wall clock** and **event time**. A bar draws from 09:04:00
to 09:21:40, labelled **17 min 40 s** (computed). It gets struck through, then slides down to the event-time
lane and **shrinks to 09:04:00 → 09:06:40, labelled 2 min 40 s**. Then two watermark lines drop in: 10-min
threshold at 08:56:40 (event 6 lies inside → green "guaranteed") and 2-min threshold at 09:04:40 (event 6
lies past it → amber "best effort"). This is the frame to screenshot and the thumbnail backup. The library
can't draw it yet, so it needs **TimeAxis** (needs_new_component, below). TimeAxis also carries v02, v12,
v13, v17 and v18, so the capability pays for itself in this piece alone.

## Series fit
**One Table, Whole Pipeline**, episode 1 (playbook §4). Recurring elements, which future episodes reuse:
- the opening beat: the dataset drawn on frame 0, a dashboard `tile` reading the wrong number, and the
  `badge` "ONE TABLE, WHOLE PIPELINE";
- the problem board: tags on the table, plus a `counter` "fixed n/6" that ticks in a 4 s beat at the end of
  every chapter (it replaces the six green TAKEAWAY Callouts);
- the close: the lightning round, then the token tour across the pipeline.
It also borrows the **Interview Q** freeze (GuessTimer at 3 s) from qu-001, so the two series share one
guess grammar.

## Not-bland check
- **vs the obvious version:** the usual clickstream video draws six boxes and explains each one. Here the
  boxes only exist to fix a 9-row table with a wrong dashboard number. The viewer always knows which defect
  is being fixed, and the 4 → 3 loop stays open until 6:21.
- **vs v1:** no agenda, no TitleCard chapter hooks, no repeated takeaways, and no answer printed under its
  question. Six chapter shapes instead of one template. The one still-image idea (a table at rest) is now a
  table that's annotated and counted live.
- **vs our last pieces:** qu-001 to qu-004 open on a centred title or card. This opens on data with a number
  that's wrong, and it's the first piece with a time axis, a race and a lightning round.

## Scene-by-scene rework

### v1 → v2 mapping
| v1 | verdict | goes to |
|---|---|---|
| s00 agenda | **cut** | Its click dot is built as the FlowGraph packet in v28 and v45 |
| s01 what is clickstream | **merge** | Its two clock definitions go into v02's lane labels; "one row per action" is dropped (the DE left at it) |
| s02 events table | **change** | v01 (hook) and v03 (problem board) |
| s03 Kafka hook | **change** | v04 StrikeSwap (the missing strike-through) |
| s04 partitions | **change** | v05, 31 → 20 s |
| s05 keys | **change** | v06 guess + v07, 34 → 16 s |
| s06 consumer groups | **keep**, shorten | v08, 30 → 22 s; offsets tick |
| s07 interview | **change** | v06 GuessTimer (no answer in the subtitle) |
| s08 takeaway | **cut** | Its line becomes fix-tick v09 |
| s09 batch hook | **cut** | Replaced by the question bubble v10 |
| s10 batch vs stream | **change** | v12 race |
| s11 lag table | **change** | v13 (wrong minute) + v14 (lag SQL, 41 → 16 s) |
| s12 replayable | **keep**, shorten | v15, 23 → 13 s; crash and restart animate |
| s13 interview Callout (26 s still) | **change** | v10 GuessTimer with interviewer bubble + v11 StrikeSwap (the missing question bubble) |
| s14 takeaway | **cut** | v16 fix tick |
| s15 wm hook | **change** | v17 failure replay + guess |
| s16 wm why | **merge** | Into v18 (open window box) |
| s17 wm rule | **keep**, change component | v18 TimeAxis (computed watermark line) |
| s18 wm SQL | **keep**, shorten | v19 with a mid-scene guess, 42 → 26 s |
| s19 wm trap | **change** | v20 signature |
| s20 takeaway | **cut** | v21 fix tick |
| s21 idem hook | **change** | v22 guess the output |
| s22 idem definition | **merge** | The duplicate is already shown at v01; "run twice = run once" goes into v22's title |
| s23 producer | **keep**, shorten | v24, 31 → 16 s |
| s24 ON CONFLICT | **keep**, shorten | v23, 46 → 26 s |
| s25 + s26 exactly-once, dropDuplicates | **merge** | v25 |
| s27 takeaway | **cut** | v26 fix tick |
| s28 "4 clicks" hook | **move** | Opens the video (v01); echoed at v30 |
| s29 layers | **keep**, shorten | v28 + click packet |
| s30 bronze count | **keep** | v27 |
| s31 silver | **keep**, shorten | v29 |
| s32 gold | **keep** | v30 + tile flip 4 → 3 (the payoff) |
| s33 keep bronze | **change** | v32 failure replay (bug patch, rebuild) |
| s34 takeaway | **cut** | v33 fix tick |
| s35 prune hook | **change** | v34 debug-this + guess |
| s36 prune what | **keep** | v35 |
| s37 prune query | **keep**, shorten | v36, 41 → 20 s; **drop the "bytes scanned" bar** (factcheck note: it isn't measured) |
| s38 prune trap | **keep** | v37 + stamp |
| s39 takeaway | **cut** | v38 fix tick |
| s40 recap (39 s list) | **change** | v39 to v44 lightning round (28 s) + v45 tour (14 s) |
| s41 CTA | **keep**, shorten | v46, 12 → 8 s, EndCard `series` |

### v2 scenes
Notation: RH = RowHighlight, TA = TimeAxis (new), GT = GuessTimer, SS = StrikeSwap, FG = FlowGraph,
PG = PartitionGrid. Overlays in [brackets]. "Moves" lists events, with ≥ 1 every ≤ 4 s and visible motion
throughout. **Rule for the scriptwriter: no answer may sit in `on_screen_text` of a question scene unless
`lineAt` delays it until after the reveal.** No component appears more than twice in a row.

#### Cold open (0:00-0:28)
| id | start | s | component | on-screen text | what moves |
|---|---|---|---|---|---|
| v01-four-clicks | 0:00 | 10 | RH (9 rows, arrival order) [`tile`, `guess`, `stamp`, `badge`, `startAt`] | Your dashboard says 4 clicks. There were 3. | Frame 0: table, tile "clicks 4", title, badge. 0.3/0.6/0.9/1.2 s: click rows 3, 4, 5, 7 light with chips 1-4 (tick). 3.0 s: guess "Which click is counted twice?" [event 3 · event 4 · event 7], 3 s ring. 6.2 s: stamp on "event 3". 6.5 s: both event 3 rows tagged "same event, 44 s apart", copy struck (noMatch). 8.0 s: tile note "event 3 counted twice". Idle pulse. |
| v02-two-clocks | 0:10 | 9 | TA, lanes "event_time: when it happened" / "ingest_time: when it reached us" | And one purchase arrives 17 min 40 s late. | The 9 markers drop on both lanes, paired, every 0.3 s (pop, rising notes). The 1 s gaps draw as tiny spans. 5.0 s: event 6's span draws 09:04:00 → 09:21:40, label "17 min 40 s" counts up (computed). 7.0 s: badge "counted? dropped? wrong minute?". |
| v03-problem-board | 0:19 | 9 | RH compact (same rows) [`camera` pull-back, `tile`, `counter` 0/6, `badge`] | 9 rows, 6 problems. Each chapter fixes one. | Camera pulls back (0-0.6 s). Tags ① to ⑥ pop 1.2 s apart (pop, rising): ① on user_id header "3 users, 1 stream: whose order?", ② on the time headers "two clocks: which one counts?", ③ on event 6 "17 min 40 s late", ④ on the event 3 copy "a retry: same event twice", ⑤ on the tile "dashboard says 4", ⑥ on the title "grows every day". |

#### 1. Kafka: whose order? (0:28-1:41), myth-bust
| id | start | s | component | on-screen text | what moves |
|---|---|---|---|---|---|
| v04-kafka-myth | 0:28 | 7 | SS | from "Kafka orders your topic." → to "Kafka orders each partition." · stamp MYTH · note "Problem ① of 6" | Strike at 0.4 s (thud), swap at 1.0 s, stamp at 1.4 s, note at 1.8 s, then `to` breathes. |
| v05-kafka-partitions | 0:35 | 20 | PG: topic "clicks" → 3 partitions on 3 brokers [`idle`] | A topic is split into partitions across brokers · Inside one partition: read in the order written · Across partitions: no order promised | 8 events cross into lanes (swoosh, staggered over 0-9 s). 10 s: `pulse` on one lane's stack ("in order"). 14 s: `links` across two lanes with a "?" chip (no order promised). |
| v06-guess-order | 0:55 | 4 | GT | How do you keep one user's events in order? | Ring 3 s, numerals pop, "?" at 3 s. **No answer on screen.** |
| v07-kafka-keys | 0:59 | 16 | PG: items coloured by user_id [`lineAt`] | Key by user_id: same key, same partition (pops at 0.3 s) · User 101: view → click → purchase, in order | Events re-route by key (swoosh each). 9 s: pulse user 101's stack. 12 s: links through view → click → purchase. |
| v08-consumer-group | 1:15 | 22 | FG: 3 partitions → 3 consumers in one group [`steps.value`, `badges`] | Consumer group: one consumer per partition · Position: one offset per partition | Dots flow (kept from v1, the fresher's favourite). Offset values tick on each partition node every ~2 s (illustrative, label "offsets"). 12 s: `focus` on one partition → one consumer. 16 s: badge "replay starts here (ch 4)". |
| v09-fix-1 | 1:37 | 4 | RH compact (board) [`tile`, `counter` 1/6] | ✓ Key by user_id: order lives in the partition | Tag ① retags ✓ and its text crossfades (ding); counter ticks 0 → 1. |

#### 2. Batch vs streaming: which clock? (1:41-3:01), interviewer question + race
| id | start | s | component | on-screen text | what moves |
|---|---|---|---|---|---|
| v10-guess-mode | 1:41 | 4 | GT `speaker: "Interviewer"`, options [Batch · Streaming] | Batch or streaming for this dashboard? | Speech bubble tail points at the two cards (the missing s13 bubble). Ring 3 s. |
| v11-ask-first | 1:45 | 6 | SS | from "Pick one" → to "Ask first: how fresh must the numbers be?" · note "Let the requirement pick the mode" | Strike, swap, note, breathe. |
| v12-race | 1:51 | 22 | TA, wall-clock axis 09:00 → 09:22, lanes "Streaming: keeps processing as rows arrive" / "Batch: processes what has landed, then stops" [`clock` line] | Same 9 rows, two triggers | Playhead sweeps 0-16 s with a live HH:MM:SS chip. The streaming lane pops each row as the playhead passes its arrival (9 pops). At 09:21:40, event 6 lands with badge "a 09:04 purchase shows up at 09:21". 17 s: batch `run` sweeps its lane and collects all 9 at once (chime). |
| v13-wrong-minute | 2:13 | 15 | TA, lanes "bucket by ingest_time" / "bucket by event_time", 1-min `buckets` | Bucket by arrival time and a late purchase lands in the wrong minute. | Purchases drop: event 8 into 09:06 in both lanes; event 6 into **09:21** (top) and **09:04** (bottom). Bucket counts tick. 9 s: top marker struck "wrong minute" (thud), bottom ✓ (ding). |
| v14-lag-sql | 2:28 | 16 | RH + code block 1 [`cells`, `codeHighlight` steps] | Spark: event time is the time inside the data · Event 6: 17 min 40 s between the clocks | Lag cells fill row by row, ~1 per 1.2 s (tick). 0:00:45 (event 3 copy) tints; 0:17:40 pulses twice. Code steps: the lag line, then ORDER BY. |
| v15-replayable | 2:44 | 13 | FG: Kafka offsets → checkpoint → job [`steps` tone/packet] | Spark tracks how far each stream has read · Offsets + checkpoints: a replayable source | Packets flow. 4 s: job turns noMatch, strike "crash" (thud). 7 s: restart; a packet travels checkpoint → job (swoosh), tone match (ding). 10 s: flow resumes. |
| v16-fix-2 | 2:57 | 4 | RH board [`counter` 2/6] | ✓ Count by event_time; freshness picks the mode | Retag ② ✓, counter 1 → 2. |

#### 3. The 17-minute-late purchase (3:01-4:17), failure replay + signature
| id | start | s | component | on-screen text | what moves |
|---|---|---|---|---|---|
| v17-replay | 3:01 | 11 | TA event-time axis [`clock` chip, `guess`, `stamp`] | Event 6 finally arrives at 09:21:40. | Rows replay in arrival order: the clock chip ticks, markers drop at their event-time positions (8 pops in 2.5 s), and event 6 drops last. 3.5 s: guess "Counted or dropped?" [counted · dropped]. 6.7 s: stamp across both: "Spark: the watermark decides". |
| v18-wm-rule | 3:12 | 20 | TA [`cursor` max event time seen, `thresholds` 2 min (example), `windows` 09:00-09:10] | Spark: watermark = max event time seen − threshold · Less late than the threshold: guaranteed · Later: best effort, may or may not be counted | Window box opens with a dashed, pulsing right edge ("when is it finished?"). Replay again: the cursor glides to each new max (glide). The watermark line trails it and its label updates (computed). Markers behind the line tint amber. 15 s: event 6 lands, amber. |
| v19-wm-sql | 3:32 | 26 | RH + code block 2 [`cells`, `guess`, `stamp`, `lineAt`] | Illustration in SQL, not Spark itself · Event 6 arrives: max seen is 09:06:40 (lineAt 8 s) | max_seen cells fill in arrival order (tick each, 0-8 s); code steps window → CASE. 10 s: guess "How far behind is event 6?" [17 min 40 s · 2 min 40 s]. 13.2 s: stamp ✓ on 2 min 40 s, strike on 17 min 40 s; the behind cell pulses. 17 s: t_10min "guaranteed" green. 20 s: t_2min "best effort" amber. |
| v20-two-clocks | 3:58 | 15 | **TA signature** [`camera` push-in at 6 s] | 17 min 40 s late on the clock. 2 min 40 s in event time. · Lateness is measured in event time, not wall-clock delay · Illustration of the rule, not Spark itself | See "Signature visual". 0.5 s: 17:40 bar. 2.5 s: strike. 3.2 s: morph to 2:40 (swoosh). 6 s: push-in. 7.5 s: 10-min line (08:56:40), event 6 green "guaranteed". 10 s: 2-min line (09:04:40), event 6 amber "best effort". 12 s: badge "watermark moves only with newer events". |
| v21-fix-3 | 4:13 | 4 | RH board [`counter` 3/6] | ✓ Watermark = max event time − threshold | Retag ③ ✓, counter 2 → 3. |

#### 4. Run it twice, get it once (4:17-5:31), guess the output
| id | start | s | component | on-screen text | what moves |
|---|---|---|---|---|---|
| v22-guess-retry | 4:17 | 11 | CodePanel block 3 [`guess`, `stamp`] | Assume your pipeline runs twice. · Load 9 rows. Run the same load again. | Code step highlights: PRIMARY KEY (0.5 s), first INSERT (1.5 s), second INSERT (2.5 s). 3.5 s: guess "Rows in the table?" [18 · 9 · 8]. 6.7 s: stamp ✓ on 8, strikes on 18 and 9. 8 s: SELECT line highlights. |
| v23-on-conflict | 4:28 | 26 | RH (9 incoming rows) + code block 3 [`tile` "events_clean rows", `codeHighlight` steps] | DuckDB: PRIMARY KEY (event_id) + ON CONFLICT DO NOTHING · ON CONFLICT needs a PRIMARY KEY or UNIQUE constraint · Result: 8 rows, one per event | First load: rows go active one by one (0-9 s), tile rolls 1 → 8. The event 3 copy is struck with tag "event 3 copy: skipped" (thud). 14 s: code steps to the retry INSERT; all rows flash pending, tag "retry: all skipped", tile pulses and stays 8. 20 s: code steps to SELECT. |
| v24-producer | 4:54 | 16 | FG producer → broker [`steps` packet/tone, `badges`] | Kafka idempotent producer: producer ID + sequence number · Covers producer retries into Kafka, not every duplicate | Packet "seq 7" travels, then ✕ "timeout" (buzz) at 4 s. Resend "seq 7" at 6 s. Broker badge "duplicate: kept one" at 9 s (ding). 12 s: a second source node lights dashed with "?" ("duplicates from elsewhere"). |
| v25-exactly-once | 5:10 | 17 | FG replayable source ⇄ idempotent sink [`steps.value`, packet loop] | Spark exactly-once: replayable source + idempotent sink · In-stream: dropDuplicates on event_id + event_time (with watermark) | Sink value "8 rows". 4 s: replay packet loops back (swoosh), sink stays 8 (pulse). 9 s: a second replay, still 8. 12 s: an "event_id + event_time" chip slides onto the stream edge. |
| v26-fix-4 | 5:27 | 4 | RH board [`counter` 4/6] | ✓ Assume every step runs twice; key on event_id | Retag ④ ✓, counter 3 → 4. |

#### 5. Bronze, silver, gold: 4 clicks → 3 (5:31-7:08), build it live
| id | start | s | component | on-screen text | what moves |
|---|---|---|---|---|---|
| v27-bronze | 5:31 | 14 | DataTable (block 4 result) + code block 4 [`tile` clicks 4] | Bronze: raw, unvalidated, as it arrived · Count straight from bronze: click 4 | Result rows reveal. 3 s: click row highlights. 5 s: tile pulse, note "event 3 counted twice". Code steps GROUP BY → COUNT. |
| v28-layers | 5:45 | 14 | FG bronze → silver → gold → tile node [`steps` packet/light] | Medallion (Databricks): bronze → silver → gold · Silver: cleaned, validated, deduplicated · Gold: aggregated for dashboards and BI | **The click dot (the missing s00 move):** a "click" packet travels bronze → silver → gold → tile, one hop per beat, lighting each layer (swoosh, pop). The tile node holds 4. |
| v29-silver | 5:59 | 22 | RH + code block 5 [`cells`] | Silver: ROW_NUMBER() per event_id, keep rn = 1 · No constraint needed; rerun from bronze any time | rn cells fill (tick). 8 s: both event 3 rows active, rn 1 and 2. 11 s: rn 2 struck (thud). 13 s: `order` drops it and the table shrinks 9 → 8 (swoosh). 17 s: chip "9 in, 8 out". |
| v30-gold-flip | 6:21 | 16 | DataTable (block 6 result) + code block 6 [`tile`, `camera`, `lineAt`] | Gold: click 3, page_view 3, purchase 2 · There were 3. (lineAt 8 s) | Rows reveal. 5 s: camera pushes in to the tile. 6.5 s: **4 struck, rolls to 3** (thud → ding). 8 s: "There were 3." 10 s: camera back. |
| v31-two-guards | 6:37 | 12 | Comparison [`stamp`] | Two guards, same 8 events | Left "DuckDB sink: PRIMARY KEY + ON CONFLICT", points "needs PRIMARY KEY or UNIQUE", "retry: all skipped", "8 rows". Right "Silver query: ROW_NUMBER(), rn = 1", points "no constraint needed", "rerun from bronze", "8 rows". 9 s: stamp "=" (match). |
| v32-rebuild | 6:49 | 15 | FG bronze → silver → gold [`steps` strike/tone/packet, `badges`] | Why keep bronze? Rules change. · Fix the query, rebuild silver from raw | 2 s: badge "dedupe rule bug" on silver, silver strike (thud). 5 s: patch chip. 7 s: a packet re-flows from the untouched bronze (bronze pulses "kept"), silver then gold rebuild (tone match, ding). |
| v33-fix-5 | 7:04 | 4 | RH board [`tile` 3, `counter` 5/6] | ✓ Bronze keeps, silver fixes, gold answers | Retag ⑤ ✓, the tile shows 3, counter 4 → 5. |

#### 6. Debug this: partition pruning (7:08-8:10)
| id | start | s | component | on-screen text | what moves |
|---|---|---|---|---|---|
| v34-debug-prune | 7:08 | 14 | PG date tiles [`light`, `guess`, `stamp`, `badge` "DEBUG THIS"] | Debug this: the query reads every day. · WHERE user_id = 101 | 0.5-3 s: every tile lights in a sweep (tick each). 6 s: guess "Which filter lets the engine skip days?" [user_id = 101 · event_date = …]. 9.2 s: stamp ✓ on event_date, strike on user_id. |
| v35-partition-by-date | 7:22 | 12 | PG: rows drop into tiles by event_date | Partition silver by event_date · Each day stored in its own partition · Lake: event_date=2026-10-19/ folders | 8 rows drop into the 2026-10-19 tile (swoosh, staggered); the other tiles are filled with "earlier days" stacks. 9 s: folder label chip. |
| v36-prune-fix | 7:34 | 20 | FG date tiles + code block 7 [`steps` tone] | Pruning needs a filter on the partition column · BigQuery: fewer bytes processed · DuckDB: filter pushed into Hive partitions · Here: in-memory table, real result, no real skipping | Code steps WHERE → AND → GROUP BY. 6 s: every tile except 2026-10-19 dims one by one (tick). 12 s: result chips 101:1, 102:1. **No bytes bar.** |
| v37-before-after | 7:54 | 12 | Comparison [`stamp`] | Partition by what you filter by | Left "WHERE user_id = 101": every tile lit, "no partition skipped". Right "WHERE event_date = …": one tile. 8 s: stamp ✓ right. |
| v38-fix-6 | 8:06 | 4 | RH board [`counter` 6/6] | ✓ Partition by what you filter by | Retag ⑥ ✓, counter 5 → 6 turns match (chime). |

#### Lightning round (8:10-8:38)
GT 4 s + SS 4-6 s, three times. Badge "LIGHTNING ROUND", and the guess numerals carry "1/3", "2/3", "3/3".
| id | start | s | component | text |
|---|---|---|---|---|
| v39 | 8:10 | 4 | GT | Data past the watermark is always dropped? |
| v40 | 8:14 | 5 | SS | "Always dropped" → "In Spark: best effort, may or may not be counted" |
| v41 | 8:19 | 4 | GT | Exactly-once means no duplicates, automatically? |
| v42 | 8:23 | 5 | SS | "Automatic" → "In Spark: replayable source + idempotent sink" |
| v43 | 8:28 | 4 | GT | Partitioning always lets the engine skip data? |
| v44 | 8:32 | 6 | SS | "Always" → "BigQuery, DuckDB: only with a filter on the partition column" |

#### Recap + outro (8:38-9:00)
| id | start | s | component | on-screen text | what moves |
|---|---|---|---|---|---|
| v45-click-tour | 8:38 | 14 | FG: Kafka → stream → idempotent sink → bronze → silver → gold → tile [`steps` packet/light/value] | 9 rows in. 3 clicks out. | **The s00 click dot, built:** the "click" packet travels the whole pipeline, one hop per ~1.5 s. Each node lights with its fix as its sublabel (key user_id · event_time + watermark · keyed on event_id · raw · deduped, by event_date · aggregated). The tile rolls to 3 (ding). Loops back to the hook. |
| v46-cta | 8:52 | 8 | EndCard `series: "One Table, Whole Pipeline"` | Spark watermarks measure lateness in event time, not wall-clock time. · More visual explanations: queryunstuck.in | Standard EndCard motion. |

Code blocks: all 8 unchanged (block 0 stays as the verified source for the table rows on v01/v03/boards).
Block 3 is used in v22 and v23, so the code panel continues between them.

### Pacing targets (visual-director checks with `engagement_stats.py` before render)
- ≥ 190 cues across 540 s (≈ 21/min). Every scene has at least ceil(seconds / 3) cues. Board ticks have 2
  to 3 cues in 4 s.
- No storyboard gap > 4 s inside any scene. With RH/DataTable/Comparison `idle` pulses and FlowGraph dots,
  no render still should exceed 3 s.
- Text per frame: title + ≤ 3 lines, ≤ 22 words in the title zone. Reading time is covered by the animation
  next to it, never by a hold.

## Routing
- **scriptwriter:** rewrite script.md and spec.json `scenes[]` to the 46 scenes above (ids, durations,
  on_screen_text, `lineAt` where noted). Rewrite the narration column per scene so it matches (it's shorter;
  reuse the v1 narration sentences listed under each source scene). Chapters list as in the beat map.
- **fact-checker:** check the NEW LINES below plus the "moved from narration" lines. Code is unchanged, so
  the 8 blocks only need a re-run.
- **animator:** build "Capabilities needed" (the union with qu-001 to qu-004).
- **visual-director:** storyboard against those capabilities; then I'll run the storyboard audit.
- **composer:** re-score. `drift` (a 60 BPM drumless drone) was chosen to sit under a narration that
  doesn't exist. With no voice, pick a bed with a pulse, raise it a few dB, and land the guess ticks on beats.
- **packaging-designer:** the thumbnail must be paid off by the video: the dashboard tile "4" struck → "3" next
  to the table (pays off at 6:21), or the two-clocks bar (pays off at 3:58).

### NEW LINES: need fact-check
| scene | line | source in `sources[]` |
|---|---|---|
| v20 | "watermark 08:56:40" (10-min threshold) and "watermark 09:04:40" (2-min threshold) as axis labels, with event 6 inside the first and past the second | Spark APIs on DataFrames/Datasets (watermark = max event time − threshold) + block 2 output (max_seen 09:06:40) |
| v03 | "9 rows, 6 problems. Each chapter fixes one." and the six tag texts | editorial framing of block 0 data; s02 narration ("Every chapter fixes one problem") |
| v13 | "09:21" bucket (by ingest_time) vs "09:04" bucket (by event_time) for event 6 | Spark getting-started (event time = time embedded in the data) + block 1 output |
| v22 | guess options "18 · 9 · 8", with 18 and 9 struck as wrong for the ON CONFLICT load | DuckDB INSERT (ON CONFLICT DO NOTHING) + block 3 output (8 \| 8). The video makes no claim about what a plain INSERT would give |
| v31 | "Two guards, same 8 events" | DuckDB INSERT + block 3 (8 rows) and block 5 (8 rows) outputs |
| v04 | myth "Kafka orders your topic." struck → "Kafka orders each partition." | Kafka 4.3 introduction |
| v39-v40 | "Data past the watermark is always dropped?" → "In Spark: best effort, may or may not be counted" | Spark APIs on DataFrames/Datasets |
| v41-v42 | "Exactly-once means no duplicates, automatically?" → "In Spark: replayable source + idempotent sink" | Spark Structured Streaming getting-started |
| v43-v44 | "Partitioning always lets the engine skip data?" → "BigQuery, DuckDB: only with a filter on the partition column" | BigQuery partitioned tables + DuckDB Hive partitioning |
| v45 | "9 rows in. 3 clicks out." | block 0 (9 rows) + block 6 (click 3) |
| v46 | "Spark watermarks measure lateness in event time, not wall-clock time." (EndCard, so it must stand alone and be scoped to Spark) | Spark APIs on DataFrames/Datasets; factcheck "Watermark ruling" |

**Moved from narration to the screen** (already checked as narration; confirm as on-screen copy):
v12 "a 09:04 purchase shows up at 09:21" (s11) · v23 "ON CONFLICT needs a PRIMARY KEY or UNIQUE
constraint", "event 3 copy: skipped", "retry: all skipped" (s24) · v24 "Covers producer retries into Kafka,
not every duplicate" (s23) · v29 "No constraint needed; rerun from bronze any time" (s31) · v36 "Here:
in-memory table, real result, no real skipping" (s37) · v11 "Let the requirement pick the mode" (s13) ·
v01 "same event, 44 s apart" (s02/s22).

## Capabilities needed
**Reuse first.** Most of what v2 needs is already specified in qu-001 to qu-004's creative.md; qu-005 uses
those as written. The new items are listed after them. All of them: brand tokens only, pure function of
props + frame, `<name>Cues` from the same timing helpers, beat-snapped steps, negative `at` = applied
silently before the scene, schema + `types.ts` + README + demo scene.

### Reused as specified elsewhere (no new spec)
| capability | specified in | qu-005 scenes |
|---|---|---|
| `GuessTimer` | qu-001 #1 | v06, v10, v39, v41, v43 (`seconds: 3`, `duration_sec: 4`) |
| `StrikeSwap` | qu-001 #2 | v04, v11, v40, v42, v44 |
| overlays `guess`, `stamp` (incl. `strike`), `camera`, `lineAt`, `badge` | qu-002 #3 | guess+stamp: v01, v17, v19, v22, v34 · camera: v03, v20, v30 · lineAt: v07, v19, v30 · badge: v01, v34, boards, v39-v44 |
| reserved `counter` | qu-003 #4 | v03 and the six boards ("fixed n/6") |
| reserved `startAt` | qu-004 #1 | v01 (rows, tile and tags drawn on frame 0) |
| FlowGraph `steps` (`light`, `tone`, `strike`, `packet`, `camera`) + continuation | qu-004 #3 | v08, v15, v24, v25, v28, v32, v36, v45 |
| FlowGraph `badges`, `focus` | qu-002 #2 | v08, v24, v32 |
| RowHighlight `idle` | qu-001 #4 | every RH scene |
| PartitionGrid `idle`, `pulse`, `links`, crossing fix, continuation | qu-002 #1 | v05, v07, v34, v35 |
| Comparison `stamp` | qu-004 #5 | v31, v37 |
| EndCard `series` | qu-003 #6 | v46 |

Two reconciliation notes for the animator: qu-001 `seriesBadge` and qu-002 `badge` are the same feature, so
build one (`badge`). When `badge` and `counter` are both set, draw them on one row top-left (badge, then
counter).

### Q5-1. `TimeAxis` (new component, P1, the signature)
A horizontal time axis with lanes. Every position and duration is **computed from HH:MM:SS strings**, never
typed. Landscape: full contentZone width (or left of the code panel); portrait: animZone.
| prop | type | default | notes |
|---|---|---|---|
| `range` | `{from: "HH:MM:SS", to: "HH:MM:SS"}` | required | axis span |
| `tickEvery` | number (s) | auto | auto picks 1/2/5/10 min so there are 4-10 labels |
| `lanes` | `{id, label}[]` (1-3) | one unlabelled lane | stacked rows; label left-aligned, muted |
| `markers` | `{id, t, lane?, label?, tone?: SemanticState, arrive?: "HH:MM:SS", at?: number}[]` | `[]` | dot at `t` on `lane`. Appears at `at` (s), or, when `clock` is set and `arrive` is given, when the clock reaches `arrive`. Drop-in pop (scale 0 → 1.15 → 1, 8 frames) |
| `ordered` | boolean | `true` | marker pops use `noteFor(i)` (rising pitch) instead of `pop` |
| `clock` | `{from, to, start: s, end: s, mode: "line" \| "chip"}` | – | wall clock running linearly from `from` to `to` between scene seconds `start` and `end`, with a live HH:MM:SS chip. `line` = playhead on the axis (the axis is wall-clock time); `chip` = the chip only (the axis is event time; markers drop as their `arrive` passes) |
| `cursor` | `{lane, label}` | – | "max event time seen": x = max `t` of the visible markers in `lane`, recomputed every frame; glides 0.3 s on change (`glide`). Chip shows the computed HH:MM:SS |
| `thresholds` | `{seconds, label?, tone?, at?}[]` | `[]` | watermark line at cursor − `seconds`, following the cursor. Chip "watermark HH:MM:SS" is computed. Shaded band between line and cursor. From `at`, markers in the cursor lane left of the line tint `semantic.pending` (best effort) and markers right of it tint `match` (guaranteed). `slide` cue when a line appears |
| `windows` | `{from, to, lane?, label?, at?, closeAt?}[]` | `[]` | box over the range; while open the right edge is dashed and pulses (opacity 0.5 ↔ 1, 0.8 s); solid from `closeAt` (`snap`) |
| `buckets` | `{lane, size: number (s), at?}[]` | `[]` | count chip under each bucket that holds visible markers; increments (`tick`) as markers land. Computed |
| `spans` | `{id, lane, from, to, label?, tone?, at, strikeAt?, morph?: {lane?, from, to, label?, tone?, at}}[]` | `[]` | measurement bar with end caps, drawn left → right over 0.4 s. `label` defaults to the computed duration ("17 min 40 s", "2 min 40 s"), which counts up while drawing. `strikeAt`: noMatch strike line + 50% dim (`thud`). `morph`: the endpoints and lane animate to the new values over 0.6 s (ease in-out) while the label rolls to the new computed duration (`swoosh`); the strike clears on morph |
| `runs` | `{lane, at, label}[]` | `[]` | a "batch run" brush sweeps the lane in 0.6 s; every visible marker in the lane pulses once as it is passed; chip `label` (`chime` at end) |
| `badges` | `{target: markerId \| spanId, text, tone?, at}[]` | `[]` | chip above the target with a short leader (`sparkle`; `buzz` if noMatch) |
| `idle` | `"pulse" \| "none"` | `"pulse"` | after its last event, the newest marker and any open window pulse, so no hold is static |
Continuation: consecutive TimeAxis scenes with equal `range` and `lanes` keep the axis in place (no fade,
no whoosh); markers with negative `at` start in place. Validator: warn if a span's `label` contains a
duration different from the computed one. Demo: the v20 signature.

### Q5-2. Reserved scene prop `tile` (dashboard metric tile overlay, P1)
`tile: {label: string, steps: {at: number, value: number | string, tone?: SemanticState, strike?: boolean, note?: string}[], position?: "right" | "topRight"}`
- A surface card with the `label` muted on top and the value large (heading font, ~120 px landscape /
  ~140 px portrait). `right` (default without `code_block`) takes ~22% of contentZone's right edge and the
  component box shrinks to fit. `topRight` (default with `code_block`) sits in the anim area under the
  watermark.
- Value change: odometer roll over 0.25 s (`tick`). `strike: true`: the old value gets a noMatch strike
  (0.25 s, `thud`), then the new value rolls in in `tone` (`ding` if match). `note`: a chip under the value
  (`pop`), replacing any previous note.
- Persists across consecutive or later scenes with the same `label`: there's no re-entrance or whoosh if the
  previous scene had it, and the first step may use a negative `at` to start at the carried value.
- On the opening scene it is drawn on frame 0 with the first step's value. After the last step the value
  breathes (scale 1 ↔ 1.03, 1.2 s). Never drawn on full-frame components. Stripped from the component's props
  like `codeHighlight`. Values are authored, and the fact-checker compares them with the code outputs.

### Q5-3. `RowHighlight` extensions `tags`, `cells`, `compact` (P1)
- `RowHighlightStep.tags?: {id, row: number | "header" | "title", col?: string | number, text, tone?: SemanticState | "warning", badge?: string}[]`.
  A chip with a 1 px leader pinned to the right edge of `row` (or above column `col` when
  `row: "header"`, or right of the table title when `"title"`). `badge` = a round number chip ("①") at the
  chip's left. It pops in with a 0.2 s slide from the right. Tags auto-stack vertically so none overlap.
  Cue `pop`, or `buzz` for warning.
- `RowHighlightStep.retag?: {id, text?, tone?, check?: boolean}[]`: text crossfades over 0.3 s, tone
  animates, and `check` draws a ✓ stroke in `match` over 0.25 s (`ding`). `untag?: string[]` fades tags out.
- `RowHighlightStep.cells?: {row, col: string | number, state: SemanticState, pulse?: boolean}[]`: tints
  single cells (cumulative); `pulse` = two scale pulses 1 → 1.12 on the cell text. One `tick` per step
  (deduped).
- `compact?: boolean` (default false): the table scales to ≤ 58% of the content width on the left, and tags
  get the right-hand column (the problem-board layout). Board scenes open in the previous board's end state
  through negative-`at` steps (tags already placed, earlier ✓s drawn).

### Q5-4. `GuessTimer` extension `speaker` (P2; fallback: plain GuessTimer)
`speaker?: string` (e.g. "Interviewer"), `pointAt?: "options" | number` (default `"options"`). The question
is drawn in a speech bubble (surface fill, accent 3 px outline) top-left, with the `speaker` chip on its
edge and a tail pointing at the option row (or at option `n`). The bubble pops on frame 0 with a 2 px
wobble every second, in sync with the numeral pops. Cues unchanged. This is the s13 "question bubble"
motion the v1 render was missing.

### Q5-5. FlowGraph extensions `nodes[].kind`, `nodes[].value`, `steps[].value` (P1)
- `nodes[].kind?: "box" | "tile"` (default box). `tile` draws a dashboard metric node: small label and big
  value, same look as the `tile` overlay, so the recap's tile visually matches v01.
- `nodes[].value?: number | string`: a value line under the label (e.g. "8 rows", offset "0").
- `steps[].value?: {[nodeId]: number | string}`: rolls the node value (odometer 0.25 s, `tick`).
  `steps[].strikeValue?: string[]`: those nodes' old values are struck before rolling (`thud`), as in tile.
- `steps[].packet` (qu-004) gains `fail?: {edge: "from>to", label: string}`: the packet stops at the edge
  midpoint, turns noMatch, shows ✕ + `label` (`buzz`), and fades (producer timeout, v24). `loop?: true`: the
  packet's path may end on its start node, drawn as an arced return edge (replay, v25).

### Q5-6. `PartitionGrid` extension `light` (P2; fallback: FlowGraph tiles with `tone` steps)
`light?: {at, partitions: number[] | "all", state: SemanticState | "dim", sweep?: boolean}[]`. It tints
whole partition columns (cumulative). `"dim"` fades the column and its items to 30%. `sweep: true` applies
it left → right, 80 ms apart, with a `tick` each (deduped). Used for "the query reads every day" (v34) and to
pre-dim tiles in v35.

### Q5-7. `guess` overlay option `persist` (P2, tiny)
`persist?: boolean` (default true, as qu-002 specifies). With `false`, the guess bar is removed at the scene
end, so qu-005's in-scene guesses don't carry into the next scene.

Build order for this piece: Q5-1 TimeAxis, Q5-2 tile, Q5-3 RowHighlight tags/cells, Q5-5 FlowGraph value
(with the reused GuessTimer, StrikeSwap, guess/stamp, counter, startAt and FlowGraph steps), then Q5-4,
Q5-6, Q5-7 and camera. If camera slips, v03, v20 and v30 lose their push-ins and nothing else changes.

## Storyboard audit
(to be filled at status `storyboarded` for v2: engagement_stats + stills against the targets above)
