# qu-004 creative: v2 concept and rework plan (reel + carousel)

Creative-director, 2026-10-22. This replaces the v1 structure (TitleCard, three identical FlowGraph
cards, EndCard), which the panel failed at 4.0/10. The 15 fact-checked definitions stay word for word.
The story, order, framing and visuals around them change.

## The surprise
Two gotchas are already fact-checked and buried as list items in v1 (factcheck rows 4 and 6):
- **Temperature 0 is not fully deterministic.** Identical inputs may produce different outputs
  across API calls (Anthropic glossary).
- **The context window counts the output too**, not only what you send (Anthropic context-windows
  doc, OpenAI concepts).

The data-engineering twist, from research.md "How the RAG pipeline works": three of the 15 terms
(chunking, embedding, vector index) are **pipeline work done before anyone asks a question**. The
question then reuses the same embedding step. That is the part a data engineer owns, and v1 never
showed it.

## Angle / format twist
**"What happens when…": follow one question through a RAG app.** qu-003 (the previous reel-list)
was a myth-bust list ("Parquet is a file format. Iceberg is not."), so this angle is different.
Every term lights up where it acts, one at a time, big. The full cheat-sheet appears only as the last
frame.

**Why not the panel's exact order** (prompt → tokens → context window → chunk → embed → index → ANN →
retrieve → generate → eval/guardrail): it is not the real order, and the visual structure is a claim.
- Chunk → embed → index happens to the **documents, before the question** (research steps 1-3). The
  question is embedded later, the same way (step 4).
- The **prompt is assembled after retrieval**: retrieved chunks are placed in the prompt, inside the
  context window (step 6). So prompt, tokens and context window come after ANN, not before.
- **Evals** are repeatable tests (factcheck row 16), so they are drawn as a dashed side lane that
  replays a saved question, not as a gate on every live request.
- **Guardrails** check inputs and outputs (row 17), so they are drawn as two gates, one on the model's
  input edge and one on its output edge, not as a final step.
- **Tool calling** and **fine-tuning** are not used by this request, so they appear as dashed nodes
  outside the path, with no edges, labelled "Not in this request".
- **Cosine similarity** has no arrow of its own. It is shown as the ranking inside the vector index
  step.

## Hooks (ranked)
| # | Hook (≤ 10 words) | First frame (frame 0 is also the cover) |
|---|---|---|
| 1 | **Temperature 0 can still give different answers.** | Two answer cards side by side, both fully drawn on frame 0: "Run 1" / "Run 2", each tagged "Same prompt · temperature 0", with two different wordings of the same refund answer. A red "≠" slams between them at 0.4 s. Series chip "15 MUST-KNOW · 0/15" top-left. |
| 2 | Your context window counts the answer too. | A horizontal context-window bar already half full of blue prompt-token tiles on frame 0. Violet answer tiles start stacking into the same bar at 0.2 s. |
| 3 | One question. 15 AI terms. Watch them light up. | The zoomed-out RAG map, dim on frame 0. A yellow question chip enters from the right at 0.2 s and the first node lights up. |

**Pick: #1.** It is the most counter-intuitive line, it is already fact-checked as an item, it is
concrete, and the reel pays it off at 0:15.6, when the temperature dial appears and the two wordings
come back. #2 becomes the second gotcha at 0:14. #3 is the kicker line at 1.6 s.

Both hook answers say the same thing in different words. Neither is wrong, so the hook doesn't imply
that temperature 0 causes hallucinations.

## Beat map (30.0 s, reel-list range 15-30 s)
Numbers run 1-15 in the order the terms appear (path order), so the counter only goes up.

| t (s) | beat | what happens | interrupt |
|---|---|---|---|
| 0.0-3.0 | **Hook** | Two run cards (drawn on frame 0), "≠" stamp at 0.4, verdict at 1.0, kicker "One question. 15 AI terms." at 1.6 | opening motion ≤ 0.4 s |
| 3.0-7.0 | **Tension 1: before anyone asks** | Camera on the left lane. Docs split into chunks (1 Chunking), chunks become number strips (2 Embedding), strips drop into the index (3 Vector index) | new view + camera at 3.0 |
| 7.0-11.0 | **The question arrives** | Camera pans right. A yellow question chip goes through the **same** Embedding node, then the index (4 ANN search). Three candidate chunks rank and the nearest one pulls out green (5 Cosine similarity) | pan + packet colour flips blue → yellow at 7.0 |
| 11.0-15.4 | **Reveal 1: building the prompt** | New component. The question, the chunk and an instructions card slide into a Prompt card (6). The card shatters into uneven token tiles (7). The tiles fill a context-window bar; the empty end segment pulses "the answer counts too" (8) | new component at 11.0; shatter at 12.6 |
| 15.4-19.4 | **Payoff of the hook** | Model with a temperature dial set to 0 (9). Violet answer tiles stream into the reserved bar segment (gotcha 2 lands). The answer text toggles between the hook's two wordings with "≠" (callback to the hook) | dial + callback at 15.6, toggle at 17.6 |
| 19.4-27.0 | **Tension 2 → reveal 2** | Camera on Answer. A different, unsupported answer turns red and is struck through against the green chunk (10 Hallucination). The in/out gates pulse (11 Guardrails). A dashed test-case row shows ✕ (12 Evals). **Zoom out**: a bracket snaps over the whole loop (13 RAG). Two dashed nodes slide in outside the bracket (14 Tool calling, 15 Fine-tuning) | red flip at 19.6; zoom-out at 23.8 |
| 27.0-30.0 | **Payoff / CTA** | Full cheat-sheet on one screen: headline "RAG answers depend on what you retrieve.", 15 lines in 4 groups, a highlight sweep runs down the items, counter ticks to 15/15 green, chip "Screenshot this sheet". The last frame is the sheet | new full-frame view at 27.0 |

Pacing targets (playbook reels): first motion 0.4 s (≤ 0.5); a term or packet event at least every
1.4 s (gap ≤ 3); about 40 storyboard events, about 80/min (≥ 30); components in order Comparison,
FlowGraph ×2, TokenWindow ×2, FlowGraph, ListCard, so never more than 2 in a row; a pattern interrupt
at 3.0, 7.0, 11.0, 15.6, 19.6, 23.8 and 27.0 (largest gap 4.4 s). No still holds: the spotlight
card, the camera or the sweep is always moving.

**Recorded trade-off (not a pacing exception):** each term gets about 1.3 s on screen as one big term
plus its definition (8-10 words). That is fast to read. It is deliberate: in the reel the picture
carries the meaning, and the full text comes back on the final sheet, in the caption and in the
carousel. The panel should judge whether the term and the moving picture land, not whether every
definition can be read in 1.3 s.

## Scene-by-scene rework
| v1 scene | v2 | new scene | component | what moves on screen |
|---|---|---|---|---|
| s1-title (TitleCard, 2.5 s) | **cut** | `s1-hook` 3.0 s | Comparison (+ `startAt`, `stamp`) | Both cards drawn on frame 0. The Run 2 card nudges in at 0.0-0.3, "≠" slams in at 0.4 (buzz), the verdict line types at 1.0, the kicker and series chip pop in at 1.6 |
| s2-model (FlowGraph, 7 s) | **cut**; its 5 lines move to s4-s6 and the off-path nodes | `s2-ingest` 4.0 s | FlowGraph + `steps`, `camera`, `spotlight` | Lane label "Before anyone asks". A doc card splits into 3 chunk tiles, blue dots carry them into Embedding, the tiles turn into number strips and drop into Vector index. Spotlight 1-3 at the bottom |
| s3-data (FlowGraph, 7 s) | **keep the idea** (the travelling dots were the one hooked moment), **change** everything else | `s3-retrieve` 4.0 s, continuation of s2 | FlowGraph (same nodes) | Camera pans to the "One question" lane. A yellow question chip moves along Question → Embedding (re-lit) → Vector index ("ANN search" on the edge). Three candidate chunks rank; the nearest moves out with tone `match`, the others go `pending`. Spotlight 4-5 |
| — | **new** | `s4-prompt` 4.4 s | TokenWindow (new) | Three chips (instructions, question, retrieved chunk) slide into a Prompt card. It shatters into uneven tiles that don't line up with words. The tiles fly into the context-window bar; the empty end segment pulses. Spotlight 6-8 |
| — | **new** | `s5-generate` 4.0 s, continuation | TokenWindow | A model block with a dial that rotates to 0. Violet output tiles stream into the reserved segment one by one (ticks). The answer line toggles between two wordings, with "≠". Spotlight 9 |
| s4-reliable (FlowGraph, 7 s) | **change**: same red/green semantics, now earned by a story | `s6-check` 7.6 s, back to the s2/s3 graph | FlowGraph + `steps`, `camera`, `groups` | Camera on Answer. An answer chip turns red and is struck through next to the green chunk. Two shield gates pulse on the model's in and out edges. A dashed eval lane draws a test-case row and stamps ✕. Zoom out to the full map, the "RAG" bracket snaps over Question → … → Answer, and two dashed grey nodes slide in outside it. Spotlight 10-15 |
| s5-end (EndCard, 3.5 s) | **cut** (it repeats qu-001 to qu-003 word for word); the takeaway line is **kept** as the sheet headline | `s7-sheet` 3.0 s | ListCard + `groups`, `sweep`, `headline`, `counter` | The 15 lines appear at once in 4 groups. A highlight sweeps top to bottom over 2.4 s, and the counter chip ticks to 15/15 green. CTA chip "Screenshot this sheet". The last frame is the sheet |

**Layout and look** (all brand tokens; how it differs from qu-001 to qu-003):
- The term spotlight sits in the **bottom zone** (codeZone 1250-1650, empty in v1) as a lower third:
  the number chip, the term in large type, the definition under it. The title zone holds only the lane
  label and the series chip.
- The camera zooms and pans. No earlier reel has camera moves, a token-tile shatter, a strike-through
  or a frame-0 cover with content.
- Colour carries meaning: document/chunk dots `partitionPalette[0]` (blue), question `active`
  (yellow), output tiles `partitionPalette[1]` (violet), the supported chunk `match`, the hallucinated
  answer `noMatch`, off-path nodes `pending` and dashed.
- It ends on the cheat-sheet, not the shared EndCard. The handle stays visible through the watermark.

**Sample data** (generic, from research.md worked example): document row "Refunds are processed within
5 business days." Question "How long do refunds take?". The "5 days" is sample data.

## On-screen lines
Unchanged and already fact-checked (only the number prefix changes to path order):
1 Chunking · 2 Embedding · 3 Vector index · 4 ANN search · 5 Cosine similarity · 6 Prompt · 7 Token ·
8 Context window · 9 Temperature · 10 Hallucination · 11 Guardrails · 12 Evals · 13 RAG · 14 Tool calling ·
15 Fine-tuning, each with its exact v1 definition. Sheet headline "RAG answers depend on what you
retrieve." (factcheck row 18).

| id | scene | line | supporting source in `sources[]` |
|---|---|---|---|
| N1 | s1 | **NEW LINE: needs fact-check** "Temperature 0 can still give different answers." with a small chip "Per Anthropic's API glossary" (our only source is vendor docs, so we name it, per CLAUDE.md rule 7; the fact-checker may drop the chip if they judge the claim general) | Anthropic glossary (temperature) |
| N2 | s1, s5 | **NEW LINE: needs fact-check** Card headers "Run 1" / "Run 2", tag "Same prompt · temperature 0", answers "Refunds take 5 business days." / "Refunds are processed within 5 business days.", corner tag "illustrative". Two wordings of the same fact; not a claim that any specific model produced them | Anthropic glossary (temperature); research worked example (sample data) |
| N3 | s1 | **NEW LINE: needs fact-check** Verdict "Same input. Different output." and kicker "One question. 15 AI terms." (self-referential: all 15 must appear; 14-15 are marked off-path) | Anthropic glossary (temperature) |
| N4 | s2, s3 | **NEW LINE: needs fact-check** Lane labels "Before anyone asks" (docs → chunk → embed → index) and "One question". Order claim: ingestion happens before the query | Anthropic contextual retrieval (chunk, embed, then search at runtime); pgvector README |
| N5 | s3 | **NEW LINE: needs fact-check** Sublabel on Embedding during the question pass: "Your question is embedded the same way" | OpenAI embeddings guide; Anthropic contextual retrieval (research step 4). If neither says it outright, the researcher adds a source |
| N6 | s4 | **NEW LINE: needs fact-check** Under the token tiles: "Splits vary by model" | Anthropic glossary (tokens: words, subwords, characters or bytes; tokenizers differ by model) |
| N7 | s4 | **NEW LINE: needs fact-check** On the reserved bar segment: "The answer counts too" | Anthropic context-windows doc; OpenAI concepts |
| N8 | s6 | **NEW LINE: needs fact-check** Under the hallucination: "Even with RAG, it can happen." | Anthropic reduce-hallucinations (mitigations reduce, don't eliminate); Anthropic glossary (RAG) |
| N9 | s6 | **NEW LINE: needs fact-check** Illustrative bad answer chip "Within 30 days", tag "not in the retrieved chunk", shown against the chunk "…within 5 business days." | Anthropic reduce-hallucinations ("inconsistent with the given context") |
| N10 | s6 | **NEW LINE: needs fact-check** Eval row "Test: refund question · expected 5 business days · got 30 days ✕" | Anthropic develop-tests (test cases, success criteria) |
| N11 | s6 | **NEW LINE: needs fact-check** "Not in this request" over the dashed Tool calling and Fine-tuning nodes; gate labels "check in" / "check out" on the model's edges | Anthropic tool-use overview; Anthropic glossary (fine-tuning); Anthropic mitigate-jailbreaks (input and output checks) |
| N12 | s7, carousel | **NEW LINE: needs fact-check** Group headings "Before anyone asks" · "Retrieve and build the prompt" · "Generate and check" · "The pattern + off this path", and the path-order renumbering. The headings group terms; they claim order only for the first group | as N4 |

The fact-checker must also check the **structure**: every arrow drawn (Docs → Chunking → Embedding →
Vector index; Question → Embedding → Vector index; Vector index → top chunk → Prompt; Prompt → Model →
Answer; dashed Answer → Evals) against research steps 1-7. There are no edges to Cosine similarity,
Tool calling or Fine-tuning.

## Signature visual
**The zoom-out at 0:23.8: the RAG map.** The camera pulls back from the struck-out answer to the whole
two-lane map. Every node this question touched is still lit, numbered pins 1-13 sit where each term
acts, a "RAG: retrieve relevant data, then generate" bracket snaps over the loop, and two dashed nodes
sit outside it. It is the one picture that answers "where does each term fit?", the screenshot
moment, and carousel slide 3. The final frame (the cheat-sheet) is the save moment; this map is the
share moment.

## Series fit
**N Must-Know** (`reel-list` + carousel). New recurring elements from this piece on:
- **Opening beat:** a "15 MUST-KNOW · 0/15" chip on frame 0, top-left, and the hook is a gotcha
  taken from inside the list. No title card.
- **Counter:** the chip ticks up with every term.
- **Ending:** the one-screen cheat-sheet with a sweep and "Screenshot this sheet". No EndCard; that
  stays with the explainer reels.

## Not-bland check
- The obvious version is a glossary; v1 was that, in three identical cards. This one is a single
  story: one question goes through the system, and each term appears where it acts.
- It leads with a fact-checked gotcha the Working DE probably gets wrong, pays it off at 0:15, and adds
  a second gotcha (the answer counts toward the window) and a third (RAG does not stop hallucination).
- It looks different from qu-001 to qu-003: frame 0 has content, a camera moves, token tiles shatter, a
  wrong answer is struck through, the terms sit in a bottom lower third, and the reel ends on a sheet
  instead of the shared end card.

## Carousel v2 (8 slides; kinds `cover`, `list`, `takeaway`, plus the new `scene`)
| # | kind | content |
|---|---|---|
| 1 | cover | Title "15 AI terms, one RAG request". Subtitle "Temperature 0 can still give different answers." (N1). Series chip |
| 2 | list | "3 gotchas to remember": the Temperature, Context window and ANN search lines (existing lines) |
| 3 | scene | "Where each term shows up": the zoomed-out RAG map with pins 1-15 (needs `kind: "scene"`) |
| 4 | list (start 1) | "Before anyone asks": 1-3 |
| 5 | list (start 4) | "Retrieve and build the prompt": 4-8 |
| 6 | list (start 9) | "Generate and check": 9-12 |
| 7 | list (start 13) | "The pattern + off this path": 13-15 |
| 8 | takeaway | "RAG answers depend on what you retrieve." / "Save this for your next interview" |

The caption keeps all 15 lines in the same path order and groups (copywriter renumbers; definitions
unchanged).

## Hand-off
- **scriptwriter:** rewrite script.md and `scenes[].on_screen_text` to this beat map; lines N1-N12;
  renumber. Then fact-check (N1-N12 plus the structure).
- **visual-director:** storyboard to the table above once the capabilities below exist; run
  `engagement_stats.py` before hand-off.
- **composer:** re-score after the restructure, with a lift at 11.0, 19.6 and 23.8.
- **packaging-designer:** cover from frame 0 (hook #1) and carousel slide 1.
- **animator:** capabilities below.

## Capabilities needed
Reuse first: Comparison, FlowGraph and ListCard are extended; TokenWindow is the only new component.
Everything uses brand tokens only, exports cues, and snaps to the beat grid like the existing steps.

1. **Reserved scene prop `startAt` (any component).** Number in seconds, default 0. The component's
   local clock starts at `startAt`, so frame 0 shows the state at that time (for example, cards already
   slid in). Cues before `startAt` are dropped. Use it on the opening scene so the cover isn't empty
   (generalises the 0b16558 header fix to the component body).

2. **Reserved scene prop `spotlight` (lower-third term card + series counter; any non-full-frame
   component).**
   `spotlight: { total: 15, badge?: "15 MUST-KNOW", items: [{ at: number, n: number, term: string, def: string, note?: string }] }`
   - Drawn in the bottom zone (codeZone 1250-1650 on reels; bottom of contentZone on landscape) when no
     `code_block` is set. Each item: an accent number chip "n", the `term` at about 84 px bold, `def`
     at 44 px or more under it, and an optional muted `note` (for "Splits vary by model"). It
     slides up in 8 frames and replaces the previous item (old one slides up and fades). Pop cue on
     entry; `note` uses `noteFor(n)` so pitch rises with the count.
   - Counter chip top-left in the title zone: "`badge` · n/total". It ticks on each item (tick cue) and
     turns `match` at n = total. It carries across scenes: the engine keeps the last n from earlier
     scenes, so a continuation scene doesn't reset it. A scene with `spotlight: { total, items: [] }`
     shows the chip only (used in s1 with n = 0).
   - Fact-check link: the string `"<n>. <term>: <def>"` must equal an `on_screen_text` entry.
     `FromSpec` draws those matched lines **only** through the spotlight at their `at`, not in the
     title zone. Unmatched lines still go to the title zone as today. The validator warns when a
     spotlight item has no matching `on_screen_text` line.

3. **FlowGraph extensions** (backwards compatible; without the new props the current behaviour is
   unchanged).
   - `nodes[].style?: "solid" | "dashed"`; `edges[].style?: "solid" | "dashed"`. Dashed = off-path or
     offline (Evals lane, Tool calling, Fine-tuning).
   - `nodes[].hidden?: boolean`: present in the layout but not drawn until a step shows it.
   - `nodes[].icon?: "doc" | "chunks" | "vector" | "index" | "question" | "model" | "answer" | "shield" | "test"`: a
     small glyph drawn from simple SVG shapes in token colours, left of the label.
   - `reveal: "steps"`: nodes and edges stay dim (`pending` outline at 35 % opacity) until a step
     lights them.
   - `steps: [{ at, light?: string[], tone?: {id: SemanticState}, strike?: string[], show?: string[], move?: {id: {x, y}}, packet?: {label?: string, path: string[], colorIndex?: number | "active"}, camera?: {x, y, zoom}, bracket?: {nodes: string[], label: string} }]`
     - `light`: nodes and edges (an edge id is `"from>to"`) go to full opacity with a brief
       scale pulse (1 → 1.08 → 1, 10 frames). Pop cue.
     - `tone`: set a node's semantic state (animated colour change). `noMatch` plays thud, `match`
       plays ding.
     - `strike`: draws an animated strike line across the node label (12 frames), dims the node to
       60 %, thud cue. This is the "crossed-out wrong answer" capability from the playbook.
     - `show`: unhides nodes with a slide in from the nearest frame edge (dashed off-path nodes),
       slide cue.
     - `move`: animate a node to new x/y (eased, 12 frames). Used to pull the nearest chunk out of the
       ranked candidates. Glide cue.
     - `packet`: a rounded chip with `label` (or a dot if there's no label) travels node to node along
       `path` (which must follow existing edges; the validator errors otherwise), one edge per beat,
       lighting each node as it arrives. Swoosh cue per edge, respecting `minGapMs.swoosh`.
     - `camera`: animate a viewport transform over 18 frames, eased. `x,y` = focus centre (0..1 of the
       box), `zoom` 1-2.5. Text stays crisp (scale the SVG, not a bitmap). Whoosh only when the zoom
       changes by more than 0.5. The camera state carries into continuation scenes.
     - `bracket`: animated brace or rounded outline around the bounding box of `nodes`, with a `label`
       chip in accent, drawn over 14 frames. Chime cue.
   - Edge labels (`label`) are drawn in the middle of the edge at 32 px or more (used for "ANN search").
   - Continuations: two consecutive FlowGraph scenes with identical `nodes` ids and `edges` count as one
     view (no fade, no whoosh). Step state (lit, tones, camera, shown nodes) carries over, like the
     DataTable continuation.

4. **New component `TokenWindow`** (prompt → tokens → context window → generate).
   Props:
   - `parts: [{ label: string, text: string, colorIndex?: number }]`: the chips that make the prompt
     (for example instructions, question, retrieved chunk).
   - `window: { label: string, capacity: number, reservedLabel?: string }`: `capacity` is a number of
     tile slots, purely visual, and is **never displayed as a number**. `reservedLabel` labels the empty
     end segment (for example "The answer counts too").
   - `output?: { tiles: number, texts?: string[], colorIndex?: number }`: answer tiles that fill the
     reserved segment; `texts` alternate as the shown answer line (the hook callback), with a "≠"
     chip between alternations.
   - `dial?: { label: string, value: number, min: number, max: number }`: a semicircular gauge on the
     model block whose needle rotates to `value`.
   - `steps: [{ at, phase: "assemble" | "tokenize" | "fill" | "generate" | "alternate" }]`
   Behaviour by phase:
   - `assemble`: part chips slide in from the left and right and stack into a "Prompt" card (slide cue
     each).
   - `tokenize`: the card's text breaks into tiles of **pseudo-random widths from a fixed seed**, so the
     boundaries do not line up with words or spaces (no real tokenizer and no tokens-per-word ratio is
     implied). The tiles separate with a small gap (type-cue run).
   - `fill`: tiles fly in an arc into a horizontal bar near the bottom of the anim zone, filling it left
     to right (tick per few tiles). Any reserved segment stays empty with a dashed outline and pulses
     (opacity 0.5 ↔ 1, period 0.8 s) until `generate`.
   - `generate`: a model block appears above the bar. If `dial` is set, the needle sweeps to `value`
     (glide cue). Output tiles drop one at a time into the reserved segment (tick each) while the
     answer line above types out `texts[0]`.
   - `alternate`: the answer line cross-fades between `texts` (twice, 0.8 s apart) and a red "≠" chip
     pops (buzz). It loops while the scene runs, so nothing is static.
   - The bar never shows token counts, sizes or percentages. Continuations of TokenWindow (same `parts`
     and `window`) keep the bar and the tiles on screen.
   Cues: `tokenWindowCues` built from the same step times.

5. **Comparison extension `stamp`.** `stamp?: { text: string, at: number, tone?: "noMatch" | "active" }`. A
   large glyph (for example "≠") drops from 1.4× scale to 1× between the two cards with a 2-frame shake;
   buzz cue for `noMatch`. Also `left.tag` / `right.tag` (small muted corner tag, for example
   "illustrative") and `left.subtitle` / `right.subtitle` (muted line under the card title, for example
   "Same prompt · temperature 0").

6. **ListCard extension (the cheat-sheet end frame).**
   - `groups?: [{ title: string, items: (string | {text, note?})[] }]`, used instead of `items`.
     Numbering continues across groups from `start`. Group titles are accent caps, 30 px or more.
   - `headline?: string`: the takeaway line above the groups, in large white type.
   - `sweep?: boolean`: with `stagger: false`, every item is on screen from the first frame and a
     highlight bar (accent at 18 % alpha) moves item by item from top to bottom across
     `duration_sec − 0.4 s`, then stays on the last item. Tick per item.
   - `cta?: string`: a chip under the list (for example "Screenshot this sheet").
   - Dense fit: 15 items plus 4 group titles plus a headline must fit 1080×1920 inside the safe area;
     definition text at least 28 px, term in bold, definition muted after it, wrapping at most 2 lines.
     If it doesn't fit, shrink the headline first.
   - The last frame of the video is this card fully drawn (the screenshot frame).

7. **Carousel slide `kind: "scene"`.** Schema: `{ kind: "scene", title, component, props }`. The
   Carousel composition renders `title` at the top and the component in the remaining 1080×1350 area in
   its **final state** (all steps applied, camera at its last value). For qu-004 slide 3 this is the
   FlowGraph map with all nodes lit, the bracket drawn and the off-path nodes shown. Add the enum value
   and fields to `schemas/content-spec.schema.json`.

8. **Timeline/stats support:** the new cues (steps, packets, camera, spotlight items, sweep) appear
   in `npm run -s timeline` and therefore in `engagement_stats.py` events. FlowGraph `steps` accept a
   negative `at` (existing convention), so `s6-check` can open on the s3 end state (nodes lit, camera
   on Answer) after the TokenWindow scenes, even though it isn't a direct continuation.
