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

Planning policy: deep / dependency and architecture context / impact verification / no subagents dispatched; execution proceeds in bounded increments. Existing DevForge approval and verification gates still apply.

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
