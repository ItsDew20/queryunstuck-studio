# Storyboard lessons from qu-002 v2 (audit + viewer preview, loop 1)

Read before storyboarding any v2 piece. Each item cost a fix loop once.

1. **The payoff is the biggest thing on screen.** The answer to the hook, or the reveal, gets a centre
   stamp (a `stamp` with no `option`), held 1.5 s or more, never a small chip that disappears with the next scene.
2. **Set `"idle": "pulse"`** on RowHighlight, DataTable and Comparison in v2 (the default is `"none"`,
   to keep v1 renders unchanged). Nothing sits still after its last step.
3. **PartitionGrid:** set `maxInFlight: 2` (no overlapping chips) and `fit: "content"`.
4. **Use the whole frame.** Look at frame 0 and every scene for empty top or bottom thirds and a component
   that is pushed small. The cover (frame 0) must be readable and full.
5. **Loops must line up.** If a reel ends on `transition: "cut"` back to the hook, put the last frame
   and frame 0 side by side; layout, positions and colours must match.
6. **Don't show what you don't explain.** Every scene must belong to the hook's story. A side topic with
   no setup on screen (e.g. a join in a GROUP BY reel) confuses viewers; cut it.
7. **Give the expert a reason to stay** through any guess freeze: a teaser line for what's coming.
8. **Never imply a count, order or drop the sources don't give** (e.g. merged empty partitions drawn as
   extra boxes read as "7 partitions").
9. **Check the stats and stills yourself before handing off:** `scripts/engagement_stats.py`, frame 0,
   3 stills per scene, and the playbook limits.
10. **Music sync can move your steps.** A v1 `music` block (0.5 s grid, written for another length)
    snaps v2 steps late: counters cut off mid-count, last badges never appear. Until the composer
    re-scores the piece, check the real timeline (`npm run -s timeline -- <spec> --json`), not the
    authored `at` values. Composer: re-score every v2 piece after its storyboard (grid ≤ 0.25 s or sync off).
11. **The cover must agree with the hook.** Frame 0 showing "Ben 0" under "Ben's orders total 65" is a
    contradiction in the feed. Use a negative first-step `at` (or `startAt`) so frame 0 shows the hook's state.
