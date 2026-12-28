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

## Storyboard audit
Creative-director, 2026-10-22, v2 storyboard (7 scenes, 30.0 s). Sources: `engagement_stats.py` (53 events,
106/min, longest gap 1.5 s, max same-component run 2, 4 kinds, 182 words), `npm run -s timeline`, stills in
`viewer/sb/` and `viewer/sb/carousel/`, plus fresh renders at frames 6, 9, 12 and 21.

**What works:** pacing numbers clear every reel limit; the term spotlight is big and legible; s4-s5
TokenWindow is new to the channel; the bar fill with the reserved violet segment carries gotcha 2 without
narration; the s7 sheet is full, dense and screenshot-ready.

**Measured problems the stats don't show:**
- **First motion is about 0.6 s, not 0.4 s.** Frames 0, 6, 9, 12 and 15 are identical. The "≠" and the verdict
  first appear between frames 15 and 21. The v1 `drift` music block (`sync: true`, 0.5 s grid) moves the
  picture as well as the sound. The same grid also moves scene boundaries (s4 renders 11.0-15.0, not 11.0-15.4)
  and puts spotlight 3 "Vector index" on screen before the index node lights (f190).
- **The s7 counter goes backwards:** 15/15 green at the end of s6, then "14/15" muted at 27.3 s (f820), then 15/15 not green.
- **"ANN search" is labelled on the ingest edge in s2**, while the doc vectors travel along it. That suggests
  indexing is an ANN search (lesson 8). The label should appear only when the question travels that edge in s3.
- **Strike lands on the word "Answer"**, not on the wrong value "Within 30 days" (f680/f730). It reads as "no
  answer", not "wrong answer".
- **Lane labels "Before anyone asks" / "One question"** sit at y≈1180 over the dim Prompt/Model/Answer nodes,
  while the title zone (y 130-320) is empty.
- **Packet chips hide node labels:** "Er[How long do refunds take?]uestion", "To[…within 5 business days.]ctor index".
- **TokenWindow wraps mid-word before tokenize:** "busine / ss days." (f380). It looks like a bug and blurs the
  "tokens don't follow words" point that comes 0.3 s later.
- **Spotlight cross-fade ghosting:** "10 Hallucination" is still visible behind "11 Guardrails" (f620).
- Stale v1 metadata in spec: `render.duration_sec` 28.011, `thumbnail.frame` 45, `music` rationale for 28 s.

### Decisions on the visual-director items
1. **Carousel map omits Tool calling / Fine-tuning.** Not accepted. The slide title promises "each term". Slide 3
   has about 200 px free above the title and 240 px below the map. Move the title up, compact the rows, and add a
   6th dashed row with Tool calling and Fine-tuning plus the existing fact-checked badge "Not in this request".
   This is the same picture as the reel's last s6 frame. If the node height can't shrink, that's engine need E6.
2. **s1 cover empty band.** Must fix, and it's bigger than 300 px: about 400 px between subtitle and cards
   (y 330-730) and about 580 px below the verdict (y 1320-1900). Pull the cards up under the header. Put the
   verdict "Same input. Output can differ." under them at stamp size. Move the kicker "One question. 15 AI terms."
   out of the muted subtitle line into the bottom third as a large chip (it promises the list, and the cover needs it).
3. **Counter styles differ.** Use one style, the s1/s7 one (solid series badge + separate counter chip), because
   that's what qu-003 uses across the series. The counter turns `match` at total everywhere. s7 opens at 15/15
   (no step back to 14).
4. **"≠" sound at 0.7 s vs picture.** The composer resolves this by re-scoring with the `pulse` bed and sync off,
   as for qu-001/002. It's a must fix because it also makes first motion fail (≤ 0.5 s). After the re-score, check
   the real timeline: "≠" picture and buzz at 0.3 s, s4 starts at 11.0 and s5 at 15.4, every spotlight item within
   0.1 s of its picture event.
5. **Camera clips nodes; badges clip at the frame edge.** Must fix. s6 opens at zoom 1.6 with "Questio", "Vector
   inde", "Within 30 day" cut off, and "check in"/"check ou" cut at the right edge (f585, f680). Visual-director:
   zoom ≤ 1.3 and frame whole nodes. Engine: E3, E4.
6. **Bracket label overlaps "ANN search".** Must fix (it lands at the signature moment). Visual-director: widen
   the row gap between the Embedding/Question row and the Index/Top chunk row (y 0.18 → 0.45 becomes 0.16 → 0.50)
   so the edge label clears the bracket top. With E2 the label is only on during s3 and s6. Bracket membership stays as settled.
7. **No numbered pins on the map.** Must fix. The pins were the core of the signature visual ("pins 1-13 where each
   term acts"). Without them the zoom-out is a diagram, not the answer to "where does each term fit?". Engine: E1.

### Judgement calls
- **Is the payoff the biggest moment?** No. The zoom-out map fills only y 160-1060 with an empty band down to the
  spotlight. The bracket label is a small mono chip. "13 RAG" gets the same spotlight as every other term. The
  headline "RAG answers depend on what you retrieve." is a ~44 px line above the sheet (f820). Fix: pins (E1), the
  map spread to fill the anim zone at zoom 1 (visual-director), and the headline stamped centre for 1.0 s before it
  docks above the sheet (E5). This follows lesson 1.
- **Do ~1.3 s spotlight terms read?** The term does (84 px, 1-2 words). The definition mostly doesn't, and that's
  the recorded trade-off; keep it. The condition is that the picture and the term arrive together. Today the grid
  breaks that (spotlight 3 before the index lights). Re-check after the re-score; no further change.
- **Does the s1 "≠" land on the cover?** Not on frame 0, and it shouldn't. The slam is the first motion, and the
  cards already disagree on frame 0, so the cover agrees with the hook (lesson 11). The static thumbnail is a
  different matter: packaging-designer sets `thumbnail.frame` to a frame after the "≠" and verdict (≈ frame 30 after
  the re-score), not v1's 45.
- **Stale next to qu-003?** The shape of the ending (grouped ListCard, headline, sweep) is the same, but that's the
  series promise and stays. Two things are stale: the counter style drifting between episodes (item 3), and the
  payoff headline being small in both. Series rule from here on: N Must-Know ends on the sheet, with no EndCard
  after it (qu-003 still has one; the playbook gets updated at the weekly review). Everything else differs (frame-0
  content, camera, tokens, strike).

### Audit table
| # | issue | scene | owner | fix | must fix before panel |
|---|---|---|---|---|---|
| 1 | First motion ≈ 0.6 s, scene boundaries and spotlight timings moved by the v1 0.5 s music grid | s1, all | composer | Re-score with `pulse` (120 BPM), sync off; then visual-director checks the real timeline as above | **yes** |
| 2 | Cover empty bands (400 px + 580 px); kicker buried as muted subtitle | s1 | visual-director (+ animator E7 if needed) | Cards up, verdict at stamp size below them, kicker as a large chip in the bottom third | **yes** |
| 3 | Counter regresses 15 → 14 → 15; two counter styles | s1-s7 | visual-director + animator E8 | s7 `counter.value` 15 (no steps); one badge+counter style; `match` at total | **yes** |
| 4 | "ANN search" label on the ingest edge implies indexing = ANN search | s2 | visual-director + animator E2 | Edge label appears at s3 +0.2 with the question packet | **yes** |
| 5 | Lane labels drawn over the graph | s2, s3 | animator E9 / visual-director | Title in the title zone (y 130-320), graph below it | **yes** |
| 6 | Packet chips cover node labels | s3 | visual-director + animator E10 | Labels "refunds?" and "5 business days" (substrings of fact-checked sample text); node labels draw above packets | **yes** |
| 7 | Camera clips nodes; badges clip at the right edge | s6 | visual-director + animator E3, E4 | Zoom ≤ 1.3 on whole nodes; camera `fit` and clamp; badges flip inside the safe area | **yes** |
| 8 | Strike crosses "Answer", not "Within 30 days" | s6 | visual-director (try `strikeValue`) / animator E11 | Strike the value line and keep it visible, struck | **yes** |
| 9 | Bracket label overlaps "ANN search" | s6, carousel 3 | visual-director | Row gap 0.16 → 0.50; bracket membership unchanged | **yes** |
| 10 | No numbered pins; map small; payoff not the biggest moment | s6, carousel 3 | animator E1 + visual-director | Pins 1-13 at s6 +4.4 (staggered 0.05 s), map fills the anim zone at zoom 1 | **yes** |
| 11 | Payoff headline small | s7 | animator E5 + visual-director | Headline stamped centre 1.0 s, then docks; the sweep starts after the dock | **yes** |
| 12 | TokenWindow wraps mid-word ("busine/ss") | s4 | animator E12 | Part chips wrap at spaces | **yes** |
| 13 | Carousel map omits Tool calling / Fine-tuning while titled "Where each term shows up" | carousel 3 | visual-director (+ E6) | 6th dashed row + "Not in this request" badge; pins 1-15 | **yes** |
| 14 | Spotlight ghosting (outgoing item still visible behind the incoming one) | s6 (all) | animator E13 | Outgoing item fully gone before the incoming one passes it | no (should) |
| 15 | Cosine similarity (5) has no picture of its own | s3 | visual-director | Pin 5 on the `index>chunk` edge pulses at s3 +2.4 (no new text) | no (should; mostly covered by E1) |
| 16 | Carousel cover is a plain type card; the reel's hook visual is stronger | carousel 1 | packaging-designer | Consider the s1 two-card final state as the cover art (no new text) | no |
| 17 | Stale v1 `render`, `thumbnail.frame` 45, `music` rationale | spec | renderer, packaging-designer, composer | Overwritten by the re-score, re-render and new thumbnail frame | before the panel render |

Deliberate pacing exceptions: none. The ~1.3 s spotlight term time is a recorded trade-off (above), not a pacing exception.

### Engine needs (animator), precise
- **E1 FlowGraph `pins`.** Add `pins?: [{ n: number, target: string, at: number }]` (props, or as a step field
  `pins: [...]`). `target` is a node id, an edge id `"from>to"`, or `"bracket"`. Each pin is an accent circle
  (≈ 44 px, number in heading font, `bg` text) at the target's top-left corner (node), at the midpoint offset 28 px
  (edge), or on the bracket corner. Pop in with scale 0 → 1 over 6 frames. A pin whose n equals the spotlight's
  current n pulses. Respect `minGapMs` for pop cues (one cue per batch is fine). Carousel `kind: "scene"` renders
  pins in their final state. qu-004 map: 1 chunking, 2 embedding, 3 index, 4 `embedding>index`,
  5 `index>chunk`, 6-8 prompt, 9-10 model / answer, 11 `prompt>model` and `model>answer`, 12 evals, 13 bracket,
  14 tool, 15 ft. Several pins on one node sit in a row.
- **E2 Edge label reveal.** Add `edges[].labelAt?: number` (scene seconds; negative allowed) or step field
  `labels: { "<from>to>": string }`. The label stays hidden until then. It carries across continuations.
- **E3 Camera fit and clamp.** Add `camera.fit?: string[]` (node ids): compute centre and zoom so those nodes fit
  with a 40 px margin (zoom capped at 2.5). Always clamp the viewport inside the graph bounds plus padding, so no
  node is cut at a frame edge unless it's outside the fit set and wholly off-screen.
- **E4 Badge safe-area clamp.** Badges (`badges[]`, incl. edge targets) never extend past the safe area: flip the
  anchor from top-right to top-left or below when they would overflow, and keep them clear of node labels.
- **E5 ListCard `headlineIntro`.** Add `headlineIntro?: { hold: number }`. The headline starts centred at stamp
  size (≥ 84 px, accent underline) for `hold` seconds, then animates over 10 frames to its top slot while the groups
  fade in. The `sweep` starts after the dock. Chime cue on the stamp. Last frame unchanged (the screenshot frame).
- **E6 (only if needed) FlowGraph `nodeScale`** (0.7-1) for `kind: "scene"` slides, so 6 rows fit 1080×1350 under the title.
- **E7 (only if the visual-director can't fill the cover with existing props) Comparison `fill: true`.** Cards
  stretch to the anim zone height and point text scales up to 56 px. The verdict renders at stamp size.
- **E8 Unified counter.** Spotlight's counter renders with the same badge + counter chip as the `badge`/`counter`
  overlay. n carries into non-spotlight scenes and never decreases. The chip uses tone `match` at n = total in every scene.
- **E9 fullBleed title placement.** With `layout: "fullBleed"`, the scene title draws in the title zone, and the
  graph box starts below it; text never draws over the graph.
- **E10 Packet z-order and size.** Node labels draw above packet chips. A packet chip's max width is 70 % of the
  current edge length (ellipsis beyond).
- **E11 Strike a value and keep it.** `steps[].strike` accepts `"<id>.value"`: strike the current value line
  (12 frames, thud) and keep it visible, struck. Needed only if the existing `strikeValue` rolls the value away.
- **E12 TokenWindow wrapping.** Part chips wrap at spaces before `tokenize`. Tile widths after tokenize stay pseudo-random.
- **E13 Spotlight hand-off.** The outgoing item is fully transparent before the incoming item reaches its slot (no overlap frames).

Order for the animator: E1, E2, E3/E4, E5, E8, E9, E12, E10, E11, then E13. E6 and E7 only if the visual-director asks.

---

# v4 concept: three angles for the panel screen (2026-12-27T03:02:57+05:30)

Creative-director. Everything above is history: v2/v3 reached 6.0 against a target of 8.5. The remaining
problem is structural. Fifteen terms on one map is a tour with no question pulling the viewer along, and
the hook's two answers mean the same thing. None of the angles below puts 15 terms in the reel. The full
list can stay in the carousel and caption.

Not reused: qu-001 and qu-002 were both interview/guess pieces and qu-003 was a one-table list.
"Debug this" is in the playbook and no piece has used it.

## Three angles

## Angle A (recommended): Debug this. "The bot said 30 days. The docs say 5."
- **The surprise:** the wrong answer was not made up. "30 days" is in the text the search handed over.
  A splitter that cuts every 2 lines left the bank-transfer rule and the "Card refunds:" heading in the
  same piece. The bug is in data preparation, before the model runs.
- **The data (invented sample, 5 lines):**

  | cut every 2 lines | piece |
  |---|---|
  | 1 | Refund policy / Bank transfer refunds: |
  | 2 | **processed within 30 days. / Card refunds:** |
  | 3 | processed within 5 business days. |

  Question: "How long do card refunds take?" Piece 2 mentions card refunds and says 30 days. Piece 3 has
  the right number but no longer says what it is about. Cutting at the headings gives
  "Card refunds: processed within 5 business days."
- **Tested today:** with cosine similarity over plain word counts, piece 2 ranks first (0.333, 0.183, 0.0).
  After the heading-based cut, the correct piece ranks first (0.309 vs 0.154). That is word counts, not a
  learned embedding. A second wording ("When will my card refund arrive?") ranks piece 1 first in the bad
  cut, so the result belongs to this question and must not be generalised.
- **Top hook:** "The bot said 30 days. The docs say 5." (9 words)
  **First frame:** the bot's "30 days" bubble directly above the policy, with "Card refunds: 5 business
  days" lit. The two numbers are the largest things on screen; a red link snaps between them by 0.4 s.
- **Story:** wrong answer → suspect the model → open the text it was given: "30 days" is there → rewind to
  the cut → move the cut → same question, right answer → rerun the test question so it stays fixed. Terms
  are named only when the story needs them: RAG, chunking, embedding, cosine similarity, prompt, evals.
- **Shareable moment:** the cut line falling between a heading and its rule, then piece 2 alone on screen:
  "processed within 30 days. Card refunds:". Line to repeat: "Check the chunk before you blame the model."
- **What would stop it reaching 8.5:** a slow start on the policy text (the viewer must read only two
  rules); a sample that looks rigged; extra terms creeping back in; a working DE who already splits on
  headings. The answer to the last two is to show the actual pieces and scores, not a definition.
- **Component:** one new, `ChunkCutter`: document lines, cut lines that drop and can move, pieces that
  separate, a score per piece, and the top piece lifted out. `StrikeSwap` (30 → 5) and `CodePanel` (the
  splitter) exist.
- **Sources:** chunks can lose context (Anthropic contextual retrieval); ranking by cosine similarity
  (OpenAI embeddings); answer quality depends on what is retrieved (Anthropic glossary); repeatable test
  cases (Anthropic develop-tests).
- **New research needed:** (1) run the pieces and question through a real embedding model; if piece 2 is not
  first, change the sample or label the scores "word-count similarity". (2) A source for splitting on
  document structure. (3) Fact-checker's ruling on wording: our definition of hallucination includes any
  false output, so do not claim "this is not a hallucination". Say "it didn't invent the 30".

## Angle B: Guess the output. "This vector search returns the worst match."
- **The surprise:** the query runs without an error and returns the least related row. Similarity is high
  when texts are close; distance is low. `ORDER BY similarity LIMIT 1` sorts ascending, so it picks the
  furthest row. Changing one word, or adding `DESC`, fixes it.
- **Tested today (DuckDB 1.5.6, hand-made 2-number vectors):** ordering by `array_cosine_similarity` returns
  "Our office has free parking" (0.11); ordering by `array_cosine_distance` returns "Refunds take 5
  business days" (0.01).
- **Top hook:** "Asked about refunds. Got parking. No error." (7 words)
  **First frame:** the question, the parking row stamped as the top result, and the `ORDER BY` line lit
  below. The three score bars are already moving.
- **Shareable moment:** the same three rows flip order when one word changes in the query.
- **What would stop it reaching 8.5:** it is narrow, and the Fresher and Switcher need vectors explained
  before the bug makes sense. The working DE may spot the missing `DESC` in two seconds. It is also a third
  guess piece in four reels.
- **Component:** none required (`CodePanel`, `RowHighlight`, `StrikeSwap`, `GuessTimer`). An arrow view of
  the vectors would help but is optional.
- **Sources:** pgvector (`<=>` is cosine distance), scikit-learn (cosine similarity), research.md
  misconception 5. **New research needed:** DuckDB's docs for the two functions, if they appear on screen.
  The SQL depends on the engine, so it would have to be named.

## Angle C: What happens when… "You added more context. The answer got cut off."
- **The surprise:** the question, the pasted documents and the answer share one limit. Extra documents can
  use the room the answer needed.
- **Top hook:** "More context. Half an answer." (5 words)
  **First frame:** a nearly full context-window bar with document tiles still pouring in, and an answer
  below that stops mid-sentence.
- **Shareable moment:** two bars side by side: the whole handbook squeezing the answer to a sliver, and one
  retrieved piece leaving plenty of room.
- **What would stop it reaching 8.5:** the token bar is the scene already used in v3, so it would feel like
  an edit of the failed reel. "Send less text" is an unsurprising payoff for the working DE, and any real
  token limit depends on the model.
- **Component:** none required (`TokenWindow`); the side-by-side version needs a small extension.
- **Sources:** context window includes the output (Anthropic context windows, OpenAI concepts).
  **New research needed, and it could sink the hook:** what happens at the limit. We have no source for
  whether a request is rejected or the answer is cut short, and it may differ by provider.

## Recommendation: Angle A
It is the only one with a mystery all three viewers can follow without prior vocabulary, and its cause is a
data-preparation bug, which is this channel's subject. It also shows terms working, which the panel
asked for, and fixes the weak hook: 30 and 5 clearly disagree. B is the fallback if the embedding test
fails and no honest sample can be found. C should not be made until its research gap is closed.

**Decision for Dew / the content-strategist if A wins:** the reel stops being "15 Must-Know". It would move
from `reel-list` to `reel-animated` with a new title, and the 15 terms would remain in the carousel and
caption. No spec change has been made.

Next: audience-panel concept screen (`CONCEPT: PASS` or `FAIL`). Hooks, beat map and component request
follow for the winner only.

## Embedding test and working decision (2026-12-27T03:05:22+05:30)
Ran the Angle A sample through two open embedding models (BAAI/bge-small-en-v1.5 and
sentence-transformers/all-MiniLM-L6-v2, via fastembed) with cosine similarity. Cut every 2 lines, the
"30 days / Card refunds:" piece ranks first for all three wordings ("How long do card refunds take?",
"When will my card refund arrive?", "What is the refund time for card payments?"): bge 0.917 vs 0.717 and
0.672; MiniLM 0.817 vs 0.406 and 0.513 (first wording). Cut at headings, the correct piece ranks first for
all three: bge 0.886 vs 0.779 and 0.829; MiniLM 0.921 vs 0.477 and 0.714. Scores depend on the model, so
on screen label them as from one embedding model; do not generalise beyond this sample.

Working decision (made while Dew was away, reversible; the previous version is in
video/out/backup/qu-004-v3): if Angle A passes the screen, the reel becomes `reel-animated`, about
30-60 s, with a new title; the 15 terms stay in the carousel and caption.
