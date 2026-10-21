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
