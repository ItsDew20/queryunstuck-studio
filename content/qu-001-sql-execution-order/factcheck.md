# qu-001 Fact-check: SQL Query Execution Order, Visualized

## v2 (current)

v2 pass 1, 2026-10-22, fact-checker. Read spec.json (scenes[], code_blocks[], sources[]), script.md v2, and the
"NEW LINES for the fact-checker" table in creative.md. Pages opened on 2026-10-22:
- Microsoft T-SQL SELECT, "Logical processing order of the SELECT statement" (ms.date 2026-09-16).
- PostgreSQL SELECT (current): Description steps 1-9, the HAVING clause, the output-column-name rule.
- DuckDB friendly SQL and DuckDB WHERE. The `/docs/current/` URLs now redirect to `/docs/2.0/`.
- DuckDB aggregate functions (`/docs/2.0/sql/functions/aggregates.html`). This page is not in sources[].

Numbers come from the DuckDB 1.5.6 project .venv. I re-ran the blocks and key numbers on DuckDB 2.0.0, the current
PyPI release, in a throwaway scratch venv. Results were identical.

### Claims (on-screen lines)

| scene | on-screen claim | verdict | source | fix |
|---|---|---|---|---|
| s1 | "Ben's orders total 65." | PASS | sources[7] (local run). `SELECT SUM(amount) FROM orders WHERE customer_id = 2` gives 65. Ben's rows are 103 (20), 104 (30), 107 (15). | none |
| s1 | "Does HAVING SUM > 50 keep him?" | PASS (question) | matches code_blocks[0] line 6 `HAVING SUM(o.amount) > 50` | none |
| s2 | "Keep Ben or drop him?" / "KEEP · DROP" / "PAUSE AND GUESS" | n/a (prompt) | - | none |
| s3 | "Dropped. HAVING never saw 65." | PASS | PG step 3 (WHERE drops rows) comes before step 4 (groups and HAVING), and HAVING "filters group rows created by GROUP BY". The run gives Ben = 50 at HAVING and Ben absent from the result. | none |
| s3 | "WHERE ran first: his 15 was gone." | PASS | PG: "WHERE filters individual rows before the application of GROUP BY"; T-SQL steps 4 then 7. The run shows 107 (15) fails `amount >= 20`. "first" means before HAVING, which is clear in context. It is also true physically here: the filter has to apply before the SUM for the result to be correct. | none |
| s3 | "50 > 50 is false." | PASS | `SELECT 50 > 50` gives false | none |
| s4 | "Written order ≠ logical order" | PASS | T-SQL syntax (SELECT written first) vs logical step 9 SELECT; PG step 5. | none. The header "logical order (not runnable)" is a hard requirement (see advisory A1). |
| s4 | "Logical order. The optimizer may reorder physically." | PASS (unchanged from v1) | T-SQL: "the order might vary from this list" | none |
| s4 | reordered display, badges 1-7: FROM+JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT | PASS | PG steps 2, 3, 4, 4, 5, 8, 9 with DISTINCT and set ops absent; T-SQL 1-4, 5, 7, 9, 11 (TOP in place of LIMIT) | none |
| s5 | "1. FROM + JOIN builds the rows" / "7 orders matched to 3 customers" | PASS (unchanged) | run: count = 7, distinct customers = 3 | none |
| s6 | "2. WHERE drops rows first" | PASS | PG step 3 and the HAVING-vs-WHERE quote. "first" means before grouping. The "2." numbering removes any reading as "before FROM". | none |
| s6 | "amount >= 20: the 10 and 15 go" | PASS | run: the rows failing the predicate are exactly (106, 10) and (107, 15) | none |
| s6 | "Ben 65 → 50" | PASS | run: Ben is 65 without WHERE and 50 with WHERE (20 + 30) | none |
| s7 | "3. GROUP BY collapses rows" / "Asha 120 · Ben 50 · Chen 90" | PASS | ran the query with WHERE and without HAVING: (Asha 120), (Ben 50), (Chen 90). Chen is 90 after WHERE because order 106 (10) is dropped. He is 100 only without WHERE, and that state is never shown on screen. | none |
| s8 | "4. HAVING drops whole groups" / "SUM > 50: Ben (50) is out" | PASS (unchanged) | run with HAVING: (Asha 120), (Chen 90) | none |
| s9 | "5-7. SELECT, ORDER BY, LIMIT 1" | PASS | PG steps 5, 8, 9. Numbering matches the s4 badges 1-7 and the s11 chips. "LIMIT 1" names this query's own clause, not a universal syntax (SQL Server uses TOP). | none |
| s9 | "Result: Asha \| 120" | PASS | code_blocks[0] output | none |
| s10 | "Same alias. Two clauses." | PASS (framing) | - | none |
| s10 | "WHERE total > 50" | PASS (label) | the code_blocks[1] predicate | none |
| s10 | "PostgreSQL, SQL Server: alias not visible" | PASS (docs only) | PG (sources[2]), verbatim: "An output column's name can be used to refer to the column's value in ORDER BY and GROUP BY clauses, but not in the WHERE or HAVING clauses; there you must write out the expression instead." T-SQL (sources[0]), verbatim: "column aliases or derived columns defined in that clause can't be referenced by preceding clauses. However, they can be referenced by subsequent clauses such as the ORDER BY clause." WHERE (step 4) precedes SELECT (step 9). Both docs state the rule directly and name these engines, so the creative.md fallback is not needed. No engine was executed. | none |
| s10 | "DuckDB: no aggregates in WHERE" | PASS | DuckDB 1.5.6 and 2.0.0 both raise `BinderException: Binder Error: WHERE clause cannot contain aggregates!` (code_blocks[1] and [2]). DuckDB docs, aggregates page, verbatim: "Aggregate functions can be used in the SELECT, HAVING, and ORDER BY clauses of a SQL query." The list leaves out WHERE. Control check: the non-aggregate alias query `SELECT amount*2 AS dbl FROM orders WHERE dbl > 100` succeeds. So DuckDB does see the alias (sources[5]), and the failure comes from the aggregate the alias expands to. The line is accurate and correctly scoped. | none (advisory A2: add the aggregates page to sources[]) |
| s10 | "ORDER BY total" / "SELECT already ran" | PASS | T-SQL quote above (ORDER BY step 11 is after SELECT step 9); PG step 8 after step 5, and output names are allowed in ORDER BY. This uses the bare alias only, so the PG rule that the name must stand alone is met. "ran" means logical order, and s4's caveat covers it. | none |
| s11 | "WHERE filters rows. HAVING filters groups." | PASS | PG, verbatim: "WHERE filters individual rows before the application of GROUP BY, while HAVING filters group rows created by GROUP BY." | none |
| s11 | "Guessed DROP? Comment it." | n/a (CTA) | - | none |

Narration (spoken, not on screen) matches the on-screen lines and adds no claims. The s4 narration in spec.json
begins "Because SQL is written…", while script.md has "SQL is written…". This is a wording mismatch only, not a fact
issue.

Rules check: no "always" or "never" appears on screen. Every engine-specific claim names its engine (s10). Snowflake
does not appear on screen. "Without WHERE, Ben passes" does not appear on screen.

### Code results

Runner, without `--write`: `.venv/bin/python scripts/run_snippet.py content/qu-001-sql-execution-order`. Exit code
was 1 because of block 1, which is expected.

```
[0] sql: OK; matches expected: True
name | total
Asha | 120

[1] sql: ERROR; matches expected: False
BinderException: Binder Error: WHERE clause cannot contain aggregates!

[2] python: OK; matches expected: True
BinderException: Binder Error: WHERE clause cannot contain aggregates!
```

| block | on screen | result | verified |
|---|---|---|---|
| 0 | yes (code panel, all scenes except s2 and s11) | OK, output matches `Asha \| 120` exactly (1.5.6 and 2.0.0) | true |
| 1 | yes (backs the s10 "DuckDB" point; the query text is the left card's subject) | raises the error that is its `expected_output`, text identical | **true (accepted, see below)** |
| 2 | no (hidden verification harness) | OK, matches expected | true |

**Why block 1 is `verified: true` even though the runner says ERROR.** The runner treats any exception as a failure.
For a block that is supposed to fail, the runner cannot return a pass. I accepted block 1 for four reasons:
1. The runner's printed text, `BinderException: Binder Error: WHERE clause cannot contain aggregates!`, is
   character-for-character the block's `expected_output`.
2. Block 2 runs the same SQL with the same setup. The only difference is the trailing `;`, which has no effect. It
   catches the exception and prints `type: message`. It prints `no error` if the query ever succeeds, and in that case
   it would fail its own match. So block 2 is a real regression check, not a tautology.
3. I reproduced the same error by hand on DuckDB 2.0.0, so the claim holds on the current release.
4. The error is DuckDB-specific wording. The on-screen line is scoped "DuckDB:", so DuckDB is the right engine, not
   just a proxy.

Caveat for every later agent: running `run_snippet.py --write` on this folder will reset block 1 to `verified: false`
and exit 1. Do not treat that as a regression. Check block 2 instead. The lasting fix is runner support for an
`expect_error` field, which is outside this folder's scope.

Dialect: block 0 is standard SQL apart from `LIMIT` (see v1 note). It does not rely on DuckDB alias leniency, so
DuckDB is a fair proxy for its result. Blocks 1 and 2 are DuckDB-only by design. The PostgreSQL and SQL Server
behaviour on the s10 left card is docs-verified only. No engine for either was available.

### Advisories (non-blocking; owners in brackets)

- **A1 [visual-director]:** the s4 header "logical order (not runnable)" exists only in the scene `beat`, not in
  `on_screen_text`. It is required. Without it, the reordered code reads as a runnable query that would not parse.
  Put the header into `on_screen_text` or the component props, so QA can check it.
- **A2 [researcher]:** add the DuckDB aggregates page as a source for the s10 DuckDB point:
  `https://duckdb.org/docs/current/sql/functions/aggregates.html`, claim "Aggregate functions can be used in the
  SELECT, HAVING, and ORDER BY clauses", accessed 2026-10-22. Also note that the DuckDB `/docs/current/` URLs now
  redirect to `/docs/2.0/`. I checked that the friendly-SQL alias text is unchanged in 2.0. Update `accessed` dates on
  the next research touch.
- **A3 [scriptwriter]:** fix the s4 narration mismatch between spec.json ("Because…") and script.md.
- **A4 [visual-director/QA]:** s7 must show Chen as 90, with the 10 already struck in s6. Do not reuse any v1 asset
  or frame that shows Chen 100.

Required fixes: none.

v2 verdict: PASS (the file's last line is the v1 verdict; v2 also passes).

## v1 (superseded)


Pass 2 (after loop 1 fixes), 2026-10-17, fact-checker. Re-read spec.json and script.md in full; only s1 line 2, s2 line 2 and the s2 beat changed. Sources unchanged. Sources opened: Microsoft T-SQL SELECT (logical processing order section, doc updated 2026-09-29), PostgreSQL SELECT (current), Snowflake WHERE.

### Claims

| scene | on-screen claim | verdict | source | fix |
|---|---|---|---|---|
| s1 | "You write SELECT first." | PASS | T-SQL syntax; PG synopsis (SELECT clause is written first) | none |
| s1 | "SQL logically processes it after HAVING." | PASS | T-SQL logical processing order (SELECT step after HAVING; physical "might vary"); PG steps 4-5. Now matches `hook` and narration. | none |
| s2 | "FROM/JOIN → WHERE → GROUP BY → HAVING" | PASS | T-SQL steps 1-7 (FROM, ON, JOIN, WHERE, GROUP BY, CUBE/ROLLUP, HAVING); PG steps 2-4 | none (ON folded into FROM/JOIN is acceptable) |
| s2 | "SELECT → DISTINCT → ORDER BY → LIMIT/TOP" | PASS | T-SQL steps 9-12 (SELECT, DISTINCT, ORDER BY, TOP); PG steps 5, 6, 8, 9 (LIMIT). Covers both engine families. | none |
| s2 | "Logical order. The optimizer may reorder physically." | PASS | T-SQL: "The query processor determines the actual physical execution ... the order might vary from this list"; Snowflake: "the optimizer can reorder predicates if it does not impact the results" | none |
| s3 | "1. FROM + JOIN builds the rows" / "7 orders matched to 3 customers" | PASS | PG step 2; DuckDB run: join = 7 rows, 3 distinct customers | none |
| s4 | "2. WHERE drops rows" / "amount >= 20: the 10 and 15 go" | PASS | PG step 3; DuckDB run: dropped (106,10), (107,15); 5 rows remain | none |
| s5 | "3. GROUP BY collapses rows" / "Asha 120 · Ben 50 · Chen 90" | PASS | PG step 4; DuckDB run: Asha 120, Ben 50, Chen 90 | none |
| s6 | "4. HAVING drops whole groups" / "SUM > 50: Ben (50) is out" | PASS | PG step 4 ("eliminates groups"); DuckDB run: Asha 120, Chen 90 remain (50 > 50 is false) | none |
| s7 | "5. SELECT computes and names: total" | PASS | PG step 5; T-SQL step 9 | none |
| s7 | "6. ORDER BY total DESC" / "ORDER BY can use the alias" | PASS | T-SQL: aliases "can be referenced by subsequent clauses such as the ORDER BY clause"; PG: output column name usable in ORDER BY; DuckDB run confirms. Note: in PostgreSQL the alias must stand alone (not inside an expression); the reel only uses the bare alias, so the claim holds. | none (do not extend to `ORDER BY total + 1` in any future cut) |
| s8 | "7. LIMIT 1 keeps the top row" / "Result: Asha \| 120" | PASS (data); syntax note | PG step 9; DuckDB run: final row Asha 120. No tie on totals, so LIMIT 1 is deterministic. | none (s2 now says LIMIT/TOP; s8 describes this query's own LIMIT 1) |
| s9 | "Rows, then groups, then SELECT, then sort." | PASS | Summary of T-SQL / PG logical order; framed as logical by s2 | none |
| s9 | "Save this for your next interview" | n/a (CTA) | - | none |

Advisory from pass 1 resolved: s2 beat now greys out DISTINCT, so the 1-7 walkthrough numbering is consistent. Visual director must keep it greyed in s7-s8 too.

Narration check (not on-screen, but spoken): s1 narration already says "Logically"; s7 narration "Only then can ORDER BY sort by that alias" is acceptable for the logical model, though PostgreSQL also allows output names in GROUP BY and DuckDB allows them in WHERE/HAVING; no "only ORDER BY" claim appears on screen.

### Code results

Runner: `.venv/bin/python scripts/run_snippet.py content/qu-001-sql-execution-order --write`

```
[0] sql: OK; matches expected: True
name | total
Asha | 120
```

Independent DuckDB 1.5.6 checks on the setup data:

| on-screen number | query result | match |
|---|---|---|
| 7 orders matched to 3 customers | count(*) = 7, count(distinct customer_id) = 3 | yes |
| amount >= 20: the 10 and 15 go | rows failing: (106,10), (107,15); 5 kept | yes |
| Asha 120 · Ben 50 · Chen 90 | (Asha,120), (Ben,50), (Chen,90) | yes |
| SUM > 50: Ben (50) is out | after HAVING: (Asha,120), (Chen,90) | yes |
| Result: Asha \| 120 | (Asha,120) | yes |

code_blocks[0]: `verified: true`.

Dialect note: everything in the query except `LIMIT 1` is standard SQL (JOIN ... ON, WHERE, GROUP BY, HAVING, alias in ORDER BY). `LIMIT` is non-standard (PG docs) but runs in PostgreSQL, MySQL, SQLite, DuckDB, Snowflake, BigQuery; it does not run in SQL Server (needs `TOP 1` or `OFFSET 0 ROWS FETCH NEXT 1 ROWS ONLY`). The query does not depend on DuckDB-specific leniency (DuckDB accepts SELECT aliases in WHERE, which PG and T-SQL reject; this query does not use that), so DuckDB is a fair proxy for the result. Optional: `FETCH FIRST 1 ROW ONLY` is SQL:2008 and also passes in DuckDB, if a fully standard panel is wanted.

### Loop 1 fixes

| fix | requested | found in spec.json | found in script.md | status |
|---|---|---|---|---|
| s1 on-screen line 2 | "SQL logically processes it after HAVING." | yes | yes | resolved |
| s2 on-screen line 2 | "SELECT → DISTINCT → ORDER BY → LIMIT/TOP" | yes (40 chars) | yes | resolved |
| s2 beat (advisory) | grey out DISTINCT | yes | yes | resolved |

No new claims introduced. Remaining issues: none.

Housekeeping note (not a fact issue): the scriptwriter's loop-1 history entry is timestamped 15:00, earlier than the pass-1 fact-checker entry at 16:00, so history[] is not chronological. Left as-is (owned by the scriptwriter); the orchestrator may want to correct it.

v1 verdict (2026-10-17): PASS

VERDICT: PASS
