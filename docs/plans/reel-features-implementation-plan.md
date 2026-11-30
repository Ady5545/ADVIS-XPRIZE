# Five reference reels: plan and status

Date: 2026-11-30
Status as of 2026-11-30: **all five reels have a simplified version in the app. Nothing is committed.** "Done and left" is the current state. The sections after it are the original plan, kept for reference.

## Done and left

### Done

| Reel | In the app (sidebar name) | Main code |
|---|---|---|
| 1. Electronics lab | **Electronics Bench:** half breadboard, source, resistor, LED, button, wires, DC solve, diagnostics, three examples, JSON export and import, saved in the browser. Pin step programs and a 4 s current trace. **Robot Templates:** car, drone, arm | `src/electronics/` |
| 2. System design | **Flow Explainer:** 8 scenarios (publish/subscribe, work queue, replication, unique IDs, sharding, media upload, observability, hydraulic pump) | `src/explainers/flow/` |
| 3. Maths revision | **Practice Index:** lesson table, progress, question links, worked solutions, search, subject filter, worksheet `.txt` download | `src/practice/` |
| 4. Physics study | **Physics Explainers:** beam with a moving load, filling cone tank. **Study to Visual:** pasted text, `.txt` or `.md`, matched on the device, values confirmed before opening | `src/explainers/physics/`, `src/study/` |
| 5. Fashion design | **Pattern Studio:** A-line skirt, sleeveless dress, basic top; measurements; 2D pieces; geometric 3D preview; SVG download | `src/pattern/` |

Also changed: removed the `LessonRunner.tsx` effect that, from reading the code, would switch a dropdown choice back to the starting lesson.

### Checks run

- `npm run build` passed after the last code change.
- Nine new test scripts passed and are part of `npm run lint`.
- `npm run lint` still exits with an error at `test:turbocharger`, the last step. It failed before this work and has not been diagnosed.
- `npx tsc --noEmit` reports 11 errors, the same count as before this work, in `ChemistryResolver.ts`, `SpatialObjectEngine.tsx` and `V12UltimateCutaway.tsx`.
- Circuit results matched separate hand calculations (a bridge circuit and an LED circuit). In the browser, a programmed LED read 13.6 mA when on and 0 mA when off.
- Browser, keyboard: in the seven new full-screen windows, 30 Tab presses never left the window for another page control, the controls reached showed focus styling, and Escape closed it. A resistor was placed on the bench by keyboard only.
- Browser, 375 px: no horizontal page overflow in the bench, robot, pattern and study windows. Screenshots of the physics, flow and practice screens were reviewed.
- Browser, reduced motion: physics and the first four flow scenarios only.
- Study text with "12 m" and "5 kN" filled the beam inputs as 12 and 5000. A practice worksheet downloaded.

### Left to check

- Review the drone, arm and latest 375 px screenshots (saved in the ignored `.playwright-mcp/` folder, which can be deleted afterwards).
- View in the browser: the four newer flow scenarios, the skirt and top patterns, bench import/export and confirm dialogs, and the pattern SVG download.
- Reduced motion for Pattern Studio, Study to Visual, the bench program panel and Robot Templates. The program panel's Run button stays available under reduced motion.
- Screen readers, offline use, touch input and 3D memory cleanup.
- Subject-expert review of explainer, scenario and pattern content. No test garment has been sewn.

### Left to build

Needs your approval first, because each adds a dependency or service:

| Item | Likely needs |
|---|---|
| Real Arduino C++ | A compiler service and an AVR emulator library; start with a feasibility spike |
| PDF study uploads | A PDF reading library |
| AI choosing visuals, or generated video | An AI call for study text (changes the "stays on your device" promise); video would likely need a paid service. The original plan rules out generated video and equations |

No new service needed:

- Add the physics explainers to the lesson list and practice index. `validate-lessons.mjs` requires each lesson to point to an existing 3D model, so that rule or the lesson schema must change (`SET_VARIABLE` action).
- Cloth drape in Pattern Studio, plus darts, closures, seam allowance and tiled printing.
- Bench: LED over-current and resistor power warnings; a way to solve identical parallel LEDs (currently refused); undo.
- Link Robot Templates to the breadboard circuit (movement is currently illustrative).
- Fix the turbocharger test and the 11 type errors (older work, not part of the reels).

### Known limits

- The reels were sampled at 12 frames each without audio, so features may be missing.
- No content, branding or exam papers were copied from the shown sites.
- Pin programs only set pins and wait. They do not run Arduino C++.
- Study matching uses keyword rules and does not understand negation, so check the extracted values.
- The 3D garment is a geometric preview, not cloth simulation. Patterns are for learning, not production sewing.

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
