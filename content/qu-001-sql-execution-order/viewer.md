# qu-001 viewer panel

## Final watch

Watched: `video/out/qu-001-reel.mp4` (41.0 s, 1080x1920, video + audio). It is byte-identical to the approved R2
copy (`media.queryunstuck.in/qu-001/reel.mp4`, 4,872,659 bytes both), so this is the version that was posted.
Watched sound-off first. Evidence in `viewer/`: `sheet-001..004.png` (2 fps, 12 s each), `hook-0.0/0.5/1.0/1.5/3.0.png`,
`hook-15.0.png`, `hook-30.0.png`, `stats.json`.

The piece is approved and scheduled, so it is exempt from the viewer gate. It is scored here so the owner knows where it stands.

> These scores are predictions from simulated viewers, not data. `analytics/` is still empty, so no "Panel
> calibration" note exists and the scores are uncalibrated.

### Stats (`viewer/stats.json`)
| check | value | playbook limit (reels) | |
|---|---|---|---|
| first motion | 0.0 s, but frame 0 is an empty navy grid (this render predates fix 0b16558) | ≤ 0.5 s | pass on paper |
| longest static (render) | 3.8 s three times: 0:13.8 (s4 WHERE), 0:18.8 (s5 GROUP BY), 0:23.8 (s6 HAVING); 2.8 s @ 0:37.8 (end card) | ≤ 2.5 s | FAIL |
| still overall | 56% of runtime (moving 44%), 14.2 s in still stretches over 2 s | | |
| longest gap between events | 4.5 s (s4, s5, s6), 4.0 s (s9) | ≤ 3 s | FAIL |
| events per minute | 46.8 | ≥ 30 | pass |
| same component in a row | 5 (RowHighlight s4-s8) | ≤ 2 | FAIL |
| pattern interrupt | none from 0:13 to 0:37; five scenes in the same table-over-code layout | every 5-8 s | FAIL |
| words on screen | 124; densest s2 at 4.6 words/s | | s2 is too dense, the others are readable |
| length | 41 s vs target 35 s | 25-45 s | ok, but 6 s of the extra time is holds |
| voice | none (narration written for 9/9 scenes); "drift" bed at -11 dB plus SFX | | fine muted, which is how IG plays it |

No `creative.md`, so none of these limits has a recorded exception.

What the reel is: blank grid (0.0 s) → "You write SELECT first. / SQL logically processes it after HAVING." over an
8-line query, with the highlight hopping line 1 → line 6 → line 1 (0.3-3 s) → 8-step vertical timeline lighting
up one dot at a time (3-8 s) → JOIN: arrows draw from each order to its customer, "result rows" counts 0→7
(8-13 s) → WHERE strikes rows 106/107 (13-18 s) → GROUP BY shows 3 group rows, already collapsed (18-23 s) →
HAVING strikes Ben 50 (23-28 s) → SELECT renames to `total`, ORDER BY swaps the two rows (28-33 s) → LIMIT strikes
Chen, Asha 120 remains (33-37 s) → end card "Rows, then groups, then SELECT, then sort." + the shared
"SAVE THIS FOR YOUR NEXT INTERVIEW" pill (37-41 s).

### Fresher (0 yrs)
- **First 1.5 s:** blank grid at 0.0 s; by 0.5 s "You write SELECT first." in big type, with a real query under it.
  **Stops: yes.** It contradicts what I thought, and "execution order" is a question I've seen on interview lists.
  The stop comes from the line, though. The promised visual (SELECT dropping below HAVING) is only a highlight
  hopping between lines 1 and 6, and the bottom 35% of the screen is empty.
- **Boredom map:**
  - `00:00 s1-hook: frame 0 is empty for about half a second.`
  - `00:03 s2-order: a 2-line bold header, a grey line, a caveat line (23 words in 5 s) plus a timeline lighting up below. I read the header and miss the timeline, or the other way round.`
  - `00:08 s3-from-join: two small tables in tiny mono text side by side; I can't read the rows on a phone, only the arrows.`
  - `00:14-00:18 s4-where: after the strike-through, 3.8 s of nothing.`
  - `00:18-00:23 s5-group-by: 7 rows become 3 with no transition. I don't see where Asha's 120 came from. Then 3.8 s still.`
  - `00:23 s6-having: third table in a row that looks the same; 3.8 s still after Ben is struck.`
  - `00:37-00:41 s9-end: 4 s end card, nothing new.`
- **Hooked moments:** 0:08-0:12, arrows drawing order → customer while the row counter ticks up (the best motion in
  the reel). 0:16, the step number in the title ("2.") tells me where I am. 0:30.5, the rows physically swap on
  ORDER BY. 0:34, Chen is struck and "Asha 120" stands alone, which closes the story.
- **After:** finish **yes** (the numbered steps pull me through and I want the final row). Save **yes** (it's exactly
  an interview answer). Share **maybe** (to a friend who is also preparing). Follow **maybe** (one good explainer
  isn't enough to tell what the account is).
- **Scores:** hook 7, pacing 6, novelty 6, clarity 8, payoff 8, shareability 6, overall 7.

### Working DE (3-5 yrs)
- **First 1.5 s:** "You write SELECT first. SQL logically processes it after HAVING." **Stops: no.** It's the
  logical-order post I've seen ten times. Nothing promises a gotcha I don't already know.
- **Boredom map:**
  - `00:01 s1-hook: "I know this." Swipe.`
  - (if autoplay holds me) `00:05 s2-order: "The optimizer may reorder physically" is the only line aimed at me, and it's grey subtitle text visible for about 3 s.`
  - `00:13-00:37 s4-s8: a toy dataset walked one clause at a time, five identical table cards; nothing I'd use tomorrow.`
  - `00:28 s7: "ORDER BY can use the alias", but it never says the thing people actually trip on: the alias in WHERE, and that DuckDB/Snowflake allow it while PostgreSQL/SQL Server don't.`
- **Hooked moments:** 0:23, Ben at exactly 50 failing `> 50` is a neat boundary, but it isn't framed as a gotcha.
  Nothing else.
- **After:** finish **no** (gone by 0:02). Save **no**. Share **maybe** (to a junior on the team). Follow **no**.
- **Scores:** hook 4, pacing 6, novelty 2, clarity 8, payoff 3, shareability 3, overall 4.

### Switcher (analyst → DE/AI)
- **First 1.5 s:** same frame. **Stops: yes.** I write SQL every day and have hit "column total does not exist" in
  WHERE. This looks like it will explain why.
- **Boredom map:**
  - `00:00 s1-hook: blank frame.`
  - `00:03 s2-order: too much text for 5 s; the same order is shown twice, once as the header and once as the timeline.`
  - `00:18 s5-group-by: the one step I wanted to *see* (rows collapsing into groups) just appears. Still for 3.8 s.`
  - `00:13-00:37 s4-s8: five scenes in the same layout: label pill, small table, code panel. By HAVING it feels like the same slide.`
  - `00:28 s7: the payoff stops at "ORDER BY can use the alias". The question that brought me in (why not in WHERE?) is implied, never said.`
  - `00:37 s9-end: 4 s hold; I've already saved it.`
- **Hooked moments:** 0:08-0:12 join arrows and row counter; 0:13 seeing *which* rows WHERE drops, with real numbers;
  0:30.5 the ORDER BY swap; the code panel's highlighted line always matching the current step (keep this).
- **After:** finish **yes** (41 s and every step has a number). Save **yes**. Share **maybe**. Follow **maybe**.
- **Scores:** hook 7, pacing 6, novelty 5, clarity 8, payoff 6, shareability 5, overall 6.

### Compared with our other pieces
qu-001 is the first reel. It is the template that qu-002 to qu-004 copied, so it is not a repeat itself. The
qu-004 panel's notes on the shared blank frame 0, the end card and the CTA apply here as well and aren't repeated.
Compared with qu-004 it is clearly stronger: a contradiction hook instead of a title card, one worked example that
carries all the way through, a visible end result, and readable text in every scene except s2. Its weak spots are
the same as the later reels: still holds after each step, one component used five times in a row, a 4 s end card.

### Top 5 fixes
| fix | where | why it loses viewers | owner |
|---|---|---|---|
| Name the gotcha the order explains: after s7 show (engine-scoped) "So WHERE can't see `total` in PostgreSQL/SQL Server. DuckDB and Snowflake allow it." The sources are already in `sources[]`, but the fact-checker must re-verify the exact line. Or use the WHERE-vs-HAVING contrast on the same data. | s7, 0:28-0:33 | The Working DE swipes at 0:01 because nothing promises something new. The Switcher came for "why not in WHERE?" and only gets the ORDER BY half. Payoff 3 and 6. | creative-director (angle), scriptwriter (line), fact-checker |
| Animate the GROUP BY collapse: the 5 surviving rows slide together by name and merge into 3 rows, with sums counting up (50+70 → 120). | s5, 0:18-0:23 | It's the hardest step to picture and the only one with no motion. 7 rows jump to 3, so the Fresher loses where 120 came from, and then it's 3.8 s still. | animator (RowHighlight has no group/merge step), visual-director |
| Cut each step's hold to about 3 s or add motion during reading (a "7 → 5 rows", "3 → 2 groups" counter tick, a pulse on survivors). Break the 5x RowHighlight run, e.g. render HAVING as group cards, not the same table. | s4-s8, 0:13.8 / 0:18.8 / 0:23.8 (3.8 s each) | 3.8 s still three times vs a 2.5 s limit, and 5 identical layouts in a row (limit 2). By HAVING it feels like the same slide. It also brings 41 s back toward the 35 s target. | visual-director |
| Make the hook move: frame 0 drawn (fix 0b16558 exists but this render predates it), and line 1 SELECT physically slides down into slot 5 of the query (as the beat says) instead of a highlight hop. Use the empty bottom 35%. | s1, 0:00-0:03 | The first half-second is an empty grid in the feed. The stop relies on the text alone, which isn't enough for the Working DE. | animator (CodePanel line-reorder), visual-director |
| Cut s2 to the timeline itself: drop the 2-line header that repeats the order; keep the caveat but make it readable (not grey subtitle text) for the DE. | s2, 0:03-0:08 | 23 words in 5 s plus a timeline animating below. Eyes have to choose, and the one line for experienced viewers gets lost. | scriptwriter |

Noted, not top-5: the end card is held 4 s (2.8 s still) and is word-for-word the same as every later reel. See qu-004.

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | overall | stops at 1.5 s | finishes |
|---|---|---|---|---|---|---|---|---|---|
| Fresher | 7 | 6 | 6 | 8 | 8 | 6 | 7 | yes | yes |
| Working DE | 4 | 6 | 2 | 8 | 3 | 3 | 4 | no | no |
| Switcher | 7 | 6 | 5 | 8 | 6 | 5 | 6 | yes | yes |
| **mean** | **6.0** | **6.0** | **4.3** | **8.0** | **5.7** | **4.7** | **5.7** | 2/3 | 2/3 |

Why it fails the bar: the Working DE's hook is 4 (all three need ≥ 7), mean overall is 5.7 (needs 7.0), and three
pacing limits fail with no `creative.md` exception (static 3.8 s vs 2.5, event gap 4.5 s vs 3, five RowHighlights
in a row vs 2). It passes 2/3 stop and 2/3 finish. It is still our best reel to date, it is accurate, and it is fine
to stay posted. The fixes are for a v2 cut and for the template the later reels inherited.

VIEWER: FAIL

## Final watch (v2, 2026-12-26)

Watched: `video/out/qu-001-publish-2026-12-26.mp4` (36.5 s, 1080x1920), as sampled frames, sound off. Evidence in
`viewer/final-2026-12-26/`: `sheet-001..004.png` (2 fps), `frame-0.0/0.5/1.0/1.5/3.0.png`, `key-frames.png`, 10 fps
strips `groupby-10fps.png` and `having-10fps.png`, `reorder.png`, `cover-grid-3x4.png`, `groupby-fix-proof.png`.
There was no v2 panel preview before this render, and `qa.md` covers v1 only.

> These scores are predictions from simulated viewers, not data. `analytics/` is empty, so there is no "Panel
> calibration" note and the scores are uncalibrated.

### Stats (`viewer/stats.json`)
| check | value | limit | |
|---|---|---|---|
| first motion | 0.0 s; frame 0 has the hook, table and tally | ≤ 0.5 s | pass |
| longest static | none over 2 s; longest strict freeze 1.7 s @ 0:10.9 (s4, only tiny badges change) | ≤ 2.5 s | pass |
| longest event gap | 2.7 s @ 0:00.3 (s1, only a row-tint pulse) | ≤ 3 s | pass, but it's the hook |
| events per minute | 108.5 | ≥ 30 | pass |
| same component in a row | 2 | ≤ 2 | pass |
| words | 133; densest s2 at 6.0/s, s3 at 4.9/s | | s2 is fine (few words matter) |
| voice | none | | works muted |
| loudness (measured, not heard) | -13.8 LUFS, true peak -1.4 dBFS | | |

### Defect: the GROUP BY scene doesn't group (0:19.0-0:20.0)
s6 ends with five green rows. s7 opens "after WHERE" with only **three** (101, 103, 105) and an empty gap below:
orders 102 and 104 are missing. The title says "GROUP BY collapses rows", but nothing collapses. Asha then counts
50 → 120 from a row nobody can see. The final sums are right; the picture is wrong.
Cause: `GroupCollapse.tsx`, `closeP = progress(frame, T.closeAt, CLOSE)`. With no `gate`, `closeAt` is -100000, so
`closeP` is always 1 and rows are packed into final group slots from the first frame. Tested in a scratch copy:
`T.closeAt < 0 ? 0 : progress(...)` gives five rows, then tinted blocks, then a merge, and s8 still works
(`groupby-fix-proof.png`; five stills checked, not a full render). Not applied to the repo.

### Fresher (0 yrs)
- **First 1.5 s:** "Ben's orders total 65. Does HAVING SUM > 50 keep him?" with Ben's rows lit and "BEN 65".
  **Stops: yes.** 65 is more than 50, so it's obviously yes, so there must be a trick.
- **Boredom map:**
  - `00:09.5 s4-order: small code in the middle, top and bottom thirds empty; step badges too small to read.`
  - `00:13 s5-join: smallest table in the reel, and I already have my answer.`
  - `00:19 s7-group-by: two rows vanish. I rewind or give up.`
  - `00:29 s10-alias: "alias not visible", "no aggregates in WHERE" in 5 s; three database names I don't use.`
- **Hooked moments:** 0:03 blue flip and countdown; 0:07 the red DROPPED stamp; 0:17 Ben's tally falling 65 → 50.
- **After:** finish **yes** (numbered steps). Save **yes** (interview trap plus the order). Share **yes** (to quiz a
  friend). Follow **maybe, so no** (one post).
- **Scores:** hook 7, pacing 7, novelty 8, clarity 6, payoff 8, shareability 7, overall 7.

### Working DE (3-5 yrs)
- **First 1.5 s:** a concrete puzzle, not a lecture. **Stops: yes, narrowly.** I look for the catch. By 0:03 I've
  found `WHERE o.amount >= 20` on the dimmed line 4.
- **Boredom map:**
  - `00:09.5 s4-order: I was right, and now it's the logical-order explainer I've seen ten times. Swipe.`
  - `00:13-00:29 s5-s9: 16 s re-proving an answer already given at 0:07.`
  - `00:29 s10-alias: the one part for me, 20 s after I left. The teaser at 0:03.5 is small, pale text.`
- **Hooked moments:** 0:07 "HAVING never saw 65" is a good line to reuse. 0:31 the DuckDB aggregate error, if I get there.
- **After:** finish **no** (leaves about 0:10-0:13). Save **no**. Share **yes** (to a junior). Follow **no**.
- **Scores:** hook 7, pacing 6, novelty 5, clarity 7, payoff 5, shareability 6, overall 6.

### Switcher (analyst → DE/AI)
- **First 1.5 s:** a table and a query like mine, with a yes/no I think I know. **Stops: yes.**
- **Boredom map:**
  - `00:13 s5-join: I know joins; tiny tables.`
  - `00:19 s7-group-by: five rows became three before anything grouped. I stop trusting the picture.`
  - `00:22.5 s8-having: the table shrinks just when Ben is struck out; the key moment is smaller than the step before.`
  - `00:32 s10-alias: the right card stays empty for 3 s, then its line gets under 2 s.`
- **Hooked moments:** 0:07 the reveal; 0:10.5 SELECT sliding down past HAVING; 0:17 the tally; 0:29 WHERE vs ORDER BY alias.
- **After:** finish **yes**. Save **yes** (end card is a clean recap). Share **yes**. Follow **maybe, so no**.
- **Scores:** hook 8, pacing 7, novelty 7, clarity 6, payoff 8, shareability 7, overall 7.

### Compared with our other pieces
Not a repeat of v1: new angle, guess freeze, colour flip, no shared end card. qu-002 v2 also has a question on
frame 0 and a 3-2-1 guess at 0:03, so don't post the two back to back.

### Top 5 fixes
| fix | where | why it loses viewers | owner |
|---|---|---|---|
| **Before upload:** fix `closeP` when there's no gate, re-render, re-check 0:19-0:22.5 | s7, 0:19 | Two rows vanish at the step being taught; costs trust with Fresher and Switcher | animator, renderer |
| **Before upload:** rewrite `caption.md` for v2 and don't upload `captions.srt`. Both are v1: the caption opens "You write SELECT first" with 8 steps incl. DISTINCT (video: Ben, 7 steps); the SRT is timed to the 41 s cut | caption, SRT | Caption and video look like two different posts; subtitles would contradict the screen | copywriter |
| **Before upload, if easy:** a cover with the headline inside the middle 3:4. A centred 3:4 crop cuts through "Ben's orders total 65." | cover | On the profile grid the hook is sliced off | packaging-designer |
| Later: cut or shorten s5 (JOIN) and tighten s4-s9, so the alias twist lands near 0:22 | 0:09.5-0:29 | The answer is given at 0:07, then 16+ s re-prove it; the Working DE never reaches their part | creative-director, visual-director |
| Later: enlarge the s4 code and the s8 table; make the hook question as strong as the headline and add a real move before 0:03 | s1, s4, s8 | Smallest visuals on key beats; the question itself is grey, and only a tint pulses for 2.7 s | visual-director, animator |

Also: "Guessed DROP? Comment it." is on screen for only about 1 s (0:35.4-0:36.5).

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | overall | stops at 1.5 s | finishes |
|---|---|---|---|---|---|---|---|---|---|
| Fresher | 7 | 7 | 8 | 6 | 8 | 7 | 7 | yes | yes |
| Working DE | 7 | 6 | 5 | 7 | 5 | 6 | 6 | yes | no |
| Switcher | 8 | 7 | 7 | 6 | 8 | 7 | 7 | yes | yes |
| **mean** | **7.3** | **6.7** | **6.7** | **6.3** | **7.0** | **6.7** | **6.7** | 3/3 | 2/3 |

Hook, finish count, pacing and freshness gates pass. Mean overall is 6.7 against 7.0, and the gap is mostly the
GROUP BY defect. With it fixed the panel would expect to land at or just above the bar, but that needs a
re-watch of the new render. Not judged: how the music and effects sound, real motion smoothness, real retention.

VIEWER: FAIL
