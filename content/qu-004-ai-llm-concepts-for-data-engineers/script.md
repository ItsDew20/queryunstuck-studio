# qu-004 script: Why your RAG bot gave the wrong answer (reel-animated + carousel)

## v4 — Angle A, "Debug this" (2026-12-27, from creative.md v4; CONCEPT: PASS)

**Format change:** `reel-list` → `reel-animated`. The reel is now one debug story, not a 15-term
tour. The 15 fact-checked terms stay in the carousel and caption (word for word). Only the six terms
the story needs are named on screen: **RAG, chunking, embedding, cosine similarity, prompt, evals.**

**Hook (frame 0 = cover):** The bot said 30 days. The docs say 5.
Two numbers that plainly disagree; no vocabulary needed to feel the problem.

**The surprise:** the wrong answer was not made up. "30 days" was in the text the search handed over.
A splitter that cut the doc every 2 lines left a heading ("Card refunds:") stuck to the wrong rule
("…processed within 30 days."). The bug is in data preparation, before the model runs.

**Sample data (invented, from research.md Angle A).** A tiny refund-policy doc, 5 short lines:
```
Refund policy
Bank transfer refunds:
processed within 30 days.
Card refunds:
processed within 5 business days.
```
Question on screen: "How long do card refunds take?" The correct answer is 5 business days.
- Cut every 2 lines → pieces: [Refund policy / Bank transfer refunds:], [processed within 30 days. /
  Card refunds:], [processed within 5 business days.]. The middle piece mentions card refunds AND says
  30 days, so it ranks first and the bot answers "30 days".
- Cut on headings → the piece "Card refunds: processed within 5 business days." stays whole and ranks
  first, so the bot answers "5 business days".
All "30" / "5" values are illustrative sample data, tagged on screen.

**Embedding scores shown on screen are labelled "one embedding model, not a rule".** From sources[]:
BAAI/bge-small-en-v1.5, cosine similarity. Bad cut: the "30 days / Card refunds:" piece 0.917 (top).
Other broken-split pieces: 0.717, 0.672. Heading cut: the correct piece 0.886 (top), others 0.829, 0.779. Do not generalise beyond this sample.

**Signature picture:** the cut line falling between a heading and its rule, then the broken piece alone
on screen: "processed within 30 days.  Card refunds:". That is the share frame.

**Closing line:** "Check the chunk before you blame the model."

**Total:** 35.0 s (4.0 + 5.0 + 6.0 + 6.0 + 6.0 + 4.0 + 4.0). reel-animated range 25–90 s.

### Scenes
On-screen text stands alone (muted autoplay). Narration is the voice track only. Components/props are
the visual-director's; only the intended motion is described in the beat.

| scene id | sec | on-screen text | what moves on screen | narration |
|---|---|---|---|---|
| s1-hook | 4.0 | The bot said: refunds take 30 days. / The docs say: 5 business days. / Same question. Wrong number. | Frame 0 (cover): a support-chat bubble "Refunds take 30 days" sits above the refund-policy doc with "Card refunds … 5 business days" lit. At 0.4 a red link snaps between the two numbers; "Same question. Wrong number." stamps in at 1.2. | "Your RAG bot says refunds take thirty days. Your docs say five. Same question, wrong number — so what broke?" |
| s2-open | 5.0 | First guess: the model hallucinated. / But '30 days' was in the retrieved text. / It didn't invent it. It retrieved it. | The chat bubble flips to show "hallucination?" at 0.3. At 1.6 the retrieved chunk opens under it and the words "…within 30 days." highlight: the 30 was already in what the search returned. | "First guess: it hallucinated. But open the chunk the search handed over — thirty days is right there. The model didn't invent it. It retrieved it. RAG cuts hallucination, but bad retrieval brings it right back." |
| s3-cut | 6.0 | Chunking: split docs into retrievable pieces / The splitter cut every 2 lines. / A heading got split from its rule. | The 5-line doc appears. At 1.0 dashed cut lines drop every 2 lines. At 2.6 the **signature beat**: a cut falls between "…within 30 days." and "Card refunds:", and the broken piece lifts out alone: "processed within 30 days.  Card refunds:". | "Why was it in there? The doc got chunked — split into pieces. The splitter cut every two lines, and one cut landed between a heading and its rule." |
| s4-rank | 6.0 | Search ranks each piece by similarity / The broken piece scores highest | Three large cards, the every-2-lines pieces, with scores 0.917 / 0.717 / 0.672; 0.917 turns red, "#1, goes into the prompt". Note: "bge-small-en-v1.5 · one model, not a rule". | "The search scores every piece against the question. The broken one scores highest, so it goes into the prompt." |
| s5-fix | 6.0 | Fix: split on headings / Now the right piece ranks first | Same layout, heading split: 0.886 (card refund rule, green, "bot: 5 business days") / 0.829 / 0.779. | "Cut at the headings instead. The card rule stays whole, ranks first, and the bot can answer five business days." |
| s6-lock | 4.0 | Lock it with an eval / A repeatable test of the answer / It fails if the answer drifts | Flow: a change runs the eval, reaches "5 business days", PASS; a second change repeats it. | "Then lock it with an eval — a repeatable test that fails the moment that answer drifts again." |
| s7-takeaway | 4.0 | Check the chunk before you blame the model. / Bad retrieval looks exactly like a bad model. / Save this for your next interview | The takeaway line stamps centre at 0.3 over the moved-cut picture; the handle/watermark holds. Last frame is this card. | "Check the chunk before you blame the model. Bad retrieval looks exactly like a bad one. Save this for your next interview." |

### Terms named on screen (6) and where
- **RAG** — s1 narration/framing ("your RAG bot"); defined in the carousel/caption.
- **Chunking** — s3, exact definition line.
- **Embedding** — s4.
- **Cosine similarity** — s4.
- **Prompt** — s4 ("goes into the prompt").
- **Evals** — s6, exact definition line.
The other 9 terms live only in the carousel and caption (the 15 stay complete there).

### Accuracy notes (for fact-checker)
- "It didn't invent the 30 … it retrieved it." Per research.md, say exactly this; do **not** claim
  "this is not a hallucination" (our hallucination definition covers any false/unsupported output).
  The point is the number was retrieved, not fabricated.
- "Chunking: split docs into retrievable pieces" and chunk-boundary cause → Anthropic contextual
  retrieval ("the choice of chunk … boundary … can affect retrieval performance").
- "embeds each piece", "ranks by cosine similarity", scores → OpenAI embeddings guide (rank by cosine
  similarity), scikit-learn (cosine similarity), BAAI/bge-small-en-v1.5 model card (the 0.917 / 0.886
  tested scores). On-screen caveat required: "one embedding model, not a rule."
- "split on headings, not every 2 lines" / "rule stays with its heading" → LangChain
  MarkdownHeaderTextSplitter, "structural boundaries keep related content together" (secondary).
- "Evals: repeatable tests of output quality" and the test row → Anthropic develop-tests.
- "RAG: retrieve relevant data, then generate" and "Check the chunk before you blame the model."
  (answer quality depends on what is retrieved) → Anthropic glossary RAG entry.
- NEW (factcheck Stretch 2) "RAG reduces hallucination — bad retrieval brings it back" (carousel
  slide 2; s2 narration "RAG cuts hallucination, but bad retrieval brings it right back") → Anthropic
  reduce-hallucinations (mitigations reduce but do not eliminate) + glossary (RAG). Opened and
  pre-checked in factcheck.md Stretch 2.
- NEW (factcheck Stretch 1) "Or prepend context to each chunk (contextual retrieval)" (carousel
  slide 3) → Anthropic contextual retrieval (prepend chunk-explaining context before embedding;
  figure confirmed in factcheck.md Stretch 1). Same URL already in sources[].
- Carousel caveat "one embedding model, not a rule" is now attached to the re-rank line (factcheck
  NOTE 12), not a standalone orphaned line.
- 30 / 5 and the policy lines are invented sample data, tagged "illustrative" on screen; not a claim
  about any specific model's output.
- No token counts, window sizes, prices, or tokens-per-word ratios anywhere.
- No code_blocks: the embedding scores come from the fastembed test recorded in sources[]; they are
  not shown as a runnable snippet, so there is nothing for run_snippet.py to execute.

### Carousel v4 (8 slides; the 15 terms stay complete here)
| # | kind | title | lines / subtitle |
|---|---|---|---|
| 1 | cover | Why your RAG bot gave the wrong answer | The bot said 30 days. The docs say 5. |
| 2 | list | The bug isn't the model | retrieved-not-invented, RAG reduces-not-removes hallucination, the splitter cut, the heading split, bad retrieval = bad model |
| 3 | list | The fix | split on structure, keep rule with heading, re-rank (one model, not a rule), or prepend context (contextual retrieval cut failed lookups ~49%), add an eval that reruns on every index rebuild |
| 4 | list (start 1) | Before anyone asks | terms 1–3 |
| 5 | list (start 4) | Retrieve and build the prompt | terms 4–8 |
| 6 | list (start 9) | Generate and check | terms 9–12 |
| 7 | list (start 13) | The pattern + off this path | terms 13–15 |
| 8 | takeaway | Check the chunk before you blame the model. | Save this for your next interview |

Caption keeps all 15 definitions in the same groups and path-order numbers (copywriter).

### Polish pass (2026-12-27, after VIEWER: PASS v4)
Applied the wording/structure items from viewer.md "Final watch v4" Polish and the useful, pre-checked
Stretch items from factcheck.md. No reel on-screen text changed, so the beats the panel passed stand.
- **s4 guess stamp** (viewer Polish + factcheck NOTE 8): the chosen "Broken piece" chip now gets a
  green ✓ (it *is* the highest-scorer, i.e. the correct guess) instead of a bare red ✗; the red
  "#1 — into the prompt" row tag still carries the bad outcome. `stamp[0].tone` noMatch → match,
  `mark: "check"`.
- **s2 narration** (Stretch 2): added "RAG cuts hallucination, but bad retrieval brings it right back."
- **Carousel slide 2** (Stretch 2): added "RAG reduces hallucination — bad retrieval brings it back".
- **Carousel slide 3** (Stretch 1 + NOTE 12): caveat merged into the re-rank line; added
  "Or prepend context to each chunk (contextual retrieval)".
Left to the visual-director / animator (not scriptwriter scope): the remaining s4 layout polish
(one zone, enlarge the ranking rows) and the s5 tile timing (hold "30 days" red only until the strike).
New carousel claims and the belief-bust narration are sourced but need a fact-check pass and a
re-render of the carousel; the stamp change needs a reel re-render.

### Polish pass (2026-12-27, after VIEWER: PASS v5)
Applied the latest viewer.md "Final watch v5" structure/wording item and two more pre-checked Stretch
items from factcheck.md. No reel on-screen text for s1–s7 changed, so the beats the panel passed stand.
- **s8-callback loops on the contradiction, not the fix** (viewer v5 Polish/Road-to-9 #3): s8 no longer
  replays the 30→5 StrikeSwap. It re-shows the s1 "Bot says 30 / Docs say 5" Comparison cards with the
  red ≠, held for ~1 s, then `transition: cut` — so the IG autoplay loop re-enters on the open question
  (the mystery), not a second copy of the s5 fix. on_screen_text reuses s1's exact illustrative lines
  (no new claim). Component StrikeSwap → Comparison; the visual-director/animator re-storyboards and
  the renderer re-cuts s8.
- **Carousel slide 3, contextual-retrieval number** (factcheck Stretch 1): the prepend-context line now
  reads "Or prepend context to each chunk (contextual retrieval cut failed lookups ~49%)" → Anthropic
  contextual retrieval (contextual embeddings + BM25 cut top-20 retrieval failures ~49%). Opened and
  pre-checked in factcheck.md Stretch 1; same URL already in sources[].
- **Carousel slide 3, interview/CI eval line** (factcheck Stretch 3): "Add an eval so it can't silently
  regress" → "Add an eval that reruns on every index rebuild" (makes the interview payoff — "how would
  you catch this in CI?" — explicit) → Anthropic develop-tests (automated test cases). Opened and
  pre-checked in factcheck.md Stretch 3.
Left to the visual-director / animator: re-storyboard s8 as the Comparison loop-back; the s4 resize +
centre (viewer v5 Road-to-9 #1) and recorded narration (Road-to-9 #2) remain their/the composer's
scope. The two new slide-3 sub-claims are sourced but need a fact-check pass and a carousel re-render.

---

## Superseded
v3/v2 ("Temperature 0 can still give different answers", the 15-term RAG-path tour) reached the panel
at 6.0 against an 8.5 target and was reset by the creative-director to Angle A. The v2 beat map,
component copy (N1–N12) and the earlier v1 three-card list are in git history and in creative.md.
