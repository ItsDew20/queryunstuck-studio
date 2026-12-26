# qu-004 script: 15 Must-Know AI/LLM Concepts for Data Engineers (reel-list + carousel)

## v2 (2026-10-22, from creative.md)

**Hook (frame 0, #1 from creative.md):** Temperature 0 can still give different answers.
**Angle:** "What happens when…": follow one question ("How long do refunds take?") through a RAG app.
Each term lights up where it acts, in a lower-third spotlight. The full cheat-sheet comes only on the last frame.
**Series:** N Must-Know. Badge for this piece "15 MUST-KNOW", counter "15 MUST-KNOW · n/15", 0/15 on frame 0, 15/15 green on the sheet.
**Total:** 30.0 s (3.0 + 4.0 + 4.0 + 4.4 + 4.0 + 7.6 + 3.0). Reel-list range is 15-30 s.
**Numbering:** 1-15 in path order (the order the terms appear), so the counter only goes up.
Definitions are the 15 fact-checked v1 lines, word for word. Only the number prefix changed.

### Scenes
Times in "what moves" are scene-local seconds (global time in brackets). `on_screen_text` holds the
title-zone lines plus the spotlight lines (`"<n>. <term>: <def>"`, drawn only through the spotlight).
Text drawn inside components is listed in "Component copy" below and goes into `props`, not into
`on_screen_text`, so the title zone doesn't draw it twice.

| scene id | seconds | on-screen title/text | what moves on screen | optional narration |
|---|---|---|---|---|
| s1-hook | 3.0 | Temperature 0 can still give different answers. / Per Anthropic and Google Cloud docs / One question. 15 AI terms. | Frame 0: hook line and both run cards fully drawn (cover). 0.0-0.3 Run 2 card nudges in; 0.4 red "≠" slams between the cards; 1.0 verdict "Same input. Output can differ." types on; 1.6 kicker and counter chip "15 MUST-KNOW · 0/15" pop in | "Temperature zero can still give you different answers. Here's one question, and fifteen AI terms." |
| s2-ingest | 4.0 | Before anyone asks / 1. Chunking: split docs into retrievable pieces / 2. Embedding: a vector of numbers for meaning / 3. Vector index: structure for fast similarity search | New view and camera on the left lane. 0.4 doc card splits into 3 chunk tiles (spotlight 1); 1.6 blue dots carry them into Embedding and the tiles turn into number strips (spotlight 2); 2.8 strips drop into Vector index (spotlight 3). Counter 1 → 3 | "Before anyone asks, your docs are chunked, embedded and indexed." |
| s3-retrieve | 4.0 | One question / 4. ANN search: approximate; trades recall for speed / 5. Cosine similarity: how closely two vectors align | 0.0 camera pans right; packet colour flips blue → yellow. 0.2 question chip enters; 0.6 it passes through the same Embedding node (re-lit, sublabel N5); 1.0 it reaches Vector index along the "ANN search" edge (spotlight 4); 2.4 three candidate chunks rank, the nearest moves out green, the others go grey (spotlight 5) | "Then a question arrives. It's embedded too, and the index finds the closest match." |
| s4-prompt | 4.4 | 6. Prompt: the instructions and data you send / 7. Token: a chunk of text the model reads / 8. Context window: max tokens per request, output included | New component. 0.4 instructions, question and chunk chips slide into a Prompt card (spotlight 6); 1.6 [12.6] the card shatters into uneven token tiles, note "Splits vary by model" (spotlight 7); 2.9 tiles arc into the context-window bar, the empty end segment pulses "The answer counts too" (spotlight 8) | "That becomes the prompt, split into tokens, inside a context window that has to fit the answer too." |
| s5-generate | 4.0 | 9. Temperature: controls randomness; 0 can still vary | 0.2 [15.6] model block appears, temperature dial needle sweeps to 0 (spotlight 9). 0.6 violet answer tiles drop one by one into the reserved segment while the answer types out. 2.2 [17.6] answer line toggles between the hook's two wordings with a red "≠" (callback), looping until the cut | "Temperature zero. Same prompt, and the wording can still change." |
| s6-check | 7.6 | 10. Hallucination: output that is false or unsupported / 11. Guardrails: checks on inputs and outputs / 12. Evals: repeatable tests of output quality / 13. RAG: retrieve relevant data, then generate / 14. Tool calling: model emits a call; app or API runs it / 15. Fine-tuning: further train a model on your own data | Back to the map, camera on Answer. 0.2 [19.6] a different answer "Within 30 days" turns red and is struck through next to the green chunk (spotlight 10, note "Even with RAG, it can happen."); 1.6 shield gates pulse on the model's in and out edges (spotlight 11); 3.0 dashed eval lane draws a test row and stamps ✕ (spotlight 12); 4.4 [23.8] zoom out to the full map, "RAG" bracket snaps over the loop (spotlight 13); 5.6 and 6.6 two dashed grey nodes slide in outside the bracket, "Not in this request" (spotlights 14, 15). Counter 10 → 15 | "Worse: an answer the chunk doesn't support. Guardrails check what goes in and out; evals replay saved tests. Zoom out: that loop is RAG. Tool calling and fine-tuning sit outside this request." |
| s7-sheet | 3.0 | RAG answers depend on what you retrieve. / Before anyone asks / Retrieve and build the prompt / Generate and check / The pattern + off this path / Screenshot this sheet (items 1-15 = the exact s2-s6 lines, in ListCard `groups`; the schema allows 6 `on_screen_text` items) | New full-frame view. All 15 lines are on screen in 4 groups from the first frame; a highlight sweeps down item by item over about 2.4 s; counter ticks to 15/15 green; CTA chip "Screenshot this sheet". Last frame = the full sheet | "RAG answers depend on what you retrieve. Screenshot this sheet." |

### Component copy (goes in props; fact-check these too)
| id | scene | exact text | where |
|---|---|---|---|
| N1 | s1 | "Temperature 0 can still give different answers." + chip "Per Anthropic and Google Cloud docs" | title zone (also carousel cover subtitle) |
| N2 | s1, s5 | "Run 1" / "Run 2"; subtitle on both "Same prompt · temperature 0"; answers "Refunds take 5 business days." / "Refunds are processed within 5 business days."; corner tag "illustrative" | Comparison cards (s1); TokenWindow `output.texts` (s5) |
| N3 | s1 | verdict "Same input. Output can differ."; stamp "≠"; kicker "One question. 15 AI terms." | Comparison verdict + stamp; kicker in title zone |
| N4 | s2, s3 | lane labels "Before anyone asks" and "One question"; nodes "Docs", "Chunking", "Embedding", "Vector index", "Question", "Answer"; doc card "Refunds are processed within 5 business days."; question chip "How long do refunds take?" | title zone + FlowGraph |
| N5 | s3 | Embedding sublabel during the question pass: "Same embedding model as the docs" | FlowGraph sublabel. Sources: OpenAI embeddings guide (code-search example), Anthropic embeddings docs. Not "the same way": query and document `input_type` differ (researcher, 2026-10-22) |
| — | s3 | edge label "ANN search"; top chunk "…within 5 business days." | FlowGraph |
| — | s4 | part chips: "Instructions" ("Answer from the retrieved chunk."), "Question" ("How long do refunds take?"), "Retrieved chunk" ("Refunds are processed within 5 business days."); card title "Prompt"; bar label "Context window" | TokenWindow `parts`, `window.label` |
| N6 | s4 | "Splits vary by model" | spotlight `note` on item 7 |
| N7 | s4 | "The answer counts too" | TokenWindow `window.reservedLabel` |
| — | s5 | node "Model"; dial label "Temperature", value 0 | TokenWindow `dial` |
| N8 | s6 | "Even with RAG, it can happen." | spotlight `note` on item 10 |
| N9 | s6 | bad answer chip "Within 30 days", tag "not in the retrieved chunk", shown next to "…within 5 business days." | FlowGraph Answer node + strike |
| N10 | s6 | eval row, 3 lines: "Test: refund question" / "expected 5 business days" / "got 30 days ✕" | dashed Evals lane |
| N11 | s6 | "Not in this request" over dashed "Tool calling" and "Fine-tuning"; gate labels "check in" / "check out" | FlowGraph |
| — | s6 | bracket label "RAG: retrieve relevant data, then generate" (same words as item 13) | FlowGraph `bracket` |
| N12 | s7, carousel | group headings "Before anyone asks" (1-3) · "Retrieve and build the prompt" (4-8) · "Generate and check" (9-12) · "The pattern + off this path" (13-15) | ListCard `groups` |

The instructions chip text "Answer from the retrieved chunk." is sample prompt text, not a claim. The
"5 days" and "30 days" are sample data from research.md's worked example and are tagged illustrative.

### Arrows drawn (structure claim, research steps 1-7)
Solid: Docs → Chunking → Embedding → Vector index (ingestion lane, before the question).
Solid: Question → Embedding → Vector index (edge label "ANN search").
Solid: Vector index → top chunk → Prompt; Prompt → Model → Answer.
Dashed: Answer → Evals (an offline test lane that replays a saved question, not a gate on live requests).
Guardrail gates sit on the Model's input edge and output edge (not a final step).
No edges to Cosine similarity (it is the ranking inside the index step), Tool calling or Fine-tuning
(dashed, outside the RAG bracket, "Not in this request").

### Blocked / fallbacks
- **N5 (and the Question → Embedding arrow) is blocked on a source.** research.md step 4 says "A user
  query is embedded the same way", but no `sources[].claim` states it. Per creative.md, the researcher
  adds a source (or confirms the OpenAI embeddings guide / Anthropic contextual retrieval says it
  outright and updates the claim). If no source can be found, drop the N5 sublabel; the fact-checker
  then rules on whether the Question → Embedding edge can stay.
- **Carousel slide 3** should be `kind: "scene"` (the zoomed-out RAG map). The schema on this branch
  only allows cover/list/takeaway, so it is a `list` slide for now (lines below). Switch it to
  `{kind: "scene", title: "Where each term shows up"}` once capability 7 lands; the visual-director
  fills component/props.

### Carousel v2 (8 slides)
| # | kind | title | lines / subtitle |
|---|---|---|---|
| 1 | cover | 15 AI terms, one RAG request | Temperature 0 can still give different answers. |
| 2 | list | 3 gotchas to remember | Temperature, Context window, ANN search lines (exact) |
| 3 | list (temp; target `scene`) | Where each term shows up | "Before anyone asks: Docs → Chunking → Embedding → Vector index" / "One question: Question → Embedding → Vector index (ANN search)" / "Top chunk → Prompt → Model → Answer" / "Guardrails: checks on the model's input and output" / "Evals: a side lane that replays saved test questions" / "Not in this request: Tool calling, Fine-tuning" |
| 4 | list, start 1 | Before anyone asks | items 1-3 |
| 5 | list, start 4 | Retrieve and build the prompt | items 4-8 |
| 6 | list, start 9 | Generate and check | items 9-12 |
| 7 | list, start 13 | The pattern + off this path | items 13-15 |
| 8 | takeaway | RAG answers depend on what you retrieve. | Save this for your next interview |
Slide 3's lines are the arrows above written out; they go away when the slide becomes the map.

### Accuracy notes (for fact-checker)
- The 15 definitions are unchanged from factcheck.md rows 3-17; only the numbers changed (path order).
  Sheet headline = row 18.
- Hook and N3 rest on the Anthropic glossary: "identical inputs may produce different outputs across
  API calls". The hook says "can", and the source chip names both vendors whose docs state it, Anthropic and Google Cloud (rule 7). The verdict
  "Same input. Output can differ." describes the two illustrative run cards (fact-check v2 pass 2: PASS).
  if you judge it reads as universal.
- Both run answers say the same fact (5 business days) in different words, so the hook doesn't imply
  that temperature 0 causes wrong answers.
- Kicker "One question. 15 AI terms.": all 15 appear; 14 and 15 are shown as "Not in this request".
- No token counts, window sizes or tokens-per-word ratios anywhere; the bar has no numbers.
- No code_blocks (pgvector SQL can't run in DuckDB).

---

## v1 (superseded)


**Hook (first 1.5 s):** 15 AI/LLM terms data engineers must know.

**Total:** 27 s (title 2.5 + 3 x 7 + end 3.5). Three dense cheat-sheet cards; items reveal one by one, then the
full card holds so viewers can screenshot. The full list is repeated in the caption.

Grouping: the 15 terms from research.md, grouped by job rather than strict pipeline order so each
card reads as one idea. Numbering runs 1-15 across the three cards.

| scene id | seconds | on-screen title/text | what moves on screen | optional narration |
|---|---|---|---|---|
| s1-title | 2.5 | 15 AI/LLM terms / for data engineers / Three cards. Screenshot them. | Title snaps in; "15" counts up; subtitle fades in | "15 AI terms every data engineer should know." |
| s2-model | 7 | Talking to the model / 1. Token: a chunk of text the model reads / 2. Context window: max tokens per request, output included / 3. Prompt: the instructions and data you send / 4. Temperature: controls randomness; 0 can still vary / 5. Tool calling: model emits a call; app or API runs it | Card header, then items 1-5 reveal ~1.2 s apart; full card holds last ~1 s | "Talking to the model." |
| s3-data | 7 | Finding the right data / 6. Chunking: split docs into retrievable pieces / 7. Embedding: a vector of numbers for meaning / 8. Cosine similarity: how closely two vectors align / 9. Vector index: structure for fast similarity search / 10. ANN search: approximate; trades recall for speed | Same reveal rhythm; items continue numbering from 6 | "Finding the right data." |
| s4-reliable | 7 | Making answers reliable / 11. RAG: retrieve relevant data, then generate / 12. Fine-tuning: further train a model on your own data / 13. Hallucination: output that is false or unsupported / 14. Evals: repeatable tests of output quality / 15. Guardrails: checks on inputs and outputs | Same reveal rhythm; full card holds | "Making answers reliable." |
| s5-end | 3.5 | RAG answers depend on what you retrieve. / Save this for your next interview | Takeaway line types on; save prompt + watermark | "What you retrieve shapes the answer. Save this." |

### v1 accuracy notes (for fact-checker)
- Token: no tokens-per-word ratio; tokens can be words, subwords, characters or bytes (glossary).
- Context window: prompt plus generated output; no model sizes (OpenAI concepts, Anthropic context windows).
- Prompt and vector index: deliberately generic, modest definitions (researcher marked them weakly sourced).
- Temperature: explicitly says 0 is not fully deterministic (Anthropic glossary).
- Tool calling: model emits a structured call; the app (client tools) or the API provider (server tools) runs it (Anthropic tool-use overview).
- ANN: approximate indexes trade recall for speed (pgvector README, HNSW paper).
- Hallucination: no claim that anything eliminates it.
- End takeaway: RAG quality depends on retrieved data (Anthropic glossary RAG entry).
- No code snippet; code_blocks left empty (pgvector SQL can't run in DuckDB).
