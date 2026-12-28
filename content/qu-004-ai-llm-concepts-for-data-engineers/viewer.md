# qu-004 viewer panel

## Final watch

Watched: `video/out/qu-004-reel.mp4` (28.0 s, 1080x1920), sound off first. Evidence in `viewer/`:
contact sheets `sheet-001..003.png` (2 fps), hook frames `hook-0.0/0.5/1.0/1.5/3.0.png`, `full-09.0.png`,
past reels `past-qu-00N-sheet-*.png`, and `compare-first-last.png` (frame 0 and last frame of qu-001..004).

> These scores are predictions from simulated viewers, not data. No analyst "Panel calibration" note
> exists yet (`analytics/` is empty), so they are uncalibrated.

### Stats (`viewer/stats.json`)
| check | value | playbook limit (reels) | |
|---|---|---|---|
| first motion | 0.0 s (but frame 0 is an empty navy grid) | ≤ 0.5 s | pass on paper |
| longest static (render) | 4.2 s @ 0:19.4 (s4); also 3.4 s @ 0:06.2 (s2), 2.8 s @ 0:24.8 (end) | ≤ 2.5 s | FAIL |
| still overall | 47% of runtime (moving 53%) | | |
| longest gap between events | 5 s @ 0:05 (s2) and 0:19 (s4) | ≤ 3 s | FAIL |
| events per minute | 45 | ≥ 30 | pass |
| same component in a row | 3 (FlowGraph x3) | ≤ 2 | FAIL |
| pattern interrupt | none; three 7 s cards with the same layout | every 5-8 s | FAIL |
| words on screen | 158; s2 7.1 words/s, s3 6.1, s4 6.0 | | far above phone reading speed |
| voice | none (0/5 scenes narrated); soft "drift" bed at -11 dB | | muted on IG anyway |

No `creative.md`, so no recorded exception for any of these.

What the reel is, frame by frame: blank navy grid (0.0 s) → "THREE CARDS. SCREENSHOT THEM. / 15 AI/LLM terms /
for data engineers" (0.5-2.9 s) → blank flash → three identical cards ("Talking to the model", "Finding the right
data", "Making answers reliable"), each a header, a 3-line small-text list (items 1-3 / 6-8 / 11-13), and five
boxes appearing one by one in a zig-zag; definitions 4-5 live inside the boxes in small mono text → end card
"RAG answers depend on what you retrieve. @queryunstuck / SAVE THIS FOR YOUR NEXT INTERVIEW" held 4 s.

### Fresher (0 yrs)
- **First 1.5 s:** frame 0 is an empty navy grid with a watermark; by 0.5 s "15 AI/LLM terms for data
  engineers" fades in. **Stops: yes, barely.** "AI terms I'll get asked" is the exact thing I'm anxious
  about, and "screenshot them" promises a cheat sheet. It is a plain title card, though: nothing is
  happening, so I stop for the promise, not because anything grabbed me.
- **Boredom map:**
  - `00:00 s1-title: blank frame, nothing to read for half a second.`
  - `00:03 s1→s2: screen flashes empty again before card 1.`
  - `00:05 s2-model: header lines are small grey text and the five words arrive at 7 words/s; I can't read them before the boxes start popping in.`
  - `00:06 s2-model: definitions 1-3 are in the header, 4-5 are inside the boxes in tiny code font; where am I supposed to look?`
  - `00:06-00:09 s2-model: 3.4 s with nothing moving while I try to read, and the bottom quarter of the screen is empty.`
  - `00:10 s3-data: second card, same layout; "Cosine similarity" floats at the bottom, not connected to anything.`
  - `00:17 s4-reliable: third card in a row that looks the same.`
  - `00:19-00:23 s4-reliable: 4.2 s fully still.`
  - `00:24-00:28 s5-end: same end card I've seen on this account before; I've already decided to save or not.`
- **Hooked moments:** 0:11-0:16 the yellow dots running Chunking → Embedding → Vector index → ANN search; that is
  the only bit that teaches me how pieces connect. 0:18 the red "Hallucination" and green "Guardrails" boxes are
  the only colour change in the reel.
- **After:** finish **yes** (it's 28 s and I want the list). Save **yes** (that's the whole point). Share **no**
  (nothing to send a friend except a glossary). Follow **no** (nothing here I couldn't get from any "AI terms" post).
- **Scores:** hook 6, pacing 4, novelty 3, clarity 5, payoff 5, shareability 5, overall 5.

### Working DE (3-5 yrs)
- **First 1.5 s:** blank, then "15 AI/LLM terms". **Stops: no.** A glossary of terms I already use. Nothing says
  there's a gotcha or something wrong I might be doing.
- **Boredom map:**
  - `00:01 s1-title: "15 terms" = a glossary. Swipe.`
  - (if held by autoplay) `00:05 s2-model: "Token: a chunk of text the model reads". I know.`
  - `00:08 s2-model: the one gotcha ("Temperature: 0 can still vary") is buried in tiny mono text inside a box, never highlighted.`
  - `00:10 s3-data: the diagram is a straight chain I've drawn on whiteboards a dozen times.`
  - `00:17 s4-reliable: boxes with no edges arranged in a zig-zag; it looks like a diagram but says nothing.`
- **Hooked moments:** none at speed. "Context window: output included" and "temperature 0 can still vary" are real
  gotchas, but they are presented as list items, not as the point.
- **After:** finish **no** (gone by 0:02). Save **no**. Share **no**. Follow **no**.
- **Scores:** hook 3, pacing 4, novelty 1, clarity 6, payoff 2, shareability 1, overall 3.

### Switcher (analyst → DE/AI)
- **First 1.5 s:** blank, then the title. **Stops: yes, weakly.** I'm moving into AI work and want this vocabulary.
  But it looks like every other "N terms" post, and I can tell it's going to be a wall of text.
- **Boredom map:**
  - `00:00 s1-title: blank frame.`
  - `00:05 s2-model: 50 words in 7 s. Too much text to read at this speed; I tap to pause or I give up.`
  - `00:07 s2-model: the boxes repeat the header words without adding anything (Token / Context window / Prompt with no definitions under them).`
  - `00:13 s3-data: "Cosine similarity" is item 8 in the list but sits disconnected at the bottom of the chain, below ANN search; the order doesn't match.`
  - `00:17 s4-reliable: third identical card. I save the post here and swipe.`
  - `00:19-00:23 s4-reliable: 4.2 s fully still (I'm already gone).`
- **Hooked moments:** 0:11-0:16 the dots flowing through the retrieval chain; I want the whole reel to be that.
- **After:** finish **no** (saves at ~0:17, leaves). Save **yes** (to read later, which is really a carousel use).
  Share **no**. Follow **maybe/no**.
- **Scores:** hook 5, pacing 4, novelty 3, clarity 4, payoff 5, shareability 3, overall 4.

### Compared with our earlier reels (qu-001, qu-002, qu-003)
No earlier `viewer.md` exists; compared directly against `video/out/qu-00{1,2,3}-reel.mp4`.
- **Same first frame, all four.** Frame 0 of qu-001, qu-002, qu-003 and qu-004 is the same empty navy grid with
  the watermark (`compare-first-last.png`). In the feed, before anything animates, all four look identical and
  empty.
- **Same last frame, all four.** Same EndCard: centred white takeaway, yellow `@queryunstuck`, tagline, and the
  same yellow pill "SAVE THIS FOR YOUR NEXT INTERVIEW".
- **Same skeleton.** Centred bold title with yellow underline → 3-4 sections, each a white header plus a grey
  subtitle line at the top and dark rounded boxes below → end card. qu-003 and qu-004 are back-to-back reel-lists
  with the same beat: title, three grouped lists revealed item by item, end card.
- **Same look.** Navy gradient, faint grid, white/yellow/grey type, dark-navy rounded boxes. Only the content in
  the boxes changes. The motion is the same too: fade or slide in, hold.
- **Weaker hook than before.** qu-001 ("You write SELECT first.") and qu-003 ("Parquet is a file format. Iceberg
  is not.") opened on a contradiction; qu-002 ("Slow JOIN or GROUP BY?") on a question. qu-004 opens on a plain
  title card, which the playbook bans.

Repetition counts as boredom: this fails the "nothing feels like a repeat of our last 3 pieces" bar.

### Top 5 fixes
| fix | where | why it loses viewers | owner |
|---|---|---|---|
| Replace the title card with a moving, concrete hook, and make frame 0 non-empty (it's also the cover). Use a gotcha that's already fact-checked as the contradiction, e.g. "Temperature 0 can still give different answers." or "Your context window counts the output too.", then "+13 more you'll get asked". | s1, 0:00-0:03 | Frame 0 is blank in all four reels; a plain "15 terms" title tells the Working DE it's a glossary, so they swipe at 0:01. Every hook score is below 7. | scriptwriter (lines), visual-director (frame 0 / entry animation) |
| Change the structure from three identical 7 s cards to one request flowing through the stack: prompt → tokens → context window → chunk → embed → vector index → ANN → retrieve → generate → eval/guardrail catches a hallucination. Each term lights up as the request passes it; finish on the full cheat-sheet as a still for the screenshot. | s2-s4 | Three cards that look the same make 0:17 a swipe point. The only hooked moment (0:11-0:16) is the one time something flows; build the whole reel from that. | creative-director |
| One term on screen at a time, big, with its definition directly under it (~1.5 s each); move all 15 definitions into one consistent place; use the empty bottom quarter. | s2-s4 | 6-7 words/s is unreadable on a phone. Definitions 1-3 sit in the header and 4-5 in tiny mono text inside boxes, so the eye doesn't know where to look. | visual-director |
| Kill the still holds: animate during reading (highlight sweep, tick per item, counter "6/15"); no FlowGraph without edges; break the 3x FlowGraph run with a different component; cut the end-card hold to ≤ 2.5 s or loop back to the hook. | 0:06.2 (3.4 s), 0:19.4 (4.2 s), 0:24.8 (2.8 s) | Pacing limits fail (longest static 4.2 s vs 2.5 s; 3 same components in a row vs 2). Edge-less boxes in a zig-zag look like a diagram but mean nothing. | visual-director; animator for a counter/progress capability and a "pause and guess" freeze |
| Give the series its own opening beat and a different end card from the explainer reels (a "N Must-Know" badge plus the counter), and make the cover read as a cheat sheet, not a blank grid. | s1 badge, s5 end card, cover | All four reels share the first frame, the end card and the CTA word for word, so returning viewers can't tell a new post from an old one. | packaging-designer (cover/badge), creative-director (series beat) |

Not a top-5 but noted: the "drift" bed at -11 dB is soft and drumless. That's fine muted, but with sound on
there is no lift at the card changes (composer, after the structure changes).

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | overall | stops at 1.5 s | finishes |
|---|---|---|---|---|---|---|---|---|---|
| Fresher | 6 | 4 | 3 | 5 | 5 | 5 | 5 | yes | yes |
| Working DE | 3 | 4 | 1 | 6 | 2 | 1 | 3 | no | no |
| Switcher | 5 | 4 | 3 | 4 | 5 | 3 | 4 | yes (weak) | no |
| **mean** | **4.7** | **4.0** | **2.3** | **5.0** | **4.0** | **3.0** | **4.0** | 2/3 | 1/3 |

Why it fails: every hook score is below 7, mean overall is 4.0 (needs 7.0), only 1/3 would finish, four pacing
limits fail with no `creative.md` exception, and the first frame, structure and end card repeat qu-001 to qu-003.

VIEWER: FAIL

## Final watch v3 (2026-12-27T02:19:12+05:30)
File: `video/out/qu-004-reel-v3.mp4` (72.7 s, md5 c12f093f…), cover `qu-004-cover-v2.jpg`. Judged from frames at 2 fps
plus full-size stills, sound off. Scores are predictions from three simulated viewers, not data; no calibration note exists yet.

### Stats
- First motion 0.2 s. Something moves in only 62% of the runtime (qu-002: 89%, qu-003: 86%).
- Longest hold: 2.4 s by the studio script (0:04.0), but freezedetect finds **14 holds of 1.8-2.8 s** (n=0.001), one after nearly every term, and up to 3.5 s when faint pulses are ignored (0:54.5).
- 57 sound cues/min, but the longest cue gap is **4.0 s** (0:14.5) and 10 gaps are over the 3 s limit. No exception in `creative.md`.
- The same map diagram fills 43 of 72 s (0:06.5-0:26.3 and 0:42.5-0:65.5); the second run is **23 s** in one scene.

### Owner's complaints, checked
- **Too fast to read:** fixed. One large term with its definition for ~4 s is easy to read.
- **Nothing happens:** now the main problem. Each term moves for ~1 s, then freezes for ~2.5 s, 14 times.
- **Repeated animation:** two cases. At **0:38.0-0:38.5** the empty Prompt box flashes back and the blue tokens fall into the context window a second time (they already did at 0:35). From 0:40.8 the answer keeps flipping between the same two sentences.
- **Unclear opening:** better. "A bot answers questions from your docs" states the problem, but on an empty card that holds still for 2.4 s.

### Fresher
- **First 1.5 s:** stops: yes. "Temperature 0 can still give different answers" is a clear interview gotcha.
- **Boredom map:** 0:09 s2: the picture has stopped and 14 terms remain. 0:43 s6: the bot answered "5 business days" a second ago, now it says "Within 30 days"; nothing explains the change. 0:47 s6: leaves.
- **Hooked:** 0:31 text breaking into tokens; 0:35 tokens filling the window.
- **After:** finish no, save yes, share no, follow maybe.

### Working DE
- **First 1.5 s:** stops: no. Both answers say 5 business days, so the "different answers" are just rewording.
- **Boredom map:** 0:04 s1b: "Follow one question… one AI term at a time" announces a glossary; gone. 0:20 s3: the one useful line, "Same embedding model as the docs", is tiny and wedged between boxes.
- **Hooked:** 0:36 "A longer prompt leaves less room to answer".
- **After:** finish no, save no, share no, follow no.

### Switcher
- **First 1.5 s:** stops: yes, for "15 AI terms".
- **Boredom map:** 0:14 s2: third freeze on the same map; saves it and scrolls at about 0:20. 0:50-0:65 s6: labels pile up around the answer, nothing is removed.
- **Hooked:** 0:19 their question entering the map; 0:52 the eval failing with "got 30 days".
- **After:** finish no, save yes, share maybe, follow maybe.

### Repetition
Far better than the old three-card version. Remaining overlap: the "THE PROBLEM" card is qu-003's "THE QUESTION" card, at the same second, and both reels share badge and closing sheet. The cover breaks badly ("Temperature / 0, two / answers") and its inset is the reel's opening frame, which is what the owner disliked about qu-001's cover.

### Top 5 fixes
| fix | where | why it loses viewers | owner |
|---|---|---|---|
| Remove the replay at the s4→s5 cut: s5 must start with the context window already full and no Prompt box | 0:38.0-0:38.5 | A visible glitch and exactly the repeated animation the owner reported | animator |
| Cut to ~50 s: trim each term's freeze to ~1 s after its note appears (about 3 s per term, not 4) and the setup card to ~2.5 s | s1b-s3, s6 | 14 freezes in a row teach the viewer to leave; no persona finishes 72 s | visual-director |
| Break up the 23 s map: zoom to the part being explained and show it doing something (guardrail catching the bad answer, eval row pass/fail, tool call going out and back). Clear old labels as you go | s6 0:42.5-0:65.5 | One crowded picture for a third of the reel; "check out" covers the Answer box; "not in the retrieved chunk" and "expected 5 business days" are too small for a phone | visual-director, animator |
| Bridge to the bad answer ("Another run: Within 30 days") and strike it out when the guardrail appears, not 2.5 s before | s6 0:42.5-0:48 | The bot was right one second earlier, and the check arrives after the answer is already crossed out | scriptwriter, visual-director |
| Strengthen the opening: put the problem line on a live chat picture in place of the empty card, and highlight the words that differ between runs. On the cover keep "Temperature 0," on one line and use a non-opening picture | s1-s1b 0:00-0:06.5, cover | The two answers look the same at a glance, so the hook seems overstated to the Working DE | creative-director, packaging-designer |

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | overall | stops at 1.5 s | finishes |
|---|---|---|---|---|---|---|---|---|---|
| Fresher | 7 | 5 | 6 | 7 | 7 | 6 | 6 | yes | no |
| Working DE | 6 | 3 | 4 | 6 | 3 | 2 | 4 | no | no |
| Switcher | 7 | 4 | 6 | 6 | 7 | 6 | 6 | yes | no |
| **mean** | **6.7** | **4.0** | **5.3** | **6.3** | **5.7** | **4.7** | **5.3** | 2/3 | 0/3 |

Fails on: Working DE hook 6 (needs 7), mean overall 5.3 (needs 7.0), 0/3 finishing, cue gaps up to 4.0 s. Up from 4.0 overall on the original render.

VIEWER: FAIL

## Final watch v3, re-render (2026-12-27T02:30:23+05:30)
File: `video/out/qu-004-reel-v3.mp4` (57.6 s, md5 01b40f2e…), cover `qu-004-cover-v2.jpg`. Judged from frames at 2 fps plus close-ups, sound off. Scores are predictions from three simulated viewers, not data; no calibration note exists yet.

### Stats
- First motion 0.2 s. Longest fully static stretch by the studio script 1.2 s (passes); something moves in 72% of the runtime (was 62%).
- freezedetect still finds 9 near-identical holds of 1.8-2.0 s (was 14, up to 2.8 s).
- 68 sound cues/min. Longest cue gap 3.2 s at 0:48.2, just over the 3 s limit; no exception in `creative.md`.
- The map fills 34 of 57 s, 18.4 s of it in one scene.

### What changed for a viewer
- 0:29: the prompt and token replay is gone.
- 15 s shorter; about 3 s per term, still readable.
- The empty problem card is gone; its line now sits in the hook.
- The late map dims everything except the part being explained, "another run" explains the 30-day answer, and the strike-out now comes with the guardrail.

### Fresher
- **First 1.5 s:** stops: yes. A clear "wait, what?" about temperature 0.
- **Boredom map:** 0:02-0:04 s1: nothing new for 2 s. 0:06-0:19 s2-s3: light a box, wait, light a box, wait. 0:36 s6: "screen retrieved text for injections" has nothing to do with the crossed-out 30 days. 0:45 s6: leaves after RAG.
- **Hooked:** 0:23.5-0:27 text breaking into tokens and filling the window; 0:39.5 the eval failing.
- **After:** finish no, save yes, share no, follow maybe.

### Working DE
- **First 1.5 s:** stops: no. Both answers say 5 business days, so the ≠ looks like a trick.
- **Boredom map:** 0:04.5 s2: "Chunking: split docs". Gone.
- **Hooked:** 0:27 "A longer prompt leaves less room to answer", if still here.
- **After:** finish no, save no, share no, follow no.

### Switcher
- **First 1.5 s:** stops: yes, for the 15 terms.
- **Boredom map:** 0:10-0:19: same map, same rhythm. 0:45.3-0:48.3 s6: "Tool calling" is the topic, yet its box is dim while Model is bright.
- **Hooked:** 0:14 the question entering the map; 0:29-0:33 the hook answered; 0:42 RAG framed as one box.
- **After:** finish yes (for the two sheets), save yes, share maybe, follow maybe.

### Repetition
Distinct enough from qu-003 now. Cover (re-exported 02:30, md5 946dd586…): "Temperature 0 can still vary" fits and is honest about the claim; ready to post. The line break leaves "0" on the second line, and the inset shows the dial but not the two differing answers, so it is clean rather than catchy.

### Fixes that would change the verdict
Four conditions fail: the Working DE's hook (6, needs 7), the mean overall (6.0, needs 7.0), finishing (1/3, needs 2/3) and one cue gap (3.2 s, needs ≤ 3).
| fix | where | why it loses viewers | owner |
|---|---|---|---|
| Make the hook difference matter. Use the reel's own second case: one run says 5 business days, another says 30 days, marked illustrative. If that can't be claimed at temperature 0, highlight exactly which words changed. Fact-checker decides | s1 0:00-0:04 | Two sentences with the same meaning do not prove "different answers" | creative-director, scriptwriter, fact-checker |
| Show terms 1-5 working instead of lighting boxes: a doc visibly splitting, chunks landing near each other, the question dot finding its nearest neighbour | s2-s3 0:04-0:19.8 | 15 s of light a box and wait is where most viewers go. The token scene shows how much better doing it looks | visual-director, animator |
| Shorten s6 to about 13 s by giving Tool calling and Fine-tuning ~2 s each (or one shared beat), which also closes the 3.2 s gap | s6 0:45-0:51.4 | Two terms marked "Not in this request" arrive after the RAG payoff; the Fresher leaves here | creative-director, visual-director |

### Polish
| fix | where | owner |
|---|---|---|
| Show the two differing answers in the cover inset, and keep "Temperature 0" on one line at a smaller size | cover | packaging-designer |
| Light the Tool calling box during its own beat | s6 0:45.3-0:48.3 | animator |
| Use a guardrail example that matches the picture (checking the answer against the chunk), if sourced | s6 0:36 | scriptwriter, fact-checker |
| Enlarge "Same embedding model as the docs" and "expected 5 business days"; stop the question chip covering Embedding and Question | s3 0:13.5, s6 0:39.5 | animator |

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | overall | stops at 1.5 s | finishes |
|---|---|---|---|---|---|---|---|---|---|
| Fresher | 7 | 5 | 6 | 7 | 7 | 6 | 6 | yes | no |
| Working DE | 6 | 5 | 4 | 7 | 4 | 3 | 5 | no | no |
| Switcher | 7 | 6 | 6 | 7 | 7 | 7 | 7 | yes | yes |
| **mean** | **6.7** | **5.3** | **5.3** | **7.0** | **6.0** | **5.3** | **6.0** | 2/3 | 1/3 |

Up from 5.3. The bugs are fixed; what is left is structural: the hook example and the first 15 s of the map.

VIEWER: FAIL

## Concept screen — v4 angles (2026-12-27T03:06:23+05:30)

Judged from words only (status `storyboarded`, but the creative-director has reset to a fresh v4
concept; there is nothing new to watch). Three angles from `creative.md` v4: A "Debug this — the bot
said 30 days, the docs say 5", B "Guess the output — this vector search returns the worst match",
C "What happens when… you added more context, the answer got cut off". Scores are the ceiling a
well-made version could reach, not a prediction of this cut.

> These scores are predictions from simulated viewers, not data. No analyst "Panel calibration" note
> exists yet (`analytics/` is empty), so they are uncalibrated.

### What each persona expects, and whether the first line + first frame stops them

**Angle A — "The bot said 30 days. The docs say 5."**
- **Fresher — stops: yes.** Two numbers that plainly disagree, no vocabulary needed. Expects to learn
  *why* a RAG bot gives a wrong answer — a real interview story ("the retrieval was wrong, not the
  model"). This is the "what will they ask me" they want. Ceiling **8.5**: concrete, saveable, teaches
  RAG/chunking as a narrative instead of a glossary. Short of 9 only because the full vocabulary (6
  terms) still has to land in ~30 s.
- **Working DE — stops: yes.** A debug puzzle with a clear wrong output. Expects the usual "it
  hallucinated"; the twist — the 30 was *retrieved*, a chunking bug in data prep — is non-obvious and
  useful tomorrow ("check the chunk before you blame the model"). Ceiling **8**: capped because some
  DEs already split on structure and a 5-line sample can look rigged; strong but not a forward-to-a-
  teammate 9 for them.
- **Switcher — stops: yes.** Data-prep cause, SQL-adjacent, squarely in their analyst→DE transition.
  The cut line falling between a heading and its rule is a memorable, save-worthy picture. Ceiling
  **9**: a mystery they can follow, a cause they'd revisit, a quotable line.

**Angle B — "Asked about refunds. Got parking. No error."**
- **Fresher — stops: yes (weakly).** The line is funny and concrete, but the payoff (cosine
  similarity vs distance, ASC vs DESC) needs vectors explained before the bug makes sense. Ceiling
  **7**: they'll watch, may not feel smarter for an interview.
- **Working DE — stops: yes, briefly.** "Returns the worst match, no error" is a real gotcha, but
  many will spot the missing `DESC` in two seconds and the mystery collapses. Ceiling **7.5**.
- **Switcher — stops: yes.** `ORDER BY … LIMIT 1` is their home turf and "got parking" is catchy;
  vectors are the new part. Ceiling **8**.
- Cross-cutting risk: the SQL is engine-specific (DuckDB functions) so it must be named — this is a
  general-concept piece, and that weakens reach. It is also the *third* guess/predict piece in four
  reels (qu-001, qu-002), which the panel counts as repetition.

**Angle C — "More context. Half an answer."**
- **Fresher — stops: maybe.** Abstract; a bar filling up is less visceral than two numbers fighting.
  Ceiling **7**.
- **Working DE — stops: no.** "Send less text" is an unsurprising payoff they already know. Ceiling
  **6.5**.
- **Switcher — stops: maybe.** Context window is a useful concept, but the picture is a bar again.
  Ceiling **7**.
- Cross-cutting risk: the token/context-window bar is the exact scene from the failed v3 cut, so it
  reads as an edit of the reel that just failed. And the hook has a live research gap — we have no
  source for *what* happens at the limit (rejected vs truncated, varies by provider) — so the hook
  risks promising something the video can't honestly deliver.

### Ceiling table
| angle | Fresher | Working DE | Switcher | mean | stops | risk |
|---|---|---|---|---|---|---|
| **A** Debug: 30 vs 5 | 8.5 | 8 | 9 | **8.5** | 3/3 | sample looks rigged; extra terms creep back; slow start reading policy; a DE who already splits on headings |
| B Guess: worst match | 7 | 7.5 | 8 | **7.5** | 3/3 | engine-specific SQL must be named; DE spots missing `DESC` fast; third guess piece in four reels |
| C More context, half answer | 7 | 6.5 | 7 | **6.8** | 1-2/3 | repeats the failed v3 token-bar scene; "send less text" unsurprising; unsourced hook (what happens at the limit) risks over-promising |

### Winner: Angle A (mean ceiling 8.5, 3/3 stop)
It is the only angle with a mystery all three viewers can follow with no prior vocabulary, the cause
is a data-preparation bug (this channel's actual subject), and the two numbers (30 vs 5) genuinely
disagree — which fixes the broken v2/v3 hook where the two answers meant the same thing. It also
shows terms *working* in a story, which every failed-watch note asked for.

### What would raise Angle A toward 9
- **Kill the "rigged" doubt on screen.** Show the real pieces and their scores from one embedding
  model, labelled "one embedding model, not a rule" (the test in creative.md already ran: bad cut
  ranks the 30-day piece first, heading cut ranks the right piece first). This converts the Working
  DE's 8 toward 9 — they distrust a toy example, not a measured one.
- **Make the cut line falling the single signature picture.** One beat: the heading and its rule
  split into different pieces, "processed within 30 days. / Card refunds:" alone on screen. One
  memorable frame is the share moment.
- **Hold the term count down.** Name only the terms the story needs (RAG, chunking, embedding, cosine
  similarity, prompt, evals) and never relapse into a 15-term tour; the 15 live in the carousel and
  caption. Six terms inside a story is the Fresher's path from 8.5 to 9.

### Road to 9
| idea | what the viewer sees | which persona and score it lifts, from → to | effort | what it risks |
|---|---|---|---|---|
| Put the real embedding scores on screen (one model, labelled) | the 30-day piece ranked above the right piece with numeric scores, then the ranking flipping after the cut moves | Working DE 8 → 9; Switcher 9 holds | edit (data already measured) | over-trusting one model; mitigated by the "one model, not a rule" label |
| A guess-before-reveal beat | "Which piece did the search hand the bot? 3 s" freeze over the two candidate pieces before the 30-day piece lifts out | Fresher 8.5 → 9; Working DE 8 → 8.5 | new component beat (ChunkCutter + a GuessTimer overlay) | adds ~3 s; must not re-use the guess angle as the whole frame (B's problem) |
| One quotable closing line held as the end frame | "Check the chunk before you blame the model." stamped on the moved-cut picture | all three; shareability across the board | edit | none if it stays on the final sheet |

An 8.5 cut is reachable here; a 9 depends on the embedding scores landing as proof, not decoration.

CONCEPT: PASS

## Final watch v4 — Angle A re-watch (2026-12-27T04:09:41+05:30)

Re-watch of the v4 "Debug this" cut, the first render of the angle that passed the concept screen
(CONCEPT: PASS, Angle A). This replaces the 15-term glossary that FAILed three prior watches, so
the body, structure and hook are new — the prior blockers are checked against a fresh cut, not an edit.

Files: render `video/out/qu-004-reel-v4.mp4` (3,632,088 bytes, mtime 2026-12-27T03:57:43, 35.0 s,
1080×1920, H.264+AAC), cover `video/out/qu-004-cover-v4.jpg` (216,584 bytes, mtime 2026-12-27T03:57:49).
md5 could not be computed (hashing blocked in this sandbox); fingerprinted by size+mtime instead.
Judged from contact sheets `viewer/sheet-001..003.png` (2 fps), full-size scene frames
`viewer/big-{hook,s2,s3lift,s4,s5,s5end,s6,s7}.jpg`, cover at phone width, and `viewer/carousel-mont.jpg`.
Sound off (`voice: NONE`, `music.bed: pulse`); narration written for 7/7 scenes but not recorded, so
judged as a muted reel. **These scores are predictions from simulated viewers, not data.**

Calibration (analytics/weekly-2026-52.md, n=1): the panel was *far too kind* on stopping power
(70.5% of real qu-001 views skipped in 3 s). Hooks scored harshly here; a 7+ needs a first frame
understood in under a second without reading two lines.

### Previous blockers (v3 FAIL, mean 6.0) — status in v4
- **Hook contradiction was fake (both answers meant "5 business days").** FIXED. Cover and s1 now show
  "30 days" vs "5 business days" — two numbers that genuinely disagree. The ≠ is real, not a trick.
- **15 s of "light a box and wait"; terms not shown working.** FIXED. s3 ChunkCutter splits a real doc
  and lifts the broken piece; s4 ranks the pieces; s5 re-ranks and flips the answer. Terms now act.
- **Off-path terms (Tool calling, Fine-tuning) after the payoff; Fresher left at s6.** FIXED. Only 6
  terms are named on screen; all 15 live in the carousel and caption.

### Stats
- 35.0 s, 7 scenes, 6 component kinds, max same-component-in-a-row 1. 144 words on screen.
- First motion 0.2 s. Moving 66% of runtime. Longest static 2.2 s (s3-cut 0:12.6, s1 0:01.6) — within
  the 2.5 s reel cap. Events 60/min (≥30 ok). Longest event gap 2.8 s (≤3 ok). All §1 limits pass.

### Cover
- **Fresher — tap: yes.** "DEBUG THIS" badge + "Bot said 30 days. Docs say 5." reads as a puzzle, no jargon.
- **Working DE — tap: yes.** A debug ticket with a concrete wrong output; wants the cause.
- **Switcher — tap: yes.** Refund policy, two numbers, approachable; the Comparison cards preview the story.
- 3/3 tap. Clean focal point, big accented numbers, legible at phone width, nothing clipped.

### Fresher
- **First 1.5 s:** stops: yes. Two disagreeing numbers + "DEBUG THIS" land in under a second.
- **First 3 s:** "A RAG bot answered 30 days, the docs say 5 — we're about to debug why." Clear problem.
- **Boredom map:** 0:12.6 s3 2.2 s static while reading the policy doc. 0:18-0:24 s4: the densest scene —
  guess chips up top, a small ranking table bottom-left, a "PROMPT GETS" tile on the right; a lot to parse,
  and the red ✗ sitting on the "Broken piece" chip reads as "wrong pick" when that piece is in fact the one
  that won. Mild confusion, not a swipe.
- **Hooked:** 0:05 "It didn't invent it. It retrieved it." (the twist); 0:13 the cut falling between a
  heading and its rule; 0:28 the answer flipping 30→5 in green; 0:33 "Check the chunk before you blame the model."
- **After:** finish yes (story pulls through), save yes (interview story), share maybe, follow maybe.

### Working DE
- **First 1.5 s:** stops: yes. The fake-contradiction problem from v3 is gone; 30 vs 5 is a real bug worth a look.
- **First 3 s:** "RAG returned the wrong refund window — bet it's retrieval, not the model." Correct read.
- **Boredom map:** 0:04 s2 "Chunking: split docs into retrievable pieces" is familiar; stays for the cause.
  0:18-0:24 s4: knows cosine ranking already; the only new bit is that the bad chunk out-ranks the good one,
  and a 5-line sample can look rigged. 0:16 s5: the still shows "BOT ANSWERS 30 days" in red beside the green
  "5 business days" fix for a beat before it flips — momentarily contradictory.
- **Hooked:** 0:05 "retrieved, not invented" reframes a bug they'd have blamed on the model; 0:30 the eval
  that fails if the answer drifts again — usable tomorrow.
- **After:** finish yes (the twist + eval lock is a sharper mental model), save yes, share maybe, follow maybe.

### Switcher
- **First 1.5 s:** stops: yes. Data-prep bug, SQL-adjacent, their transition lane.
- **First 3 s:** "A retrieval/data-prep bug made the bot wrong — I want the why." Clear.
- **Boredom map:** 0:18-0:24 s4: two separated zones to read in 6 s; slows them but they stay for the reveal.
- **Hooked:** 0:13 the signature cut line splitting a heading from its rule; 0:28 the re-rank fixing the answer;
  the carousel's 15-term cheat-sheet is a save.
- **After:** finish yes, save yes (carousel), share maybe, follow maybe.

### §7 checklist
- First 3 s make the subject clear — **ok** (cover + s1: 30 vs 5, "DEBUG THIS").
- No animation/flow plays twice unless new — **ok** (each scene a distinct beat).
- No scene where nothing happens — **ok** (motion in every scene).
- New text readable once while following motion — **ok** (scenes 4-6 s; s4 is the fullest, borderline but legible).
- Table/diagram holds ≥1.5 s after complete — **ok** (ChunkCutter, RowHighlight, eval row hold).
- Readable on phone, nothing clipped/overlapping — **ok, with a note:** s4 is dense and the red ✗ overlaps the
  "Broken piece" chip edge; legible but confusing (Polish, not a must-fail).
- Cover designed, one line + focal point — **ok** (strong).
- General-concept avoids tool/engine names — **ok** (RAG/chunking/cosine/evals are concepts; "refund-policy.md"
  is sample data).
- No §7 "must" item is not-ok.

### Repetition vs qu-001/002/003/005
Distinct. Angle B (guess-the-output) was rejected at concept for being the third guess piece; this debug-story
structure, the ChunkCutter signature, and the one-question narrative are new to the channel. The EndCard
"Save this for your next interview" + handle is a deliberate series signature, not a repeat of the body.

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | visual | catchiness | overall | stops 1.5s | finishes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Fresher | 8 | 7 | 7 | 7 | 8 | 7 | 8 | 8 | 7.5 | yes | yes |
| Working DE | 7 | 7 | 7 | 7 | 7 | 6 | 7 | 7 | 7.0 | yes | yes |
| Switcher | 8 | 7 | 8 | 7 | 8 | 8 | 8 | 8 | 8.0 | yes | yes |
| **mean** | **7.7** | **7.0** | **7.3** | **7.0** | **7.7** | **7.0** | **7.7** | **7.7** | **7.5** | 3/3 | 3/3 |

Up from 6.0. The angle, the real contradiction, and showing terms *work* clear every gate. It passes the
floor but sits below the 8.5 target: s4 is a reading bump, and with no voice the text load is moderate-heavy.

### Gate table
| gate | needed | got |
|---|---|---|
| every hook ≥ 7 | yes | 7 / 7 / 8 — ok |
| ≥2 stop in 1.5 s | 2/3 | 3/3 — ok |
| mean overall ≥ 7.0 | 7.0 | 7.5 — ok |
| ≥2 would finish | 2/3 | 3/3 — ok |
| mean visual ≥ 7.0 | 7.0 | 7.7 — ok |
| mean catchiness ≥ 7.0 | 7.0 | 7.7 — ok |
| cover tapped by ≥2 | 2/3 | 3/3 — ok |
| no §7 "must" not-ok | — | ok |
| pacing limits | all | all pass |
| not a repeat of last 3 | — | ok |

### Blockers
None — every gate passes.

### Polish (optional, lifts toward 8.5; never causes FAIL)
| fix | where | why it loses viewers | owner | score it lifts |
|---|---|---|---|---|
| Change the s4 guess stamp: mark the "Broken piece" chip with a red "#1 — wrong on purpose" tag, not a bare ✗ | s4 ~0:21 | a red ✗ on the piece that actually won reads as "wrong answer, don't pick it" and muddles the reveal | visual-director | Fresher clarity 7→8, overall 7.5→8 |
| Tighten s4 to one zone: put the three ranked pieces and their rank badges in one column, drop the top guess chips OR the bottom table so the eye reads one thing | s4 0:18-0:24 | two separated zones in 6 s is the scene everyone slows on | visual-director | Working DE clarity 7→8 |
| Hold the s5 tile on "30 days" red only until the strike, then flip to green; don't show red "30 days" beside the green fixed line | s5 ~0:16 | the transition still reads as self-contradictory for a beat | animator | Working DE clarity 7→8 |
| Enlarge the s4 ranking-table rows (chunk content + #1/#2/#3) ~15% | s4 bottom-left | small at phone size for the scene that carries the "why 30 won" proof | visual-director | Switcher clarity 7→8 |

### Keep
- The cover and s1: real 30-vs-5 contradiction, instant read, honest. Do not soften.
- s2 "It didn't invent it. It retrieved it." — the twist that reframes the whole bug.
- s3 ChunkCutter signature: the cut falling between a heading and its rule is the share-frame.
- s5 answer flipping 30→5 in green, and the s7 line "Check the chunk before you blame the model."
- The carousel: 6 terms in the reel, all 15 in the carousel — focused reel, save-worthy grid.

### Road to 9
| idea | what the viewer sees | which persona and score it lifts, from → to | effort | what it risks |
|---|---|---|---|---|
| Rebuild s4 as one clean ranked column with the two scores on screen (one model, labelled) | three pieces stacked, cosine scores tick up, the broken piece lifts into the prompt — all in one eye-line | Working DE overall 7→8, Switcher 8→9 | new component beat | re-trusting one model; the "not a rule" label already guards it |
| Record the narration | the reel plays with a voice, halving the muted reading load | Fresher 7.5→8.5, Working DE 7→8 | edit (voice track) | none; IG still works muted |
| Add a 3 s loop back to the hook on the end frame | the 30→5 flip glimpsed again under "Check the chunk…" so a re-watch starts the loop | all; shareability +1 | edit | none if it stays on the final sheet |

An 8.5 is reachable: fix s4's single confusing scene and add voice, and the mean clears target. A 9 needs the
s4 ranking to land as proof, not decoration.

VIEWER: PASS

## Final watch v5 — Angle A re-watch, s4/s5/s8 polish (2026-12-27T04:48:43+05:30)

Re-watch of the v5 cut. v5 is v4 with the three "Road to 9" ideas applied by the visual-director:
s4-rank rebuilt as one ranked table with the two cosine scores on screen (0.917 broken piece vs
0.886 correct piece, labelled "one model"), s5-fix tile flipping to green only when the strike lands
(no red/green co-existence), and a new 3 s s8-callback that replays the 30→5 fix so the IG autoplay
loop restarts on the opening contradiction. No on-screen fact changed; the passed v4 beats stand.

Files: render `video/out/qu-004-reel-v5.mp4` (3,826,111 bytes, mtime 2026-12-27T04:39:17, 38.0 s,
1080×1920 H.264+AAC), cover `video/out/qu-004-cover-v5.jpg` (216,584 bytes, mtime 2026-12-27T04:39:23;
byte-size identical to cover-v4 — the strong 3/3 Angle A cover is reused). md5 could not be computed
(hashing blocked in this sandbox: `md5`/`openssl dgst` both refused); fingerprinted by size+mtime.
Judged from contact sheets `viewer/v5-sheet-001..004.png` (2 fps, whole reel) and full-size frames
`viewer/v5-big-{0.0,0.5,1.5,3.0,s5(16.5),s4(20),s8(36.5)}.jpg`, cover at 360 px
(`viewer/v5-cover-phone.jpg`). Sound off (`voice: NONE`, `music.bed: pulse`); narration written for
7/8 scenes, not recorded — judged as a muted reel. **These scores are predictions from simulated
viewers, not data.**

Calibration (analytics/weekly-2026-52.md, n=1): the panel was far too kind on stopping power (70.5%
of real qu-001 views skipped in 3 s). A hook ≥7 needs a first frame understood in under a second
without reading two lines. This hook is the exact format the analyst asked us to test — "one short,
concrete contradiction with a number, readable on frame 0" (30 vs 5) — so its 7–8 hook stands.

### Previous blockers / Polish (v4 PASS at 7.5) — status in v5
- **s4 red ✗ on the "Broken piece" guess chip read as "wrong pick".** FIXED. The guess overlay and the
  stamp-with-option are gone; s4 is now a 2-col table (Chunk content | Score) with the broken piece
  struck red at 0.917 ranked #1 → into the prompt, the correct piece at 0.886 ranked #3. The proof
  "why 30 won" now lands instead of confusing.
- **s5 showed "BOT ANSWERS 30 days" red beside the green "5 business days" for a beat.** FIXED. The tile
  rolls to green only at the strike (swapAt 1.5); red and green never co-exist. s5 is a clean payoff frame.
- **No loop back to the hook (Road to 9 #3).** DONE. s8 replays 30→5→FIXED and cuts, so the loop restarts
  on s1's contradiction.
- **No voice track (Road to 9 #2).** NOT DONE. Still a muted reel; the reading load is unchanged.

### Stats
- 38.0 s, 8 scenes, 6 component kinds, max same-component-in-a-row 1. 152 words on screen.
- First motion 0.2 s. Moving 65% of runtime. Longest static 2.2 s (s3-cut 0:12.6, s1 0:01.6) — within
  the 2.5 s reel cap. Events 56.8/min (≥30 ok). Longest event gap 2.8 s @0:12.2 (≤3 ok). All §1 limits pass.

### Cover
- **Fresher — tap: yes.** "DEBUG THIS" + "Bot said 30 days. Docs say 5." reads as a puzzle, no jargon.
- **Working DE — tap: yes.** A debug ticket with a concrete wrong output; wants the cause.
- **Switcher — tap: yes.** Refund policy, two numbers, approachable; the Comparison cards preview the story.
- 3/3 tap. Big accented numbers, clean focal point, legible at 360 px, nothing clipped (unchanged from v4).

### Fresher
- **First 1.5 s:** stops: yes. Two disagreeing numbers + "DEBUG THIS" land in under a second.
- **First 3 s:** "A RAG bot answered 30 days, the docs say 5 — we're about to debug why." Clear problem.
- **Boredom map:** 0:12.6 s3 2.2 s static reading the policy doc (acceptable, the cut is coming).
  0:16–0:22 s4: the ranked table is small and parked in the bottom-left with a large empty upper half;
  readable but they skim rather than study it. The confusing red-✗ is gone, so no mis-read now.
- **Hooked:** 0:05 "It didn't invent it. It retrieved it." (the twist); 0:13 the cut falling between a
  heading and its rule; 0:17 FIXED flipping 30→5 in green; 0:30 "Check the chunk before you blame the model."
- **After:** finish yes (story pulls through), save yes (interview story), share maybe, follow maybe.

### Working DE
- **First 1.5 s:** stops: yes. 30 vs 5 is a real bug (the fake v3 contradiction is long gone).
- **First 3 s:** "RAG returned the wrong refund window — bet it's retrieval, not the model." Correct read.
- **Boredom map:** 0:04 s2 "Chunking: split docs into retrievable pieces" is familiar; stays for the cause.
  0:16–0:22 s4: now they get the payoff they wanted — the bad chunk (0.917) actually out-ranks the good
  one (0.886), labelled "one model, not a rule". The only drag is the table is small monospace in the
  corner of a mostly empty frame; the numbers are the proof and deserve more size. s5 contradiction gone.
- **Hooked:** 0:05 "retrieved, not invented"; 0:18 the 0.917 > 0.886 proof; 0:28 the eval that fails if
  the answer drifts again — usable tomorrow.
- **After:** finish yes, save yes, share maybe, follow maybe.

### Switcher
- **First 1.5 s:** stops: yes. Data-prep bug, SQL-adjacent, their transition lane.
- **First 3 s:** "A retrieval/data-prep bug made the bot wrong — I want the why." Clear.
- **Boredom map:** 0:16–0:22 s4: they slow to read the ranked table (small, bottom-left) but stay for the
  reveal. 0:34 s8 replays the 30→5 fix they already saw at s5 — a beat of "seen this" before the loop.
- **Hooked:** 0:13 the signature cut splitting a heading from its rule; 0:18 the re-rank proof; 0:17 the
  FIXED flip; the carousel's 15-term cheat-sheet is a save.
- **After:** finish yes, save yes (carousel), share maybe, follow maybe.

### §7 checklist
- First 3 s make the subject clear — **ok** (cover + s1 0:00: 30 vs 5, "DEBUG THIS").
- No animation/flow plays twice unless new — **ok, with note:** s8 (0:35) replays s5's 30→5 strike-swap; it
  adds nothing new but is a deliberate loop-back seed (playbook §5 allows reels to loop to the hook). Brief, not a repeat of the body.
- No scene where nothing happens — **ok** (motion in every scene; s4 cells pulse, rank tags reveal).
- New text readable once while following motion — **ok** (scenes 4–6 s; s4's four title lines are the fullest, legible).
- Table/diagram holds ≥1.5 s after complete — **ok** (ChunkCutter, s4 table, eval row, s5 fix all hold).
- Readable on phone, nothing clipped/overlapping — **ok, with note:** s4's table + scores are small at 360 px
  and bottom-left in a half-empty frame; legible but under-sized for the scene that carries the proof. The s1 ≠ badge slightly overlaps the card edges. Neither clips text. (Polish, not a must-fail.)
- Cover designed, one line + focal point — **ok** (strong).
- General-concept avoids tool/engine names — **ok** (RAG/chunking/cosine/evals are concepts; model name
  "bge-small-en-v1.5" appears only as the data-source label on the one scored table, flagged "one model".)
- No §7 "must" item is not-ok.

### Repetition vs qu-001/002/003/005
Distinct from the channel: debug-this story, the ChunkCutter signature, one-question narrative. v5 is a
refinement of v4, not a new structure — but v4 already cleared the "not a repeat" gate, and no other
piece shares this angle or look. The EndCard "Save this for your next interview" + handle is the series
signature. Not a repeat.

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | visual | catchiness | overall | stops 1.5s | finishes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Fresher | 8 | 7 | 7 | 8 | 8 | 7 | 8 | 8 | 8.0 | yes | yes |
| Working DE | 7 | 7 | 7 | 8 | 8 | 7 | 7 | 7 | 7.5 | yes | yes |
| Switcher | 8 | 7 | 8 | 7 | 8 | 8 | 7 | 8 | 8.0 | yes | yes |
| **mean** | **7.7** | **7.0** | **7.3** | **7.7** | **8.0** | **7.3** | **7.3** | **7.7** | **7.8** | 3/3 | 3/3 |

Up from v4's 7.5. The s4 rebuild turns the scene everyone slowed on from a confusing two-zone guess into
a clean proof (clarity 7.0→7.7, payoff 7.7→8.0), and the s5 fix removes the self-contradiction beat. Visual
dips slightly (7.7→7.3): the one-zone table is clearer but small and bottom-weighted, leaving a large dead
upper half on s4 / s4-pre. Still below the 8.5 target — the gap is now s4's composition and no voice.

### Gate table
| gate | needed | got |
|---|---|---|
| every hook >= 7 | yes | 7 / 7 / 8 — ok |
| >=2 stop in 1.5 s | 2/3 | 3/3 — ok |
| mean overall >= 7.0 | 7.0 | 7.8 — ok |
| >=2 would finish | 2/3 | 3/3 — ok |
| mean visual >= 7.0 | 7.0 | 7.3 — ok |
| mean catchiness >= 7.0 | 7.0 | 7.7 — ok |
| cover tapped by >=2 | 2/3 | 3/3 — ok |
| no §7 "must" not-ok | — | ok |
| pacing limits | all | all pass |
| not a repeat of last 3 | — | ok |

### Blockers
None — every gate passes.

### Polish (optional, lifts toward 8.5; never causes FAIL)
| fix | where | why it loses viewers | owner | score it lifts |
|---|---|---|---|---|
| Scale the s4 ranked table ~1.6x and raise it to the vertical centre; move the "PROMPT GETS" tile under it so the proof fills the frame instead of the bottom-left of a half-empty screen | s4 0:16–0:22 | the scene that carries "why 30 won" is small monospace at phone size with a large dead upper half; viewers skim the proof | visual-director | Working DE visual 7→8, Switcher clarity 7→8, overall 7.8→8.1 |
| Record the narration | whole reel | a muted reel makes the viewer read every title line; voice halves the load and lets the eye follow the motion | composer/scriptwriter | Fresher 8→8.5, Working DE 7.5→8 |
| Make s8 loop back to the contradiction, not the fix: end on a 1 s beat of the s1 "Bot says 30 / Docs say 5 ≠" cards before the cut, so the callback is the open loop, not a second copy of the s5 fix | s8 0:35–0:38 | replaying the same 30→5 strike-swap right after the EndCard reads as "seen this"; looping on the question is a sharper re-entry | visual-director | Switcher catchiness 8→9, shareability +1 |
| Nudge the s1 ≠ badge ~24 px into the centre gutter so it clears both card edges | s1 0:01.5 | the red ≠ touches the card borders; tidy but slightly crowds the first frame | visual-director | Fresher visual (polish only) |

### Keep
- Cover + s1: the real 30-vs-5 contradiction, instant read, honest. Do not soften.
- s2 "It didn't invent it. It retrieved it." — the twist that reframes the whole bug.
- s3 ChunkCutter signature: the cut falling between a heading and its rule is the share-frame.
- s4 now showing the real scores (0.917 > 0.886, "one model") — the proof the bad chunk out-ranks the good one. Keep the numbers; only resize the table.
- s5 FIXED flip 30→5 in green with no red co-existing; s7 line "Check the chunk before you blame the model."
- The carousel: 6 terms in the reel, all 15 in the carousel — focused reel, save-worthy grid.

### Road to 9
| idea | what the viewer sees | which persona and score it lifts, from → to | effort | what it risks |
|---|---|---|---|---|
| Resize + centre the s4 ranked table so the 0.917 > 0.886 proof is the frame, not a corner | the two scores tick up big, the broken piece lifts into the prompt in one eye-line | Working DE overall 7.5→8.5, Switcher 8→9 | edit (reposition/scale in spec) | none; wording unchanged |
| Record the narration | the reel plays with a voice, halving the muted reading load | Fresher 8→8.5, Working DE 7.5→8 | edit (voice track) | none; IG still works muted |
| Loop s8 on the contradiction, not the fix | green FIXED → a flash of the "30 ≠ 5" cards → cut, so a re-watch starts mid-question | all; shareability/catchiness +1 | edit | none if it stays the final beat |

An 8.5 is in reach without new facts: resize s4's proof table and add voice and the mean clears target.
A 9 needs the s4 ranking to read as the hero of its scene, not a footnote in the corner.

VIEWER: PASS

## Final watch v6 — Angle A re-watch, s4 full-width + s8 loop-on-contradiction (2026-12-27T05:19:00+05:30)

Re-watch of the current render `video/out/qu-004-reel-v6.mp4` (3,659,835 bytes, mtime
2026-12-27T05:11, ffprobe 38.10 s, 1080×1920 H.264+AAC), cover `video/out/qu-004-cover-v6.jpg`
(216,584 bytes, mtime 2026-12-27T05:11). md5 could not be computed (hashing refused in this
sandbox, as in the v4/v5 watches); fingerprinted by size+mtime. Spec `render.reel_url`/`cover_url`
point to the matching `.../qu-004/reel-v6.mp4` and `cover-v6.jpg`. Judged from contact sheets
`viewer/v6-sheet-001..004.png` (2 fps, whole reel), full-size scene frames
`viewer/v6-big-{s4(18s),s5(24s),s8(36.5s)}.jpg`, hook frames `viewer/v6-hook-{0.0,1.5}.jpg` and
cover at 360 px `viewer/v6-cover-phone.jpg`. Sound off (`voice: NONE`, `music.bed: pulse`);
narration written for 7/8 scenes, not recorded — judged as a muted reel.
**These scores are predictions from simulated viewers, not data.**

Calibration (analytics/weekly-2026-52.md, n=1): the panel was far too kind on stopping power (70.5%
of real qu-001 views skipped in 3 s); a hook ≥7 needs a first frame understood in under a second
without reading two lines. This hook is the exact format the analyst asked us to test — one short,
concrete contradiction with a number readable on frame 0 (cover "Bot said 30 days. Docs say 5.",
"30 days"/"5" accented) — so the 7–8 hook stands under the harsher rule.

### v5 Polish / Road-to-9 — status in v6
- **s8: loop back on the OPEN contradiction, not the fix (v5 Road-to-9 #3 / Polish #3).** FIXED.
  `v6-big-s8.jpg` and sheet-004 show s8 is now the s1 "Bot says 30 / Docs say 5 ≠" Comparison, not a
  second copy of the s5 StrikeSwap. The IG loop re-enters mid-mystery, and the Switcher's v5 "seen
  this" beat at 0:34 is gone. This is the one real improvement over v5.
- **s4: resize + centre the ranked table so the 0.917 > 0.886 proof is the hero (v5 Road-to-9 #1 /
  Polish #1).** NOT FIXED in the render. The v6 storyboard note claimed the table "auto-scales to
  1.35× and fills the full anim-box width". `v6-big-s4.jpg` shows the opposite: the "cosine
  similarity search" table is still small, left-parked and sitting at ~62–73 % vertical, under a
  title at the very top and a large empty upper half (~45 % of the frame is dead navy). Removing the
  right-side tile did not enlarge the table — it just added more empty space on the right. The scene
  that carries the "why 30 won" proof is still a skim, not the frame's hero.
- **Record the narration (v5 Road-to-9 #2).** NOT DONE. Still a muted reel; reading load unchanged.

### Stats (`viewer/stats.json`, v6)
- 38.1 s, 8 scenes, 6 component kinds, max same-component-in-a-row **1**. 161 words on screen.
- First motion 0.2 s. Events 53.7/min (≥30 ok). Longest event gap **2.8 s** @0:12.2 (s3-cut; ≤3 ok).
  Longest static stretch 2.2 s (s3 reading the policy doc) — within the 2.5 s reel cap. All §1
  pacing limits pass; no `creative.md` exception needed.

### Cover (`v6-cover-phone.jpg`, 360 px)
- **Fresher — tap: yes.** "DEBUG THIS" + "Bot said 30 days. Docs say 5." reads as a puzzle, no jargon.
- **Working DE — tap: yes.** A concrete wrong output on a ticket; wants the cause.
- **Switcher — tap: yes.** Refund policy, two numbers, approachable; the Comparison cards preview the story.
- **3/3 tap.** Big accented "30 days"/"5", clean focal point, legible at 360 px, nothing clipped. Unchanged from v4/v5.

### Fresher
- **First 1.5 s:** stops: yes. Two disagreeing numbers + "DEBUG THIS" land in under a second (`v6-hook-0.0/1.5`).
- **First 3 s:** "A RAG bot answered 30 days, the docs say 5 — we're about to debug why." Clear problem.
- **Boredom map:** `00:12.6 s3-cut: 2.2 s reading the policy doc (acceptable; the cut lands next).`
  `00:15-00:21 s4-rank: the ranked table is small and bottom-left under a half-empty frame; I skim "0.917 vs 0.886" rather than study it.`
- **Hooked:** 0:05 "It didn't invent it. It retrieved it." (the twist); 0:13 the cut falling between a
  heading and its rule; 0:24 FIXED flipping 30→5 in green; 0:31 "Check the chunk before you blame the model."
- **After:** finish yes (story pulls through), save yes (interview story), share maybe, follow maybe.

### Working DE
- **First 1.5 s:** stops: yes. 30 vs 5 is a real bug (the fake v3 contradiction is gone).
- **First 3 s:** "RAG returned the wrong refund window — bet it's retrieval, not the model." Correct read.
- **Boredom map:** `00:04 s2-open: "Chunking: split docs" is familiar; I stay for the cause.`
  `00:15-00:21 s4-rank: this is the payoff I came for — the bad chunk (0.917) out-ranks the good one (0.886), "one model, not a rule" — but it's small monospace in the lower-left of a mostly dead frame. The proof deserves to BE the frame; here I under-weight it.`
- **Hooked:** 0:05 "retrieved, not invented"; 0:18 the 0.917 > 0.886 proof; 0:28 the eval that fails if the answer drifts.
- **After:** finish yes, save yes, share maybe, follow maybe.

### Switcher
- **First 1.5 s:** stops: yes. Data-prep bug, SQL-adjacent, their transition lane.
- **First 3 s:** "A retrieval/data-prep bug made the bot wrong — I want the why." Clear.
- **Boredom map:** `00:15-00:21 s4-rank: slow to read the small ranked table, but stay for the reveal.`
  (v5's `00:34 s8 "seen this"` beat is gone — s8 now loops on the open contradiction, a fresh re-entry.)
- **Hooked:** 0:13 the signature cut splitting a heading from its rule; 0:18 the re-rank proof; 0:24 the
  FIXED flip; the s8 snap-back to the 30-vs-5 question; the carousel's 15-term cheat-sheet is a save.
- **After:** finish yes, save yes (carousel), share maybe, follow maybe.

### §7 checklist
- First 3 s make the subject clear — **ok** (cover + s1 0:00: 30 vs 5, "DEBUG THIS").
- No animation/flow plays twice unless new — **ok** (s8 now loops on the s1 contradiction, a deliberate
  re-entry seed, not a replay of the s5 fix; playbook §5 allows reels to loop to the hook).
- No scene where nothing happens — **ok** (motion in every scene; s4 cells pulse, rank tags reveal).
- New text readable once while following motion — **ok** (scenes 4–6 s; s4/s6/s7 at ~5.5 w/s are the fullest, legible).
- Table/diagram holds ≥1.5 s after complete — **ok** (ChunkCutter, s4 table, eval row, s5 fix all hold).
- Readable on phone, nothing clipped/overlapping — **ok, with note:** s4's table + scores are small at
  360 px and bottom-left under a large dead upper half; legible but under-sized for the scene that
  carries the proof. The s1/s8 ≠ badge sits in the gutter between the cards, not clipping text. (Polish, not a must-fail.)
- Cover designed, one line + focal point — **ok** (strong, 3/3 tap).
- General-concept avoids tool/engine names — **ok** (RAG/chunking/cosine/evals are concepts; "bge-small-en-v1.5"
  appears only as the data-source label on the one scored table, flagged "one model").
- No §7 "must" item is not-ok.

### Repetition vs qu-001/002/003/005
Distinct from the channel: debug-this story, the ChunkCutter signature, one-question narrative. v6 is a
refinement of v4/v5, not a new structure; v4 already cleared the "not a repeat" gate and no other piece
shares this angle or look. The EndCard "Save this for your next interview" + handle is the series signature. Not a repeat.

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | visual | catchiness | overall | stops 1.5s | finishes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Fresher | 8 | 7 | 7 | 8 | 8 | 7 | 8 | 8 | 8.0 | yes | yes |
| Working DE | 7 | 7 | 7 | 8 | 8 | 7 | 7 | 7 | 7.5 | yes | yes |
| Switcher | 8 | 7 | 8 | 7 | 8 | 8 | 7 | 8 | 8.0 | yes | yes |
| **mean** | **7.7** | **7.0** | **7.3** | **7.7** | **8.0** | **7.3** | **7.3** | **7.7** | **7.8** | 3/3 | 3/3 |

Flat vs v5's 7.8. The s8 loop-on-contradiction is a genuine small gain (Switcher catchiness/shareability,
removes the 0:34 "seen this"), but the biggest lever — resizing s4 so the 0.917 > 0.886 proof is the hero —
did not land in the render despite the storyboard note, so visual stays 7.3 and the mean does not move toward 8.5.

### Gate table
| gate | needed | got |
|---|---|---|
| every hook ≥ 7 | yes | 7 / 7 / 8 — ok |
| ≥2 stop in 1.5 s | 2/3 | 3/3 — ok |
| mean overall ≥ 7.0 | 7.0 | 7.8 — ok |
| ≥2 would finish | 2/3 | 3/3 — ok |
| mean visual ≥ 7.0 | 7.0 | 7.3 — ok |
| mean catchiness ≥ 7.0 | 7.0 | 7.7 — ok |
| cover tapped by ≥2 | 2/3 | 3/3 — ok |
| no §7 "must" not-ok | — | ok |
| pacing limits | all | all pass |
| not a repeat of last 3 | — | ok |

### Blockers
None — every gate passes.

### Polish (optional, lifts toward 8.5; never causes FAIL)
| fix | where | why it loses viewers | owner | score it lifts |
|---|---|---|---|---|
| Actually resize + raise the s4 ranked table: scale it ~1.6× and move its top edge to ~35 % vertical so it fills the dead upper half; the render still shows a small bottom-left table despite the v6 note. Verify in the rendered frame, not the prop | s4 0:15–0:21 | the scene that carries "why 30 won" is small monospace under ~45 % dead navy; all three personas skim the proof instead of studying it; visual capped at 7.3 | visual-director / animator | Working DE visual 7→8, Switcher clarity 7→8, overall 7.8→8.1 |
| Record the narration | whole reel | a muted reel makes the viewer read every title line; voice halves the load and lets the eye follow motion | composer/scriptwriter | Fresher 8→8.5, Working DE 7.5→8 |
| Tighten s5: the fix text sits left while the "BOT ANSWERS" tile sits far right, leaving the lower third empty; group them so the payoff reads as one block | s5 0:21–0:27 | a scattered payoff frame lowers visual polish on the money beat | visual-director | Fresher/Switcher visual +0.5 |

### Keep
- Cover + s1/s8: the real 30-vs-5 contradiction, instant read, honest. The s8 loop now snaps back to the open question — keep it.
- s2 "It didn't invent it. It retrieved it." — the twist that reframes the whole bug.
- s3 ChunkCutter signature: the cut falling between a heading and its rule is the share-frame.
- s4 content: the real scores (0.917 > 0.886, "one model") are the right proof — keep the numbers, only fix the composition.
- s5 FIXED flip 30→5 in green with no red co-existing; s7 line "Check the chunk before you blame the model."
- The carousel: 6 terms in the reel, all 15 in the carousel — focused reel, save-worthy grid.

### Road to 9
| idea | what the viewer sees | which persona and score it lifts, from → to | effort | what it risks |
|---|---|---|---|---|
| Make the s4 proof fill the frame for real | 0.917 and 0.886 big and centred, the broken piece lifting into the prompt in one eye-line | Working DE overall 7.5→8.5, Switcher 8→9 | edit (reposition/scale; verify in the render) | none; wording unchanged — this is the single biggest lever left |
| Record the narration | the reel plays with a voice, halving the muted reading load | Fresher 8→8.5, Working DE 7.5→8 | edit (voice track) | none; IG still works muted |
| A 3 s guess-before-reveal on s4 | "Which piece did the search hand the bot?" freeze over the three pieces before the 0.917 lights | Fresher 8→9, Working DE 7.5→8 | new component beat | adds ~3 s; must stay an overlay, not the whole frame |

An 8.5 is still in reach without new facts: the s4 proof table was supposed to become the hero in v6 and
didn't — land that resize in the render and add voice, and the mean clears target. A 9 needs the s4 proof
to read as the hero of its scene and a voice track.

VIEWER: PASS

## Final watch v8 — Angle A re-watch, s4/s5/s6 → ScoreCards (2026-12-27T05:48:35+05:30)

Re-watch of the current render `video/out/qu-004-reel-v8.mp4` (3,894,064 bytes, mtime
2026-12-27T05:39, ffprobe 38.1 s, 1080×1920 H.264+AAC), cover `video/out/qu-004-cover-v8.jpg`
(217,543 bytes, mtime 2026-12-27T05:39). md5 could not be computed (hashing refused in this sandbox,
as in the v4/v5/v6 watches); fingerprinted by size+mtime. Spec `render.reel_url`/`cover_url` point to
the matching `.../qu-004/reel-v8.mp4` and `cover-v8.jpg`. Judged from contact sheets
`viewer/v8-sheet-001..003.png` (2 fps, whole reel), full-size scene frames
`viewer/v8-big-{s2,s3,s4,s5,s6,s7,s8}.jpg`, hook frames `viewer/v8-hook-{0.0,0.5,1.5,3.0}.jpg` and
cover at 360 px `viewer/v8-cover-phone.jpg`. Sound off (`voice: NONE`, `music.bed: pulse`); narration
written for 7/8 scenes, not recorded — judged as a muted reel.
**These scores are predictions from simulated viewers, not data.**

Calibration (analytics/weekly-2026-52.md, n=1): the panel was far too kind on stopping power (70.5%
of real qu-001 views skipped in 3 s); a hook >=7 needs a first frame understood in under a second
without reading two lines. This hook (cover "Bot said 30 days. Docs say 5.", "30 days"/"5" accented)
is that format, so the 7-8 hook stands under the harsher rule.

### v6 Blocker / Road-to-9 — status in v8
- **s4: resize + raise the ranked table so the 0.917 proof is the hero (v6 Polish #1 / Road-to-9 #1,
  the single biggest lever the panel named three times).** **FIXED — and it is the real gain this cut.**
  `v8-big-s4.jpg` shows s4/s5 rebuilt from the small bottom-left RowHighlight table into full-width
  `ScoreCards`: three large cards, each with its text left and a big score right (0.917 red / 0.717 /
  0.672), the broken piece outlined red, badged **#1**, tagged "goes into the prompt". s5 mirrors it in
  green (0.886 #1 "bot: 5 business days"). The "why 30 won" proof is now the frame, legible at phone
  size — not a corner footnote. This is what v4/v5/v6 kept asking for.
- **Record the narration (v5/v6 Road-to-9 #2).** NOT DONE. Still a muted reel; reading load unchanged.
- **NEW regression introduced by the rebuild:** s4, s5 and s6 are all the `ScoreCards` component →
  **3 same-component-in-a-row** (`engagement_stats`: "max same-in-a-row 3"), over the section-1 limit of <=2,
  with no `creative.md` exception. s4<->s5 is a deliberate before/after (shared layout is the point —
  the red->green flip reads at a glance), but s6 ("Lock it with an eval") is a third ScoreCards frame.

### Stats (`viewer/stats.json`, v8)
- 38.1 s, 8 scenes, 5 component kinds, **max same-component-in-a-row 3** (s4/s5/s6 ScoreCards). 133 words.
- First motion 0.2 s (<=0.5 ok). Events 48.9/min (>=30 ok). Longest event gap 2.8 s @0:12.2 (<=3 ok).
  Longest static stretch 2.2 s (s3 0:12.6, s4 0:18.6, s5 0:24.6, s1 0:01.6) — within the 2.5 s cap.
  Moving only **45%** of runtime (v6: 66%); 4 static stretches >2 s totalling 8.8 s — the ScoreCards
  reveal-then-hold rhythm sits still more than v6 did, but no single stretch breaks the cap.
- Enumerated hard pacing gates (first motion, longest static, events/min) all pass. The section-1-table
  "same component in a row <=2" is breached (3); it is not in the enumerated gate list, so it lands as
  Polish and a pacing/visual score drag, not a hard FAIL.

### Cover (`v8-cover-phone.jpg`, 360 px)
- **Fresher — tap: yes.** "DEBUG THIS" + "Bot said 30 days. Docs say 5." reads as a puzzle, no jargon.
- **Working DE — tap: yes.** A concrete wrong output on a ticket; wants the cause.
- **Switcher — tap: yes.** Refund policy, two numbers, approachable; the two cards preview the story.
- **3/3 tap.** Big accented "30 days"/"5", clean focal point, legible at 360 px, nothing clipped.

### Fresher
- **First 1.5 s:** stops: yes. Two disagreeing numbers + "DEBUG THIS" land in under a second.
- **First 3 s:** "A RAG bot answered 30 days, the docs say 5 — we're about to debug why." Clear problem.
- **Boredom map:**
  - `00:12.6 s3-cut: 2.2 s reading the policy doc (acceptable; the cut lands next).`
  - `00:21-00:27 s5-fix: a third card-screen in a row; it's the green "fixed" flip of s4, so it reads fast, but it is the same shape again.`
  - `00:27-00:31 s6-lock: "Lock it with an eval" card sits low with the whole top half empty navy; nothing fills it, so I start to drift before the takeaway.`
- **Hooked:** 0:05 "It didn't invent it. It retrieved it." (the twist); 0:13 the cut falling between a
  heading and its rule; 0:16 the big red 0.917 "#1 goes into the prompt" proof; 0:24 the green 0.886 flip;
  0:31 "Check the chunk before you blame the model."
- **After:** finish yes (story pulls through), save yes (interview story), share maybe, follow maybe.

### Working DE
- **First 1.5 s:** stops: yes. 30 vs 5 is a real bug (the fake v3 contradiction is gone).
- **First 3 s:** "RAG returned the wrong refund window — bet it's retrieval, not the model." Correct read.
- **Boredom map:**
  - `00:04 s2-open: "Chunking: split docs" is familiar; I stay for the cause.`
  - `00:16-00:21 s4-rank: this is the payoff I came for and it finally IS the frame — 0.917 (broken) > 0.717 > 0.672, "one model, not a rule". Big, legible, no skim. The v6 complaint is gone.`
  - `00:21-00:31 s4->s5->s6: three ScoreCards frames back to back; s5 is a useful before/after flip, but by s6 (one eval card in a half-empty frame) it's "another card" — I've got the point.`
- **Hooked:** 0:05 "retrieved, not invented"; 0:16 the 0.917 > 0.717/0.672 proof now sized to study;
  0:28 the eval that fails if the answer drifts — usable tomorrow.
- **After:** finish yes, save yes, share maybe, follow maybe.

### Switcher
- **First 1.5 s:** stops: yes. Data-prep bug, SQL-adjacent, their transition lane.
- **First 3 s:** "A retrieval/data-prep bug made the bot wrong — I want the why." Clear.
- **Boredom map:**
  - `00:16-00:21 s4-rank: now readable at a glance — I actually study the 0.917 vs 0.672 gap instead of skimming.`
  - `00:27-00:31 s6-lock: big dead navy over the eval card; the composition dips right before the payoff line.`
  (v5's `00:34 s8 "seen this"` beat stays gone — s8 loops on the open 30-vs-5 contradiction.)
- **Hooked:** 0:13 the signature cut splitting a heading from its rule; 0:16 the ranked proof; 0:24 the
  green fix; the s8 snap-back to the 30-vs-5 question; the carousel's 15-term cheat-sheet is a save.
- **After:** finish yes, save yes (carousel), share maybe, follow maybe.

### Section-7 checklist
- First 3 s make the subject clear — **ok** (cover + s1 0:00: 30 vs 5, "DEBUG THIS").
- No animation/flow plays twice unless new — **ok** (s8 loops on the s1 contradiction, a deliberate
  re-entry seed per playbook section-5; s4->s5 is a before/after, not a replay).
- No scene where nothing happens — **ok** (motion in every scene; ScoreCards reveal scores + rank tags).
- New text readable once while following motion — **ok** (scenes 4-6 s; s4/s5 ~5 w/s, legible).
- Table/diagram holds >=1.5 s after complete — **ok** (ChunkCutter, s4/s5 tables, eval card all hold >=2 s).
- Readable on phone, nothing clipped/overlapping — **ok, with note:** s4/s5/s6 scores and cards are now
  large and legible (the v6 small-table problem is fixed); s6 and s1 carry a large dead upper/mid band.
  Nothing clips. (Visual-appeal Polish, not a must-fail.)
- Cover designed, one line + focal point — **ok** (strong, 3/3 tap).
- General-concept avoids tool/engine names — **ok** ("bge-small-en-v1.5" appears only as the data-source
  label on the scored cards, flagged "one model, not a rule"; RAG/chunking/cosine/evals are concepts).
- No section-7 "must" item is not-ok.

### Repetition vs qu-001/002/003/005
Distinct from the channel: debug-this story, the ChunkCutter signature, one-question narrative. v8 is a
legibility rebuild of v6, not a new structure; v4 already cleared the "not a repeat" gate and no other
piece shares this angle or look. The EndCard "Save this for your next interview" + handle is the series
signature. Not a repeat of our last 3 pieces. The only internal repetition is the 3 ScoreCards in a row
(s4/s5/s6) — flagged under Polish.

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | visual | catchiness | overall | stops 1.5s | finishes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Fresher | 8 | 7 | 7 | 8 | 8 | 7 | 8 | 8 | 8.0 | yes | yes |
| Working DE | 7 | 6 | 7 | 8 | 8 | 6 | 8 | 7 | 7.5 | yes | yes |
| Switcher | 8 | 7 | 8 | 8 | 8 | 8 | 7 | 8 | 8.0 | yes | yes |
| **mean** | **7.7** | **6.7** | **7.3** | **8.0** | **8.0** | **7.0** | **7.7** | **7.7** | **7.8** | 3/3 | 3/3 |

Overall flat vs v6 (7.8), but the mix shifted: **the s4 proof finally landing as the hero lifts visual
7.3->7.7 and clarity 7.7->8.0** — the exact Road-to-9 #1 the panel named three times. That gain is partly
offset by the new 3-ScoreCards-in-a-row (pacing 7.0->6.7) and s6/s1 dead space. Still below the 8.5
target; the gap is now the ScoreCards-run variety, the dead upper bands on s6/s1, and no voice.

### Gate table
| gate | needed | got |
|---|---|---|
| every hook >= 7 | yes | 7 / 7 / 8 — ok |
| >=2 stop in 1.5 s | 2/3 | 3/3 — ok |
| mean overall >= 7.0 | 7.0 | 7.8 — ok |
| >=2 would finish | 2/3 | 3/3 — ok |
| mean visual >= 7.0 | 7.0 | 7.7 — ok |
| mean catchiness >= 7.0 | 7.0 | 7.7 — ok |
| cover tapped by >=2 | 2/3 | 3/3 — ok |
| no section-7 "must" not-ok | — | ok |
| pacing limits (first motion, longest static, events/min) | all | all pass |
| not a repeat of last 3 | — | ok |

### Blockers
None — every enumerated gate passes. (The section-1-table "same component in a row <=2" is breached at 3; it is
not an enumerated hard gate, so it is Polish below, not a FAIL.)

### Polish (optional, lifts toward 8.5; never causes FAIL)
| fix | where | why it loses viewers | owner | score it lifts |
|---|---|---|---|---|
| Break the 3-ScoreCards run: rebuild s6 ("Lock it with an eval") on a different component (e.g. Callout/RowHighlight single row) so s4/s5/s6 is not three ScoreCards in a row | s6 0:27-0:31 | 3 same-component frames in a row is a section-1/section-5 stale-pattern; by s6 it reads "another card", and it drops pacing to 6.7 | visual-director | Working DE pacing 6->7, overall 7.5->7.8 |
| Fill the dead upper half on s6 (raise the eval card to ~centre, add a small "re-runs on every change" loop motion in the empty band) | s6 0:27-0:31 | ~55% empty navy above the card right before the takeaway; the frame reads unfinished and the Switcher drifts | visual-director | Switcher visual 7->8 |
| Close the dead middle band on s1 (lift the two 30/5 cards up ~120 px toward the title, or scale them ~1.1x) | s1 0:00-0:04 | a large empty gap between the title and the cards on the first frame = the cover; a tighter frame lands the contradiction harder | visual-director / packaging-designer | Fresher/Switcher visual +0.5 |
| Record the narration | whole reel | a muted reel makes the viewer read every title line; voice halves the load and lets the eye follow motion | composer/scriptwriter | Fresher 8->8.5, Working DE 7.5->8 |

### Keep
- Cover + s1/s8: the real 30-vs-5 contradiction, instant read, honest. The s8 loop snaps back to the open question — keep it.
- s2 "It didn't invent it. It retrieved it." — the twist that reframes the whole bug.
- s3 ChunkCutter signature: the cut falling between a heading and its rule is the share-frame.
- **s4/s5 ScoreCards — the real win of this cut.** 0.917 (broken) > 0.717 > 0.672, then green 0.886 fix,
  "one model, not a rule". The proof is finally the frame. Keep the layout and numbers; only break the
  run at s6 and tidy dead space.
- s7 EndCard recap (CHUNKED WRONG > SPLIT ON HEADINGS > EVAL PASSED) + "Check the chunk before you blame the model."
- The carousel: 6 terms in the reel, all 15 in the carousel — focused reel, save-worthy grid.

### Road to 9
| idea | what the viewer sees | which persona and score it lifts, from -> to | effort | what it risks |
|---|---|---|---|---|
| Break the ScoreCards run + fill s6/s1 dead space | s6 on a distinct component, no 3-in-a-row, no empty bands | Working DE pacing 6->7 & overall 7.5->8; Switcher visual 7->8 | edit (reuse existing components) | none; wording unchanged — the single biggest lever left |
| Record the narration | the reel plays with a voice, halving the muted reading load | Fresher 8->8.5, Working DE 7.5->8 | edit (voice track) | none; IG still works muted |
| A 3 s guess-before-reveal over s4 | "Which piece did the search hand the bot?" freeze on the three cards before 0.917 lights | Fresher 8->9, Working DE 7.5->8 | new component beat | adds ~3 s; must stay an overlay, not the whole frame |

An 8.5 is in reach without new facts: the s4 proof now lands as the hero — break the s4/s5/s6 ScoreCards
run, fill the dead upper bands on s6/s1, and add voice, and the mean clears target. A 9 needs the voice
and the s4 guess beat.

VIEWER: PASS


## Final watch v9 — s6 rebuilt off ScoreCards (eval Callout) re-watch (2026-12-27T06:30:12+05:30)

Re-watch of the current render `video/out/qu-004-reel-v9.mp4` (3,883,290 bytes, mtime
2026-12-27T05:57, ffprobe 38.0-38.1 s, 1080x1920 H.264+AAC), cover `video/out/qu-004-cover-v9.jpg`
(217,543 bytes, mtime 2026-12-27T05:57). md5 could not be computed (hashing still refused in this
sandbox, as in v4/v5/v6/v8); fingerprinted by size+mtime. Spec `render.reel_url` =
`.../qu-004/reel-v9.mp4`, `thumbnail.url`/`cover_url` = `.../qu-004/cover-v9.jpg` — both point at
this render. Judged from contact sheets `viewer/v9-sheet-001..004.png` (2 fps, whole reel), s6
frames `viewer/v9-s6-{a,b,c}.jpg`, hook frames `viewer/v9-hook-{0.0,0.5,1.5,3.0}.jpg` and cover at
360 px `viewer/v9-cover-phone.jpg`. Sound off (`voice: NONE`, `music.bed: pulse`); narration written
for 7/8 scenes, not recorded — judged as a muted reel.
**These scores are predictions from simulated viewers, not data.**

Calibration (analytics/weekly-2026-52.md, n=1): the panel was far too kind on stopping power (70.5%
of real qu-001 views skipped in 3 s); a hook >=7 needs a first frame understood in under a second
without reading two lines. This cover ("Bot said 30 days. Docs say 5.", "30"/"days"/"5" accented,
two coloured cards) clears that rule, so the 7-8 hook stands.

### v8 Blocker / Polish — status in v9
- **Break the 3-ScoreCards run (v8 Polish #1 / Road-to-9 #1, the single biggest lever).**
  **FIXED.** `v9-sheet-003` + `v9-s6-b.jpg`: s6 is no longer a third ScoreCards frame. It is now a
  green **eval Callout** — title "Lock it with an eval", a bordered card tagged
  "EVAL . RUN AFTER EVERY CHANGE", "Card refund timing -> 5 business days", "PASS (check)". s4/s5 stay
  ScoreCards (a deliberate red->green before/after), s6 is a distinct shape. `engagement_stats`
  confirms **max same-component-in-a-row is back to 2**. The "another card" boredom beat all three
  flagged in v8 is gone — this is a real variety win.
- **NEW REGRESSION the rebuild introduced (this is the blocker):** the eval Callout reveals and then
  **sits dead-still for 3.2 s at 0:27.6 (s6-lock)** — over the reel's **2.5 s longest-static cap** —
  and opens a **3.73 s event gap at 0:27.3**, over the **3 s gap cap**. The old ScoreCards s6 kept
  moving (score counters ticked up), so it never tripped the cap; the new single card reveals once and
  holds. `creative.md` (line 392) records **"Deliberate pacing exceptions: none"**, so there is no
  sanctioned exception. Longest static stretch is an enumerated hard pacing gate -> this fails the gate.
- **Fill the dead upper half on s6 (v8 Polish #2).** NOT DONE. `v9-s6-b.jpg` shows ~55 % empty navy
  grid between the subtitle and the eval card (lower-middle). The frame still reads unfinished right
  before the takeaway, and now it also holds there with no motion.
- **Record the narration (v5/v6/v8 Road-to-9).** NOT DONE. Still a muted reel.

### Stats (`viewer/stats.json`, v9)
- 38.0 s, 8 scenes (mean 4.75 s, max 6 s), 5 component kinds, **max same-component-in-a-row 2** (was 3).
  133 words.
- First motion 0.2 s (<=0.5 ok). Events 31 (48.9/min, >=30 ok).
- **Longest static stretch 3.2 s @0:27.6 (s6-lock) -> BREACHES the 2.5 s cap.** Other static holds
  2.2 s (s5 0:24.6, s4 0:18.6, s3 0:12.6, s1 0:01.6) are within cap.
- **Longest event gap 3.73 s @0:27.3 (s6-lock) -> BREACHES the 3 s cap** (next gaps 2.8 s s3, 2.67 s
  s7, 2.5 s s2 are within cap).
- Moving 44 % of runtime (v8: 45 %); 5 static stretches >2 s totalling 12.0 s — the s6 single-card
  reveal-then-hold adds the dead stretch v8 did not have.
- Net: the only enumerated hard gate that fails is the longest static stretch (3.2 > 2.5), caused
  entirely by the s6 rebuild; the gap cap also breaks at the same scene.

### Cover (`v9-cover-phone.jpg`, 360 px) — unchanged from v8
- **Fresher — tap: yes.** "DEBUG THIS" + "Bot said 30 days. Docs say 5." reads as a puzzle, no jargon.
- **Working DE — tap: yes.** A concrete wrong output on a ticket; wants the cause.
- **Switcher — tap: yes.** Refund policy, two coloured cards, approachable.
- **3/3 tap.** Big accented 30/5, clean focal point, legible at 360 px, nothing clipped.

### Fresher
- **First 1.5 s:** stops: yes. Two disagreeing numbers + "DEBUG THIS" land in under a second.
- **First 3 s:** "A RAG bot said 30 days, the docs say 5 — we're debugging why." Clear problem.
- **Boredom map:**
  - `00:12.6 s3-cut: 2.2 s reading the policy doc (acceptable; the cut lands next).`
  - `00:27.6-00:31 s6-lock: the eval card appears, then nothing moves for ~3 s in a mostly-empty navy frame. This is where I start to drift — the shape is new but it just sits.`
- **Hooked:** 0:05 "It didn't invent it. It retrieved it."; 0:13 the ChunkCutter cut between a heading
  and its rule; 0:16 the big red 0.917 "#1 goes into the prompt"; 0:24 the green 0.886 flip;
  0:31 "Check the chunk before you blame the model."
- **After:** finish yes, save yes (interview story), share maybe, follow maybe.

### Working DE
- **First 1.5 s:** stops: yes. 30 vs 5 is a real bug.
- **First 3 s:** "RAG returned the wrong refund window — bet it's retrieval, not the model." Correct.
- **Boredom map:**
  - `00:04 s2-open: "Chunking: split docs" is familiar; I stay for the cause.`
  - `00:16-00:21 s4-rank: the payoff I came for — 0.917 (broken) > 0.717 > 0.672, "one model, not a rule". Big, legible. Keep.`
  - `00:27.6-00:31 s6-lock: the eval card is a better idea than a third score card — but it reveals once and freezes for 3 s. By 29 s I've read "PASS" and I'm waiting. The hold is too long for one short card.`
- **Hooked:** 0:05 "retrieved, not invented"; 0:16 the 0.917>0.717/0.672 proof; the eval that fails if
  the answer drifts (usable tomorrow) — the idea lands, the hold undercuts it.
- **After:** finish yes, save yes, share maybe, follow maybe.

### Switcher
- **First 1.5 s:** stops: yes. Data-prep bug, SQL-adjacent lane.
- **First 3 s:** "A retrieval/data-prep bug made the bot wrong — I want the why." Clear.
- **Boredom map:**
  - `00:16-00:21 s4-rank: readable at a glance — I study the 0.917 vs 0.672 gap.`
  - `00:27.6-00:31 s6-lock: big dead navy over a static eval card for ~3 s; the frame reads unfinished and the pace stalls right before the takeaway.`
- **Hooked:** 0:13 the signature cut; 0:16 the ranked proof; 0:24 the green fix; the s8 snap-back to
  the 30-vs-5 question; the carousel's 15-term cheat-sheet is a save.
- **After:** finish yes, save yes (carousel), share maybe, follow maybe.

### Section-7 checklist
- First 3 s make the subject clear — **ok** (cover + s1 0:00: 30 vs 5, "DEBUG THIS").
- No animation/flow plays twice unless new — **ok** (s8 loops on the s1 contradiction, deliberate
  re-entry; s4->s5 is a before/after, not a replay; s6 is a distinct component).
- No scene where nothing happens — **not ok (note):** s6 reveals the eval card then holds 3.2 s with
  nothing moving; it is not an empty scene, but it exceeds the static cap (see pacing).
- New text readable once while following motion — **ok** (4-6 s/scene; s6 ~6 words, legible).
- Table/diagram holds >=1.5 s after complete — **ok** (holds, in fact too long on s6).
- Readable on phone, nothing clipped/overlapping — **ok, with note:** s4/s5 scores and s6 card are
  large and legible; s6 and s1 carry a large dead upper/mid band. Nothing clips.
- Cover designed, one line + focal point — **ok** (strong, 3/3 tap).
- General-concept avoids tool/engine names — **ok** ("bge-small-en-v1.5" appears only as the
  data-source label on the scored cards, flagged "one model, not a rule"; RAG/chunking/cosine/evals
  are concepts).
- **Pacing (playbook section 1): longest static stretch <= 2.5 s — NOT OK, 3.2 s at s6-lock; longest
  gap <= 3 s — NOT OK, 3.73 s at s6-lock. No `creative.md` exception recorded.** First motion 0.2 s ok,
  events 48.9/min ok.
- No section-7 "must" presentation item is not-ok; the failing item is the section-1 pacing cap, a hard gate.

### Repetition vs qu-001/002/003/005
Distinct from the channel: debug-this story, ChunkCutter signature, one-question narrative,
ScoreCards before/after, eval Callout. Not a repeat of our last 3 pieces. Internal repetition is
now within cap (same-component-in-a-row 2).

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | visual | catchiness | overall | stops 1.5s | finishes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Fresher | 8 | 7 | 7 | 8 | 8 | 7 | 8 | 8 | 8.0 | yes | yes |
| Working DE | 7 | 6 | 7 | 8 | 8 | 6 | 8 | 7 | 7.5 | yes | yes |
| Switcher | 8 | 7 | 8 | 8 | 8 | 8 | 7 | 8 | 8.0 | yes | yes |
| **mean** | **7.7** | **6.7** | **7.3** | **8.0** | **8.0** | **7.0** | **7.7** | **7.7** | **7.8** | 3/3 | 3/3 |

Flat vs v8 (7.8). The s6 variety fix (no 3-in-a-row) and the s6 static dead-hold roughly cancel on the
persona experience: Working DE's "another card" complaint is gone, but a new 3 s stall lands at the
same timestamp with the dead upper band still there. Persona gates all clear — but the render trips a
hard pacing gate (longest static 3.2 s, no exception), so this is a FAIL on pacing, not on scores.

### Gate table
| gate | needed | got |
|---|---|---|
| every hook >= 7 | yes | 7 / 7 / 8 — ok |
| >=2 stop in 1.5 s | 2/3 | 3/3 — ok |
| mean overall >= 7.0 | 7.0 | 7.8 — ok |
| >=2 would finish | 2/3 | 3/3 — ok |
| mean visual >= 7.0 | 7.0 | 7.7 — ok |
| mean catchiness >= 7.0 | 7.0 | 7.7 — ok |
| cover tapped by >=2 | 2/3 | 3/3 — ok |
| no section-7 "must" not-ok | — | ok |
| **pacing: longest static <= 2.5 s** | 2.5 s | **3.2 s @ s6-lock — NOT OK** |
| (pacing: longest gap <= 3 s) | 3 s | 3.73 s @ s6-lock — not ok |
| pacing: first motion, events/min | all | ok |
| not a repeat of last 3 | — | ok |

### Blockers
| fix | where | why it loses viewers | owner | score it lifts |
|---|---|---|---|---|
| Keep the s6 eval Callout moving during its hold so no static stretch exceeds 2.5 s: stamp "PASS (check)" in at ~0:29 (0.3 s), then run a slow 1-cycle "re-runs on every change" loop pulse on the card border (or type the "Card refund timing -> 5 business days" line across ~1.2 s) so the s6 hold never sits still for 3.2 s. Target longest static <= 2.5 s and longest gap <= 3 s | s6-lock 0:27.6-0:31 | 3.2 s dead-still over the 2.5 s reel cap with no `creative.md` exception = hard pacing-gate fail; viewers drift in the empty frame right before the takeaway | visual-director / animator | clears the pacing gate; pacing 6.7->7.1, Fresher/DE drift beat removed |

### Polish (optional, lifts toward 8.5; never causes FAIL)
| fix | where | why it loses viewers | owner | score it lifts |
|---|---|---|---|---|
| Fill the dead upper half on s6: raise the eval card to ~centre and animate a small failing-then-passing eval row ("expected 5, got 30 X" -> "5 business days check") into the empty band | s6 0:27-0:31 | ~55 % empty navy above the card; the frame reads unfinished and gives the eye nowhere to go during the hold | visual-director | Switcher visual 7->8 |
| Close the dead middle band on s1: lift the two 30/5 cards ~120 px toward the title or scale them ~1.1x | s1 0:00-0:04 | a large empty gap between title and cards on the first frame = the cover; tighter lands the contradiction harder | visual-director / packaging-designer | Fresher/Switcher visual +0.5 |
| Record the narration | whole reel | a muted reel makes the viewer read every title line; voice halves the load and lets the eye follow motion | composer/scriptwriter | Fresher 8->8.5, Working DE 7.5->8 |

### Keep
- Cover + s1/s8: the real 30-vs-5 contradiction, instant read, honest. The s8 loop snaps back to the open question.
- s2 "It didn't invent it. It retrieved it." — the twist that reframes the whole bug.
- s3 ChunkCutter signature: the cut falling between a heading and its rule is the share-frame.
- s4/s5 ScoreCards: 0.917 (broken) > 0.717 > 0.672, then green 0.886 fix, "one model, not a rule". The proof is the frame. Keep layout and numbers.
- **s6 as a distinct eval Callout — the right call; it fixes the 3-in-a-row. Keep the component, just keep it moving so it stops tripping the static cap.**
- s7 EndCard recap + "Check the chunk before you blame the model."
- The carousel: 6 terms in the reel, all 15 in the carousel — focused reel, save-worthy grid.

### Road to 9
| idea | what the viewer sees | which persona and score it lifts, from -> to | effort | what it risks |
|---|---|---|---|---|
| Animate the s6 eval: show the test row fail (expected 5, got 30, red X) then flip to PASS green | the eval literally catches the bug it prevents, on screen, during the hold that is now dead | Working DE payoff 8->9 & pacing 6->7; Switcher novelty 8->9 | new component beat | adds ~1 s; must stay inside the s6 slot |
| Record the narration | the reel plays with a voice, halving the muted reading load | Fresher 8->8.5, Working DE 7.5->8 | edit (voice track) | none; IG still works muted |
| A 3 s guess-before-reveal over s4 | "Which piece did the search hand the bot?" freeze on the three cards before 0.917 lights | Fresher 8->9, Working DE 7.5->8 | new component beat | adds ~3 s; must stay an overlay |

An 8.5 is in reach without new facts: the s4 proof lands as the hero and s6 is now the right shape —
make the s6 eval move (fail->pass) so it clears the pacing cap and becomes the payoff instead of a
dead hold, fill the s6/s1 dead bands, and add voice, and the mean clears target. A 9 needs the voice
and the s6 fail->pass eval beat.

### To pass (FAIL -> PASS, high confidence)
The only failing gate is the longest-static pacing cap, caused solely by the s6 eval Callout holding
still for 3.2 s. The smallest change: give the s6 card continuous motion during its hold (stamp the
PASS in late, or type the eval line, or add a slow border/re-run pulse) so no static stretch exceeds
2.5 s and the event gap drops under 3 s. That is an edit on one scene; every other gate already
passes at >=7.7 mean, so I am highly confident this single change clears the FAIL. No angle or
structure change needed.

VIEWER: FAIL

## Final watch v11 — s6 rebuilt as a moving FlowGraph (re-watch) (2026-12-27T06:59:14+05:30)

Re-watch of the current render `video/out/qu-004-reel-v11.mp4` (4,014,640 bytes, mtime
2026-12-27T06:39, ffprobe 38.0 s, 1080×1920 H.264+AAC), cover `video/out/qu-004-cover-v11.jpg`
(217,543 bytes, mtime 2026-12-27T06:40). md5 could not be computed (hashing still refused in this
sandbox, as in every v4–v9 watch); fingerprinted by size+mtime. Spec `render.reel_url` =
`.../qu-004/reel-v11.mp4`, `thumbnail.url`/`cover_url` = `.../qu-004/cover-v11.jpg` — both point at
this render. Judged from contact sheets `viewer/v11-sheet-001..004.png` (2 fps, whole reel), s6
frames `viewer/v11-s6-{28.0,29.3,30.5}.jpg`, hook/cover frames `viewer/v11-f-{0.0,1.5,3.0}.jpg` and
cover at 360 px `viewer/v11-cover-phone.jpg`. Sound off (`voice: NONE`, `music.bed: pulse`);
narration written for 7/8 scenes, not recorded — judged as a muted reel.
**These scores are predictions from simulated viewers, not data.**

Calibration (analytics/weekly-2026-52.md, n=1): the panel was far too kind on stopping power (70.5%
of real qu-001 views skipped in 3 s); a hook ≥7 needs a first frame understood in under a second
without reading two lines. This cover ("Bot said 30 days. Docs say 5.", "30"/"days"/"5" accented,
two coloured cards) is exactly that format, so the 7–8 hook stands under the harsher rule.

### v9 Blocker — status in v11 (the one thing that changed)
- **v9 FAIL: the s6 eval Callout held dead-still 3.2 s (>2.5 s cap) and opened a 3.73 s gap (>3 s cap),
  no `creative.md` exception → hard pacing-gate fail.** **FIXED.** s6-lock was rebuilt from the single
  static Callout into a `FlowGraph`: nodes "Any change" → "Run the eval / card refund timing" → "5
  business days / expected answer", with **two packet animations** running the path. The three s6
  frames pulled across the old dead window are each distinct: at **28.0 s** a "change" packet is
  mid-edge between the eval node and the answer; at **29.3 s** a second "next change" packet sits at
  the top edge while a green **PASS ✓** badge has landed on the now-green answer node; at **30.5 s**
  packets are mid-flow again under the PASS badge. The frame never sits still through the scene.
- **`engagement_stats.py` on reel-v11 confirms it:** max same-component-in-a-row back to **2** (the
  v8 3-ScoreCards run also stays fixed — s6 is a distinct component), **longest static stretch 2.2 s**
  (s1/s3/s4/s5, all ≤2.5 cap), **longest event gap 2.8 s @0:12.2 s3-cut** (≤3 cap), first motion
  0.2 s, events 56.8/min. The s6 3.2 s/3.73 s breaches are gone. All §1 pacing limits now pass with no
  exception needed.
- **Fill the dead upper half on s6 (v8/v9 Polish).** PARTLY. The three stacked nodes now span ~33–82 %
  vertical, so the frame is fuller than the v9 single low card, but a band of empty navy still sits
  between the subtitle (~18 %) and the first node (~33 %). Polish, not a gate.
- **Record the narration (v5/v6/v8/v9 Road-to-9).** NOT DONE. Still a muted reel.

### Stats (`viewer/stats.json`, v11)
- 38.0 s, 8 scenes (mean 4.75 s, max 6 s), 6 component kinds, **max same-component-in-a-row 2**. 133 words.
- First motion 0.2 s (≤0.5 ok). Events 36 (56.8/min, ≥30 ok).
- **Longest static stretch 2.2 s** (s5 0:24.6, s4 0:18.6, s3 0:12.6, s1 0:01.6) — within the 2.5 s cap.
- **Longest event gap 2.8 s @0:12.2 (s3-cut)** — within the 3 s cap (next: 2.67 s s7, 2.5 s s2, 2.5 s s1).
- Moving 52 % of runtime (v9: 44 %); 4 static stretches >2 s totalling 8.8 s — the s6 single-card
  dead hold that dragged v9 is gone, so the movement share recovers.
- Net: **every enumerated hard pacing gate passes.** The v9 FAIL cause is removed and nothing new breaks.

### Cover (`v11-cover-phone.jpg`, 360 px) — unchanged from v8/v9
- **Fresher — tap: yes.** "DEBUG THIS" + "Bot said 30 days. Docs say 5." reads as a puzzle, no jargon.
- **Working DE — tap: yes.** A concrete wrong output on a ticket; wants the cause.
- **Switcher — tap: yes.** Refund policy, two coloured cards, approachable.
- **3/3 tap.** Big accented 30/5, clean focal point, legible at 360 px, nothing clipped.

### Fresher
- **First 1.5 s:** stops: yes. Two disagreeing numbers + "DEBUG THIS" land in under a second.
- **First 3 s:** "A RAG bot said 30 days, the docs say 5 — we're debugging why." Clear problem.
- **Boredom map:**
  - `00:12.6 s3-cut: 2.2 s reading the policy doc (acceptable; the signature cut lands next).`
  - `00:27.6-00:31 s6-lock: the v9 dead hold is gone — the eval packets keep moving and PASS lands — but there is still a band of empty navy above "Any change"; mild, not a stop.`
- **Hooked:** 0:05 "It didn't invent it. It retrieved it."; 0:13 the ChunkCutter cut between a heading
  and its rule; 0:16 the big red 0.917 "#1 goes into the prompt"; 0:24 the green 0.886 flip;
  0:28 the eval packet reaching PASS; 0:31 "Check the chunk before you blame the model."
- **After:** finish yes, save yes (interview story), share maybe, follow maybe.

### Working DE
- **First 1.5 s:** stops: yes. 30 vs 5 is a real bug.
- **First 3 s:** "RAG returned the wrong refund window — bet it's retrieval, not the model." Correct.
- **Boredom map:**
  - `00:04 s2-open: "Chunking: split docs" is familiar; I stay for the cause.`
  - `00:16-00:21 s4-rank: the payoff I came for — 0.917 (broken) > 0.717 > 0.672, "one model, not a rule". Big, legible. Keep.`
  - `00:27.6-00:31 s6-lock: better than v9 — the eval actually runs the change to the expected answer and passes, and it keeps moving, so the "another card" / dead-hold beats are both gone. The idea (an eval catching drift) now lands as a payoff, not a stall.`
- **Hooked:** 0:05 "retrieved, not invented"; 0:16 the 0.917>0.717/0.672 proof; 0:28 the eval that
  fails if the answer drifts — now shown running, usable tomorrow.
- **After:** finish yes, save yes, share maybe, follow maybe.

### Switcher
- **First 1.5 s:** stops: yes. Data-prep bug, SQL-adjacent lane.
- **First 3 s:** "A retrieval/data-prep bug made the bot wrong — I want the why." Clear.
- **Boredom map:**
  - `00:16-00:21 s4-rank: readable at a glance — I study the 0.917 vs 0.672 gap.`
  - (v9's `00:27.6 s6` 3 s stall is gone — the eval flow moves through the hold; the only residual is empty navy above the first node.)
- **Hooked:** 0:13 the signature cut; 0:16 the ranked proof; 0:24 the green fix; 0:28 the eval PASS;
  the s8 snap-back to the 30-vs-5 question; the carousel's 15-term cheat-sheet is a save.
- **After:** finish yes, save yes (carousel), share maybe, follow maybe.

### §7 checklist
- First 3 s make the subject clear — **ok** (cover + s1 0:00: 30 vs 5, "DEBUG THIS").
- No animation/flow plays twice unless new — **ok** (s8 loops on the s1 contradiction, a deliberate
  re-entry per playbook §5; s4→s5 is a before/after; s6 is a distinct component).
- No scene where nothing happens — **ok** (motion in every scene; **s6 now moves throughout** — the v9
  not-ok is resolved).
- New text readable once while following motion — **ok** (4–6 s/scene; s6 ~6 words, legible).
- Table/diagram holds ≥1.5 s after complete — **ok** (ChunkCutter, s4/s5 cards, s6 flow all hold ≥1.5 s).
- Readable on phone, nothing clipped/overlapping — **ok, with note:** s4/s5 scores and the s6 nodes are
  large and legible; s6 carries a band of empty navy above the first node and s1 a dead middle band.
  Nothing clips. (Polish, not a must-fail.)
- Cover designed, one line + focal point — **ok** (strong, 3/3 tap).
- General-concept avoids tool/engine names — **ok** ("bge-small-en-v1.5" appears only as the
  data-source label on the scored cards, flagged "one model, not a rule"; RAG/chunking/cosine/evals
  are concepts).
- **Pacing (playbook §1): longest static ≤2.5 s — ok (2.2 s); longest gap ≤3 s — ok (2.8 s);** first
  motion 0.2 s ok, events 56.8/min ok, same-component-in-a-row 2 ok. No exception needed.
- No §7 "must" item is not-ok.

### Repetition vs qu-001/002/003/005
Distinct from the channel: debug-this story, ChunkCutter signature, one-question narrative,
ScoreCards before/after, and now an eval FlowGraph. Not a repeat of our last 3 pieces. Internal
repetition within cap (same-component-in-a-row 2).

### Panel scores
| | hook | pacing | novelty | clarity | payoff | shareability | visual | catchiness | overall | stops 1.5s | finishes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Fresher | 8 | 7 | 7 | 8 | 8 | 7 | 8 | 8 | 8.0 | yes | yes |
| Working DE | 7 | 7 | 7 | 8 | 8 | 6 | 8 | 7 | 7.5 | yes | yes |
| Switcher | 8 | 7 | 8 | 8 | 8 | 8 | 7 | 8 | 8.0 | yes | yes |
| **mean** | **7.7** | **7.0** | **7.3** | **8.0** | **8.0** | **7.0** | **7.7** | **7.7** | **7.8** | 3/3 | 3/3 |

Pacing recovers 6.7→7.0: the s6 rebuild removes both the v8 3-ScoreCards-in-a-row and the v9 dead
hold at once, and turns s6 into a small payoff beat (the eval visibly runs a change to PASS) instead
of a stall. Overall holds at 7.8 — the v9 FAIL was a pacing-gate breach, not a scores drop, so fixing
it clears the gate without moving the persona scores. Still below the 8.5 target: s6/s1 dead bands and
no voice.

### Gate table
| gate | needed | got |
|---|---|---|
| every hook ≥ 7 | yes | 7 / 7 / 8 — ok |
| ≥2 stop in 1.5 s | 2/3 | 3/3 — ok |
| mean overall ≥ 7.0 | 7.0 | 7.8 — ok |
| ≥2 would finish | 2/3 | 3/3 — ok |
| mean visual ≥ 7.0 | 7.0 | 7.7 — ok |
| mean catchiness ≥ 7.0 | 7.0 | 7.7 — ok |
| cover tapped by ≥2 | 2/3 | 3/3 — ok |
| no §7 "must" not-ok | — | ok |
| pacing: longest static ≤ 2.5 s | 2.5 s | 2.2 s — ok |
| pacing: longest gap ≤ 3 s | 3 s | 2.8 s — ok |
| pacing: first motion / events / same-component | all | 0.2 s / 56.8/min / 2 — ok |
| not a repeat of last 3 | — | ok |

### Blockers
None — every gate passes. The v9 pacing FAIL is resolved by the s6 FlowGraph rebuild.

### Polish (optional, lifts toward 8.5; never causes FAIL)
| fix | where | why it loses viewers | owner | score it lifts |
|---|---|---|---|---|
| Close the empty navy band above "Any change" on s6: raise the three-node flow ~120 px or draw the subtitle-to-node connector earlier so the eye has somewhere to go at the top of the scene | s6 0:27–0:31 | a band of dead navy under the subtitle makes the eval beat read lower-weighted than it should right before the takeaway | visual-director | Switcher visual 7→8 |
| Close the dead middle band on s1: lift the two 30/5 cards ~120 px toward the title or scale them ~1.1× | s1 0:00–0:04 | a large empty gap between title and cards on the first frame = the cover; tighter lands the contradiction harder | visual-director / packaging-designer | Fresher/Switcher visual +0.5 |
| Record the narration | whole reel | a muted reel makes the viewer read every title line; voice halves the load and lets the eye follow motion | composer/scriptwriter | Fresher 8→8.5, Working DE 7.5→8 |

### Keep
- Cover + s1/s8: the real 30-vs-5 contradiction, instant read, honest. The s8 loop snaps back to the open question.
- s2 "It didn't invent it. It retrieved it." — the twist that reframes the whole bug.
- s3 ChunkCutter signature: the cut falling between a heading and its rule is the share-frame.
- s4/s5 ScoreCards: 0.917 (broken) > 0.717 > 0.672, then green 0.886 fix, "one model, not a rule". The proof is the frame.
- **s6 as a moving eval FlowGraph — the right fix: distinct component (no 3-in-a-row) AND it keeps moving (no dead hold) AND it shows the eval running a change to PASS. Keep it.**
- s7 EndCard recap + "Check the chunk before you blame the model."
- The carousel: 6 terms in the reel, all 15 in the carousel — focused reel, save-worthy grid.

### Road to 9
| idea | what the viewer sees | which persona and score it lifts, from → to | effort | what it risks |
|---|---|---|---|---|
| Make the s6 eval literally catch the bug: one packet carries "got 30 days" and fails red before the "5 business days" change passes green | the eval visibly fails on the drift it prevents, then passes — the payoff of the whole reel on one beat | Working DE payoff 8→9 & novelty 7→8; Switcher novelty 8→9 | edit (add a fail packet in the existing FlowGraph) | adds ~1 s; must stay inside the s6 slot |
| Record the narration | the reel plays with a voice, halving the muted reading load | Fresher 8→8.5, Working DE 7.5→8 | edit (voice track) | none; IG still works muted |
| A 3 s guess-before-reveal over s4 | "Which piece did the search hand the bot?" freeze on the three cards before 0.917 lights | Fresher 8→9, Working DE 7.5→8 | new component beat | adds ~3 s; must stay an overlay |

An 8.5 is in reach without new facts: the s4 proof lands as the hero and s6 is now a moving payoff —
close the s6/s1 dead bands and add voice and the mean clears target. A 9 needs the voice and an s6
fail→pass eval beat.

VIEWER: PASS
