# QueryUnstuck creative playbook

How we keep every piece interesting. Owned by the creative-director, used by the scriptwriter,
visual-director, audience-panel and packaging-designer.

These are **our own craft targets**, not platform facts (platform guidance with sources lives in
`docs/growth-playbook.md`). They start as sensible defaults and get tuned by the analyst's real
retention data; change a number only with evidence in `analytics/weekly-*.md`.

## 1. Pacing limits (checked by `scripts/engagement_stats.py`)
| | reels | longform with voice | longform without voice |
|---|---|---|---|
| first motion | ≤ 0.5 s | ≤ 1 s | ≤ 1 s |
| longest static stretch (render) | ≤ 2.5 s | ≤ 10 s | ≤ 5 s |
| longest gap between events (storyboard) | ≤ 3 s | ≤ 12 s | ≤ 6 s |
| events per minute | ≥ 30 | ≥ 12 | ≥ 20 |
| same component in a row | ≤ 2 | ≤ 2 | ≤ 2 |
| pattern interrupt | every 5-8 s | every 45-60 s | every 30 s |

"Static" means nothing on screen moves. Text the viewer is reading still counts as static: if a
line needs 4 s to read, animate something next to it (highlight, counter, dot, tick).
A deliberate exception (e.g. a 3 s "pause and guess" freeze) must be written in `creative.md`.

## 2. Hooks (first 1.5 s)
- Open on **motion and the question**, never a plain title card. The first frame is also the cover.
  The engine draws the opening scene's header on frame 0 (no fade-in); a `TitleCard` opener still
  builds word by word from an empty frame, so never open on `TitleCard`.
- Patterns that are honest and concrete:
  - **Contradiction:** "Kafka doesn't order your topic."
  - **Mistake:** "This GROUP BY drops a row."
  - **Stakes:** "Retries double-count revenue."
  - **Guess:** "Which row survives? 3 seconds."
  - **Number with a payoff:** "6 steps between a click and a dashboard."
- Banned openers: "In this video…", "Today we'll learn…", "Hey guys", a logo sting, or a definition.

## 3. Angles (rotate; never the same angle twice in a row within a format)
myth-bust · debug-this · interview question · guess-the-output · before/after (slow vs fast,
wrong vs right) · race (two approaches side by side) · one-table story (follow one dataset through
everything) · build-it-live · "what happens when…" (failure replay) · N must-know (lists).

## 4. Series (recurring elements build habit)
- **Interview Q in 30 s** (`reel-animated`): a question, a 3-second "guess" freeze, then the answer animated.
- **Guess the Output** (`reel-animated`): a concrete query result to predict, a full-screen colour-flip
  3-second freeze, then the answer struck in and the "why" animated. Distinct from Interview Q, which
  keeps its guess as an overlay card on the scene.
- **Debug this** (`reel-animated`): a broken query or pipeline, the bug highlighted, the fix.
- **N Must-Know** (`reel-list` + carousel): the cheat-sheet series.
- **One Table, Whole Pipeline** (`longform`): one small dataset carried through a full system design.
Each series keeps the same opening beat and badge, so returning viewers recognise it within a second.

## 5. Stale patterns to avoid
- Three or more scenes that look alike (same component, same layout, same colours) in a row.
- A scene that holds one frame while the viewer reads; one still grid for 20 s.
- Every piece starting and ending the same way.
- Longform as a slideshow: long silent scenes with text and a music bed. Longform needs a voice,
  or it must be cut much tighter (see the pacing table).
- The obvious explanation everyone has already seen. Find the surprise (creative.md).
- Ending without a payoff. Every piece ends on the one line to remember, and reels may loop back
  to the hook.

## 6. Visual evolution
- Grow the component library by about one visual capability a week (creative-director requests it,
  animator builds it). Candidates: zoom/focus camera moves, counters and timers, a "pause and guess"
  freeze frame, side-by-side race, crossed-out wrong answer, cursor/typing code, split before/after.
- Variety comes from motion, framing, layout and story, never from new colours or fonts (brand tokens only).

## 7. Presentation, visual appeal and catchiness
The audience-panel scores these; the visual-director and packaging-designer build to them.

**Must**
- The first 3 s make the subject clear. Where a diagram would be a mystery on its own, open with a
  one-line problem statement or intro. Skip it where the hook already says it.
- No animation or flow plays twice unless the repeat shows something new.
- No scene where nothing really happens.
- New text stays long enough to read once while following the animation (starting target:
  1 s + 0.3 s per word), and captions match that pace. Count headlines, notes and captions, not
  diagram labels, code samples or a final save-this sheet. To meet it, cut words first, then add
  motion during the hold so the §1 pacing limits still pass.
- A table, code sample or diagram stays at least 1.5 s after it is complete, before anything
  replaces it. Check the first second of every scene, where source tables tend to flash past.
- Text and diagram labels are readable on a phone; nothing clipped, overlapping or covered in a way
  visible at phone size.
- The cover is designed, not just the first frame: one short line that raises a question or a
  surprise the video answers, with a clear focal point.
- General-concept pieces avoid tool and engine names unless the claim depends on them.

**Visual appeal:** one clear focal point at a time (dim the rest), motion that explains rather than
decorates, a composed frame with no large dead areas or crowding, consistent alignment and spacing,
and a finished end frame worth saving.

**Catchiness:** a concrete question, mistake or surprise in the first line; an open loop that is
closed at the end; one line the viewer could repeat to a friend. Never at the cost of accuracy.

## 8. Floor and target
The panel gates (7.0) are the floor. The target is 8.5. When a piece passes below target and the
schedule allows, the creative-director picks from the panel's "Road to 9" and the fact-checker's
"Stretch" for one upgrade round; the fact-checker and panel then re-check it. Publishing on time
with a 7 is allowed; missing the reason it was only a 7 is not. Panel scores are predictions: the
analyst compares them with real retention, saves and shares, and that decides what works.

## This week
(creative-director updates this section weekly: what feels repetitive, one new format/series to
test, one capability to build next, anything to retire.)
- First review (2026-10-22): qu-005 is static 78% of its 15:43 runtime with no voice (82 still
  stretches over 2 s, the longest 26 s); qu-004 is static about half the time. Priorities: a voice
  for longform, motion during reading time, and a "pause and guess" capability.
- qu-001 v2 plan (2026-10-22): first "Interview Q in 30 s" episode. Recurring opener = `seriesBadge` + a question
  with numbers + `GuessTimer` at 3 s + `StrikeSwap` reveal. Capabilities requested: GuessTimer, StrikeSwap,
  GroupCollapse, RowHighlight `tally`/`idle`, CodePanel `reorder`, EndCard `recap`. Lesson: check panel-suggested
  lines against the actual query (an aggregate alias fails in WHERE even in DuckDB).
- qu-005 v2 plan (2026-10-22): first "One Table, Whole Pipeline" episode, 15:43 → 9:00, built for no voice.
  Recurring elements: the dataset on frame 0 with a dashboard `tile` reading the wrong number, a problem
  board (row `tags` + `counter` n/6) ticked in a 4 s beat per chapter instead of TAKEAWAY cards, and a
  different shape per chapter. New capability this week: `TimeAxis` (computed time ruler: spans, watermark
  lines, race lanes). Retire: chapter-hook TitleCards and "Takeaway" Callouts that repeat the previous line.

## 9. Current format test
See `docs/format-test.md`. Until 20 are posted, new reels use that format unless Dew says otherwise. This
sets aside the angle-rotation rule in §3 for these reels only; topics and visuals still vary.
