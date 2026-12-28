# qu-002 viewer panel

## Final watch

Watched: `video/out/qu-002-reel.mp4` (43.0 s, 1080x1920). It is byte-identical to the approved R2 copy
(`https://media.queryunstuck.in/qu-002/reel.mp4`, both 5,692,477 bytes), so the local file was judged.
Watched with sound off first. Evidence in `viewer/`: contact sheets `sheet-001..004.png` (2 fps, 12 s each),
hook frames `frame-0.0/0.5/1.0/1.5/3.0.png`, and `stats.json`.

Context: the piece is already approved and scheduled (2026-10-22 19:00), so it's exempt from the viewer gate.
These scores are an honest read, not a gate.

> These scores are predictions from simulated viewers, not data. There's no analyst "Panel calibration"
> note yet (`analytics/` is empty), so they are uncalibrated.

### Stats (`viewer/stats.json`)
| check | value | playbook limit (reels) | |
|---|---|---|---|
| first motion | 0.0 s, but frame 0 is an empty navy grid (`frame-0.0.png`) | ≤ 0.5 s | pass on paper |
| opener | `TitleCard`, text only, builds from an empty frame | never open on TitleCard | FAIL |
| longest static (render) | 4.0 s @ 0:30.6 (s7-cost); 3.8 s @ 0:08.8 (s3-setup); 2.0 s @ 0:27.6 (s6) | ≤ 2.5 s | FAIL |
| longest gap between events | 5.0 s @ 0:30 (s7), 4.3 s @ 0:08.7 (s3) | ≤ 3 s | FAIL |
| events per minute | 67 | ≥ 30 | pass |
| same component in a row | 3 (PartitionGrid s2-s4) | ≤ 2 | FAIL |
| moving share | 51% (9.8 s in 3 still stretches over 2 s) | | |
| words on screen | 134; densest s9 5.0 w/s, s6 4.5, s8 4.0 | | readable except s8/s9 |
| blank flash | empty frame at 3.0 s between hook and s2 (`frame-3.0.png`) | | |
| voice | none (0/9 narrated); "drift" bed at -12 dB | | muted on IG anyway |

There's no `creative.md`, so none of these misses has a recorded exception.

What the reel is: blank grid (0.0 s) → "Slow JOIN or GROUP BY? / Check the shuffle." text card (0.3-2.9 s) →
blank flash → s2 definition grid where two random rows hop columns → s3 the same grid relabelled "9 orders,
3 partitions" plus a SQL panel, held still → s4 the same grid relabelled R0-R2, rows slide into key columns →
s5 FlowGraph P0-P2 → R0-R2 with nine crossing edges and travelling dots → s6 result table A 21 / B 32 / C 23
synced to the SQL → s7 one red "Cost" callout held → s8 "Fixes" list of 3 → end card.

### Fresher (0 yrs)
- **First 1.5 s:** a blank grid, then "Slow JOIN or GROUP BY? Check the shuffle." **Stops: yes, weakly.** I've
  never felt a slow join myself, but "shuffle" is a word I've seen on interview lists. I stop for the word, not
  because anything on screen moves.
- **Boredom map:**
  - `00:00 s1-hook: empty frame, then a text card. Nothing to look at.`
  - `00:03 s1→s2: the screen flashes empty again.`
  - `00:04 s2-define: two rows jump to other columns at random (B·20 to P2, C·6 to P0). Why those? It doesn't group anything, so the definition picture doesn't match the definition.`
  - `00:08-00:13 s3-setup: same grid again, nothing moves for 3.8 s while I read "All A rows must meet".`
  - `00:14 s4-map: third grid in a row. Mid-move, the chips overlap and the labels turn into garble ("B·20A·7", "C·12/B·3").`
  - `00:30-00:35 s7-cost: "disk I/O + serialization + network I/O" in small grey text, then one red box sits still for 4 s. I don't know what serialization is.`
- **Hooked moments:** 0:15-0:18 the A, B and C rows slide into their own columns. That's the moment shuffle
  clicks. 0:26-0:29: the result table matches the SQL line by line, so I believe it.
- **After:** finish **yes** (43 s, and I can tell the answer is coming). Save **yes** ("save this for your next
  interview" lands for me). Share **no**. Follow **maybe**.
- **Scores:** hook 6, pacing 6, novelty 5, clarity 6, payoff 7, shareability 4, overall 6.

### Working DE (3-5 yrs)
- **First 1.5 s:** blank, then the text card. **Stops: no.** "Check the shuffle" is the first thing I already do.
  The card doesn't hint at a gotcha or a mistake I might be making, so I swipe on the default.
- **Boredom map:**
  - `00:01 s1-hook: a question I already know the answer to. Swipe.`
  - (if autoplay holds me) `00:08 s3-setup: 9 orders and a GROUP BY. I know. 3.8 s still.`
  - `00:14 s4-map: rows physically move into R0-R2 on the "map side", then s5 shows them being fetched again. The map side writes files; it doesn't move rows. Showing the move twice blurs the one thing that matters: map writes, reduce pulls.`
  - `00:19 s5-reduce: nine crossing edges. Tiny "pulls A" labels; I can't follow which dot is which key.`
  - `00:30 s7-cost: the storyboard promised cost badges on the s5 arrows and a spill icon. The render is one static callout.`
  - `00:35 s8-fix: broadcast ≤ 10 MB and AQE, the standard list.`
- **Hooked moments:** none at feed speed. "Spills add more disk and GC" and the 10 MB default are the only lines
  close to something I'd use at work, and both are grey subtitle text.
- **After:** finish **no** (gone at 0:02, or 0:09 at the latest). Save **no**. Share **no**. Follow **no**.
  The hook says "check the shuffle" but never shows *how* (where it shows up in the plan or the UI). That was the
  one thing that could have kept me.
- **Scores:** hook 5, pacing 6, novelty 3, clarity 7, payoff 4, shareability 3, overall 4.

### Switcher (analyst → DE/AI)
- **First 1.5 s:** blank, then "Slow JOIN or GROUP BY?". **Stops: yes.** I write GROUP BYs all day and have hit
  slow ones without knowing why. This promises the why.
- **Boredom map:**
  - `00:00 s1-hook: blank frame.`
  - `00:04 s2-define: random row hops before I know the example. I nearly leave here.`
  - `00:08-00:13 s3-setup: 3.8 s still grid. The SQL panel is what keeps me.`
  - `00:14 s4-map: columns relabel from P to R with no transition. Did the partitions change or the machines?`
  - `00:30-00:35 s7-cost: one red box held 4 s. Text for 5 s straight.`
  - `00:40-00:43 s9-end: same end card as qu-001.`
- **Hooked moments:** 0:15-0:18 the key-sorting slide; 0:26-0:30 the SQL highlight stepping from "SUM per key" to
  "ORDER BY" next to the table. A query I already know, explained physically: that's exactly the bridge I want.
- **After:** finish **yes**. Save **yes** (the fixes list is worth revisiting). Share **maybe** (to an analyst
  friend). Follow **yes, weakly**: one more like this and I'd follow.
- **Scores:** hook 7, pacing 6, novelty 6, clarity 6, payoff 7, shareability 5, overall 6.

### Compared with our other pieces
qu-002 came before qu-003 to qu-005; the cross-piece notes in `qu-004/viewer.md` cover it (same blank frame 0,
same EndCard and CTA). Not repeated here. Two points specific to qu-002:
- It's still the best reel so far on the one thing this channel promises ("visualized"). Data actually moves, and
  the visual is tied to a verified query and its real output. Keep that pattern: one tiny table, the SQL panel
  synced to the motion, the result matching.
- Its weak spots are the ones every later piece repeats: a TitleCard opener, a still text scene before the
  payoff, and a generic end card. So the fix list below applies to the template, not only to this reel.

### Top 5 fixes
| fix | where | why it loses viewers | owner |
|---|---|---|---|
| Open on motion, not a TitleCard. Start on the s3 grid with rows already jittering and the hook line over it. Make the line a contradiction or a mistake, from options already scripted: "One groupBy, and every row in your cluster changes machines." or "Your JOIN isn't slow. Your shuffle is." | s1, 0:00-0:03 | Frame 0 is empty and the hook is a plain question the Working DE already knows. They swipe at 0:01. No hook score reaches 7 except the Switcher's. | scriptwriter (line), visual-director (open on PartitionGrid) |
| Pay off "check the shuffle": add one beat showing where a shuffle shows up (e.g. the Exchange operator in the physical plan), sourced and fact-checked first. | between s6 and s7 | The hook promises a diagnostic step and never delivers one. That's the missing work-tomorrow gotcha for the Working DE and the interview line for the Fresher. | creative-director (angle), researcher/fact-checker (source) |
| Replace the s7 still callout with the storyboarded motion: cost badges lighting up on the s5 arrows and a spill dropping to disk. Animate during s3's reading time too (highlight the A rows as "All A rows must meet" appears). | 0:08.8 (3.8 s still), 0:30.6 (4.0 s still) | Two still stretches above the 2.5 s limit. s7 is the only red, "why it hurts" moment, and it's a frozen box of text. | visual-director; animator if FlowGraph badges/spill don't exist |
| Fix the s2/s4 mental model. s2 should show rows regrouping by key, not two random hops. In s4, map tasks tag and write (rows stay put, coloured by target); the movement happens only in s5. Add a visible P→R transition. Remove the 3.0 s blank flash. | s2 0:03-0:08, s4 0:13-0:19 | Three PartitionGrids in a row (limit 2). Rows move twice, so "map writes, reduce pulls" never lands. The P→R relabel and overlapping chip labels confuse the Fresher and Switcher. | visual-director |
| End on the line to remember and loop back to the hook instead of the shared EndCard (e.g. "Map writes. Reduce pulls. Network in between." then the opening grid). | s9, 0:40-0:43 | Same end card and CTA as every reel; nothing pulls a rewatch. | scriptwriter (line), packaging-designer (end card / cover) |

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | overall | stops at 1.5 s | finishes |
|---|---|---|---|---|---|---|---|---|---|
| Fresher | 6 | 6 | 5 | 6 | 7 | 4 | 6 | yes (weak) | yes |
| Working DE | 5 | 6 | 3 | 7 | 4 | 3 | 4 | no | no |
| Switcher | 7 | 6 | 6 | 6 | 7 | 5 | 6 | yes | yes |
| **mean** | **6.0** | **6.0** | **4.7** | **6.3** | **6.0** | **4.0** | **5.3** | 2/3 | 2/3 |

Why it fails: two hook scores are below 7. Mean overall is 5.3 (needs 7.0). Four pacing limits are missed with
no `creative.md` exception: TitleCard opener, a 4.0 s still stretch, a 5 s event gap, and 3 PartitionGrids in a
row. It passes on finishing (2/3) and on not repeating earlier pieces (it's the earliest of the run).

Post as is? Yes. It's approved, accurate and verified, and it's the strongest reel we have. The fixes above
need a re-script and re-render, which isn't worth losing tonight's slot. Apply them to the template for the next
reel-animated.

VIEWER: FAIL

## Preview

Watched: the v2 storyboard (status `storyboarded`, not rendered), spec as committed at `ddccedf`. Nothing had
changed in the scenes when this was judged; the only uncommitted spec change is the creative-director's audit
history entry. Evidence is in `viewer/preview/`: 50 full-size stills (`hook-f0000/0015/0030/0045/0090.png` for
0.0/0.5/1.0/1.5/3.0 s, and `fNNNN.png` with 4 to 9 per scene at timeline frames), plus `lowres-sheet-001..004.png`.
Those are contact sheets (2 fps, 12 s each) from a throwaway 0.25-scale, muted render of this spec, made only so
motion could be judged second by second. It is not a deliverable. I read the sheets with sound off.

> These scores are predictions from simulated viewers, not data. There's still no analyst "Panel calibration"
> note (`analytics/` is empty), so they are uncalibrated.

Note: `creative.md` → `## Storyboard audit` (12:21) asked for M1–M4 to be fixed **before** this panel. They aren't in
the spec yet, so this preview judges the storyboard as it stands. The panel confirms all four on its own and adds
three issues the audit didn't raise (the s8 rewind contradicts the thesis, broadcast has no join, and the Working
DE leaves during the guess freeze).

### Stats (`viewer/stats.json` + preview render)
| check | value | playbook limit (reels) | |
|---|---|---|---|
| duration / scenes | 39.0 s, 8 scenes (mean 4.9 s, max 6 s) | 25–45 s | pass |
| first motion | frame 1 jitter; first visible event (A pulse) at 0.5 s | ≤ 0.5 s | pass (just) |
| opener | PartitionGrid full-bleed, 9 chips + question drawn on frame 0 | not TitleCard | pass |
| longest static (preview render, pixel diff) | 1.6 s @ 0:27.9 (s6, after the 3 → 200 pull-back, before the merge) | ≤ 2.5 s | pass |
| longest gap between events | 2.5 s @ 0:27.0 (s6) | ≤ 3 s | pass |
| events per minute | 110.8 (72 events) | ≥ 30 | pass |
| same component in a row | 2 (PG PG FG RH FG PG FG PG) | ≤ 2 | pass |
| pattern interrupts | every 4–6 s (6.0, 11.0, 17.0, 21.0 colour flip, 26.0 pull-back, 31.0, 35.0) | 5–8 s | pass |
| guess freeze 3.0–6.0 | ring sweeps and ticks, but the grid underneath dims to about 10% (not 40%), so nothing else moves | exception recorded in `creative.md` | accepted |
| words on screen | 125; densest s4 4.5 w/s, s8 4.0, s7 3.5 | | readable |
| voice | none (narration written for 8/8); drift bed at -12 dB | | muted on IG anyway |

v1 → v2 at a glance: v1 failed 4 pacing limits; v2 passes all of them. The problems that remain are about what the
frames *say*, not how often they move.

What the reel is: frame 0 is a full-bleed grid of 9 chips under an INTERVIEW Q badge, with "Interview Q: who moves
the rows in a Spark shuffle?" as the lower third. Then: A/B/C pulses and a dashed A link → 3.0 "PAUSE AND GUESS"
3-2-1 with Map tasks? / Reduce tasks? → s2, where chips get →R0/R1/R2 tags, regroup in place and get boxed as
"map output", with the SQL panel and a small "Map writes ✓" sticker → s3 FlowGraph, where reducers pull A, then B,
then C chips with focus dimming and a small "Both." sticker at 16.2 → s4 result table with the code on top → s5
the same graph in red with disk I/O / serialization / network I/O badges, spill and + GC → s6 a 3 → 200 column
pull-back with "N = 200", then the empties merge into 4 boxes → s7 small table copies to 3 executors, "stays put" →
s8 "Map writes. Reduce pulls." over chips rewinding to the s1 layout.

### Fresher (0 yrs)
- **First 1.5 s:** the yellow INTERVIEW Q badge, a grid of labelled chips, and a big question. **Stops: yes.** "Interview
  Q" is exactly what I'm scrolling for, and the chips look like a puzzle. The pulses (thin gold outlines) are faint;
  the text is doing the work.
- **Boredom map:**
  - `00:03-00:06 s1-guess: I can't guess. Nobody told me what a map task or a reduce task is, so the countdown is just a wait.`
  - `00:06-00:09 s2-map: P0/P1/P2 columns get small "→R0" tags. What is R? The tags are the size of a fingernail.`
  - `00:09.6-00:10.4 s2-map: the zoom-in pushes P2 off the right edge ("A·4 →", "map out" cut off) right as the sticker lands.`
  - `00:11.0-00:11.6 s3-reduce: the new graph opens nearly empty (P0/P1 at 25%, no R boxes yet).`
  - `00:16.2 s3-reduce: "Both." is a tiny tilted sticker on the "Reduce tasks?" chip, and it's gone 0.8 s later. I waited 13 s for this answer and nearly missed it.`
  - `00:21-00:26 s5-cost: "serialization", "GC": words I don't know, on red badges.`
  - `00:28-00:31 s6-check-200: grey pinstripes, then four big empty yellow boxes. I can't tell what I'm looking at, and "AQE" is never explained.`
  - `00:31 s7-broadcast: "Small side?" Small side of what? We were doing a GROUP BY.`
  - `00:35-00:39 s8-loop: chips fly around and overlap (B·9 on top of C·12 at 0:36.7, A·4 drops below the grid at 0:36.0).`
- **Hooked moments:** 0:11.5–0:16, the A chips travel one at a time into R0, then B, then C. That's the clearest
  picture of "rows meet by key" I've seen. 0:17–0:21, the result table with the SQL highlighting SUM, then ORDER BY.
- **After:** finish **yes** (39 s, and the question pulls me through). Save **yes** (INTERVIEW Q + "Save this for your next
  interview"). Share **no**. Follow **maybe**: I'd follow a series of these.
- **Scores:** hook 8, pacing 7, novelty 7, clarity 5, payoff 7, shareability 4, overall 7.

### Working DE (3-5 yrs)
- **First 1.5 s:** "Interview Q: who moves the rows in a Spark shuffle?" over a partition grid. **Stops: yes, weakly.**
  It's a Spark question and it's oddly phrased, so I stop to check I'd get it right. I already know the answer:
  map tasks write shuffle files and reducers fetch them.
- **Boredom map:**
  - `00:03-00:06 s1-guess: the options are "Map tasks?" / "Reduce tasks?" and I know it's both. Nothing on screen tells me anything else is coming. This is where I swipe.`
  - (if held) `00:06-00:08 s2-map: nine tag ticks one by one. Slow for me.`
  - `00:17-00:21 s4-result: the same A 21 / B 32 / C 23 table as v1.`
  - `00:21-00:26 s5-cost: disk, serialization, network. Known.`
  - `00:29.4 s6-check-200: the merge leaves 3 data slivers and 4 big outlined empty blocks. That reads as "AQE gave you 7 partitions", a count nothing on screen supports. "Illustrative" is small text above it.`
  - `00:31 s7-broadcast: broadcast is a join strategy. In a GROUP BY reel with no join on screen, it's a non sequitur. I'd comment "broadcast doesn't fix an aggregation".`
  - `00:35 s8-loop: rows fly straight from partition to partition under "Map writes. Reduce pulls.", the exact picture the reel spent 10 s correcting.`
- **Hooked moments:** 0:06–0:11, rows stay put, regroup and become one "map output" file per task. That's the
  correct model, and I rarely see it drawn. 0:26–0:28, the "N = 3 → 200" counter. That's something I'd actually check
  tomorrow.
- **After:** finish **no** (gone in the guess freeze at 0:03–0:06; the only gotcha for me is at 0:26 and nothing
  promises it). Save **no**. Share **no**. Follow **no**.
- **Scores:** hook 6, pacing 6, novelty 6, clarity 7, payoff 5, shareability 4, overall 5.

### Switcher (analyst → DE/AI)
- **First 1.5 s:** "GROUP BY customer_id" in a chip under an interview question about Spark. **Stops: yes.** It's my
  query in a system I'm learning, framed as something I'll be asked.
- **Boredom map:**
  - `00:06.0 s1→s2: crossfade ghosting. "PAUSE AND GUESS" and "GROUP BY customer_id" print over the new grid for a moment (same at 11.0, 17.0, 21.0, 26.0, 31.0).`
  - `00:08.5 s2-map: chips slide over each other mid-regroup.`
  - `00:16.2 s3-reduce: I did guess (I said "Reduce"). The answer is a sticker I have to hunt for, and nothing says why I was half right.`
  - `00:28-00:31 s6-check-200: I get "200 by default" from the chip, but the picture of what AQE merged is unclear.`
  - `00:31-00:35 s7-broadcast: no join anywhere, so "small side" means nothing to me.`
  - `00:35-00:39 s8-loop: the scramble. I can't follow which chip goes where.`
- **Hooked moments:** the guess. I'm invested, and the answer "both" is a good twist. 0:06–0:11 map writes a file
  (new to me). 0:17–0:21 the SQL panel stepping SUM → ORDER BY next to the table, the analyst-to-engineer bridge.
  0:26 the 200 counter.
- **After:** finish **yes**. Save **yes** (the 200 default is worth revisiting). Share **maybe**. Follow **yes, weakly**:
  the INTERVIEW Q badge promises a series.
- **Scores:** hook 8, pacing 7, novelty 7, clarity 6, payoff 7, shareability 5, overall 7.

### Compared with v1 and our other pieces
- **v1 → v2: genuinely fresh.** No TitleCard, no blank frame 0, no blank flash, no shared EndCard, no 4 s frozen
  callout. Data is on frame 0. There's a guess freeze, a camera push, a red colour flip, a 3 → 200 pull-back and a loop.
  The two-halves model (map writes, reduce pulls) fixes v1's "rows move twice". s4 is the only beat carried over
  nearly unchanged, and that's deliberate.
- **vs qu-003 / qu-004 (reel-list v1):** nothing shared beyond the brand tokens and watermark.
- **vs qu-001 v2 (also reel-animated, not rendered yet):** both are "Interview Q in 30 s" episodes with the same first
  6 s: INTERVIEW Q badge, a question on frame 0, and a 3.0–6.0 "PAUSE AND GUESS" 3-2-1 with two options. That's the
  intended series template, so it isn't a fail here. But if the two post back to back, the second one's opening will
  feel like a rerun to anyone who saw the first. Schedule a reel-list or a different angle between them
  (creative-director).

### Top 5 fixes
| fix | where | why it loses viewers | owner |
|---|---|---|---|
| Make the answer the biggest moment of the reel: the audit's M1 (retime s3, "Reduce pulls ✓" on the option, then a large centred "Both." held ~1.5 s). Give "Map writes ✓" the same treatment at 0:10, not a 25 px tilted sticker. | s2 0:10.0, s3 0:16.2 | An Interview Q reel lives on its reveal. Today the answer is a sticker on screen for 0.8 s. The Fresher nearly misses it, and the Switcher, who guessed, gets no "why you were half right". | visual-director (animator if `stamp` can't go large/centred) |
| Rebuild the s8 loop: show the grouped R0–R2 state as a carried-over end state (not re-revealed chip by chip, with R1/R2 empty at 0:35.3); keep key colours (A·4 shows pink in P0 at 0:36.7); no overlaps (B·9 on C·12 at 0:36.7, A·4 below the grid at 0:36.0). Don't show rows flying straight between partitions under "Map writes. Reduce pulls.": rewind through the two halves (chips back into the files, files unpack) or hard-cut to the frame-0 layout. Final frame = frame 0 (M4: fullBleed, same grid size and position, same caption). | s8 0:35–0:39 | The takeaway line sits on a picture of the misconception the reel exists to correct, and the scramble is unreadable. It's the frame people rewatch on a loop. | visual-director + animator |
| Scope or cut broadcast. Either name the join on screen ("Joining a small table? Broadcast it…", a new line, so fact-check) and make s7 a visible join, or cut s7 and spend its 4 s on the reveal (fix 1) and s6. | s7 0:31–0:35 | The example is a GROUP BY. "Small side?" with no join on screen reads as "broadcast fixes this shuffle". The Working DE calls it out, and the Fresher/Switcher can't tell what it fixes. | creative-director (structure), scriptwriter (line) |
| Make the signature readable and honest: M2 (lay the grid out above the lower third and use the empty top ~600 px, so the band isn't 300 px of 3 px slivers) and M3 (muted merged columns, pulse A/B/C at 2.6). The merged result also mustn't read as a count: 4 bold boxes + 3 slivers says "7 partitions after AQE", which no source gives. Have the fact-checker confirm the coalesce illustration is fair. | s6 0:26–0:31 | It's the one beat that gives the Working DE something to check tomorrow, and at feed speed it reads as grey texture, then "4 empty boxes". | animator (M2/M3 layout), visual-director (pulse, merge picture) |
| Give the Working DE a reason to sit through the freeze, and fill the cover. During 3.0–6.0, add a teaser using an approved line, e.g. a small "Then: Spark SQL default: 200" under the options, so the guess isn't the whole promise. M2 also lifts the s1 grid into the empty top third. Optional for the Fresher: one-word glosses on the options ("Map tasks? (read input)" / "Reduce tasks? (aggregate)"), only if the fact-checker clears them. | s1 0:00–0:06 | The Working DE knows "both" at 0:01 and leaves at 0:03. That's the hook score below 7. The top ~35% of the cover frame is empty navy. | scriptwriter (teaser line), animator (M2) |

Smaller items (ride along if cheap): crossfade title ghosting at every boxed cut (audit O1). s3 opens nearly empty at
0:11.0–0:11.6 (R nodes not drawn, P nodes at 25%). The s2 camera push crops P2 at 0:09.6–0:10.4. The s5 spill block
stays as a label inside R2 instead of visibly landing in "disk". The guess overlay dims the grid to about 10%, so the
"keeps animating underneath" plan is invisible. s7 "stays put" badges sit next to "copy" chips (audit O4).

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | overall | stops at 1.5 s | finishes |
|---|---|---|---|---|---|---|---|---|---|
| Fresher | 8 | 7 | 7 | 5 | 7 | 4 | 7 | yes | yes |
| Working DE | 6 | 6 | 6 | 7 | 5 | 4 | 5 | yes (weak) | no |
| Switcher | 8 | 7 | 7 | 6 | 7 | 5 | 7 | yes | yes |
| **mean** | **7.3** | **6.7** | **6.7** | **6.0** | **6.3** | **4.3** | **6.3** | 3/3 | 2/3 |

Why it fails: the Working DE's hook is 6 (needs ≥ 7 for every persona), and mean overall is 6.3 (needs 7.0). It passes
on stopping (3/3), finishing (2/3), every pacing limit, and freshness against what's been posted. That's a real
step up from v1 (5.3). The gap is the reveal, the ending and the s6/s7 meaning, not the motion. Fixes 1, 2 and 4
are already audit items M1–M4. Fixes 3 and 5 are new. This is preview fix loop 1 of 2.

VIEWER: FAIL

## Preview (loop 2)

Watched: the v2 storyboard after fix loop 1 (status `storyboarded`, not rendered). That's the spec as it stands on
`phase-3/batch-2` at `e2fc441` plus the working tree. Evidence is in `viewer/preview2/`:
- hook frames `hook-f0000/0015/0030/0045/0090.png` (0.0/0.5/1.0/1.5/3.0 s);
- 31 full-size stills `fNNNN.png`, 3 to 7 per scene;
- montages `m-s2s3.png`, `m-s6.png`, `m-s8.png`;
- the loop seam `seam-1169-vs-0000.png` (last frame on the left, frame 0 on the right);
- `lowres-sheet-001..004.png` (2 fps, 12 s each).

Everything comes from a throwaway muted render made in the scratchpad (not a deliverable) and was watched with
sound off. The static stretches were measured on that render with ffmpeg `freezedetect`.

> These scores are predictions from simulated viewers, not data. There's still no analyst "Panel calibration"
> note (`analytics/` is empty), so they are uncalibrated.

### Stats (`viewer/stats.json` + preview render)
| check | value | playbook limit (reels) | |
|---|---|---|---|
| duration / scenes | 39.0 s, 7 scenes (mean 5.6 s, max 7.5 s) | 25–45 s | pass |
| first motion | jitter from frame 1; B pulse visible at 0.5 s, A link at 2.3 s (`hook-f0015`) | ≤ 0.5 s | pass |
| opener | full-bleed PartitionGrid, 9 chips, question and teaser on frame 0 | not TitleCard | pass |
| longest static (pixel diff, n=0.001) | 2.1 s @ 0:32.9 (s6). Split at 32.9 only by the hairline pulse | ≤ 2.5 s | pass on paper |
| longest static (n=0.003, "nothing you'd notice") | **3.6 s @ 0:31.4–0:35.0 (s6)**; 1.9 s @ 0:25.6 (s5→s6) | ≤ 2.5 s | **borderline**: the only change is a yellow glint on three 3 px lines |
| longest gap between events | 2.3 s @ 0:32.7 (s6) | ≤ 3 s | pass |
| events per minute | 110.8 (72 events) | ≥ 30 | pass |
| same component in a row | 2 (PG PG FG RH FG PG PG) | ≤ 2 | pass |
| words on screen | 116; densest s4 4.5 w/s, s8 4.0 | | readable |
| loop seam | grid identical in place, size, chip order and colours (`seam-1169-vs-0000.png`). Only the lower third swaps, "Map writes. Reduce pulls." → the hook | | pass |
| voice / music | none (7/7 narrated, no track). `pulse` bed at -12 dB, sync off | | muted on IG anyway |

### Loop-1 fixes and audit M1–M4: status
| item | status | evidence |
|---|---|---|
| Fix 1 / M1: the answer is the biggest moment | **fixed** | "BOTH." is a large tilted centre stamp from 16.5 to 18.5 s (sheet 2), with "Reduce pulls ✓" landing on its option first. It's the most visible frame in the reel. "Map writes ✓" (10.0 s) is still a small sticker half over its chip, but now it's the setup, so that's fine |
| Fix 2 / M4: s8 loop | **fixed** | it opens on the grouped R0–R2 state with a full grid (`f1052`). Headers flip to P, then chips rewind 2 at a time with no overlaps (`f1080/1110/1140`). The last frame matches frame 0 in grid position, size and order (`seam-…png`). Leftover: the rewind still shows rows travelling straight between partitions under "Map writes. Reduce pulls.". It reads as a rewind because it runs backwards, so it isn't a blocker |
| Fix 3: broadcast with no join | **fixed** (s7 cut) | — |
| Fix 4 / M2 / M3: s6 signature readable and honest | **partly** | M3: the merged columns are now muted, and the 3 → 200 expand with "N = 154 → 200" is a real motion beat (28.5–29.2 s). But from 29.2 s to the end of the scene (35.0 s) the 9 chips are gone and the "3 keys" are three 3 px lines in an ~880 px empty box (`m-s6.png`). After the merge it's 4 muted wide boxes plus 3 hairlines. Nothing on screen says which line is A, B or C. At feed speed it reads as an empty rectangle |
| Fix 5: teaser in the guess freeze + fill the cover | **mostly** | "Then: Spark SQL default: 200" is a caption chip on frame 0 and stays through the countdown. The grid is now big, readable chips (M2). The top ~270 px between the badge and the caption is still empty navy |
| O1: title crossfade | **fixed for titles** | titles no longer overprint. The animation zone still ghosts at the boxed cuts: "PAUSE AND GUESS" with the "?" ring over the s2 grid at 6.07 s (`f0182`), the s2 grid under s3 at 11.2 s (`f0335`), "BOTH." under the table at 18.5 s, the table under the cost graph at 22.5 s. Each lasts about 0.2 s. Cosmetic |
| smaller loop-1 items | s2 camera push still crops P2 ("A·4 →R" cut off at 10.0 s, `f0300`). s3 still opens nearly empty for ~0.5 s. The s5 spill now lands in a visible disk node (fixed). The guess overlay still dims the grid to ~10% (accepted exception) | |

What the reel is now:

| time | scene | what happens |
|---|---|---|
| 0–3 s | s1 | full grid; teaser chip; A/B/C pulses; dashed A link |
| 3–6 s | s1 | 3-2-1 guess |
| 6–11 s | s2 | in-place tags, regroup, "map output" files, camera push, "Map writes ✓" |
| 11–18.5 s | s3 | A, then B, then C chips fly to R0, R1, R2 with focus; "BOTH." slam held 2 s |
| 18.5–22.5 s | s4 | result table with the SQL steps |
| 22.5–27.5 s | s5 | red cost graph with badges, spill and GC |
| 27.5–35 s | s6 | grouped R grid, expand 3 → 200, merge into muted runs, two hairline pulses |
| 35–39 s | s8 | grouped grid rewinds to frame 0 |

### Fresher (0 yrs)
- **First 1.5 s:** INTERVIEW Q badge, nine big chips, "who moves the rows in a Spark shuffle?" **Stops: yes.** It's
  an interview question, and the cover is now full of readable chips instead of a small grid low on the screen.
- **Boredom map:**
  - `00:03-00:06 s1-guess: still can't really guess (nobody's said what map or reduce tasks are), but it's 3 s and the ring moves.`
  - `00:06.1 s1→s2: the "?" ring and "PAUSE AND GUESS" ghost over the new grid for a moment.`
  - `00:10.0 s2-map: the zoom cuts P2 off the right edge.`
  - `00:22.5-00:27.5 s5-cost: "serialization", "GC": words I don't know, on red badges. I just take "it's expensive".`
  - `00:29.2-00:35.0 s6-check-200: the chips disappear and I'm looking at a big dark box with three thin lines, then four empty rectangles. I read "Spark SQL default: 200" and "AQE merges small shuffle partitions", but the picture doesn't help me. This is the part I'd scroll through.`
- **Hooked moments:**
  - 0:11.5–0:15.5: each key's chips fly into their reducer one at a time.
  - 0:16.5: "BOTH." slams in big. I guessed one, so this lands as the "aha".
  - 0:35–0:39: the rows rewind to where they started, and it loops cleanly into the question again.
- **After:** finish **yes**. Save **yes** ("Interview Q" plus "Save this for your next interview", and now I have a
  one-word answer to remember). Share **no**. Follow **maybe/yes**: I'd follow an Interview Q series.
- **Scores:** hook 8, pacing 7, novelty 7, clarity 7, payoff 8, shareability 5, overall 7.

### Working DE (3-5 yrs)
- **First 1.5 s:** the question, plus "Then: Spark SQL default: 200" right under it. **Stops: yes.** The teaser tells
  me it goes past the textbook answer into the config I actually tune, so I give it the countdown.
- **Boredom map:**
  - `00:03-00:06 s1-guess: I know it's both. The teaser is what keeps me through the countdown.`
  - `00:06-00:08 s2-map: nine tag ticks. Slow for me, but it's the correct picture (map writes files, rows don't move), so I let it run.`
  - `00:18.5-00:22.5 s4-result: the A 21 / B 32 / C 23 table. Nothing for me.`
  - `00:22.5-00:27.5 s5-cost: disk, serialization, network, spill. Known.`
  - `00:29.2-00:35.0 s6-check-200: the beat I waited 27 s for. "N = 200" is the gotcha, but the picture is a near-empty box. After the merge, the 3 key columns are lines I'd have to squint at, and from 31.4 s nothing changes but a glint on them for 3.6 s. The line "AQE merges small shuffle partitions" is the whole insight, and it's a small grey chip. No "so set it to X" or "look for this" either (correctly, since that isn't sourced). It's a fact I already know, not a check I'd run tomorrow.`
- **Hooked moments:**
  - 0:06–0:11: rows stay put, get grouped and become one "map output" file per task. I rarely see it drawn correctly.
  - 0:16.5: "BOTH." is a crisp, sharable answer to a trick-phrased question.
  - 0:28.5–0:29.2: the counter running 3 → 200 as the columns multiply.
- **After:** finish **no**. I'd likely bail in s4/s5 (around 0:20). The teaser promised 200 and it's 9 s away, with
  two beats I already know in between. Save **no**. Share **maybe**: I'd send "who moves the rows? Both." to a
  junior. Follow **no**.
- **Scores:** hook 7, pacing 6, novelty 6, clarity 7, payoff 5, shareability 5, overall 6.

### Switcher (analyst → DE/AI)
- **First 1.5 s:** "GROUP BY customer_id" under an interview question about Spark. **Stops: yes.** It's my query in
  a system I'm learning.
- **Boredom map:**
  - `00:06.1 s1→s2 and 00:11.2 s2→s3: the previous scene ghosts through the new one for a few frames.`
  - `00:10.0 s2-map: P2 is cropped by the push-in.`
  - `00:29.2-00:35.0 s6-check-200: I get "200 by default, ours fills 3" from the text, but I can't see my 9 rows anywhere in the picture. After the merge it's four empty boxes. I'd rewatch to understand it, which on a 6 s beat means it didn't land.`
- **Hooked moments:**
  - The guess, and then the "BOTH." payoff. I said "reduce", and the "Map writes ✓" / "Reduce pulls ✓" pair tells me why I was half right.
  - 0:19–0:22: the SQL panel steps SUM, then ORDER BY, next to the table.
  - The loop: the rewind back to my original 9 rows is satisfying.
- **After:** finish **yes**. Save **yes** (the two-halves model and the 200 default). Share **maybe**. Follow **yes**:
  this is the series I'd want.
- **Scores:** hook 8, pacing 7, novelty 7, clarity 7, payoff 7, shareability 5, overall 7.

### Compared with loop 1 and our other pieces
- **Loop 1 → loop 2:** the reveal, the loop and the broadcast problem are solved. Those were three of the five
  drop-offs. Pacing is cleaner (one fewer scene, no 0.8 s answer). What's left is concentrated in one place: the
  last 6 s of s6, the beat that's meant to carry the Working DE.
- **vs qu-001 v2 (also reel-animated, `storyboarded`):** same series opener (INTERVIEW Q badge, question on
  frame 0, 3.0–6.0 PAUSE AND GUESS). That's intended, and it isn't a fail on its own. But `backlog/calendar.yaml`
  still has qu-001 and qu-002 on consecutive days (10-21, 10-22), and both dates are now stale. Back to back, the
  second opening will feel like a rerun. Put qu-003, qu-004 or qu-005 between them when they're rescheduled
  (creative-director).
- **vs qu-003 / qu-004 / qu-005:** nothing shared beyond the brand tokens and watermark.

### Top 5 fixes
| fix | where | why it loses viewers | owner |
|---|---|---|---|
| **Make the 3 used partitions visible after the expand.** Keep a minimum readable width for the lit columns (or keep the chip stacks visible inside them) and label them A / B / C, so the frame says "3 used of 200", not "empty box with three lines". The merged empties stay muted and thin. Re-check `f0920`/`f1040` | s6 0:29.2–0:35.0 | It's the Working DE's only payoff and the reel's signature, and at feed speed it reads as an empty rectangle. All three personas name it as the weak spot | animator (PartitionGrid expand/coalesce lit-column width), visual-director (props) |
| **Fill or cut the s6 tail.** From 31.4 to 35.0 s the only change is a glint on three hairlines (3.6 s at the n=0.003 freeze threshold). Either trim s6 by ~1.5 s (back to the 39 s total by giving it to s8 or dropping it) or replace the second pulse with a camera push onto one lit column after the fix above | s6 0:31.4–0:35.0 | It's the longest stretch where nothing noticeable happens, right before the ending, and it's where the Fresher scrolls | visual-director |
| **Pull the teaser's promise forward.** The Working DE stops for "Then: Spark SQL default: 200" and then waits 21 s through two known beats. Tighten s4 (4.0 → 3.0 s) and/or s5 (5.0 → 4.0 s) so the 200 beat starts by ~0:25, no new lines | s4–s5 0:18.5–0:27.5 | The Working DE bails around 0:20, before the beat they stayed for | visual-director (timing), creative-director (sign-off) |
| **Kill the anim-zone ghosting at boxed cuts.** "PAUSE AND GUESS" and the "?" ring over s2 (6.07 s), the s2 grid under s3 (11.2 s), "BOTH." under the table (18.5 s) | engine, every boxed cut | Cosmetic, but it makes four of six cuts look muddy for ~0.2 s | animator |
| **Keep P2 in frame during the s2 push** (lower the scale or move the centre so P2 stays inside), and draw the s3 R nodes from frame 0 | s2 0:10.0, s3 0:11.0–0:11.5 | Cropped chips right as the "Map writes ✓" lands; a half-empty frame at the cut | visual-director |

Not asked: changing any fact, adding a "set it to X" recommendation (unsourced), or new statistics. The teaser and
every on-screen line stay as fact-checked.

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | overall | stops at 1.5 s | finishes |
|---|---|---|---|---|---|---|---|---|---|
| Fresher | 8 | 7 | 7 | 7 | 8 | 5 | 7 | yes | yes |
| Working DE | 7 | 6 | 6 | 7 | 5 | 5 | 6 | yes | no |
| Switcher | 8 | 7 | 7 | 7 | 7 | 5 | 7 | yes | yes |
| **mean** | **7.7** | **6.7** | **6.7** | **7.0** | **6.7** | **5.0** | **6.7** | 3/3 | 2/3 |

Why it fails: the mean overall is 6.7, and it needs 7.0. Everything else passes:
- every hook is ≥ 7 (the Working DE's went from 6 to 7 on the teaser);
- 3/3 stop scrolling and 2/3 finish;
- the pacing limits pass on the measured numbers;
- the reel is fresh against what's been posted.

What blocks it is one beat: s6 from 0:29 to 0:35, where the signature visual turns into an empty box with three
hairlines and then holds for 3.6 s. Fixes 1 and 2 address it. With those, the panel's prediction is Fresher and
Switcher at 7–8 and the Working DE at 6–7, which clears 7.0. Fixes 3–5 are polish and not blocking.

This was preview fix loop 2 of 2, the last one. I'm not starting another loop. Next steps go to the orchestrator
for Dew. The options are:
- (a) apply fixes 1–2 (animator + visual-director) and go straight to render, with the final watch as the check;
- (b) accept it as is: it's accurate, 2/3 finish, and every hook is ≥ 7. The predicted cost is Working DE
  retention after 0:20.

VIEWER: FAIL

## Final watch v3 (2026-12-27T02:19:12+05:30)
File: `video/out/qu-002-reel-v3.mp4` (35.5 s, md5 8514a030…), cover `qu-002-cover-v2.jpg`. Judged from frames at 2 fps
plus full-size stills, sound off. Scores are predictions from three simulated viewers, not data; no calibration note exists yet.

### Stats
- First motion 0.0 s. No stretch ≥ 1.2 s with zero motion (jitter counts as motion). Ignoring jitter, the longest hold is 2.0 s (0:23.6-0:25.6). Pacing limits pass.
- 117 sound cues/min; longest cue gap 2.1 s. The risk here is too fast, not too slow: s2 puts about 39 words on screen in 5 s, s6 about 25 words in 4 s.
- Fixed since the last preview: the 3 used partitions are now wide, coloured and labelled; the 3.6 s dead tail in s6 is gone; the 200 beat starts at 0:27.5.

### Owner's complaints, checked
- **Too fast to read:** still true in s2 (0:06-0:11) and s6 (0:27.5-0:31.5). The AQE line is readable for about 2 s.
- **Nothing happens:** no longer true.
- **Repeated animation:** the ending (0:31.5-0:35.5) plays the shuffle backwards while the text says "Map writes. Reduce pulls." It reads as the same rows moving again, in the wrong direction.
- **Unclear opening:** fixed. "Customer A's rows are in 3 different partitions. Who moves them?" is a clear problem statement on frame 0. No separate intro card is needed.

### Fresher
- **First 1.5 s:** stops: yes. Big coloured rows, an INTERVIEW Q badge and the A rows lighting up.
- **Boredom map:** 0:06 s2: loses the thread (header, subline, hash formula, SQL, badges and a stamp in 5 s). 0:29 s6: "AQE" is never explained; most likely exit.
- **Hooked:** 0:03 guess timer; 0:16.5 "BOTH."
- **After:** finish yes (just), save yes, share no, follow maybe.

### Working DE
- **First 1.5 s:** stops: yes. Map or reduce is a fair trick question.
- **Boredom map:** 0:18.5 s4: leaves. The question was answered at 0:16.5 and a 3-row SUM table is not a reason to stay; nothing on screen says the 200-partitions beat is coming. 0:29.5 s6: if still here, sees "N = 200" stay up after the partitions merge.
- **Hooked:** 0:28 the 3 → 200 expansion, the best picture in the reel.
- **After:** finish no, save no, share no, follow no.

### Switcher
- **First 1.5 s:** stops: yes. GROUP BY customer_id is home ground.
- **Boredom map:** 0:07 s2: too much to read, but the colours carry it. 0:32 s8: "rows regrouped" while rows visibly scatter; confused for the last 4 s.
- **Hooked:** 0:11-0:16 rows being pulled one at a time; 0:22.5 the cost labels.
- **After:** finish yes, save yes, share no, follow maybe.

### Repetition
Same series frame as qu-001 (badge, guess timer), which is intended. Nothing else repeats. The cover is the shared template: headline is strong; the inset has clipped pills along its top edge and "Illustrative: A→R0" is unreadable jargon at grid size.

### Top 5 fixes
| fix | where | why it loses viewers | owner |
|---|---|---|---|
| Make the ending agree with its text: hold the grouped grid (R0/R1/R2) under "Map writes. Reduce pulls."; pulse each column once. If a loop back is wanted, do it in the last 0.5 s only | s8 0:31.5-0:35.5 | The text defines a shuffle as regrouping while the picture un-groups; it also looks like a repeated animation | visual-director |
| Give s6 about 2 s more and split it: 200 first, then the merge. Change or remove the "N = 200" badge once partitions merge, and spell out AQE (Adaptive Query Execution). Fact-checker to confirm what the merged picture may show | s6 0:27.5-0:31.5 | The one beat for the Working DE lasts 4 s, and its badge contradicts its line | visual-director, scriptwriter, fact-checker |
| Thin out s2: drop the SQL panel (it returns in s4) or the subline, and show the formula after the badges land. Add ~1 s if needed | s2 0:06-0:11 | About 8 words/s; the Fresher cannot read and watch | visual-director |
| Tease the 200 beat before s4 (e.g. swap the redundant "A = 21 · B = 32 · C = 23" subline for a pointer to the partition count) and cut s4 to ~3 s | s4 0:18.5-0:22.5 | The question is already answered, so the Working DE has no reason to stay | scriptwriter |
| Stop labels covering labels: "Reduce pulls ✓" hides the tick of "Map writes ✓" and sits on R0; "spill" covers "pulls C"; P/R boxes are nearly invisible for the first 0.7 s of s3 | s3 0:16.4-0:18.5, 0:11.0-0:11.7; s5 0:25-0:27.5 | Looks broken exactly on the payoff | animator |

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | overall | stops at 1.5 s | finishes |
|---|---|---|---|---|---|---|---|---|---|
| Fresher | 8 | 6 | 7 | 7 | 8 | 5 | 7 | yes | yes |
| Working DE | 7 | 6 | 6 | 6 | 5 | 4 | 6 | yes | no |
| Switcher | 8 | 7 | 7 | 7 | 7 | 6 | 7 | yes | yes |
| **mean** | **7.7** | **6.3** | **6.7** | **6.7** | **6.7** | **5.0** | **6.7** | 3/3 | 2/3 |

Near miss: hooks, stops, finishes and pacing limits all pass; mean overall is 6.7 and needs 7.0. Fixes 1 and 2 are the blocking ones.

VIEWER: FAIL

## Final watch v3, re-render (2026-12-27T02:30:23+05:30)
File: `video/out/qu-002-reel-v3.mp4` (37.7 s, md5 322274e9…), cover `qu-002-cover-v2.jpg`. Judged from frames at 2 fps plus close-ups, sound off. Scores are predictions from three simulated viewers, not data; no calibration note exists yet.

### Stats
First motion 0.0 s; no fully static stretch ≥ 1.2 s; 101 sound cues/min; longest cue gap 2.5 s. All pacing limits pass. Ignoring jitter, the quietest moment is 2.6 s at 0:31.0, while the AQE line is being read.

### What changed for a viewer
- Ending: the grid now stays grouped under "Map writes. Reduce pulls." Text and picture agree, and nothing replays.
- 0:06-0:12: the SQL panel is gone and the scene has 6 s. Readable now.
- 0:27.5-0:33.5: the 200 beat has 6 s, AQE is spelled out and stays up about 3.5 s, and the badge says "Configured N = 200".
- 0:19.5: "Next: the cost" gives a reason to stay. Stamps no longer cover each other.

### Fresher
- **First 1.5 s:** stops: yes. Interview badge, bright rows, a plain problem.
- **Boredom map:** 0:07 "hash(key) mod N" is unexplained, but the →R0 tags carry it. 0:25 "GC" and "serialization" mean nothing to them.
- **Hooked:** 0:03 guess timer; 0:17.5 "BOTH."; 0:34 the clean recap.
- **After:** finish yes, save yes, share no, follow maybe.

### Working DE
- **First 1.5 s:** stops: yes. Map or reduce is a fair trick question.
- **Boredom map:** 0:19.5 s4: most likely exit, a 3-row SUM they don't need. 0:22.5 s5: known costs.
- **Hooked:** 0:28-0:31 3 partitions becoming 200, then merging.
- **After:** finish no, save no, share maybe (to a junior), follow no.

### Switcher
- **First 1.5 s:** stops: yes. GROUP BY customer_id is familiar.
- **Boredom map:** 0:12-0:12.7 s3: near-empty frame while the boxes fade in. 0:31 s6: a quiet moment, but there is a line to read.
- **Hooked:** 0:13-0:17 rows pulled one by one; 0:22.5 the cost labels.
- **After:** finish yes, save yes, share maybe, follow maybe.

### Repetition
Shares the badge and guess timer with qu-001 on purpose (same series). The rest is its own.

### Remaining fixes (all polish; none affects the verdict)
| fix | where | why it loses viewers | owner |
|---|---|---|---|
| Re-crop the cover inset: the C row is cut off, slices of two pills show at the top, and a quarter of it is empty. Worse than the previous cover; do this before posting | cover | Looks like a broken screenshot in the grid | packaging-designer |
| Move "Configured N = 200" off the A and B columns | s6 0:28-0:33.5 | Covers the partitions it describes | animator |
| Draw the P and R boxes from the first frame | s3 0:12-0:12.7 | Near-empty frame right after a busy one | animator |
| Trim s4 further, to about 2 s | s4 0:19.5 | The Working DE's likeliest exit | visual-director |

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | overall | stops at 1.5 s | finishes |
|---|---|---|---|---|---|---|---|---|---|
| Fresher | 8 | 8 | 7 | 8 | 8 | 6 | 8 | yes | yes |
| Working DE | 7 | 7 | 6 | 7 | 5 | 5 | 6 | yes | no |
| Switcher | 8 | 7 | 7 | 8 | 7 | 6 | 7 | yes | yes |
| **mean** | **7.7** | **7.3** | **6.7** | **7.7** | **6.7** | **5.7** | **7.0** | 3/3 | 2/3 |

Passes exactly at the bar. The gain is the Fresher's: both places they got lost are fixed. The Working DE is still expected to leave around 0:20.

VIEWER: PASS
