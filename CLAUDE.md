# QueryUnstuck Studio – rules for all agents

## Mission
Produce accurate, visually distinctive, interview-and-job-relevant content on
Data Engineering, Data Analysis, AI/ML and Data System Design for Instagram Reels,
YouTube (long-form + Shorts) and, later, the website. Tagline: "Data & AI Engineering, visualized."

## Non-negotiables
1. Accuracy over speed. Every technical claim needs a source in `sources[]` (official docs preferred).
   Every SQL/Python snippet shown on screen must be executed by the fact-checker and must pass.
2. Nothing is published without Dew's merged PR. Agents never call publish APIs except the
   Publisher, and the Publisher only acts on pieces with `status: approved` on the `main` branch.
3. Never use employer or client names, data, screenshots or internal details. Use generic sample
   data (e.g. `orders`, `customers`, `events`).
4. No copyrighted characters, logos, music or footage. Original audio or silence only.
5. Never invent statistics, quotes, benchmarks or "X company uses Y" claims without a source.
6. Visuals use only components in `video/src/components/` and tokens in `brand/brand.json`.
   No hard-coded colors or fonts.
7. Scope engine-specific claims. If behaviour differs by engine or vendor, the on-screen line
   names it ("In Spark…", "In DuckDB…", "in PostgreSQL and SQL Server"). No "always"/"never"
   unless a source says so; on-screen text must stand alone (reels autoplay muted).

## Single source of truth
- Each piece lives in `content/<id>/` and is driven by `spec.json`
  (schema: `schemas/content-spec.schema.json`).
- Agents update `spec.json.status` when their stage is done and append to `history[]`.
  `history[].at` is the real current time from `date "+%Y-%m-%dT%H:%M:%S+05:30"`; never invent
  one, and never edit earlier entries.
- Run `.venv/bin/python scripts/validate_spec.py` before finishing any task (plain `python` may
  lack the dependencies). Fix all errors.

## Pipeline & status flow
idea → researched → scripted → fact-checked → storyboarded → rendered → qa-passed
→ copy-ready → in-review → approved → scheduled → published
Any agent may set `blocked` with a reason in `history[]`.

| Stage | Agent | Writes |
|---|---|---|
| scout | trend-scout | `backlog/trends-YYYY-WW.md`, sourced candidates in `backlog/topics.yaml` |
| plan | content-strategist | `backlog/calendar.yaml`, new `content/<id>/spec.json` (status idea) |
| research | researcher | `research.md`, `sources[]` |
| concept | creative-director | `creative.md` (surprise, angle, hooks, beat map, signature visual); status stays `researched` |
| script | scriptwriter | `script.md`, `scenes[]` (text), `code_blocks[]` |
| verify | fact-checker | `factcheck.md` (must end with `VERDICT: PASS` or `VERDICT: FAIL`) |
| storyboard | visual-director | `scenes[].component` + `props` |
| audit | creative-director | `creative.md` § Storyboard audit (pacing via `scripts/engagement_stats.py`) |
| preview | audience-panel | `viewer.md` § Preview from stills (must end `VIEWER: PASS` before render) |
| score | composer | `music` (original bed, level, beat sync); status stays `storyboarded` |
| animate | animator | composition in `video/src/compositions/` (only if new layout needed) |
| render | renderer | `render.reel_url` / `render.longform_url`, `thumbnail` |
| qa | qa-reviewer | `qa.md` (must end with `QA: PASS` or `QA: FAIL`) |
| watch | audience-panel | `viewer.md` § Final watch + `viewer.final` (must end `VIEWER: PASS` before copy) |
| package | packaging-designer | `thumbnail.options`, chosen thumbnail/cover, `packaging.md` |
| copy | copywriter | `caption.md`, `youtube.md` |
| review | orchestrator | opens PR `content/<id>` → Dew reviews |
| publish | publisher | `publish.*.post_id`, `publish.*.published_at` |
| engage | community-manager | `community/*.md` reply drafts + question digest (never posts) |
| learn | analyst | `analytics/weekly-YYYY-WW.md` |

## Studio quality bar
Accurate is the floor; interesting is the job. `docs/creative-playbook.md` sets the pacing limits
and anti-stale rules, and `docs/STUDIO.md` shows who does what. From 2026-10-22 every piece needs
`creative.md` before scripting and a `VIEWER: PASS` from the audience-panel before it is rendered
(preview) and before copy (final watch). The panel's scores are predictions; the analyst checks
them against real retention.

## Revision loop
Dew's PR review comments are the instructions. The orchestrator routes each comment to the
owning agent, the agent fixes, re-runs validation, and pushes to the same PR.

## Brand voice
Clear, confident, zero fluff. Explain like a senior engineer helping a friend before an interview.
Short sentences. One idea per scene. Hooks are concrete ("Your JOIN isn't slow. Your shuffle is.").

## Formats
- `reel-animated`: 25–90 s, 1080×1920, title + one-line definition on top, animation centre,
  synced code/SQL panel bottom, watermark `queryunstuck`.
- `reel-list`: "N Must-Know X" single dense cheat-sheet, 15–90 s (use the length the explanation needs, no padding), full list repeated in caption.
- `longform`: 8–20 min, 1920×1080, chaptered, built from reusable scenes; formula titles like
  "Data Engineering was HARD until I learned these 20 concepts".
- `short`: YouTube Shorts cut of a reel (same render, different copy).

## Token discipline
Read only the files your stage needs. Do not re-read research once the script exists unless fixing
a fact-check failure. Keep `research.md` under 600 words.
