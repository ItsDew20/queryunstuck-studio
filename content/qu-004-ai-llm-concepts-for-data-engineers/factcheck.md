# qu-004 Fact-check: 15 Must-Know AI/LLM Concepts for Data Engineers

## v2 (2026-10-22, fact-checker)

Scope: the v2 script (script.md "## v2", spec.json `scenes[]`, `carousel.slides[]`) at commit 200945b. I opened these pages again on 2026-10-22: the Anthropic glossary, context-windows, reduce-hallucinations, mitigate-jailbreaks, develop-tests, tool-use overview, embeddings, and contextual retrieval pages; the OpenAI embeddings guide (raw HTML grepped for exact quotes); the pgvector README. For N1 I also opened Google Cloud Vertex AI "content generation parameters", OpenAI "advanced usage" and the OpenAI Chat Completions reference. For an N5 caveat I opened the Voyage 4 blog post.

### Renumbering and v1 definitions

I checked this with a script, not by eye. Every `"n. Term: definition"` line in `scenes[].on_screen_text` was compared with the v1 lines in this file (rows 3-17 below).
- **All 15 definitions match v1 character for character.** Only the number prefix changed. The numbers run 1-15 in scene order with no gaps or repeats.
- Carousel slides 4-7 (`start` 1, 4, 9, 13) give the same 15 lines with the same numbers.
- The three lines on slide 2 match v1 exactly.
- The sheet headline "RAG answers depend on what you retrieve." is unchanged (v1 row 18).

Result: **PASS**.

### New lines N1-N12

| # | Line (exact) | Verdict | Source (quote) | Fix |
|---|---|---|---|---|
| N1 | Hook "Temperature 0 can still give different answers." | Supported | Anthropic glossary: "Even with temperature set to 0, the results will not be fully deterministic, and identical inputs might produce different outputs across API calls." Google Vertex AI parameters: "A temperature of 0 means that the highest probability tokens are always selected. In this case, responses for a given prompt are mostly deterministic, but a small amount of variation is still possible." OpenAI advanced usage: "Chat Completions are non-deterministic by default". | none |
| N1 | Chip "Per Anthropic's API glossary" | Accurate; **not required** | Two independent vendors (Anthropic, Google) document the claim, and the line is hedged with "can". Neither rule 7 nor the sources require naming one vendor. I added the Vertex AI page to `sources[]`, so the chip may be dropped, or widened to "Per Anthropic and Google Cloud docs". Keeping it as is is also correct. | optional |
| N2 | "Run 1" / "Run 2"; "Same prompt · temperature 0"; "Refunds take 5 business days." / "Refunds are processed within 5 business days."; tag "illustrative" | Supported | Sample data (research.md worked example), labelled illustrative. Both runs state the same fact in different words, which matches the glossary's "multiple variations in phrasing". It does not claim any real model produced them. | none |
| N3 | Verdict "Same input. Different output." | **FAIL: reads as universal** | The sources say variation "might" happen and that outputs are "mostly deterministic" (Vertex). The verdict states different output as a flat outcome. With the sound off, and without the cards' context once screenshotted, it reads as "same input gives different output", which is false as a general rule. | Required: **"Same input. Output can differ."** |
| N3 | Kicker "One question. 15 AI terms." | Supported | Self-referential. All 15 terms appear, and 14-15 are marked "Not in this request". | none |
| N4 | Lane labels "Before anyone asks" / "One question"; nodes Docs, Chunking, Embedding, Vector index, Question, Answer; doc card and question chip | Supported | Contextual retrieval: RAG works "by preprocessing a knowledge base" (chunk, embed, "Store these embeddings in a vector database"), then "At runtime, when a user inputs a query..." OpenAI code-search example: functions are "indexed by the text-embedding-3-small model" before the query is embedded. | none |
| N5 | Sublabel "Same embedding model as the docs" | Supported (as a description of this pipeline) | OpenAI embeddings: "To perform a code search, we embed the query in natural language using the same model." Anthropic embeddings: documents and query both use `model="voyage-4"` ("Next, convert it into an embedding and conduct a nearest neighbor search"). The researcher was right to reject "the same way": Voyage uses `input_type` "query" vs "document" with different prepended prompts. Caveat: the Voyage 4 post says its four models "produce compatible embeddings" and documents "asymmetric retrieval" (documents and queries embedded with different models). So this is the standard pattern and true for the pipeline drawn, but **not a universal rule**. Don't upgrade it to "must" or "always" in the caption or narration. | none on screen; caveat for copy |
| N6 | "Splits vary by model" | Supported | Anthropic glossary, Tokens: tokens "can correspond to words, subwords, characters, or even bytes"; "the number of characters a token represents depends on the model and the language"; a newer tokenizer "produces approximately 30 percent more tokens for the same text". | none |
| N7 | "The answer counts too" | Supported | Anthropic context windows: "The output Claude generates for the turn, including its extended thinking, counts too." OpenAI concepts (v1 row 4): "the prompt and the generated output combined". | none |
| N8 | "Even with RAG, it can happen." | Supported | Anthropic reduce-hallucinations: hallucination includes text "inconsistent with the given context"; the grounding techniques ("Use direct quotes for factual grounding", "only use information from provided documents") "significantly reduce hallucinations, they don't eliminate them entirely". Glossary RAG: "the effectiveness of RAG depends on the quality and relevance of ... the knowledge that is retrieved". | none |
| N9 | Chip "Within 30 days", tag "not in the retrieved chunk", next to "…within 5 business days." | Supported | It illustrates the "inconsistent with the given context" case. Sample data. | none |
| N10 | Eval row "Test: refund question" / "expected 5 business days" / "got 30 days ✕" | Supported | Anthropic develop-tests: test cases with expected outputs; "Automate when possible: Structure questions to allow for automated grading (for example, ... string match ...)". | none |
| N11 | "Not in this request" over Tool calling and Fine-tuning; gates "check in" / "check out" | Supported | Fine-tuning: "further training a pretrained language model" (glossary), which is training time and not part of a request. Tool calling: the glossary RAG entry says the model "does not necessarily retrieve the data (but can with tool use and a retrieval function)". In the request drawn, the app retrieves, so "Not in this request" is correctly scoped. It must not become "RAG doesn't use tools". Gates: see the guardrails structure row below. | none |
| N12 | Headings "Before anyone asks" (1-3), "Retrieve and build the prompt" (4-8), "Generate and check" (9-12), "The pattern + off this path" (13-15) | Supported | Only the first heading claims order, and N4 supports it. The rest are group labels. "Generate and check" holds Guardrails even though the input check runs before generation; the heading groups terms and does not order them, and the map shows the gate on the input edge. "off this path" is scoped. | none |
| — | s3 edge "ANN search"; top chunk "…within 5 business days." | Supported | pgvector: "You can add an index to use approximate nearest neighbor search, which trades some recall for speed." So a lookup through the index is ANN, which fits the index drawn. | none |
| — | s4 chips "Instructions" / "Question" / "Retrieved chunk" into "Prompt"; bar "Context window" | Supported | Glossary RAG: retrieved information is "passed to the model along with the original query". Contextual retrieval: "the most relevant chunks are added to the prompt sent to the generative model". | none |
| — | s5 dial "Temperature" 0; answer toggles between the two N2 wordings | Supported | as N1/N2 | none |
| — | Bracket "RAG: retrieve relevant data, then generate" | Supported | Same words as item 13 (v1 row 13) | none |
| — | s7 "Screenshot this sheet"; counter "15 MUST-KNOW · n/15" | CTA / label | n/a | none |

### Structure (arrows, order, lanes; visual-director rule 6)

| Drawn structure | Verdict | Source |
|---|---|---|
| Ingestion (Docs → Chunking → Embedding → Vector index) happens before the query | Supported | Contextual retrieval: preprocessing (chunk, embed, store), then "At runtime, when a user inputs a query". OpenAI code-search example indexes first, then embeds the query. |
| Question → Embedding (the same node, re-lit) | Supported | OpenAI "using the same model"; Anthropic/Voyage example uses voyage-4 for both (see the N5 caveat) |
| Embedding → Vector index, edge "ANN search" | Supported | pgvector README (index means ANN); HNSW paper |
| Vector index → top chunk | Supported | OpenAI: "use the cosine similarity between the embedding vectors of the query and each document, and return the highest scored documents"; Anthropic example takes `argmax`. One chunk is a valid top-1 simplification; typical RAG uses top-K ("most relevant chunks"). |
| top chunk → Prompt → Model → Answer | Supported | Glossary RAG; contextual retrieval ("added to the prompt sent to the generative model") |
| Guardrail gates on the Model's input and output edges, not a final step | Supported | Mitigate-jailbreaks, input side: "pre-screen user input before it reaches your main conversation", "Filter user input ... before it reaches Claude", "Screen tool outputs before Claude acts on them". Output side: "Regularly analyze outputs", "output blocked by content filtering policy". Reduce-hallucinations: "verify each claim ... after it generates a response". |
| Evals as a dashed offline side lane (dashed Answer → Evals, replaying a saved question) | Supported | Develop-tests: test cases with expected answers, automated grading, run in the "iterative testing and refinement" loop before "ship". It is not a gate on live requests, which the dashed lane shows correctly. |
| No edge to Cosine similarity (it is the ranking inside the index step) | Supported | OpenAI embeddings ("We recommend cosine similarity"; ranking quote above); pgvector `<=>` cosine distance, `vector_cosine_ops`. Showing the ranking as part of the lookup is correct. |
| Tool calling and Fine-tuning off the path, dashed, outside the RAG bracket | Supported (scoped "Not in this request") | See N11 |

### Carousel v2

| Slide | Line(s) | Verdict | Fix |
|---|---|---|---|
| 1 | "15 AI terms, one RAG request" / "Temperature 0 can still give different answers." | Supported. The title frames the walk-through, and slide 7 marks 14-15 as off the path. | none |
| 2 | "3 gotchas to remember" + 3 lines | Lines match v1 exactly; the title is a label | none |
| 3 | "Before anyone asks: Docs → Chunking → Embedding → Vector index" | Supported (structure rows 1, 3) | none |
| 3 | "One question: Question → Embedding → Vector index (ANN search)" | Supported (rows 2-3) | none |
| 3 | "Top chunk → Prompt → Model → Answer" | Supported (rows 4-5). "Top chunks" would be more general; optional. | optional |
| 3 | "Guardrails: checks on the model's input and output" | Supported (row 6) | none |
| 3 | "Evals: a side lane that replays saved test questions" | Supported (row 7) | none |
| 3 | "Not in this request: Tool calling, Fine-tuning" | Supported (N11) | none |
| 4-7 | Group titles + items 1-15 | Supported (N12; renumbering check) | none |
| 8 | "RAG answers depend on what you retrieve." / "Save this for your next interview" | Supported (v1 row 18) / CTA | none |

### Narration (optional audio; checked because v1 checked it)

- s3 "and the index finds the nearest chunk": ANN is approximate (item 4), so this is slightly too strong. It is advisory only and does not block. Suggested: "and the index finds the closest match."
- All other narration lines restate supported lines: s5 "the wording can still change"; s6 "evals replay saved tests", "outside this request".

### Not fact errors (for other stages)

- `carousel.urls` still lists 5 v1 slide URLs, but there are 8 v2 slides. The renderer should regenerate them.
- Copy must keep the N5 caveat: say "same model" as the usual pattern, never "must". It must also not say tools are never part of RAG.

### Code results

- `code_blocks[]` is empty, because pgvector SQL can't run in DuckDB. `.venv/bin/python scripts/run_snippet.py content/qu-004-ai-llm-concepts-for-data-engineers` exited 0 with no output. There was nothing to execute.

### v2 required fixes (scriptwriter)

1. N3, s1 Comparison verdict (component props; check that it isn't also in `on_screen_text`): replace "Same input. Different output." with **"Same input. Output can differ."**

Everything else in v2 passes. After fix 1, only that line needs a re-check.

---

## v1 (superseded)

Pass 2 (after loop 1), 2026-10-17, fact-checker. I re-read spec.json and script.md, including all narration. Every URL in `sources[]` was opened in pass 1 (19 sources, including the scikit-learn metrics guide and the "prompt" section of OpenAI concepts). The pass-1 quotes below are reused for lines that did not change. Each line that changed in loop 1 was checked again as a new claim. All on-screen lines are 60 characters or less.

### Loop 1 fixes

| Pass-1 issue | New text | Result |
|---|---|---|
| Item 5 overgeneralised ("your code runs it") | "5. Tool calling: model emits a call; app or API runs it" | Fixed. Covers client tools and server tools |
| Item 12 misleading ("more data") | "12. Fine-tuning: further train a model on your own data" | Fixed |
| Item 13 too narrow ("fluent ... false") | "13. Hallucination: output that is false or unsupported" | Fixed |
| End line overgeneralised ("only as good as your data") | "RAG answers depend on what you retrieve." Narration: "What you retrieve shapes the answer. Save this." | Fixed |
| s1/hook "One screen" false with 3 cards | s1 "Three cards. Screenshot them."; hook "15 AI/LLM terms data engineers must know." | Fixed |
| Optional items 2, 4, 8, 9 | Applied; checked as new claims below | All supported |

### Claims

| # | Scene | On-screen claim | Verdict | Source | Fix |
|---|---|---|---|---|---|
| 1 | s1 | "15 AI/LLM terms / for data engineers" | Supported | Self-referential; s2-s4 list 15 terms | none |
| 2 | s1 | "Three cards. Screenshot them." | Supported | script.md: three ListCards (s2, s3, s4), each with a full-card hold | none |
| 3 | s2 | "1. Token: a chunk of text the model reads" | Supported | OpenAI concepts: "process text in chunks called tokens"; Anthropic glossary: words, subwords, characters or bytes | none |
| 4 | s2 | "2. Context window: max tokens per request, output included" (NEW) | Supported | OpenAI concepts: "the prompt and the generated output combined must be no more than the model's maximum context length"; Anthropic context windows: "Everything in the request counts toward the context window... The output Claude generates for the turn... counts too" | none. Note for copy and narration: do not equate this with the `max_tokens` API parameter, which caps output only. |
| 5 | s2 | "3. Prompt: the instructions and data you send" | Supported | OpenAI concepts: inputs "are also referred to as 'prompts'"; "providing instructions or some examples" | none |
| 6 | s2 | "4. Temperature: controls randomness; 0 can still vary" (NEW) | Supported | Anthropic glossary: "controls the randomness"; "Even with temperature set to 0, the results will not be fully deterministic and identical inputs may produce different outputs across API calls" | none. "can" is correctly hedged. |
| 7 | s2 | "5. Tool calling: model emits a call; app or API runs it" (FIXED) | Supported | Anthropic tool-use overview: "returns a structured call that your application executes (client tools) or that Anthropic executes (server tools)" | none |
| 8 | s3 | "6. Chunking: split docs into retrievable pieces" | Supported | Anthropic contextual retrieval: "Break down the knowledge base... into smaller chunks of text" | none |
| 9 | s3 | "7. Embedding: a vector of numbers for meaning" | Supported | OpenAI embeddings: "a vector (list) of floating point numbers"; distance "measures their relatedness" | none |
| 10 | s3 | "8. Cosine similarity: how closely two vectors align" (NEW) | Supported | scikit-learn metrics 8.8.1: normalised dot product = "the cosine of the angle between the points denoted by the vectors". "Align" describes direction (angle) correctly and ignores magnitude | none |
| 11 | s3 | "9. Vector index: structure for fast similarity search" (NEW) | Supported | pgvector README: exact search by default; "You can add an index to use approximate nearest neighbor search, which trades some recall for speed". HNSW "has better query performance than IVFFlat". HNSW paper: search "boosts the performance... and allows a logarithmic complexity scaling". So speed is the stated reason for the index | none |
| 12 | s3 | "10. ANN search: approximate; trades recall for speed" | Supported | pgvector README: "trades some recall for speed"; HNSW paper: "approximate K-nearest neighbor search" | none |
| 13 | s4 | "11. RAG: retrieve relevant data, then generate" | Supported | Anthropic glossary RAG entry; Lewis et al. 2020 | none |
| 14 | s4 | "12. Fine-tuning: further train a model on your own data" (FIXED) | Supported | Anthropic glossary: "further training a pretrained language model using additional data"; OpenAI model-optimization: provide "the kinds of inputs and outputs you expect in your application" | none |
| 15 | s4 | "13. Hallucination: output that is false or unsupported" (FIXED) | Supported | Anthropic reduce-hallucinations: "factually incorrect or inconsistent with the given context"; Ji et al. survey | none |
| 16 | s4 | "14. Evals: repeatable tests of output quality" | Supported | Anthropic develop-tests: measurable criteria, test cases, "Automate when possible"; OpenAI: evals "measure model output" | none |
| 17 | s4 | "15. Guardrails: checks on inputs and outputs" | Supported | Anthropic mitigate-jailbreaks: input screens and validation, "Screen tool outputs", "Regularly analyze outputs" | none |
| 18 | s5 | "RAG answers depend on what you retrieve." (FIXED) | Supported | Anthropic glossary: "the effectiveness of RAG depends on the quality and relevance of the external knowledge base and the knowledge that is retrieved at runtime" | none |
| 19 | s5 | "Save this for your next interview" | CTA, no claim | n/a | none |
| 20 | headers | "Talking to the model" / "Finding the right data" / "Making answers reliable" | Labels, no claim | n/a | none |
| 21 | narration | "15 AI terms every data engineer should know." / card headers / "What you retrieve shapes the answer. Save this." | Supported (opinion and labels; the last line matches row 18) | as above | none |

No model-specific numbers on screen. Nothing vendor-specific is stated as universal.

### Not on screen (for the copywriter)

These do not block this verdict, but neither option should be picked:
- `hook_options[0]` ("...now get asked about") has no source.
- `hook_options[2]` ("on one screen") contradicts the three-card layout.

### Code results

- `code_blocks[]` is empty. `.venv/bin/python scripts/run_snippet.py content/qu-004-ai-llm-concepts-for-data-engineers --write` exited 0 and printed nothing. There was nothing to execute.

v1 verdict (superseded): PASS


---

Pass 1 v2 verdict: FAIL (N3).

## v2 pass 2 (2026-10-22, fact-checker)

I reviewed the uncommitted diff of script.md and spec.json against pass 1. The only on-screen and narration changes are the three below. The other hunks are the history and the two sources added in pass 1. No definitions, carousel lines or other component copy changed, so the renumbering result still holds.

| Item | New text | Where checked | Verdict |
|---|---|---|---|
| N3 verdict (required) | "Same input. Output can differ." | script.md s1 "what moves" and the N3 component-copy row. It is not in `on_screen_text` or the carousel, and the old wording no longer appears in either. | **PASS.** Hedged, and it matches the sources: the Anthropic glossary says identical inputs "might produce different outputs", and Vertex AI says "a small amount of variation is still possible". |
| N1 chip | "Per Anthropic and Google Cloud docs" | spec s1 `on_screen_text[1]`; script.md s1 row and N1 row | **PASS.** Both vendors are in `sources[]`: the Anthropic glossary (temperature entry), and the Google Cloud Vertex AI "content generation parameters" page at docs.cloud.google.com, which says "A temperature of 0 means that the highest probability tokens are always selected. In this case, responses for a given prompt are mostly deterministic, but a small amount of variation is still possible." Calling it "Google Cloud docs" is accurate. The chip names exactly the two sources that state the claim and widens nothing beyond them. |
| s3 narration (advisory) | "...and the index finds the closest match." | spec s3 `narration`; script.md s3 row | **PASS.** It no longer implies exact nearest-neighbour results from an ANN index. |

Non-blocking cleanup:
- script.md's "Accuracy notes" bullet still says "the source chip names the vendor" and "tighten it to 'can differ' if you judge...". Both are internal notes, not on screen; the scriptwriter should update them.
- creative.md, the plan document, still shows the old N1 and N3 wording. The script and spec are the source of truth.
- `carousel.urls` (5 URLs for 8 slides) is still for the renderer.

Code: `code_blocks[]` is still empty. There is nothing to execute.

All v2 lines, arrows, carousel lines and the renumbering are now supported. Status set to `fact-checked`.

VERDICT: PASS
