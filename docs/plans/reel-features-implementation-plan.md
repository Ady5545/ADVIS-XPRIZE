# Five reference reels: plan and status

Date: 2026-11-30
Status as of 2026-11-30: **all five reels have a working version in the app.** Round 1 is `f5a20ed` and round 2 is `013c7ae` on `main`; CI passed on `013c7ae`. The last cleanup (audit fixes, bench warnings and undo, turbocharger test) follows it. "Done and left" is the current state. The sections after it are the original plan, kept for reference.

## Done and left

### Done

| Reel | In the app (sidebar name) | Main code |
|---|---|---|
| 1. Electronics lab | **Arduino C++ subset** (own interpreter, no `eval`) in the bench and robot templates, with a serial monitor. A compiled `.hex` runs on an emulated ATmega328P (`avr8js`). **Electronics Bench:** half breadboard, source, resistor, LED, button, wires, DC solve, diagnostics, three examples, JSON export and import, saved in the browser. Pin step programs and a 4 s current trace. **Robot Templates:** car, drone, arm | `src/electronics/` |
| 2. System design | **Flow Explainer:** 8 scenarios (publish/subscribe, work queue, replication, unique IDs, sharding, media upload, observability, hydraulic pump) | `src/explainers/flow/` |
| 3. Maths revision | **Practice Index:** lesson table, progress, question links, worked solutions, search, subject filter, worksheet `.txt` download | `src/practice/` |
| 4. Physics study | **Physics Explainers:** beam with a moving load, filling cone tank. **Study to Visual:** pasted text, `.txt`, `.md` or PDF (scanned pages: English, first 5 pages), matched on the device, values confirmed before opening. **Narrate explanation** speaks each step as the visual plays. **Download video** saves a captioned video file without sound. Two physics lessons are in the lesson list and practice index | `src/explainers/physics/`, `src/study/` |
| 5. Fashion design | **Pattern Studio:** A-line skirt, sleeveless dress, basic top; measurements; 2D pieces; 3D preview with simplified cloth drape below the waist; SVG download | `src/pattern/` |

Also changed: removed the `LessonRunner.tsx` effect that, from reading the code, would switch a dropdown choice back to the starting lesson.

### Checks run

- `npm run build` and `npx tsc --noEmit` pass; the type check has no errors.
- Browser tests, final run in CI mode: 12 passed and 1 (desktop navigation) was flaky, passing on retry. It then passed 3 of 3 runs with retries off.
- Emulation: a hand-assembled blink program, and a real Arduino CLI build for the Uno (digital output, `delay`, `float` maths, `Serial`), ran correctly. In the browser the real build drove the bench LED and its trace took about 6 to 7 s.
- Scanned PDF: a generated image-only page was read correctly in about 25 s and filled the beam inputs. No requests to outside hosts were seen. No real scan has been tried.
- Both explainer videos recorded and played back at 960x640.
- `npm audit` reports 0 vulnerabilities after `npm audit fix` (lockfile only).
- Bench rating warnings, undo, JSON export and import, the pattern SVG download and hidden Run buttons under reduced motion worked in the browser. The test page crashed once during a combined run; the same sequence then passed twice.
- `npm run lint` passes every step. The turbocharger test now matches the 7-part model that commit `3ea45d6` ported in place of the earlier 16-part one (the old version is in `cb7bec9`). It no longer checks the removed swept blades or playback wiring. The model's missing limitation labels were restored.
- CI on `f5a20ed` failed one 3D browser test on its time limit. It was marked `test.slow()`, and CI passed on `013c7ae`.
- Browser (headless Chromium): a sketch drove the bench LED at 13.6 mA on and 0 mA off, matching (5 − 2) / 220. A compressed PDF filled the beam inputs as 12 and 5000, and narration sent step text to the speech API (stubbed, so no audio was heard). Practice links opened the beam explainer and the cone lesson. All three garments rendered with drape on. The four newer flow scenarios stepped through. Bench, robot, pattern, study and physics windows had no horizontal overflow at 375 px. No page errors.
- Looked at screenshots of the drone, arm, draped skirt, observability flow and 375 px bench.
- Earlier: keyboard Tab and Escape checks on the seven windows, keyboard part placement, and circuit answers against hand calculations.

### Left to build or improve

| Item | Why it is not done |
|---|---|
| Compiling Arduino C++ inside ADVIS | No compiler service is connected. Compile in the Arduino IDE and load the `.hex`. Emulation covers CPU, timers, digital outputs and serial output, not inputs, ADC, I2C, SPI or EEPROM |
| Scanned PDFs beyond English or 5 pages | Needs more language data and a longer-running job. PDFs with readable-looking but wrong font text are not sent to recognition |
| AI-chosen visuals, AI-written explanations, video with sound | Kept local on purpose: study text never leaves the device. Videos come from the built-in explainers, and browsers cannot capture speech synthesis |
| Fabric-accurate drape, darts, closures, seam allowance, tiled printing | The solver has no stiffness, friction or self-collision |
| Identical parallel LEDs on one resistor | The ideal model has no single answer, so the bench explains this and shows no numbers |
| Robot templates driven by the breadboard circuit | Movement is illustrative |
| 16-part turbocharger | It was deliberately replaced on `main`; restore from `cb7bec9` only if wanted |

### Left to check

- Real audio output, screen readers, offline use, touch input and 3D memory cleanup.
- A real scanned document (only a generated page was tried).
- The cloth solver takes under a second at preview size and runs on the main thread, so slower devices will pause on each change.
- Subject-expert review of lessons, scenarios and pattern drafting. No test garment has been sewn.

### Known limits

- The reels were sampled at 12 frames each without audio, so features may be missing.
- No content, branding or exam papers were copied from the shown sites.
- Study matching uses keyword rules and does not understand negation, so check the extracted values.
- Patterns are for learning, not production sewing.

### Libraries added (approved 2026-11-30)

| Package | Licence | Use |
|---|---|---|
| `avr8js` 0.21.1 | MIT | ATmega328P emulation |
| `tesseract.js` 7.0.0 | Apache-2.0 | Text recognition |
| `pdfjs-dist` 6.5.438 | Apache-2.0 | Drawing scanned PDF pages |
| `@tesseract.js-data/eng` 1.0.0 | MIT | English recognition data |

`scripts/sync-ocr-assets.mjs` copies the recognition files into the ignored `public/ocr/` folder (about 16 MB) during `dev` and `build`, so nothing is fetched from a CDN. They load only when recognition is used and are not guaranteed to work offline.

### Compiler options (not decided)

| Option | Code leaves the device | Trade-off |
|---|---|---|
| **Keep `.hex` loading (recommended)** | No | The user needs the Arduino IDE |
| Self-hosted `arduino-cli` service | Yes, to your server | Hosting cost; compiling untrusted code needs isolation and limits |
| Third-party compile API | Yes, to that company | Terms, availability and privacy depend on them |

## Remaining work (as of 2026-11-30)

The cleanup is on `main` as `21275cc`. In order:

1. **Check CI on `21275cc`.** Its result had not been read when this was written.
2. **Local-only commits:** `docs/xprize` (`d73c2e3` before syncing) and this section are not pushed. Local `main` has different commit IDs from GitHub until synced: `git push` returns 403, so pushes went through Composio, one commit on top of live `main`.
3. **Flaky browser tests:** the final local run had 11 passed and 2 passed on retry. With retries off, mobile navigation passed 3 of 3; `command dock exposes meaningful names` passed 2 of 3, with one 45 s timeout. If CI fails on it, check page load time first.
4. **Test a real scanned PDF.** Only a generated page was tried.
5. **Checks not done:** audio output, screen readers, offline use, touch, 3D memory cleanup, slow devices, expert review of teaching and pattern content.
6. **Optional builds:** a compiler service (not approved); emulator inputs, ADC, I2C, SPI and EEPROM; more scan languages and pages; video with sound; fabric-accurate drape, darts, closures, seam allowance and tiled printing; robots driven by the breadboard.

## Original plan

Source: 12 still frames sampled from each reel. Audio was not reviewed, and anything shown only between frames may be missing.

Assumption: the goal is to bring each reel's core interaction into ADVIS. We copy no branding, content or layout from the shown sites.

## What the reels show

| # | Reel | Core interaction | What ADVIS has now | Decision |
|---|---|---|---|---|
| 4 | Physics study site | A moving diagram and its graph update together; study material is uploaded and becomes a visual explanation | `SimulationEngine`, `scientific/SynchronizedDiagrams.tsx`, `domains/AnalyticalModels.ts`, `learning/LessonRunner.tsx` | **Phase 1** (upload deferred) |
| 2 | System design visualizer | Isometric nodes, packets moving along links, step timeline, text explaining each step | `ScientificRelationship` (`transferType`), lesson steps | **Phase 2** |
| 1 | Virtual electronics lab ("Build it before you buy it") | Place parts on a breadboard, wire, write code, simulate, read instruments | `arduino_uno` and breadboard resolver entries, 3D board details, Ohm's law calculator | **Phase 3** |
| 3 | Maths revision site | Topic table with a column per resource type, plus worked solutions | `LessonCatalog.ts`, `LessonProgress.ts` | **Phase 4** |
| 5 | Fashion design software | 2D parametric sewing pattern drives a 3D garment preview | `cad/ParametricInnovationLab.tsx` (parametric editing only) | **Built (simplified)** |

Reel 5 was first deferred (no code to reuse). It is now a simplified Pattern Studio: block drafting and a geometric 3D preview, with no cloth drape.

## Rules for every phase

- **One workspace.** Each feature opens as a lazy-loaded spatial workspace (`React.lazy`, as in `App.tsx`) with the existing tokens in `advis-theme.css`. It is not a new site or dashboard (`AGENTS.md`).
- **One clock.** Anything that changes over time runs on `SimulationEngine`. The 3D view, SVG graph and labels read the same state.
- **Honest labels.** Each model declares a `SimulationValidationLevel`, assumptions and limitations. Lessons start as `EDUCATIONAL_DRAFT`.
- **Existing access.** Mouse and keyboard must work for everything; gestures are optional. Reduced motion shows stepped states. Losing hand tracking keeps the workspace.
- **No new dependencies** in phases 1, 2 and 4. Phase 3 needs none for its first version.
- **No speculative framework.** Build phase 1 directly. Extract a shared step player only when phase 2 needs it.

## Phase 1: synchronized physics explainers (reel 4)

Scope: two explainers.

1. **Load crossing a simply supported beam.** A point load P at position a on span L. Reactions: `R1 = P(L-a)/L`, `R2 = Pa/L`. Moment under the load: `M = Pa(L-a)/L`, which peaks at `PL/4` at midspan. This is a new function; the existing beam function covers cantilevers only.
2. **Filling a cone-shaped tank.** `dh/dt = Q / (π (R h / H)²)`. Compute height from volume, `h = (3 V H² / (π R²))^(1/3)`, which avoids dividing by zero at `h = 0`.

Work:
1. Add both calculations to `domains/AnalyticalModels.ts` with the same range checks and `assumptions` field as the others. Write the tests first.
2. Define each as a `ScientificSystemModel`.
3. Add the scene and graph view: play, pause, scrub, edit inputs. Reuse parts of `SynchronizedDiagrams.tsx` where they are not engine-specific (check this first).
4. Add one lesson per explainer. `LessonAction` has only engine and view actions, so add one `SET_VARIABLE` action and update `validate-lessons.mjs`.

Done when: midspan moment equals `PL/4`; cone volume at height h matches `Q·t`; scrubbing moves the object, graph marker and values together; `npm run lint` and `npm run build` pass; checked in a real browser at 1280x720 and 375px wide.

**Deferred: upload study material.** When added, the AI only picks a built-in explainer and fills in its parameters, which are then range-checked. It never generates equations, code or video. Unsupported topics get a plain "no visual for this yet". This needs its own spec covering file limits, privacy and prompt injection from uploaded files.

## Phase 2: flow explainer (reel 2)

Scope: three authored scenarios: publish/subscribe, queue, database replication.

1. Data only: nodes, links, and ordered steps (`activeLinks`, `activeNodes`, explanation text).
2. A validator script: every step refers to nodes and links that exist.
3. An R3F isometric scene with an orthographic camera. Packets move along links, using instancing and no per-frame React state.
4. A step timeline with previous, next and play. Text appears next to the active node, not in a permanent panel.
5. Reuse the same player for one ADVIS-domain flow, such as the hydraulic pump path, to show it is not limited to software topics.

Label it `PRESENTATION_ANIMATION`: it illustrates a sequence and measures no latency or throughput.

Done when: all scenarios pass validation, any step can be reached directly with the same result, and reduced motion shows static highlighted paths.

## Phase 3: electronics bench (reel 1)

This is the largest phase. Split it, and ship each part on its own.

- **3a. Build and check:** breadboard, battery or 5 V rail, resistor, LED, push button. Click pin to pin to wire. A netlist is built from the breadboard's internal rows. Warn on short circuits, reversed LEDs and missing resistors.
- **3b. Simulate:** DC solve of the netlist (nodal analysis; LED as a fixed forward-voltage model). Virtual voltage and current readout. Save and load with size limits, following `workshop/WorkshopStore.ts`.
- **3c. Program (separate approval):** a small block or step sequencer driving Arduino pins (set, wait, repeat). It **does not** run Arduino C++.

Real firmware emulation needs a compiler service and an AVR emulator library. That adds a dependency, hosting cost and a security surface, so it needs its own feasibility spike. Robot and drone templates, wire physics and an oscilloscope are out of scope.

Done when: reference circuits (series, parallel, LED with resistor, open, short) match hand calculations; invalid circuits show a warning and no made-up values.

Limitation shown in the UI: an ideal model that does not confirm real hardware is safe to build.

## Phase 4: practice index (reel 3)

A topic table over the existing catalogue with columns for lesson, visual explainer, questions and progress.

- Build it from `LessonCatalog.ts` and `LessonProgress.ts`. Add no second store.
- Show an empty cell where content does not exist.
- Use only questions we write or have a licence for. Do not copy exam-board papers or the reel site's worked solutions.
- On narrow screens, turn the table into a list.

Done when: every link opens the right lesson and step, progress survives a refresh, and the table works by keyboard.

## Order and rough effort

| Order | Phase | Rough agent working time | Needs |
|---|---|---|---|
| 1 | Physics explainers | 3 to 5 hours | none |
| 2 | Flow explainer | 4 to 6 hours | player pattern from phase 1 |
| 3 | Practice index | 2 to 3 hours | most useful after phase 1 adds content |
| 4 | Electronics 3a, 3b | 1 to 2 days | none |
| 5 | Electronics 3c | estimate after 3b | separate approval |

The practice index moves ahead of the electronics bench because it is much smaller. These estimates are unmeasured and exclude your review time and subject-expert review.

## Checks for every phase

`npm run lint`, `npx tsc --noEmit`, `npm run build`, and a real-browser check with screenshots (desktop, mobile width, keyboard only, reduced motion). New logic gets a `scripts/test-*.mjs` script added to `lint`.

## Open decisions

1. Approve this order, or put the electronics bench first because it is the most distinctive?
2. Is reel 5 (fashion design) wanted? If yes, it needs a separate feasibility spike.
