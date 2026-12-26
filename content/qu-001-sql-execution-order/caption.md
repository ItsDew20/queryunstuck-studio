audio_name: QueryUnstuck – SQL order

Ben's orders total 65. Does HAVING SUM(amount) > 50 keep him?

No. WHERE amount >= 20 runs first and removes his 15 order. HAVING only sees 50, and 50 > 50 is false.

The query, in logical order:

1. FROM + JOIN: build the rows (7).
2. WHERE: drop individual rows (10 and 15 go).
3. GROUP BY: collapse rows into groups (Asha 120, Ben 50, Chen 90).
4. HAVING: drop whole groups (Ben).
5. SELECT: compute the columns and name them.
6. ORDER BY: sort. It can use the SELECT alias.
7. LIMIT 1: keep the top row (Asha | 120).

Same alias, two clauses: WHERE total > 50 fails, because total is a SUM and WHERE runs before SUM is calculated. ORDER BY total works, because SELECT already ran.

This is the logical order, a model for reading a query. The optimizer may execute it differently, as long as the result matches.

Guessed DROP? Comment it. Save this for your next interview.

#sql #dataengineering #sqlinterview #dataanalysis #queryunstuck
