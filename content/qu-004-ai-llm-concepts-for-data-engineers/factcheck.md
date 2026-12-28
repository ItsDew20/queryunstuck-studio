# qu-004 Fact-check — v11 render re-check: "Why your RAG bot gave the wrong answer" (Angle A)

Re-checked 2026-12-27 on the **rendered v11 assets** (status `storyboarded`; a PASS leaves it as is).
Per brief, since the v9 pass **only two things changed**: (1) `s6-lock` moved from a static Callout
eval card to a **FlowGraph** flow diagram with new node labels, to clear the panel v9 pacing breach;
(2) the audio was **re-levelled** (QA v9 blocker: peak −0.9 dBFS over the −1 dBFS ceiling). Pulled
frames every 0.5 s (76 frames) from `video/out/qu-004-reel-v11.mp4` — ffprobe: H.264 1080×1920 30 fps
+ AAC, **38.10 s**, 4.01 MB < 100 MB (matches `render.duration_sec` 38.1). `ffmpeg volumedetect`:
**max_volume −1.7 dB, mean −17.1 dB** (sample peak now under the −1 dBFS ceiling — the v9 clip is gone).
Confirmed the rest unchanged by eye: s1 (f3), s2 (f13), s3 signature (f27), s4 0.917/0.717/0.672 (f39),
s5 0.886/0.829/0.779 (f50), s7 EndCard (f66), s8 loop-back Comparison 30≠5 (f74) — all identical to the
v9/v8-verified frames. Spec carousel text, `captions.srt`, `caption.md`, `youtube.md`, cover-v11 and
`carousel-v11/slide-03` all match the previously fact-checked strings.

**Result: s6 renders correctly as the new eval FlowGraph and every on-screen string in the reel (s1–s8),
the cover, the 8 carousel slides, `captions.srt`, `caption.md` and `youtube.md` is accurate, on-source
and matches the fact-checked wording. The s4/s5 similarity scores still match `research.md` exactly. PASS.**

## Previous findings — status in the current render

| prev | was | now |
|---|---|---|
| NOTE 6 (v6) | s4 "0.886" on the bare "5 business days" chunk | **STILL FIXED.** s4 shows 0.917 / 0.717 / 0.672 (every-2-lines split); 0.886 is on s5's merged heading chunk "Card refunds: processed within 5 business days." Both match `research.md`. |
| NOTE 7 (v6) | a no-score "—" row ranked above a scored row | **STILL FIXED.** s4 rows all scored, ranks descending (0.917 #1 / 0.717 #2 / 0.672 #3); s5 0.886 #1 / 0.829 #2 / 0.779 #3. |
| "re-rank" wording (v6) | said "re-rank" though no re-ranker is used | **STILL FIXED.** s5 "Now the right piece ranks first"; slide 3 "The right piece then ranks first". |
| caption/youtube v3 (v6) | "Temperature 0 / 15 AI terms" | **STILL FIXED.** Debug-story copy; carousel caption numbers Chunking=1…Fine-tuning=15 matching slides. |
| s6-lock component (v9) | Callout eval card ("EVAL · RUN AFTER EVERY CHANGE", "PASS ✓") | **CHANGED → FlowGraph.** Title zone "Lock it with an eval / A repeatable test of the answer / It fails if the answer drifts" **unchanged**. New nodes: "Any change" → "Run the eval" (sublabel "card refund timing") → "5 business days" (sublabel "expected answer"), packet "change"/"next change", green "PASS ✓" badge on the answer node. No new claim — a change runs the eval, which checks the answer against the expected value and passes; still an automated repeatable test (Anthropic develop-tests). Verified f56/f59/f61. |
| audio peak (QA v9) | −0.9 dBFS, over −1 dBFS ceiling | **FIXED (audio concern, QA scope).** v11 sample peak −1.7 dB. True-peak unverified in sandbox; renderer/QA should confirm against the −2 dB target, but no clip and under the ceiling. |

## On-screen text vs sources (rendered v11)

| # | sev | where | exact current text | verdict | source |
|---|---|---|---|---|---|
| 1 | — | cover-v11 / s1 / s8 | "DEBUG THIS" / "Bot said 30 days. Docs say 5." / cards "Bot says 30 days" (red) ≠ "Docs say 5 business days" (green), both tagged "illustrative" | Invented sample, tagged on-screen; two numbers plainly disagree, stands alone muted. | invented sample (tagged) |
| 2 | — | s2 (f13) | "First guess: the model hallucinated." / "But '30 days' was in the retrieved text." / "It didn't invent it. It retrieved it." / strike "Hallucinated?" → "It retrieved it." + Retrieved: "…processed within 30 days. Card refunds:" | True — 30 came from the retrieved chunk; does not claim "not a hallucination". | Anthropic contextual-retrieval |
| 3 | — | s2 narration / slide 2 | "RAG cuts/reduces hallucination — bad retrieval brings it back" | Mitigations reduce, not eliminate; RAG quality depends on retrieval. | reduce-hallucinations + glossary |
| 4 | — | s3 (f27) | "Chunking: split docs into retrievable pieces" / "The splitter cut every 2 lines." / "A heading got split from its rule"; refund-policy.md 5 lines, broken piece "processed within 30 days.  Card refunds:" lifted | Chunk def + chunk-boundary cause; 3-chunk split parses correctly; signature beat true. | Anthropic contextual-retrieval |
| 5 | NOTE | s4 (f39) | "Search ranks each piece by similarity" / "The broken piece scores highest"; Q + **0.917** (broken, #1, "goes into the prompt") / **0.717** / **0.672**; note "bge-small-en-v1.5 · one model, not a rule" | Scores match `research.md` lines 39–40 exactly; ranks descending; rank-by-cosine + same-model supported, strongly caveated. Scores `needs_manual_check` (fastembed download blocked). | research.md; OpenAI embeddings; scikit-learn; bge card |
| 6 | — | s5 (f50) | "Fix: split on headings" / "Now the right piece ranks first"; **0.886** (card rule, #1 green, "bot: 5 business days") / **0.829** / **0.779** | Scores match `research.md` lines 40–41 exactly; heading split keeps the rule with its heading; ranks first. | research.md; LangChain MarkdownHeaderTextSplitter |
| 7 | — | s6 (f56/f59/f61, **now FlowGraph**) | "Lock it with an eval" / "A repeatable test of the answer" / "It fails if the answer drifts"; nodes "Any change" → "Run the eval" (card refund timing) → "5 business days" (expected answer); packet "change"/"next change"; "PASS ✓" | Repeatable automated test run on any change, checked against the expected answer. Component changed (Callout → FlowGraph); same claim, no new fact. | Anthropic develop-tests |
| 8 | — | s7 (f66) | "Check the chunk before you blame the model." / "Bad retrieval looks exactly like a bad model." / "Save this for your next interview"; steps CHUNKED WRONG → SPLIT ON HEADINGS → EVAL PASSED | Recap; answer quality depends on retrieval. | Anthropic glossary (RAG) |
| 9 | — | carousel slide 2 | 5 lines incl. "RAG reduces hallucination — bad retrieval brings it back" | Supported (reduce-not-eliminate + RAG depends on retrieval). | reduce-hallucinations + glossary |
| 10 | — | carousel slide 3 (verified in render) | "Split on structure (headings), not every N lines" / "Keep each rule under its heading" / "The right piece then ranks first (one embedding model, not a rule)" / "Or prepend context to each chunk (cut failed lookups ~49% in Anthropic's tests)" / "Add an eval that reruns on every index rebuild" | Verified verbatim: "prepending … context to each chunk before embedding"; "reduced the top-20-chunk retrieval failure rate by 49%"; eval-on-rebuild → develop-tests. | anthropic.com/news/contextual-retrieval; develop-tests |
| 11 | — | carousel slides 4–7 | 15 term definitions, numbered **continuous 1→15** (4: 1–3, 5: 4–8, 6: 9–12, 7: 13–15), engine-neutral | All match the fact-checked set; numbering continuous. No vendor names on concept slides. | glossary / OpenAI / pgvector / scikit-learn / tool-use / develop-tests / mitigate-jailbreaks |
| 12 | — | captions.srt (14 cues) | word-for-word s1–s8; s6 cues 9 (27–29 "Lock it with an eval / A repeatable test of the answer") + 10 (29–31 "It fails if the answer drifts") | Matches the reel exactly; windows aligned to scene times; min cue 1.5 s. | — (derived from scenes) |
| 13 | — | caption.md / youtube.md | debug-story copy; "Sample data; scores from one embedding model, not a rule"; carousel list numbered Chunking=1…Fine-tuning=15 | Matches slides and the fact-checked term set. | (derived from scenes + sources) |

Engine-neutral check: the reel carries no vendor/tool names on screen except `bge-small-en-v1.5` in
s4/s5 — a specific measured example where the number is model-dependent, captioned "one model, not a
rule"; naming the model is correct here (behaviour differs by model). Carousel/caption term slides are
vendor-neutral. ✓

## Code / data results

`code_blocks` is empty → nothing for `run_snippet.py` to execute (0 blocks). The bge-small-en-v1.5 /
all-MiniLM-L6-v2 cosine scores could not be reproduced (fastembed model download needs blocked network),
so they remain `needs_manual_check` as in every prior pass. Every score now on screen (s4: 0.917 /
0.717 / 0.672; s5: 0.886 / 0.829 / 0.779) matches the recorded fastembed values in `research.md` lines
39–41 exactly, the load-bearing claim (coarse cut ranks the "30 days / Card refunds:" chunk first; the
heading split flips it) is logically sound, and the on-screen caveat "one embedding model, not a rule"
stands.

## Carried NOTES (non-blocking)

| # | sev | where | problem | action |
|---|---|---|---|---|
| N1 | NOTE | s5 lower rows | `research.md` gives the two non-winning heading-split scores as "0.829, 0.779" without stating ownership; render assigns 0.829 → "Bank transfer…30 days.", 0.779 → "Refund policy". Plausible; does not affect the 0.886-ranks-#1 claim. | optional re-run if fastembed ever available |
| N2 | NOTE | audio true-peak | volumedetect reports sample peak (−1.7 dB), not true-peak; QA should confirm the re-level against the −2 dB target with a true-peak meter. | QA scope, not fact |
| N3 | NOTE | scratch frames | 76 `video/out/v11_*.jpg` frames left from this pass; build-output dir, not tracked content. | housekeeping |

## Stretch (optional; for the creative-director — opened and checked, carried forward)

1. **cosine distance ≠ similarity gotcha.** pgvector's `<=>` returns cosine *distance* (1 − similarity);
   sort **ascending** or you rank the worst match first. Micro-line near s4: "cosine distance = 1 −
   similarity; sort ascending." Source: pgvector README (in sources[]).
2. **Reranking adds more.** Anthropic: contextual + BM25 cut failures 49%, **67% with reranking**. A
   slide-3 add-on "reranking took it to ~67%" extends the already-cited number. Source:
   anthropic.com/news/contextual-retrieval (opened).
3. **A second model flips the winner.** `research.md` records all-MiniLM-L6-v2 scoring the bad chunk
   0.817 but the correct chunk 0.921 — one model already prefers the right piece on the bad split. A
   one-line "another model ranked it differently — hence 'not a rule'" would make the caveat concrete.
   Source: sentence-transformers/all-MiniLM-L6-v2 card + research.md (in sources[]).

VERDICT: PASS
