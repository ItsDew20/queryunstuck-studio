# qu-001 Script v2: Guess the output (reel-animated)

**Series badge:** GUESS THE OUTPUT (top-left from frame 0, s1).
**Hook (creative.md hook 1):** Ben's orders total 65. / Does HAVING SUM > 50 keep him?
**Total:** 35.5 s, 11 scenes (creative.md beat map). Code panel = code_blocks[0] in every scene except s2 and s11.

Framing rules (unchanged from v1): **logical** processing order only, optimizer caveat on screen (s4). Alias claims are
engine-scoped (s10). Not on screen: Snowflake alias behaviour (UNVERIFIED), "always/never" alias rules,
"Without WHERE, Ben passes".

| scene id | seconds | on-screen title/text | what moves on screen | optional narration |
|---|---|---|---|---|
| s1-hook | 3.0 | Ben's orders total 65. / Does HAVING SUM > 50 keep him? | Frame 0: badge, 7-row joined table drawn, Ben's rows active, tally counts 0 → 65 ("20 + 30 + 15") by 0.8 s; code line 6 lit, pulses 1.8 s. | Ben's orders add up to sixty-five. Does HAVING SUM greater than fifty keep him? |
| s2-guess | 3.0 | Keep Ben or drop him? / KEEP · DROP / PAUSE AND GUESS / Then: WHERE total vs ORDER BY total (teaser, claim-free; both phrases shown in s10) | Full-bleed primary fill. Ring drains every frame, 3 → 2 → 1 → "?", options pulse alternately. | Keep him or drop him? Pause and guess. |
| s3-answer | 3.5 | Dropped. HAVING never saw 65. / WHERE ran first: his 15 was gone. / 50 > 50 is false. | "65" struck at 0.4 s, "50" slides up (noMatch) 1.0 s, DROPPED stamp 1.4 s, notes 1.8 s; code jumps to line 4. | Dropped. HAVING never saw sixty-five. WHERE ran first and removed his fifteen, and fifty is not greater than fifty. |
| s4-order | 3.5 | Written order ≠ logical order / Logical order. The optimizer may reorder physically. | Full-frame code; lines glide into logical order at 0.4 s, SELECT moves furthest; badges 1-7 pop to 2.4 s; header "logical order (not runnable)". | SQL is written in one order and logically processed in another. The optimizer may reorder the physical work, but the result follows this order. |
| s5-join | 3.0 | 1. FROM + JOIN builds the rows / 7 orders matched to 3 customers | Join arrows per order, row counter 0 → 7 (no `country` column). | One: FROM and JOIN build the rows. Seven orders, three customers. |
| s6-where | 3.0 | 2. WHERE drops rows first / amount >= 20: the 10 and 15 go (Ben 65 → 50 shown by the tally, not a title line) | 106 and 107 struck 0.4 s; tally 65 → 50 at 1.0 s with 15 struck in formula; survivors pulse 1.8 s. | Two: WHERE drops rows first. The ten and the fifteen go, so Ben falls from sixty-five to fifty. |
| s7-group-by | 3.5 | 3. GROUP BY collapses rows / Asha 120 · Ben 50 · Chen 90 | Survivors slide into name blocks 0.4 s, merge and count up (50 + 70, 20 + 30, 90) 1.0-2.2 s, snap 2.4 s. | Three: GROUP BY collapses them. Asha one twenty, Ben fifty, Chen ninety. |
| s8-having | 3.0 | 4. HAVING drops whole groups / SUM > 50: Ben (50) is out | Signature: gate "SUM > 50" sweeps from 0.4 s; Ben bounces off ≈1.2 s, struck, stack closes by 2.2 s. | Four: HAVING filters whole groups. Ben has exactly fifty, so he's out. |
| s9-result | 3.5 | 5-7. SELECT, ORDER BY, LIMIT 1 / Result: Asha \| 120 | Header → `total` 0.4 s (line 1), rows swap 1.2 s (line 7), Chen struck 2.0 s, removed 2.5 s (line 8). | Then SELECT names the total, ORDER BY sorts, and LIMIT one keeps Asha, one twenty. |
| s10-alias | 5.0 | Same alias. Two clauses. (title only; card text below drawn in the cards) / left: WHERE total > 50 · PostgreSQL, SQL Server: alias not visible · DuckDB: no aggregates in WHERE / right: ORDER BY total · SELECT already ran | Left card 0.3 s, points 1.0 and 1.8 s; right card 2.6 s, point 3.2 s; code line 4 at 0.4 s, line 7 at 2.6 s. | Same alias, two clauses. WHERE total fails: PostgreSQL and SQL Server can't see the alias there, and DuckDB refuses an aggregate in WHERE. ORDER BY total works, because SELECT already ran. |
| s11-end | 2.5 | WHERE filters rows. HAVING filters groups. / Guessed DROP? Comment it. | Recap: headline at 0, 7 step chips light 0.3-1.2 s, HAVING chip turns red, CTA 1.4 s. | WHERE filters rows. HAVING filters groups. Guessed drop? Comment it. |

## Code
- **code_blocks[0]** (on screen, unchanged): the 8-line query, expected `name | total / Asha | 120`.
- **code_blocks[1]** (backs the s10 DuckDB point): same query with `WHERE total > 50` and no HAVING/ORDER BY. DuckDB 1.5.6
  raises `BinderException: Binder Error: WHERE clause cannot contain aggregates!`. `run_snippet.py` prints that text but
  reports `ERROR; matches expected: False`, because it counts any exception as a failure (exit code 1).
- **code_blocks[2]** (verification only, never on screen): Python harness that runs code_blocks[1] in DuckDB and prints
  the caught exception, so the runner can show a pass (`OK; matches expected: True`).

```sql
SELECT c.name, SUM(o.amount) AS total
FROM orders o
JOIN customers c ON o.customer_id = c.customer_id
WHERE total > 50
GROUP BY c.name;
-- BinderException: Binder Error: WHERE clause cannot contain aggregates!
```

## Data trace (v2)
- Ben = orders 103 (20), 104 (30), 107 (15) → 65 before WHERE; WHERE amount >= 20 removes 107 → 50; HAVING SUM > 50 → 50 > 50 false → dropped.
- Scriptwriter re-run (DuckDB 1.5.6): `SELECT SUM(amount) FROM orders WHERE customer_id = 2` → 65; without WHERE, HAVING keeps Asha 120, Chen 100, Ben 65.
- Rest as v1: JOIN 7 rows → WHERE 5 → GROUP BY Asha 120, Ben 50, Chen 90 → HAVING drops Ben → ORDER BY Asha, Chen → LIMIT 1 Asha 120.

## v1 (superseded)

**Hook:** You write SELECT first. SQL logically processes it after HAVING.
**Total:** 38.5 s, 9 scenes. Code panel (code_blocks[0]) stays on screen bottom; the active clause is highlighted per scene.

Framing rules: this is the **logical** processing order (T-SQL / PostgreSQL docs). The optimizer may run things differently physically (T-SQL "might vary", Snowflake WHERE note). No universal alias-in-WHERE claim.

| scene id | seconds | on-screen title/text | what moves on screen | optional narration |
|---|---|---|---|---|
| s1-hook | 3 | You write SELECT first. / SQL logically processes it after HAVING. | Query in code panel; SELECT line glows, then drops below the HAVING line. | You write SELECT first. Logically, SQL processes it after HAVING. |
| s2-order | 5 | FROM/JOIN → WHERE → GROUP BY → HAVING / SELECT → DISTINCT → ORDER BY → LIMIT/TOP / Logical order. The optimizer may reorder physically. | Timeline of 8 logical steps builds left to right; DISTINCT greyed out (not in this query); caveat line fades in. | This is the logical processing order. The optimizer can run things differently, but results must match this model. |
| s3-from-join | 4.5 | 1. FROM + JOIN builds the rows / 7 orders matched to 3 customers | FROM/JOIN highlighted. Join matcher links each order to its customer; 7-row working table appears. | Step one: FROM and JOIN build the working rows. |
| s4-where | 4.5 | 2. WHERE drops rows / amount >= 20: the 10 and 15 go | WHERE highlighted. Orders 106 (10) and 107 (15) struck through; 5 rows remain. | Step two: WHERE filters individual rows. |
| s5-group-by | 4.5 | 3. GROUP BY collapses rows / Asha 120 · Ben 50 · Chen 90 | GROUP BY highlighted. Rows slide together by name, collapse to 3 group rows with sums. | Step three: GROUP BY collapses rows into one per customer. |
| s6-having | 4.5 | 4. HAVING drops whole groups / SUM > 50: Ben (50) is out | HAVING highlighted. Ben's group row struck through. | Step four: HAVING filters groups, not rows. Ben is exactly fifty, so he's out. |
| s7-select-order | 5 | 5. SELECT computes and names: total / 6. ORDER BY total DESC / ORDER BY can use the alias | SELECT highlighted; header becomes `total`. Then ORDER BY highlighted; rows reorder Asha 120, Chen 90. | SELECT computes the output and names it total. Only then can ORDER BY sort by that alias. |
| s8-limit | 3.5 | 7. LIMIT 1 keeps the top row / Result: Asha \| 120 | LIMIT highlighted. Chen's row struck through; Asha 120 remains. | Last, LIMIT one keeps the top row. |
| s9-end | 4 | Rows, then groups, then SELECT, then sort. / Save this for your next interview | End card, takeaway + save prompt, watermark `queryunstuck`. | Rows, then groups, then SELECT, then sort. Save this for your next interview. |

## Code panel (code_blocks[0], DuckDB-verified by runner)

```sql
SELECT c.name, SUM(o.amount) AS total
FROM orders o
JOIN customers c ON o.customer_id = c.customer_id
WHERE o.amount >= 20
GROUP BY c.name
HAVING SUM(o.amount) > 50
ORDER BY total DESC
LIMIT 1;
```

Expected output:
```
name | total
Asha | 120
```

## Data trace (for the visual director)
- customers: (1, Asha, IN) (2, Ben, US) (3, Chen, US)
- orders: (101,1,50) (102,1,70) (103,2,20) (104,2,30) (105,3,90) (106,3,10) (107,2,15)
- JOIN: 7 rows. WHERE: drop 106, 107 → 5 rows. GROUP BY: Asha 120, Ben 50, Chen 90. HAVING > 50: drop Ben. ORDER BY total DESC: Asha 120, Chen 90. LIMIT 1: Asha 120.
- DISTINCT appears in the timeline only (not used in this query).
