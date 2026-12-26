# QA - qu-002 "How a Spark Shuffle Works, Visualized" (v3 render, 2026-12-27)

Supersedes every earlier qu-002 QA verdict (they covered the v2 render).

Checked: `video/out/qu-002-reel-v3.mp4` (md5 322274e9921d3320ee57cd19c776fddd), `video/out/qu-002-cover-v2.jpg`, spec, `captions.srt`, `caption.md`, `youtube.md`, timeline, sfx cues, stills at scene mids, boundaries (+-0.1 s), first and last frame, and a 2 fps contact sheet.

## Technical
- H.264 (1080x1920, 30 fps, yuv420p) + AAC (48 kHz stereo). Full decode gives no errors.
- Video 37.500 s (1125 frames) = timeline 37.5 s. No scene stretched. The audio stream runs to 37.667 s (encoder tail).
- Loudness -14.1 LUFS integrated, LRA 4.6 LU. Sample and true peak -1.4 dBFS (limit -1). No silence of 1 s or more.
- Sound cues: 63. Sampled cues match a visible action. Whoosh only at the real view changes (12.0, 19.5, 22.5, 27.5 s), none on the s2 continuation or the s8 cut. No stacked cues.

## The "Configured N = 200" chip (0:28-0:33.5): not a blocker
The chip is about 51 px tall on columns about 970 px tall. It covers only the empty lower fill of A and B. The A/B/C labels, the row markers, the three-filled-columns point and the chip text are all clear. Cosmetic.

## Issues
| Issue | Scene / time | Severity | Owner | Suggested fix |
|---|---|---|---|---|
| "Configured N = 200" chip sits across columns A and B | s6 0:28.5-0:33.5 | minor | animator | Move it above or between the columns |
| Supporting lines are about 30-34 px, under the 36 px minimum, in muted colour ("To total them...", "Spark SQL default: 200", "AQE merges small ones", "Shuffle = ...", "Save this...") | s1, s6, s8 (also the s3 and s5 sublines) | minor | animator | Raise supporting text to 36 px or more |
| Diagram labels are about 20-30 px ("map output" under the map files is the smallest, about 20 px; FlowGraph sublabels, cost badges, SQL lines) | s2-s5, 0:09-0:27.5 | minor | animator | Later engine pass |
| Grid columns and the s6 headline reach x = 1006, inside the right 140 px zone; the end of "shuffle" may sit under the Instagram action icons (word stays readable from context) | s6 0:27.5-0:33.5; grids in s1, s2, s8 | minor | animator | Derive width from `safeRight` |
| "spill" label crosses R2's "C·5 C·12" values while it drops | s5 about 0:25.5 | minor | animator | Start the drop below the values |
| "Map" and "Reduce" stamps cover part of the guess chips; "Reduce" also touches the top of the R0 box | s2-s3, 0:10.6-0:19.5 | minor | animator | Offset the stamps |
| Crossfades briefly ghost the old scene over the new one (guess overlay at 6.1 s, old graph under the new headline at 27.6 s); s3 is nearly empty for about 0.5 s while boxes fade in | 0:06, 0:12, 0:19.5, 0:27.5 | minor | animator | Shorter crossfade; draw s3 boxes from the first frame |
| Cover inset is tight: "map output" nearly touches the bottom border | cover | minor | packaging-designer | Add bottom padding |
| SRT shows some lines later than the video does ("Spark shuffle - GROUP BY" at 3.0 s, "Often over the network" at 15.75 s, "Save this..." at 35.5 s) | s1, s3, s8 | minor | renderer | Regenerate with on-screen reveal times |
| `youtube.md` tags include "broadcast join", which the video does not cover | copy | minor | copywriter | Drop the tag |

## Passed checks
- On-screen text matches `on_screen_text`; no typos seen. Caption and YouTube copy agree with the video.
- A = 21, B = 32, C = 23; code highlight goes to lines 1 and 3 ("SUM per key"), then line 4 ("ORDER BY"), in step with the table.
- Brand fonts and colours; watermark in every scene; takeaway/save end card present; last frame holds the grouped grid.
- Text stays above the bottom 270 px zone (lowest about y = 1625).
- Cover headline, badge and handle are legible; the C row is no longer cut off.

## Release actions before publish (not defects in this render)
- `render.reel_url` and `thumbnail.url` still serve the old 21 Oct files: public `reel.mp4` is 5,692,477 bytes (equal to local `qu-002-reel.mp4`), v3 is 6,098,665 bytes. Publishing now would post the old video. Upload v3 and confirm the public size matches.
- `thumbnail.cover_url` is not set, so `qu-002-cover-v2.jpg` would not be used (Instagram would take frame 60). Upload the cover and set the field.
- `render.duration_sec` still says 43; it should be 37.5.
- Spec status and history were not updated by this pass (instructed not to edit them).

QA: PASS
