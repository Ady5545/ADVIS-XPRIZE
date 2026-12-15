# The Whole Class Prize — PPT V2 rebuild plan (complete)

Goal: a 10-slide deck that follows the XP16 template, matches the 960-word course script word for word in the notes, and reads on its own as a PDF.

V1 stays as `Whole-Class-Prize-v1.pptx`. V2 replaces `Whole-Class-Prize.pptx`.

## Phase 1 — Design rules

| Element | V2 |
|---|---|
| Size | 16:9, 10 slides |
| Cover title / institution / domain | Syncopate Bold 45 / 29 / 19 pt |
| Slide headings | Syncopate Bold 21 pt |
| Panel headings | Syncopate Bold 14 pt, XPRIZE red #E20246 |
| Body | Helvetica Neue Regular 14–15 pt (stat labels 18 pt) |
| Colours, logo | Template palette and logo position, unchanged |
| Images | Same classroom illustration style; higher resolution where Astra delivers |

No extra decoration.

## Phase 2 — Slides

| # | Slide | Time | Content |
|---|---|---|---|
| 1 | Cover | 0:00 | Crowded classroom, hands down. Darken the left side so title and school name (29 pt) read clearly. |
| 2 | The problem in numbers | 0:27 | 23.4% / 27.6%, population line, ASER 2024 source. White page number on black. |
| 3 | What if? | 1:02 | Approved question, left-aligned. |
| 4 | Why the basics matter | 1:15 | Two points, the second appears on click. ASER source. |
| 5 | Why is an XPRIZE needed? | 1:48 | Four barriers: cost, teacher time, engagement isn't learning, no proof. |
| 6 | Summary: The Whole Class Prize | 3:02 | Problem statement · The winning team will · Classroom constraints. |
| 7 | Testing and judging | 3:50 | The bar (20 points, both subjects) · The two goals · Two rounds · Fair judging and the public finish (live lesson sits here, matching the narration). |
| 8 | Prize purse and timeline | 5:20 | Up to $10 million: $100,000 × up to 10 round-one teams, $9 million grand prize (split in a tie). Year 1 / 2 / 3. |
| 9 | What could change? | 5:53 | 20 more in every 100 meet each bar · under $10, teacher in charge · more children start second grade ready. |
| 10 | Closing cover | 6:23 | Same layout as slide 1, transformed classroom: hands up, mangoes on the board (new Astra image; else reuse cover). |

## Phase 3 — Speaker notes

- Every spoken line verbatim from `pitch-script-course.md`, speaker name in bold.
- Pause cues on their own line in brackets. `[Advance slide]` / `[Click: show point 2]` as silent cues.
- `Approx. m:ss` start time at the top of each slide.

## Phase 4 — Checks

1. Script check: notes text equals the script's spoken lines (automatic diff).
2. Layout check: every text box fits, no overlap, fonts and sizes as above (python-pptx + rendered PNGs).
3. Facts check: every number on slides matches the locked values.
4. Audit: Opus (facts + rubric) and Hydrogen (design + readability) review the rendered slides. Fix material findings only.
5. Copy to `docs/xprize/Whole-Class-Prize.pptx`. Nothing committed until you ask.
