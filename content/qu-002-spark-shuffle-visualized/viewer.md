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
