# ADVIS-NCSC — Master Upgrade Roadmap

**Created:** 2026-12-04  
**Initial source baseline:** `2d471089f2c42bf1ccb9b12b15604beb5d88dd03` (`main`)  
**Status:** Owner authorized saving the roadmap and starting implementation. This is the consolidated preliminary roadmap, not a completed file-by-file audit. Each work package requires source inspection, a bounded specification, acceptance checks, and fresh evidence before completion.

## Product objective and constraints

ADVIS is a spatial AI operating system for scientific learning, engineering, experimentation, visualization and innovation—not a chatbot or disconnected collection of widgets. Preserve the stable blue Nebula Core without lettering, coherent dark spatial interface, chemistry's independent UX, evidence-backed model geometry, intent-based voice/gesture controls and mouse/keyboard alternatives. Losing hand tracking must not reset state. Optimize for budget hardware without dropping working features. Never fabricate scientific structures, measurements or results. Work on main per owner instructions; no intentional production deployment without verified target and explicit authorization. Main pushes may trigger existing automation.

## Source documents

- [AI_CHAT.md](../../AI_CHAT.md) and [AGENTS.md](../../AGENTS.md)
- [Architecture](../ARCHITECTURE.md), [Implementation status](../IMPLEMENTATION_STATUS.md), [NCSC status](../ADVIS-NCSC-IMPLEMENTATION-STATUS.md)
- [CAD spatial workspace](advis-cad-lab-spatial-workspace-upgrade.md), [Chemistry](../plans/chemistry-workstation-unification.md), [Reference reels](../plans/reel-features-implementation-plan.md)
- [DevForge](https://github.com/Affan0786isOP/DevForge): AutoForge, Project Intelligence, Gravitas, QualityForge, UIForge, 3DForge, AnimForge, screenshot-driven UI and Doc Audit Sync, routed as applicable. Consult repository skill instructions before implementation.

## Priority and dependency policy

P0 = blocking baseline or release; P1 = foundations and scientific/product correctness; P2 = capability depth and usability; P3 = ecosystem expansion. Phase 00 precedes behavioral changes; Phase 12 performance/security checks run alongside relevant work, not only at the end. Phase 14 release is last. Existing implementations are audited before replacing them. Each package is independently scoped and testable.

## Initial risk register

Historical reports requiring current reproduction: CAD fullscreen entry/exit/re-entry, PDF/OCR InvalidPDFException, recent CAD redesign browser QA, 3,225-component assembly profiling, molecule lookup/no-result feedback, scientific evidence gaps, deployment/commit-author authorization. Do not treat reports as newly verified failures. Existing docs describe partial foundations, not full acceptance.

## Phase 00 — Baseline and reliability (P0)

- [ ] 00.1 — Identify exact deployed commit and latest CI results
- [ ] 00.2 — Reproduce documented fullscreen and PDF/OCR defects
- [ ] 00.3 — Execute TypeScript, build and contract tests
- [ ] 00.4 — Create browser regression and screenshot baseline
- [ ] 00.5 — Establish rollback and release gates

**Acceptance gate:** Exact source/deployment SHAs; reproducible failures; fresh CI and browser evidence; rollback instructions.

## Phase 01 — Core spatial operating system (P1)

- [ ] 01.1 — Audit App.tsx state ownership and workspace transitions
- [ ] 01.2 — Stabilize Nebula Core rendering and recovery
- [ ] 01.3 — Unify workspace lifecycle and navigation contracts
- [ ] 01.4 — Introduce context-aware workspace restoration
- [ ] 01.5 — Standardize loading, empty, error and offline states

**Acceptance gate:** Workspace transitions preserve state; no unexpected resets; stable core; keyboard and mouse paths.

## Phase 02 — AI intelligence engine (P1)

- [ ] 02.1 — Audit ButlerEngine, KnowledgeEngine and API contracts
- [ ] 02.2 — Implement typed workspace and component context
- [ ] 02.3 — Add evidence-backed answers and rendered citations
- [ ] 02.4 — Build validated, reversible AI workspace actions
- [ ] 02.5 — Improve conversation persistence, cancellation and error recovery

**Acceptance gate:** Bounded context; no fabricated citations; allowlisted actions; cancellation and failure tests.

## Phase 03 — Voice and gestures (P1)

- [ ] 03.1 — Audit wake-word, microphone and permission lifecycle
- [ ] 03.2 — Introduce confidence-based gesture intent handling
- [ ] 03.3 — Eliminate jitter and accidental destructive actions
- [ ] 03.4 — Ensure tracking loss preserves workspace state
- [ ] 03.5 — Add synchronized speech captions and alternative controls

**Acceptance gate:** Permission-denial and tracking-loss tests; explicit microphone toggle; accessible alternatives.

## Phase 04 — CAD Reference Lab (P1)

- [ ] 04.1 — Verify fullscreen, camera presets and component editor
- [ ] 04.2 — Create verified import-format and failure-case matrix
- [ ] 04.3 — Profile large assemblies and accelerate picking
- [ ] 04.4 — Complete measurement, section, comparison and editing workflows
- [ ] 04.5 — Verify export, undo/redo, persistence and geometry integrity

**Acceptance gate:** Test every claimed format using fixtures; fullscreen round trip; exact reset; 3,225-component profiling; distinguish mesh editing from native CAD.

## Phase 05 — Engineering visualization (P1)

- [ ] 05.1 — Audit V8, V12 and turbocharger independently
- [ ] 05.2 — Improve component hierarchies and assembly relationships
- [ ] 05.3 — Validate motion, firing events, explosion and exact reset
- [ ] 05.4 — Expand source-backed telemetry and measurement tools
- [ ] 05.5 — Add reviewed interactive engineering lessons

**Acceptance gate:** Independent kinematics references, hierarchy and reset tests, separate model identities; no false OEM claims.

## Phase 06 — Chemistry workstation (P1)

- [ ] 06.1 — Reproduce molecule resolution failures
- [ ] 06.2 — Unify chemistry catalog and entry-point data
- [ ] 06.3 — Expand verified structure coverage and provenance
- [ ] 06.4 — Introduce atom/bond inspection and measurement
- [ ] 06.5 — Extend to macromolecules while preserving chemistry identity

**Acceptance gate:** Benzene/no-result tests; validated atom/bond graphs and provenance; no invented coordinates; independent chemistry UX.

## Phase 07 — Scientific simulation (P1)

- [ ] 07.1 — Audit equations, units and numerical assumptions
- [ ] 07.2 — Create independent reference-case tests
- [ ] 07.3 — Add parameter comparison and reproducible experiments
- [ ] 07.4 — Improve graphs, uncertainty and data export
- [ ] 07.5 — Clearly distinguish educational models from validated simulations

**Acceptance gate:** Independent reference vectors, explicit units, reproducible inputs, documented assumptions and bounds.

## Phase 08 — Electronics and robotics (P2)

- [ ] 08.1 — Audit breadboard, circuit solver and wiring logic
- [ ] 08.2 — Verify Arduino subset and AVR emulation
- [ ] 08.3 — Expand circuit experiments and fault explanations
- [ ] 08.4 — Improve robot templates and control workflows
- [ ] 08.5 — Add simulation-based electronics assessments

**Acceptance gate:** Circuit reference cases, supported language subset, safe error states and validated examples.

## Phase 09 — Learning and Study-to-Visual (P2)

- [ ] 09.1 — Repair scanned-PDF and OCR failure handling
- [ ] 09.2 — Improve document-to-visual matching and provenance
- [ ] 09.3 — Expand reviewed guided lessons and assessment
- [ ] 09.4 — Create adaptive practice and progress recovery
- [ ] 09.5 — Add accessible offline learning pathways

**Acceptance gate:** Valid, scanned, invalid and unsupported PDF fixtures; recoverable errors; versioned progress; reviewed lessons.

## Phase 10 — Innovation and project workspace (P2)

- [ ] 10.1 — Implement immutable source and editable project copies
- [ ] 10.2 — Unify versioned project save/load and history
- [ ] 10.3 — Add constrained editing and comparison
- [ ] 10.4 — Support transparent capability-aware import/export
- [ ] 10.5 — Build experiment notebooks and evidence-backed design reports

**Acceptance gate:** Source immutability; schema validation; undo/redo and save/load round trips; no unverified export claims.

## Phase 11 — Design and interaction quality (P2)

- [ ] 11.1 — Audit every active workspace and modal
- [ ] 11.2 — Standardize visual tokens without flattening domain identity
- [ ] 11.3 — Improve responsive layout and keyboard access
- [ ] 11.4 — Remove unnecessary animation and visual clutter
- [ ] 11.5 — Verify screenshot matrix at representative viewport sizes

**Acceptance gate:** Real-browser desktop/laptop/mobile screenshots, keyboard paths, reduced-motion and no visual regressions.

## Phase 12 — Performance and security (P1)

- [ ] 12.1 — Measure startup, frame timing, memory and asset loading
- [ ] 12.2 — Move heavy parsing to workers where appropriate
- [ ] 12.3 — Improve render scheduling, caching and resource disposal
- [ ] 12.4 — Audit API validation, rate limits, storage and camera privacy
- [ ] 12.5 — Add WebGL recovery and budget-device quality profiles

**Acceptance gate:** Before/after metrics; bounded resources; privacy and abuse tests; WebGL recovery.

## Phase 13 — Educator and research ecosystem (P3)

- [ ] 13.1 — Create scientific model and lesson authoring workflows
- [ ] 13.2 — Introduce reviewed contribution and licensing gates
- [ ] 13.3 — Add educator assignments and progress reporting
- [ ] 13.4 — Support portable offline scientific resource packs
- [ ] 13.5 — Define reproducible educational effectiveness evaluations

**Acceptance gate:** Reviewer workflow, attribution, safe imports, accessible offline packs and documented evaluation protocol.

## Phase 14 — Integration and release (P0)

- [ ] 14.1 — Run complete cross-domain regression suite
- [ ] 14.2 — Complete scientific and browser verification gates
- [ ] 14.3 — Synchronize documentation and AI_CHAT.md
- [ ] 14.4 — Verify Vercel project and release authorization
- [ ] 14.5 — Validate deployed commit and production smoke tests

**Acceptance gate:** Fresh green checks, scientific/browser evidence, verified release target and explicit production authorization.

## Definition of done

Inspect source and dependencies; reproduce defects; write targeted tests first for behavior changes; run fresh relevant automated checks; verify visual/interactive changes in a real browser; preserve scientific integrity, accessibility and existing behavior; record commit, commands/results and limitations. A commit, successful build, or Vercel READY alone does not establish runtime or scientific correctness. Record deferred work rather than marking it done.

## Execution ledger

| Date | Package | State | Evidence / next action |
|---|---|---|---|
| 2026-12-04 | Roadmap | Saved | Initial consolidated 15-phase / 75-package plan. |
| 2026-12-04 | 00.1 | In progress | Reconcile current main, CI and production deployment; inspect current test workflow before changes. |

Planning policy: inspect dependencies and architecture, implement bounded increments, and verify their actual impact. The 2026-12-04 workstation audit uses independent source reviewers with non-overlapping implementation ownership; integration and release evidence remain coordinator-owned.

### Execution checkpoint — 2026-12-04

- 00.1: baseline production deployment was READY on `2d47108`; [CI run 47173826445](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47173826445) passed TypeScript/build and 14/16 browser cases; CAD fullscreen and scanned PDF fixture failed.
- 00.2 / 09.1: corrected literal escaped line breaks in OCR PDF fixture (`f38454b`); full OCR behavior remains pending CI.
- 00.3 / 00.4: retained failure traces/screenshots in CI (`a5bd9a7`).
- 04.1 / 00.2: moved fullscreen action to the CAD workspace header, added Escape handling to the CSS fallback, scoped fallback clipping fixes to CAD modal ancestors, and added a browser regression for the rejected native fullscreen path. The reported initial click stall is not yet proven resolved; no forced clicks or skipped assertions. Fresh CI and five-viewport screenshot inspection remain required.
- Ruling: the old fullscreen control was last in a crowded toolbar, and fallback had no Escape handler and could be clipped by modal ancestors. The header placement is a scoped usability improvement, not proof of the original timeout cause. Preserve the original native and fallback behavior and model state; do not mark the package complete until actual browser evidence is available.

- 04.2 / 04.5 / 01.5: CAD import lifecycle now invalidates superseded source/comparison requests, preserves a valid previous model on replacement failure, permits same-file retries, publishes accessible status/errors, and allows retry after failed CAD-kernel initialization. Added deterministic generation-gate assertions and a browser regression for invalid replacement. Local Node 22 test of the identical standalone gate implementation: 10 assertions passed. Full integration CI is pending. Also hardened extension matching against inherited object keys and added coverage.

- CI run [47259388215](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47259388215) caught missing `Minimize2` import still needed by three existing panels after fullscreen refactor; restored it in `433ab27`. Full browser verification remains pending.
- 09.1 / 09.2: Study to Visual now scopes asynchronous file reads to the latest selection, clears previous text/results when a new valid scan has no selectable text, preserves existing text after rejected/malformed files, guards OCR updates after cancellation/unmount, and blocks conflicting edits while reading/recognising. Added browser regression covering text -> invalid PDF -> valid scan without cross-document contamination. Hosted verification pending.

### Browser audit expansion — 2026-12-04

- 00.4 / 11.1 / 11.5: add 7 standalone workspace interaction cases and five home viewport captures (1440×900, 1366×768, 1280×720, 390×844, 375×667); retain audit screenshots even when CI succeeds. Correct narrow viewport smoke test to assert usable navigation, canvas or explicit fallback, and uncaught errors instead of swallowing its assertion.
- 01.5 / 08.5: convert Flow Explainer's manual dialog to native modal with Escape and focus containment; stop Robot Templates playback at its timeline limit or reduced-motion activation, and restart from zero on replay. These are source-grounded fixes; browser verification pending.
- Ruling: use an isolated verification branch for this increment so the still-running main Chromium suite (47259735385) is not cancelled by another push. No merge or deployment before verification. Direct live-browser access is unavailable in this environment; use hosted Chromium and distinguish screenshots captured from screenshots actually inspected.

## Active implementation plan — the ten Learn & Experiment workstations

**Updated:** 2026-12-04 (Asia/Kolkata). **Owner instruction:** open ADVIS in a browser, check all ten features in the supplied screenshot, establish what each should do, make a concrete implementation plan, and start implementing it. This section refines phases 07–11; it does not replace the wider platform roadmap or claim that all 75 packages are complete.

### Audit baseline and evidence

- Source reviewed: `main` at `a47581e6be145a40e7ddb4aaa7e54c5e80649662`. Current files were checked by Git blob hash before edits. Existing local drafts were preserved separately and reviewed as proposals.
- Live browser: `https://advis-ncsc.vercel.app/`. Vercel resolves this production alias to READY deployment `dpl_C878pzpezVSWJt1FiCufwqWSCykF`, source `0ab5a979c30e2153dee0f77d03d4929ae978980e`. Production therefore predates current main. The older `advis-ncsc-ady19.vercel.app` address returns `DEPLOYMENT_NOT_FOUND`.
- All ten named workstations were opened in the live browser and their controls and layouts inspected. The cloud browser reports disabled WebGL; blank 3D areas in that browser are an environment limitation, not proof that deployed geometry is blank on supported devices. A rendering-capable local Chromium pass is required for changed 3D views.
- Latest pre-change CI at `a47581e6`: [run 47324227724](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47324227724), TypeScript/build/contracts successful; Chromium **36/38**. Two CAD fullscreen cases remain failing. PDF extraction/OCR and the seven existing standalone-workspace smoke cases passed. Those smoke cases do not constitute a complete feature audit.
- Independently executed existing contract suites for lessons, practice, innovation projects, physics, flow, patterns, drape, circuits, examples, robot motion/bridge, sketch, sequencer and AVR passed. The study-matcher suite has a stale 5 MB PDF boundary assertion against the supported 20 MB constant; update the test to the actual shared bound.

### Product destination

These features form a connected learning and experimentation workspace. A learner should be able to bring a question or document, find a relevant explanation, manipulate its model, test a prediction, practise the concept, and keep a reproducible record. A maker should be able to move from a circuit or parameter study to an observable result without losing the original design or mistaking illustrative output for validated physical behavior.

The finished interface keeps the ADVIS dark spatial identity. Each workstation has a clear title, a short purpose, an example or starting state, a primary working canvas, contextual controls, and an explanation of the current result. Desktop layouts give the canvas useful space with inspectable side panels. Narrow layouts retain the same actions through stacked panels and explicit view controls. Keyboard alternatives accompany canvas picking. Loading, unsupported rendering, invalid input and storage failures are visible and recoverable.

### Current findings and final feature contracts

| Workstation | Current evidence and main gap | Intended complete workflow and final surface |
|---|---|---|
| **Innovation Lab** | Five-parameter planetary study with calculation, undo, save/load and comparison. Live test: mark baseline 24 teeth, change to 26, Save silently changes baseline to 26. Source: import/load discards exported baseline. Preview uses a solid ring, inconsistent gear plane and double module scaling. | Select a bounded study; set variables; inspect named parts and assumptions; mark a reference design; compare consequences; save/reopen/export parameters and reference together. Central model, compact variable panel, consequence/comparison panel. Later extend to more validated studies and experiment records. |
| **Demonstrations** | Five authored sequences, step navigation and autoplay. Opening one automatically changes the spatial model; the resulting modal sits over a crowded HUD. Descriptions claim synchronized parameters but stage strings do not drive model phase. | Choose a clear topic; play/pause/step/replay one controlled sequence; inspect an explanatory diagram synchronized to the cursor; deliberately project its model. Show educational values as illustration until backed by a typed model-state connection. Retain captions and reduced-motion controls. |
| **Lessons** | Sidebar exposes four curated cards while a separate ten-lesson catalog exists. Live V12 launch returns home. Practice opens the V8 runner, whose full overlay obscures the model; its block-identification step enables Next without the learner selecting the block. | One discoverable authored catalog plus preserved chemistry guided sessions; objectives, level, duration, evidence status and progress. A lesson combines explanation, a real task, feedback and persistence. An Inspect model coach exposes the scene while retaining the current step. No automatic answer selection. |
| **Physics Explainers** | Beam and cone-tank models already have inputs, equations, diagrams, stepping and limitations. Live beam step moves load to 0.8 m and produces 900/100 N reactions and 720 N·m moment. No comparison record. | Predict, vary inputs, step through the model, pin a reference reading, compare results and export a reproducible experiment. Keep equations, units and assumptions beside the measurements. Add further models only with reference cases. |
| **Flow Explainer** | Eight authored scenarios and a working step timeline; live Next reaches the publish-message stage. Diagram requires WebGL. No component/path inspection; detailed narrative depends on an overlay inside the scene. | Select a process, step through events, inspect a node and its related steps/paths, and read the explanation independently of the 3D scene. A keyboard selector mirrors picking. Later add validated scenario authoring and portable export. Timing remains illustrative. |
| **Practice Index** | Ten searchable lessons with domain filters, question links, worked solutions and worksheets. Live V8 lesson link works. It is an index rather than an active practice session. | Start a recall round from the current filter, submit before seeing feedback, view a score and retry missed questions, then return to the relevant lesson/explainer. Practice answers must not falsely complete model-manipulation tasks. Keep existing worksheets and solutions. |
| **Study to Visual** | Local text/PDF/OCR and rule-based matching already disclose source sentences and defaults. Live ambiguous 6 m/9 m spans fall back to 8 m, but the user cannot correct the value before opening. | Import/paste, review extraction, correct each bounded value, inspect the source evidence, preview/open the supported visual and retain provenance. Explicit arrow sequences may become editable diagrams without inventing links. Broad semantic interpretation remains a separate future capability. |
| **Pattern Studio** | Three garment types, measurements/style options, 2D drawing, allowance, SVG/tiled PDF and simplified mannequin drape. Live UI simultaneously shows 1.5 cm allowance and a “No seam allowance” note. | Adjust measurements/style; select a front/back/sleeve piece in either view; inspect its dimensions and seams; compare mannequin and flat pieces; save the project and export consistently labeled true-scale drawings. Later add appropriate drafting features and validation; never imply production fit from the simple drape model. |
| **Electronics Bench** | Board, components, DC solver, probes, examples, undo/import/export, subset sketch/HEX and robot bridge. Live series circuit reports 3 mA. Invalid program still advances to 0.1 s. Program edits implicitly replace the robot timeline. | Build or choose an experiment, inspect connected board strips/wires, solve and explain faults, run a bounded valid program, probe signals, deliberately send a validated timeline to Robots, and reopen circuit/code/wiring together. Keep source/reference and ideal-model limits clear. |
| **Robot Templates** | Car, motor-check quadcopter and two-joint arm with code and bench-signal input. Live invalid sketch still steps to 0.5 s and reports unknown pins as LOW. Zoom/pan disabled. | Choose a template and explicit control source; run/step/scrub a bounded valid timeline; inspect pins and pose; orbit/zoom/reset; explore arm joints manually without confusing that mode with signal playback. Later save projects and record paths/readings. No unsupported flight or hardware-accuracy claim. |

### Implementation sequence

#### Wave 1 — Repair the broken workflows and make the tools usable

This is the first implementation increment authorized by the current instruction. Preserve existing models, parsers, solvers and exports; use reviewed drafts only where they satisfy the contracts below.

| ID | Bounded change | Owned source | Acceptance |
|---|---|---|---|
| W1.1 | Preserve innovation baseline through save/load/import; catch read errors; repair educational gear preview and clarify normalized scale/assumptions. | `cad/StudyProject`, `cad/ParametricInnovationLab`, focused preview component | A→B→save→C→load restores B with reference A; malformed import preserves work; hollow ring and gears remain framed at supported limits. |
| W1.2 | Remove automatic/duplicate demo projection; use explicit projection; add coherent replay and stage diagram with honest labels. | `DemonstrationMode`, focused diagram component | Next/Previous changes the sequence once, does not reset workspace; play pauses; replay begins at first stage; diagram and caption agree. |
| W1.3 | Expose authored lesson catalog; fix V12 launch; allow model inspection; prevent automatic task completion; guard corrupt/unavailable storage. | `ViewModal`, `App`, `learning/*` | Sidebar authored lesson opens; chemistry sessions remain reachable; selection tasks require actual selection; coach preserves state; blocked storage does not crash. |
| W1.4 | Pin and compare physics readings with their inputs and clock position. | `explainers/physics/*` | Pin remains immutable after changing current inputs; each model owns its reference; displayed quantities retain units and assumptions. |
| W1.5 | Add accessible flow node inspection, related steps/paths and persistent narrative. | `explainers/flow/*` | Selecting a node pauses playback; related steps are correct; scenario switch clears selection; first/last controls are truly disabled. |
| W1.6 | Add a filtered recall round with feedback and missed-question retry. | `practice/*` | Score each submission once; hide answer until submission; retry only missed questions; do not alter interactive lesson completion. |
| W1.7 | Add reviewed numeric inputs and explicit-arrow sequence editing; fix PDF boundary test and page-count copy. | `study/*`, matcher test | Blank/nonfinite/out-of-range values cannot open; opened physics values equal reviewed inputs; source change clears old results; no unstated relationships inferred. |
| W1.8 | Correct allowance guidance and link 2D/3D piece selection, including keyboard/mobile alternatives. | `pattern/*` | Front/back/sleeve selection agrees in both views; unavailable sleeve selection clears; print geometry/scale is preserved; allowance text matches actual cut line. |
| W1.9 | Gate/clamp electronics and robot playback; pause on edits; make bench-to-robot sending explicit; preserve the last valid timeline. | `electronics/ProgramPanel`, `RobotTemplates`, `robotBridge` | Invalid program/wiring cannot run or send; absent pins say unavailable; time never exceeds represented data; opening/editing Bench cannot overwrite sent signals. |
| W1.10 | Add connected-net inspection and bounded robot exploration controls. | `electronics/ElectronicsBench`, `BreadboardView`, `RobotTemplates` | Wire/strip highlighting matches the netlist; camera reset recovers framing; manual arm mode is explicit; scrubber respects source limits. |

#### Wave 2 — Complete persistence and the learning loop

1. Define versioned experiment records for physics, patterns, electronics and robots, including inputs, units, source provenance, reference state and observations. Preserve compatibility with existing circuit and innovation JSON files.
2. Make close/reopen behavior consistent and visible. Add import validation, latest-request ownership, storage-denial handling and clear recoverable errors before claiming durable project persistence.
3. Connect Study → Explainer → Lesson → Practice without losing document evidence or falsely equating a correct recall answer with a completed practical task.
4. Add portable data/diagram/worksheet reports with actual settings and explicit educational limits. Offline packs must state which assets they contain.
5. Review all authored scientific statements and references; retain draft status where review is incomplete.

#### Wave 3 — Extend capability depth

1. Add further innovation studies and physics models only with bounded inputs, independent reference cases, and meaningful comparison/recording workflows.
2. Add validated flow authoring, pattern project history and sewing-construction metadata, circuit fault exercises, robot observations and template customization.
3. Evaluate inference-assisted document interpretation separately from deterministic matching. Show source evidence, confidence, editable assumptions and unsupported cases.
4. Add learner mistake history and reviewed adaptive sequencing; assess educational effectiveness with an explicit protocol.
5. Profile startup, WebGL recovery, parse/emulation responsiveness and memory on representative devices before expanding visual complexity.

### Verification and delivery gates for this increment

- First verify each changed pure contract, then TypeScript and a production build. Do not rerun unrelated expensive work merely to accumulate test counts.
- Add meaningful browser regressions for lost baseline, sidebar lesson routing/task integrity, numeric review, recall scoring, flow inspection, pattern selection, invalid playback and explicit signal sending.
- Capture and inspect real local browser renders at 1440×900, 1366×768, 1280×720, 390×844 and 375×667 for changed layouts. Respect reduced motion and preserve keyboard navigation.
- Record source-only checks, live-production observations, local build tests and hosted CI separately. Local source is newer than the production baseline.
- Update this section and the next numbered `AI_CHAT.md` handoff with actual files, results and remaining work. Commit the reviewed increment on `main` with a compare-and-swap guard; never overwrite a concurrent update.
- Existing CAD fullscreen failures remain a release issue outside the ten-workstation increment. A green build alone does not clear them. Any deployment must use the verified connected project/alias and available authorization, and must reach READY before being reported live.

### Wave 1 execution record

**Status:** W1.1–W1.10 are implemented. The implementation has passed the relevant functional checks below and the five-size visual review of all ten workstations. Waves 2 and 3 remain planned work.

- [x] Innovation: independent comparison baseline persists through save/load/import; normalized hollow-ring preview supports selection, isolation and explosion.
- [x] Demonstrations: deliberate model projection, synchronized illustrative cycle diagram, scrubbing/replay and reduced-motion controls.
- [x] Lessons: ten authored lessons are discoverable alongside the preserved chemistry guides; model inspection retains the step; learner selection and answers gate advancement; corrupt/unavailable progress storage is handled consistently.
- [x] Physics: immutable, per-model pinned readings retain their inputs and position/time.
- [x] Flow: component tracing, related steps, active paths and persistent narrative; labels use the main DOM tree with camera-projected positions, avoiding independent-root teardown errors.
- [x] Practice: filtered recall, single scoring, submitted-answer feedback and missed-only retry, without writing lesson completion.
- [x] Study: bounded editable values retain evidence/defaults; repeated edits are safe; explicit-arrow diagrams can be edited/reordered/reset without inventing relationships.
- [x] Pattern: linked flat/mannequin piece selection, available-piece reconciliation, accurate allowance guidance and mobile view navigation.
- [x] Electronics: connected-net inspection, invalid-program/circuit gating, bounded playback and current traces, explicit cancellable signal sending, and preservation of the previous successful send.
- [x] Robots: invalid outputs remain unavailable; playback follows the selected source's limit; scrubber, camera controls and explicit manual arm mode are available. Initial/reset camera distance accounts for narrow canvas aspect ratios without moving the camera on joint edits.
- [x] Shared navigation: the global microphone badge no longer covers workspace close controls, and the mobile navigation's transformed wrapper stacks above the home explorer.

#### Verification record

- `npm run lint`: passed the full existing catalog/science/learning/simulation/electronics/pattern regression chain. The stale PDF-boundary assertion now uses the actual shared 20 MB limit.
- TypeScript: passed after the final application changes, including the portrait robot-camera correction.
- `npm run build`: passed for an isolated copy of the final application source, including its chemistry/CAD build gates, Vite bundle and server bundle. The final application files were hash-compared against that copy. Existing OCCT browser-externalization, PDF-worker chunking and large-chunk warnings remain; no new dependency was added.
- **31 relevant browser checks passed across completed local runs:** 19 new workflows/regressions plus the seven existing standalone-workspace and five home-viewport checks. An interrupted run is not counted as a successful full-suite run; only completed cases and their successful targeted rechecks are included. Regression coverage includes actual V8 part selection, repeated numeric edits, retained baselines, explicit robot sending, Flow resize/close/reopen, and phone navigation at both 390×844 and 375×667.
- The independent review and browser tests found and corrected a trace extending beyond the interpreter's valid time, a deferred React input-event read, Flow label teardown, a microphone/close-button overlap, a mobile menu stacking defect and arm clipping in the taller phone canvas. Test selectors now operate on the visible garment labels and accessible roles; no forced clicks or skipped behavioral assertions were introduced.
- The two pre-existing **CAD fullscreen release blockers remain**. Both clicks now reach fullscreen entry after the microphone stacking correction, but the native case fails a height comparison (768 px fullscreen versus about 908 px normal scroll content), and the CSS fallback remains offset about 172 px from the viewport's left edge. CAD production code and those assertions were not altered in this ten-workstation increment.
- **Visual review:** all ten workstations were captured and visually inspected at 1440×900, 1366×768, 1280×720, 390×844 and 375×667: **50 representative states**, with top/detail frames and additional Study numeric-review and phone control frames. These are real software-WebGL renders using reduced motion and paused, settled scenes for layout inspection. The final Robot 390×844 retake confirms the complete gripper fits after Reset camera at the same 80° shoulder / 0° elbow pose. No material clipping, blank/error frames or unintended page-level horizontal overflow remains; the phone breadboard deliberately scrolls internally. Minor readable Flow selection-ring/label and Bench source-label/lead overlaps remain as spacing follow-ups. This is not a device-performance claim.
- Hosted CI and any deployment must be checked against the resulting remote commit. Production was audited at the older deployment recorded above; this record does not claim the new implementation is live.

#### Next work

Complete the Wave 2 versioned project records and connected learning handoffs, then the Wave 3 depth extensions. Resolve the separately recorded CAD fullscreen bounds/fallback defects before calling the overall release gate green. Keep authored lessons marked draft until scientific content review and references are complete.
