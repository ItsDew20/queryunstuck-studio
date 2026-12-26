# qu-003 viewer panel

## Final watch

Watched: `video/out/qu-003-reel.mp4` (25.5 s, 1080x1920), sound off first. Local file is byte-identical in size
to the approved R2 copy (2,944,881 bytes), so the local render was judged. Evidence in `viewer/`: contact sheets
`sheet-001..003.png` (2 fps), `frame-*.png` (0.0, 0.5, 1.0, 1.5, 3.0, 6, 11, 17, 21, 24 s), `hook-strip.png`,
carousel `slide-01..06.jpg` + `carousel-strip.png`.

> These scores are predictions from simulated viewers, not data. `analytics/` is still empty (no "Panel
> calibration" note), so they are uncalibrated. Piece is approved/scheduled and exempt from the gate; scored anyway.

### Stats (`viewer/stats.json`)
| check | value | playbook limit (reels) | |
|---|---|---|---|
| first motion | 0.0 s, but frame 0 is an empty navy grid (TitleCard builds word by word) | ≤ 0.5 s | pass on paper |
| full hook sentence readable | ~1.0 s | inside 1.5 s | tight |
| longest static (render) | 2.6 s @ 0:05.2 (s2); 2.4 s @ 0:17.2 (s4); 2.0 s @ 0:11.2 (s3) | ≤ 2.5 s | FAIL (marginal) |
| longest gap between events | 3.17 s @ 0:05.0 (s2) and 0:16.8 (s4) | ≤ 3 s | FAIL (marginal) |
| events per minute | 47 | ≥ 30 | pass |
| same component in a row | 3 (ListCard x3, 1.8-20.0 s) | ≤ 2 | FAIL |
| pattern interrupt | none from 0:02 to 0:20 (18 s of the same list layout) | every 5-8 s | FAIL |
| still overall | 60% of runtime | | |
| words on screen | 106; hook 6.6 words/s, s5 5.5 words/s | | hook is fine (big type), s5 too fast |
| voice | none; "calm" bed at -12 dB | | muted on IG anyway |

No `creative.md`, so no recorded exception.

What it is: empty grid (0.0 s) → "Parquet is a file format. / Iceberg is not." building word by word, yellow on
"Iceberg"/"not" (0.5-1.8 s) → three identical ListCards: centred white heading, dark rows appear one at a time
(1-4 row-based, 5-7 columnar, 8-10 table formats), each row a bold name plus ~34 px grey note; the bottom ~40% of
the frame is empty throughout → Comparison (yellow "File format" vs green "Table format" boxes, with the same
words repeated as a small header above) → the shared EndCard "Files store data. Tables track files." + SAVE pill.

### Fresher (0 yrs)
- **First 1.5 s:** blank grid, then "Parquet is a" / "file" (0.5 s), full sentence by 1.0 s. **Stops: yes.** A flat
  contradiction about two words I've heard in job posts; "10 formats, 25 seconds" promises a cheat sheet.
- **Boredom map:**
  - `00:00 s1-hook: frame 0 is empty; the cover in the grid is a blank navy tile.`
  - `00:02 s2-row: CSV and JSON. I know these; nothing tells me why they're on the list.`
  - `00:05-00:08 s2-row: 2.6 s with all four rows still; grey notes are small and the lower half of the phone is empty.`
  - `00:14 s4-table: "ACID transaction log", "upserts", "incremental processing": three terms nobody explains.`
  - `00:20 s5-diff: the line I actually came for flashes for 2.7 s, and it's printed twice (header and boxes).`
- **Hooked moments:** 0:00-0:01 the yellow "Iceberg is not."; 0:20 the yellow/green split is the first colour
  change and the first time something is compared, not listed; 0:23 "Files store data. Tables track files." is a
  line I can say in an interview.
- **After:** finish **yes** (25 s, list). Save **yes**. Share **maybe** (to a batchmate prepping). Follow **no**
  (one cheat sheet, no reason to expect more).
- **Scores:** hook 7, pacing 5, novelty 5, clarity 6, payoff 7, shareability 5, overall 6.

### Working DE (3-5 yrs)
- **First 1.5 s:** blank, then the contradiction. **Stops: no, a glance.** It's true and I know it; "10 formats"
  tells me CSV and JSON are coming. No gotcha signalled.
- **Boredom map:**
  - `00:02 s2-row: "1. CSV: plain-text rows". Swipe.`
  - (if autoplay holds) `00:08 s3-columnar: the definitions are one-liners I'd write myself; no "why it matters" (column pruning, small-file problem, compaction).`
  - `00:14 s4-table: three table formats with marketing-level notes; nothing about how they differ in practice.`
  - `00:20 s5-diff: the only idea in the reel is the one from the hook, restated.`
- **Hooked moments:** none at speed. "Table formats: metadata over data files" is the right mental model but it's a
  heading, not a visual (no files, no metadata layer drawn).
- **After:** finish **no** (gone by 0:02). Save **no**. Share **no** (maybe to a junior, not likely). Follow **no**.
- **Scores:** hook 5, pacing 5, novelty 2, clarity 7, payoff 2, shareability 3, overall 4.

### Switcher (analyst → DE/AI)
- **First 1.5 s:** blank, then the contradiction. **Stops: yes.** I've seen "Iceberg" in job ads and never knew it
  wasn't a file. That's exactly my gap.
- **Boredom map:**
  - `00:00 s1-hook: empty first frame.`
  - `00:02-00:08 s2-row: 6 s on formats I already use daily (CSV, JSON); I'd skip ahead if I could.`
  - `00:11 s3-columnar: "Arrow: columnar in memory" - in memory where? No picture of rows vs columns, which is the one thing that would make "columnar" click.`
  - `00:17 s4-table: third card with the identical layout; I save here and keep watching only because it's short.`
- **Hooked moments:** 0:13 the "Table formats: metadata over data files" heading is the "aha"; 0:20-0:25 the split
  and the takeaway line.
- **After:** finish **yes**. Save **yes** (but I'd rather have a carousel to read). Share **no**. Follow **maybe**.
- **Scores:** hook 7, pacing 5, novelty 5, clarity 6, payoff 6, shareability 5, overall 6.

### Compared with our other pieces
Cross-piece notes are in qu-004's `viewer.md` (same empty frame 0, same EndCard and CTA, same title → grouped
ListCards → end card skeleton). qu-003 is the template that qu-004 copied, so its own repeat risk is mainly against
qu-001/qu-002 (shared first/last frame and look). Its hook is the stronger of the two reel-lists: a real
contradiction, not a title. If posted after qu-004 ships, the two reel-lists will read as the same post.

### Carousel vs reel
The carousel (6 slides, 4:5, `slide-01..06.jpg`) is the better format for this topic. All 10 items are numbered
yellow badges at readable size, one group per slide, self-paced, and "save" is the natural action for a reference
list; the reel shows the same text, just smaller, timed and with half the screen empty. The reel adds nothing a
slide doesn't (no diagram, no motion that teaches). Weak spot in the carousel: slide 5 (file vs table) is two
short lines in a mostly empty slide; it is the core idea and deserves a diagram. Recommendation: lead with the
carousel; treat the reel as the discovery hook pointing to it.

### Top 5 fixes
| fix | where | why it loses viewers | owner |
|---|---|---|---|
| Draw the idea instead of listing it: a Parquet file icon, then an Iceberg/Delta "metadata layer" box that points at several Parquet files (snapshot arrow moves), and use the empty lower 40% of the frame for it. | s4-s5, 0:13-0:23 | The only insight ("tables track files") is shown as text twice and never as a picture; the Working DE and Switcher get no visual "aha". | creative-director (structure), animator (file/metadata-layer visual) |
| Don't open on TitleCard: hook text fully on frame 0 (also the cover), with motion on top (e.g. "not." stamping in, or a file icon splitting from a table icon). | s1, 0:00-1:00 | Frame 0 is an empty grid; the sentence is only complete at 1.0 s, so the hook works on the Fresher/Switcher only barely and the cover is blank. | visual-director |
| Break the 3x ListCard run: compress row-based (CSV/JSON/JSONL are known to everyone) to one fast beat, and give columnar its own visual (row vs column storage strip). | s2-s3, 0:02-0:13 | 18 s of identical layout with no pattern interrupt; 6 s on CSV/JSON is where the Working DE leaves at 0:02 and the Switcher zones out. | visual-director |
| Add one fact-checked "why it matters" per group, or a gotcha line (e.g. Arrow is in-memory first, not your lake's storage format), so the list says more than a glossary. | s2-s4 | Notes are one-liners anyone could write; novelty 2 for the Working DE, payoff 2. | scriptwriter |
| Lead with the carousel and fix its slide 5 (file vs table) with a diagram; give the reel-list series its own end card. | carousel, s6 | Carousel already reads better; the reel's end card is identical to every other piece. | packaging-designer |

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | overall | stops at 1.5 s | finishes |
|---|---|---|---|---|---|---|---|---|---|
| Fresher | 7 | 5 | 5 | 6 | 7 | 5 | 6 | yes | yes |
| Working DE | 5 | 5 | 2 | 7 | 2 | 3 | 4 | no | no |
| Switcher | 7 | 5 | 5 | 6 | 6 | 5 | 6 | yes | yes |
| **mean** | **6.3** | **5.0** | **4.0** | **6.3** | **5.0** | **4.3** | **5.3** | 2/3 | 2/3 |

Why it fails: Working DE hook 5 (< 7), mean overall 5.3 (needs 7.0), pacing limits missed (ListCard x3, no pattern
interrupt for 18 s, static 2.6 s, gap 3.17 s) with no `creative.md` exception, and the frame 0 / end card repeat
our other reels. It is clean and accurate and fine to post as scheduled (exempt), but expect saves from freshers,
not reach.

VIEWER: FAIL
