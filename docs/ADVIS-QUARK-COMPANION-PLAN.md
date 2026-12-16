# Quark Companion Implementation Plan

> **For agentic workers:** Use AutoForge for lifecycle routing and AgentForge for any selected subagent work. Work through the phases in order; keep each deliverable reviewable before moving on.

**Goal:** Make Quark a persistent, user-controlled companion available throughout ADVIS and ADVIS Junior, with a mature ADVIS presentation and a friendlier Junior adaptation.

**Architecture:** Quark is a shared identity and companion capability surfaced by each independently mounted ADVIS entry mode. A compact, quiet presence opens an on-demand help surface; typed, allowlisted app events may drive brief contextual cues, while authored Junior lesson states remain the source of truth for learning content. Persistence means shared identity and an explicit local preference across experiences, not a shared React tree, child profile, chat transcript, or background listener.

**Tech Stack:** Existing React + TypeScript entry-mode architecture, CSS, SVG mascot assets, browser local storage only for the minimal opt-in preference, and the current test/build stack. Add no dependency or service without a separately reviewed need.

**Spec:** This document is the planning brief; see `docs/ADVIS-WELCOME-PLAN.md`, `docs/advis-learning-first/MASCOT_ROADMAP.md`, `src/main.tsx`, `src/entry/modes.ts`, `src/entry/Welcome.tsx`, `src/brand/Guide.tsx`, and `src/junior/JuniorApp.tsx` for existing context.

## First implementation

The shared companion is available on Welcome, Workstation, Home, Learn, and Junior solo. Its launcher starts in a neutral “Meet Quark” state, and enabling Quark saves one browser-local setting. Disabling clears the preference. Junior help uses three coarse activity stages and stays out of classroom mode. The existing lesson character continues to handle authored feedback and reveal states.

The remaining rollout covers placement review on real devices, more precise Workstation context, and review of any event-driven expressions. See the acceptance criteria below for the release checks.

## Product definition

Quark is ADVIS’s companion: available across the product, calm when idle, and useful when invited. “Like ChatGPT’s pet” refers to always-available presence and lightweight interaction only; it does not authorize copying another product’s artwork, voice, personality, or interface.

“Persistent” has three bounded meanings:

1. The same Quark identity is recognizable across Welcome, Workstation, learning surfaces, and Junior; the Junior presentation is a warmer adaptation of that identity.
2. A person may explicitly enable or disable the companion, and that preference can carry across entry modes in the same browser.
3. A dismissed panel closes immediately. No conversation history, child identity, learning profile, or activity tracking is stored by this feature.

Quark does not become an always-open chat panel, background listener, autonomous agent, or substitute for the ADVIS Core. It does not cover spatial work or override teacher-controlled Junior pacing. The app’s existing independently mounted document modes make one shared React state tree impossible; mode-to-mode continuity is deliberately limited to the minimal preference and existing navigation/session context.

## Global constraints

- Follow the product principles in `AGENTS.md`: contextual information, restrained purposeful motion, low clutter, stable spatial work, and mid-range hardware performance.
- Preserve entry-mode isolation, direct mode links, deployment base paths, and service-worker boundaries in `src/main.tsx` and `src/entry/modes.ts`.
- Keep the established Quark identity as the universal source of truth; reconcile it with `src/brand/Guide.tsx` rather than shipping conflicting mascots.
- In Junior, lesson catalog content remains authoritative; no answer is revealed before the existing reveal state, and classroom pacing stays teacher-controlled.
- Keep the feature useful when disabled, unavailable, or unable to read/write local storage.
- No microphone, camera, speech recognition, remote model, external service, telemetry, child profile, or new dependency is part of this plan.
- Persist only the explicit on/off preference. Explain that it is local to the browser and provide a clear way to turn it off or clear it on shared devices.
- Use text for all meaningful instructions and feedback. Quark artwork is decorative to assistive technology.
- Support keyboard, touch, visible focus, narrow layouts, zoom, high contrast, and `prefers-reduced-motion`.

## Current architecture and starting points

- `src/main.tsx` resolves and mounts one entry mode per document. Plain navigation intentionally isolates styles, media, portals, and volatile state.
- `src/entry/Welcome.tsx` contains an original animated vector Quark and describes him as “YOUR SCIENCE GUIDE”; it currently reacts to a focused/hovered destination card.
- `src/brand/Guide.tsx` contains the separate spark mascot and mood variants used by Junior and other explanatory surfaces. The current shared-mascot roadmap treats this as exploratory; identity reconciliation must happen before ubiquitous UI integration.
- `src/junior/JuniorApp.tsx` owns lesson progression and progress storage. A companion may reflect its authored state but must not become an alternate lesson engine.
- `docs/ADVIS-WELCOME-PLAN.md` and `docs/advis-learning-first/MASCOT_ROADMAP.md` define related welcome and character direction. Update their cross-links when implementation is approved.

## Visual and behavior direction

### Grown-up ADVIS presentation

Quark should read as a capable science companion: composed, observant, precise, and quietly warm. Retain a distinctive silhouette, orbital/discovery motif, and recognizable face from the selected shared design. Use the ADVIS spatial palette and material language, compact scale, fine detailing, and restrained expressions. Avoid toy-like proportions, oversized eyes, constant bobbing, busy glow, loud gradients, gamified badges, and persistent floating panels. In the scientific workspace, Quark must yield visual priority to the Core, model, controls, and active task.

### Junior adaptation

Preserve the same identity anchors, while allowing warmer color, larger expressions, simpler copy, and a more openly playful pose. Tie each pose and line to existing authored states (prompt, requested hint, retry, explanation after reveal, completion). No pose, timing, or mascot text may disclose an unrevealed answer.

### Interaction model

- **Quiet presence:** a small, stable, keyboard/touch-accessible Quark control where the current surface has room. No idle animation, sound, tooltip loop, or unsolicited prompt.
- **Invited help:** activating Quark opens a compact, dismissible help surface with a clear close action, contextual guidance appropriate to the current mode, and a route back to the task. Do not claim generative intelligence if the reply is authored or rule-based.
- **Context cues:** only a small allowlist of real UI events may trigger brief expression changes or status cues, such as an explicitly requested hint, successful action, or error that already has visible text. No inference from cursor movement, inactivity, or sensitive content. Cues do not steal focus and can be disabled.
- **Control:** explicit enable/disable in both experiences, immediate hide/dismiss, sensible defaults that avoid surprising users, and clear behavior when storage is blocked. Decide default opt-in wording and first-run timing in the design review before implementation.
- **State boundaries:** transient open/closed/mood state lives in the current document. The single persisted preference is versioned, validated, and browser-local. Cross-tab changes may update presentation, but must not synchronize lesson or workspace state.

## Proposed file map

Confirm exact placements during the audit; do not create components until each surface owner is known.

- `src/companion/QuarkCompanion.tsx` — one shared compact affordance, help surface, and accessible controls; no domain-specific lesson logic.
- `src/companion/companionState.ts` — typed event/mood/state model and explicit transition rules.
- `src/companion/companionPreference.ts` — minimal validated local preference with storage failure fallback and clear/reset behavior.
- `src/companion/companion.css` — surface-independent component layout/tokens; mode-specific theme hooks use existing design tokens.
- `src/brand/` — reviewed canonical Quark vector variants/poses; migrate or retire overlapping spark assets only after comparison and explicit visual review.
- `src/main.tsx` and/or mode entry wrappers — mount one companion instance only in approved modes; keep welcome/lightweight modes free of workstation imports.
- `src/junior/JuniorApp.tsx` and lesson UI — map already-authored lesson states to the companion via typed callbacks; preserve current lesson/progress authority.
- `src/entry/Welcome.tsx` and approved Workstation/learning shell — integrate the same component without changing direct links or core workflows.
- `src/companion/*.test.*` and existing relevant Junior/entry tests — unit and integration coverage following repository conventions.
- `docs/ADVIS-WELCOME-PLAN.md`, `docs/advis-learning-first/MASCOT_ROADMAP.md` — link to the companion behavior plan and record adopted identity/placement decisions.

## Phased roadmap

### Phase 0 — Audit and product decisions

1. Read the complete current `AGENTS.md`, entry architecture, welcome, Junior, Workstation shell, learning surfaces, design tokens, tests, and existing mascot roadmap. Capture current appearance and behavior on desktop, phone, keyboard, and classroom projection; do not infer that every route has a persistent shell.
2. Build a surface matrix: route/mode, available shell, interaction priority, Quark placement, available context events, reduced-motion behavior, and whether the mode should omit Quark.
3. Decide first-run opt-in/default, on/off copy, whether Welcome is an approved companion surface, which contexts open authored help, dismissal duration, preference key/version, and shared-browser clearing instructions. Keep these choices explicit in the implementation brief.
4. Reconcile visual identity: compare the Welcome Quark and spark Guide, select which design anchors define universal Quark, and produce compact ADVIS and Junior states plus static equivalents. No final asset adoption by implication.

**Exit evidence:** approved surface matrix, behavior/state diagram, visual direction with both variants, explicit preference and storage specification, and a list of excluded modes/contexts.

### Phase 1 — Shared component and preference foundation

1. Add the typed state/event contracts and preference helper with safe defaults; cover invalid values, unavailable storage, enable/disable, clear, and cross-tab change handling if chosen.
2. Build a single reusable compact control and dismissible help panel, with no Junior lesson coupling and no external service calls.
3. Add per-mode integration points behind explicit configuration. Ensure there cannot be duplicate mounts from a parent and child surface.
4. Add initial unit/component tests for preference lifecycle, event-to-mood mapping, one-instance behavior, open/close, focus, and keyboard/touch activation.

**Exit evidence:** component works in an isolated demo/test surface; preference failure does not break app startup; one mounted instance per approved document.

### Phase 2 — Mature Quark visual system

1. Refine canonical vector asset with small-size legibility, a restrained idle pose, listening/help, explaining, success, and neutral/error-support states. Avoid implying system states not actually present.
2. Derive the Junior variant from the same identity anchors and verify both are recognizable at companion-control scale.
3. Integrate tokens, contrast, hit targets, focus states, safe-area placement, stacking/portal behavior, and responsive layout; avoid collision with dialogs, canvases, lesson controls, captions, and system notifications.
4. Add only purposeful, short transitions. Respect reduced motion and provide an instantaneous static state. Pause any nonessential motion when hidden or the document is backgrounded.

**Exit evidence:** reviewed side-by-side ADVIS/Junior visuals, static equivalent, no blocked controls, design/accessibility review sign-off.

### Phase 3 — Contextual ADVIS behavior

1. Mount in Welcome and selected Workstation/learning surfaces from the approved surface matrix; keep unavailable or performance-sensitive surfaces out until justified.
2. Wire only typed, local UI events with allowlisted payloads; never pass raw prompts, lesson answers, user data, or arbitrary workspace objects to the presentation layer.
3. Make help explicitly user-invoked and mode-specific. Initial implementation uses authored guidance or links to existing controls and modules; any future generative answering is a separate architecture/security/product proposal.
4. Confirm the companion does not alter model state, workspace persistence, navigation, shortcuts, or core focus, and that it yields when space or attention is needed.

**Exit evidence:** keyboard/mouse/touch walkthrough for each approved surface, event mapping audit, no unsolicited overlay, no change to existing task flows.

### Phase 4 — Junior learning integration

1. Map Quark’s transient mood/copy to the existing lesson state machine: prompt, explicit hint request, retry, post-reveal explanation, finish.
2. Keep lesson facts and answer visibility in the catalog/lesson engine; Quark receives only the minimum presentational state required. Classroom mode uses teacher-controlled pacing and retains no-record boundaries.
3. Ensure each lesson can be completed with Quark off, image hidden, motion reduced, and text-only feedback.
4. Check that companion dismissal/settings do not reset progress, duplicate announcements, count as an answer, or cover teacher/student controls.

**Exit evidence:** representative classroom and independent-learning walkthroughs plus lesson regression coverage; no pre-reveal leakage and no new child data storage.

### Phase 5 — Hardening, review, staged release

1. Validate every approved entry mode and direct URL, production base path, navigation between modes, refresh, blocked local storage, storage reset, and cross-tab behavior if enabled.
2. Inspect desktop, narrow phone, tablet, 200% zoom, keyboard-only, touch, screen reader, high contrast, reduced motion, and classroom projection. Verify safe-area/stacking conflicts and no focus theft or redundant live announcements.
3. Check network/storage effects, startup imports, bundle/performance impact, hidden-tab behavior, offline startup, and graceful handling if an asset or preference fails.
4. Capture real screenshots/interactions for Welcome, Workstation, learning, and Junior. Compare against the visual brief and log any placement exceptions. Run project verification defined by AutoForge and the repository; add no tests unrelated to this feature.
5. Obtain separate owner review for first-run preference language, final Quark artwork, Junior classroom behavior, and staged release. Do not equate plan approval with deployment or educator/child testing authorization.

**Exit evidence:** completed acceptance matrix, reviewed visual artifact, verification output, storage/network inspection, known limitations, and a separate release decision.

## Acceptance criteria

1. Quark is recognizable as one original identity in all approved ADVIS and Junior placements, with an intentional mature/adapted visual relationship.
2. Quark is readily available but quiet; users can invite help, close it, disable it, and use every workflow without it.
3. Its messages and moods reflect real allowlisted UI state. There are no unsolicited timed prompts, implied listening, or claims of autonomous activity.
4. Junior answers remain hidden until the existing reveal state; teacher pacing, local progress schema, and classroom no-record boundary remain intact.
5. The only cross-mode persisted data introduced is the explicit browser-local enable/disable preference. No transcript, profile, child activity, or telemetry is created.
6. Keyboard, touch, focus visibility, screen-reader clarity, high contrast, zoom, reduced motion, small screens, and classroom projection are supported.
7. Quark does not obstruct Core/model/task controls, unexpectedly alter workspace state, add a permanent chat overlay, or cause material startup/performance regression.
8. When preference storage is unavailable, the app remains usable and presents a safe, understandable current-session behavior.

## Review focus

- Storage blocked, malformed, or cleared: fallback keeps navigation and lessons working; no crash or accidental opt-in.
- Direct route load, refresh, or cross-mode navigation: exactly one companion appears only on approved modes with the intended preference.
- Classroom projection before reveal: no answer, private data, student record, or unexpected prompt becomes visible.
- Narrow viewport, zoom, keyboard focus, or dialog open: Quark yields and remains operable without obscuring the active task.
- Reduced motion, hidden tab, or screen reader: no continuous animation, focus theft, redundant announcement, or information communicated only through expression.

## DevForge execution route

Use the latest available DevForge guidance at implementation time, not just the repository’s current vendored snapshot. Current checkout sync baseline is documented in `docs/DEVFORGE-SKILL-SYNC.md` (2026-12-01); upstream `main` was observed at `1a23ae664db1b95b6fc59a90679fc8d18df74c5b` during this planning pass. Before implementation, compare the upstream skill tree with the vendored tree and review changes; do not blindly replace skills or mix newer policy into the repo without the skill-sync review.

- **AutoForge + precontext:** classify this as cross-surface architectural/product work, inspect the current repo state (including local changes), confirm task scope and review gates, and keep the plan’s surface/identity decisions explicit.
- **UIForge / ui-craft:** design and review the mature companion presence, modal/popover behavior, and responsive placement in actual ADVIS surfaces.
- **AnimForge / animation-engineering:** only if purposeful motion is approved; keep it bounded, interruptible, performance-aware, and reduced-motion compatible.
- **QualityForge:** independently review cross-mode state, storage, classroom privacy boundaries, and integration regressions.
- **AgentForge:** after AutoForge selects delegation, use non-overlapping assignments: (a) architecture/state and entry integration, (b) Quark visual system and accessibility, (c) Junior authored-state integration/privacy. Sequence shared component contracts before independent integrations; coordinator owns final integration and acceptance.
- **BrandKit/imagegen and screenshot-driven-ui:** use only if visual exploration/assets or live rendered screenshot validation is needed; obtain review of concepts before adopting final assets. A concept image is not proof of implementation.

## Self-review and plan status

This plan maps product definition and cross-mode constraints to Phases 0–5 and acceptance items 1–8. Review focus conditions are assigned to Phases 1, 4, and 5. The plan introduces no placeholder APIs or assumed AI service. Existing Quark and spark designs remain proposals until the Phase 0 identity decision. This is a durable implementation plan, not authorization to begin code, replace the art, test with children, or deploy.
