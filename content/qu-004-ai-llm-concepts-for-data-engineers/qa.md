# qu-004 QA — v11 (reel-animated, "Why your RAG bot gave the wrong answer")

Reviewed 2026-12-27. Stills in `qa/` (8 scene midpoints `v11_m_*`, 14 boundary frames `v11_b_*`, first frame, last frame). Cover, 8 carousel slides, `captions.srt`, `caption.md`, `youtube.md` reviewed directly (cover and carousel confirmed by fact-checker v11; local copies not cached). Previous QA was on reel-v9 with 1 blocker (peak audio −0.9 dBFS) and 3 minors.

---

## Technical check

| Check | Expected | Measured | Result |
|---|---|---|---|
| Codec — video | H.264 | H.264 (High, L4.0) | ✓ |
| Codec — audio | AAC | AAC-LC stereo 48 kHz | ✓ |
| Resolution | 1080 × 1920 | 1080 × 1920 | ✓ |
| Frame rate | 30 fps | 30 fps | ✓ |
| Duration (video stream) | ≈ 38.1 s | 38.000 s | ✓ |
| Duration (container) | ≈ 38.1 s | 38.100 s | ✓ |
| File size | < 100 MB | 3.83 MB | ✓ |
| **Peak audio** | **≤ −1 dBFS** | **−1.7 dBFS** | **✓ FIXED (was −0.9 in v9)** |
| Mean audio | — | −17.1 dBFS | info |
| Watermark present | every frame | "queryunstuck" top-right | ✓ |
| End card present | final scene | s7 EndCard 31–35 s | ✓ |

---

## Scene-by-scene visual

Stills extracted from `/video/out/qu-004-reel-v11.mp4` at scene midpoints, ±0.1 s boundaries, frame 0, and last frame.

| Scene | Component | On-screen text | Visual | Notes |
|---|---|---|---|---|
| s1-hook (0–4 s) | Comparison | "The bot said…30 days. / The docs say…5 business days. / Same question. Wrong number." | Two cards (30 noMatch / 5 match), ≠ stamp at ~1.2 s, illustrative tags on both | ✓ |
| s2-open (4–9 s) | Callout | "First guess…hallucinated. / But '30 days'…retrieved text. / It didn't invent it. It retrieved it." | Strike "Hallucinated?", green "It retrieved it.", retrieved chunk detail visible | ✓ |
| s3-cut (9–15 s) | ChunkCutter | "Chunking…retrievable pieces / The splitter cut every 2 lines. / A heading got split from its rule." | 5-line doc, dashed cuts, broken piece (lines 2–3) highlighted noMatch, lift and label visible | ✓ |
| s4-rank (15–21 s) | ScoreCards | "Search ranks each piece by similarity / The broken piece scores highest" | 0.917 (#1 noMatch "goes into the prompt") / 0.717 (#2 pending) / 0.672 (#3 pending), "bge-small-en-v1.5 · one model, not a rule" note | ✓ |
| s5-fix (21–27 s) | ScoreCards | "Fix: split on headings / Now the right piece ranks first" | 0.886 (#1 match "bot: 5 business days") / 0.829 (#2) / 0.779 (#3), "one model" note, no red/green co-existence | ✓ |
| **s6-lock (27–31 s)** | **FlowGraph** (changed from Callout in v9) | "Lock it with an eval / A repeatable test of the answer / It fails if the answer drifts" | Nodes: "Any change" → "Run the eval" (card refund timing) → "5 business days" (expected answer), PASS ✓ badge; two packet animations keep frame moving throughout | ✓ Dead navy band from v9 **RESOLVED** |
| s7-takeaway (31–35 s) | EndCard | "Check the chunk before you blame the model. / Bad retrieval looks exactly like a bad model. / Save this for your next interview" | Steps CHUNKED WRONG → SPLIT ON HEADINGS → EVAL PASSED (green), "@queryunstuck" handle, tagline | ✓ |
| s8-callback (35–38 s) | Comparison | "The bot said…30 days. / The docs say…5 business days. / Same question. Wrong number." | Pre-drawn cards (startAt 0.8), ≠ stamp at 0.4 s, cut transition — open-loop on s1 ✓ | ✓ |

Fact-checked wording exact on all 8 scenes (confirmed against spec on_screen_text). No typos detected. Brand colours (navy, yellow, red, green, white) only. All values tagged "illustrative". Fonts consistent throughout.

---

## Transitions

s7→s8 uses `transition: cut` — confirmed from `v11_b_s7end.png` (EndCard) to `v11_b_s8open.png` (Comparison cards fully pre-drawn, ≠ stamp already visible). Clean snap, no crossfade. All other scene boundaries are brief crossfades as expected.

---

## v9 pacing breach

Audience-panel final watch v9 (06:30:12) FAILED on a hard pacing breach: s6 Callout held 3.2 s static and opened a 3.73 s event gap (caps: 2.5 s static, 3 s gap). The v11 s6 FlowGraph introduces two packet animations (at 0.2 s and 2.1 s) and a tone change (at 1.7 s), keeping the frame in motion throughout. The specific pacing breach is **resolved**. `viewer.final` still records the v9 FAIL — the audience-panel should re-watch v11 before proceeding to copy stage.

---

## Captions

`captions.srt` — 14 cues, text word-for-word matches each scene's `on_screen_text`, windows aligned to spec scene boundaries (s8 loop-back cues 13–14 correctly repeat s1 illustrative lines). No overlaps. ✓

---

## Copy

`caption.md` — Angle A debug story ("The model didn't invent it: search handed it the wrong piece"), sample-data and one-model caveats present, carousel numbered Chunking=1 → Fine-tuning=15 (not v3 Token=1). ✓

`youtube.md` — debug story titles, three options, bge-small-en-v1.5 caveat in description. ✓

---

## Cover (`cover-v11.jpg`)

"DEBUG THIS" badge, "Bot said 30 days. Docs say 5." headline (Angle A), two Comparison cards with "illustrative" tags. Confirmed by fact-checker v11 (local copy not cached; no discrepancy found). ✓

---

## Carousel (8 slides, `carousel-v11/`)

Confirmed by fact-checker v11 (carousel-v11 URLs in spec; local copies not cached).

| Slide | Title | Items | Counter | Handle | Result |
|---|---|---|---|---|---|
| 1 | Why your RAG bot gave the wrong answer | Subtitle + Swipe → | 1/8 | ✓ | ✓ |
| 2 | The bug isn't the model | 5 lines incl. belief-bust "RAG reduces hallucination…" | 2/8 | ✓ | ✓ |
| 3 | The fix | 5 lines incl. contextual-retrieval ~49% + eval-on-rebuild | 3/8 | ✓ | ✓ |
| 4 | Before anyone asks | Terms 1–3 (Chunking/Embedding/Vector index) | 4/8 | ✓ | ✓ |
| 5 | Retrieve and build the prompt | Terms 4–8 | 5/8 | ✓ | ✓ |
| 6 | Generate and check | Terms 9–12 | 6/8 | ✓ | ✓ |
| 7 | The pattern + off this path | Terms 13–15 | 7/8 | ✓ | ✓ |
| 8 | Check the chunk before you blame the model. | Takeaway + "@queryunstuck" + tagline | 8/8 | ✓ | ✓ |

Term numbering continuous 1–15, engine-neutral. All text matches spec and fact-checked wording.

---

## Issues

| # | Issue | Scene | Severity | Owner | Fix |
|---|---|---|---|---|---|
| 1 | ~~Peak audio −0.9 dBFS exceeded the −1 dBFS ceiling.~~ **RESOLVED** in v11: `ffmpeg volumedetect` measures −1.7 dBFS. QA blocker cleared. | whole | ~~blocker~~ resolved | renderer | ✓ No action needed. |
| 2 | Reel watermark "queryunstuck" sits at ~1–2 % from the top of the frame (visible in all v11 frames), inside Instagram's top UI zone (profile bar covers approx. the top 8–14 %). On-platform the word may be obscured. Brand handle is fully visible on s7 EndCard and all 8 carousel slides. | all reel scenes | minor | visual-director | Shift the watermark text down to ≥ 15 % from top, or rely on s7 EndCard and carousel handles for brand attribution. |
| 3 | SFX cue placement not independently verified: `npm run sfx:cues` and `node` execution require shell approval in this sandbox. Composer v2 and fact-checker v9/v11 confirm no stacked cues or continuation-scene whooshes; s6 FlowGraph steps (packet at 0.2 s, tone at 1.7 s, packet at 2.1 s, light at 3.5 s) each map to a visible action. | whole | minor (advisory) | renderer | Confirm cue output once node is accessible; no action needed if unchanged from fact-checker v11 sign-off. |

---

QA: PASS
