# Format test: "Looks right. It's wrong."

Started 2026-12-28. One repeatable format, 20 reels, then judge. The idea comes from a creator's
analysis of AI cartoon Shorts (https://youtu.be/mq-lTGn-ykM, follow-up https://youtu.be/KNHzlTAAAHA).
Those are their own numbers, unverified and from another niche: treat this as a test, not a rule.

## The format
1. Frame 0: the wrong result and the reason it is wrong to expect it, large enough to read at once.
2. The snippet or pipeline that "looks right".
3. The cause, shown on the same data.
4. The fix, with the right number.
5. One-line takeaway.

## The opening (same on every reel)
From `docs/growth-notes.md` § How winning videos open.
- A fixed label at the top: "Interview question" plus the topic (for example "SQL").
- Frame 0 is never blank or fading in. Label and wrong result are both already readable.
- The problem is stated by 2 s. No greeting, no channel intro.
- Label and layout stay the same across all 20 reels.

## Candidates (unverified: each goes through research and fact-check like any piece)
1. LEFT JOIN filtered in WHERE loses the unmatched rows
2. NOT IN against a list containing NULL returns nothing
3. COUNT(column) is lower than COUNT(*)
4. AVG skips NULLs
5. A join fan-out inflates SUM
6. LAST_VALUE returns the current row
7. BETWEEN on timestamps drops the last day
8. Integer division gives 0 (name the engine)
9. UNION silently removes rows
10. `<> 'x'` also drops NULLs
11. ROW_NUMBER with ties picks a different row
12. A DAX total that is not the sum of its rows
13. A retried load doubles the data
14. Late events missing from a daily count
15. Scaling before the split leaks test data
16. 99% accuracy that catches nothing
17. An average of averages
18. An overwritten dimension changes last year's report
19. UTC days and local days give different revenue
20. A RAG bot quotes the wrong refund window (qu-004, built)
21. Adding a column to a huge live table: the obvious statement may rewrite or lock it (name the engine)

## What to record
`scripts/fetch_metrics.py` at about 6 h and 24 h after publishing (`age_hours` in
`analytics/metrics.csv`). Instagram: views, skip rate, average watch time, saves, shares.
YouTube: views.

## How to judge
- Compare with this channel's own median, not the creator's view thresholds.
- A clear outlier (about 3x the median): make the next 5 close to it.
- 20 posted with no outlier: change the idea or the format.

## Schedule
Dates are in `backlog/calendar.yaml`. Three a week (Tue, Thu, Sat at 19:00 IST). qu-004 on
30 Dec is reel 1; reel 20 lands about 16 Feb 2027. qu-002 and qu-003 are outside the test.
Ask a question in the caption of each reel to invite comments.
