# Phase 4 Implementation Report — V8 Guided Lesson

**Repository:** `Ady5545/ADVIS-NCSC`  
**Reconstructed:** 29 November 2026  
**Scope:** Versioned V8 lesson/assessment and end-to-end verification against the current launcher.

## Implemented

1. **Canonical model route.** The current launchpad's collapsed Quick starts menu selects `V8 Engine` with the registered model ID `v8_engine`. The old `v8_engine_scientific` alias is not used.
2. **Versioned authored lesson.** The V8 guided lesson is now version 2, with three answer-gated assessments covering stroke order, simplified valve timing, and evidence/model limitations. Versioned local progress keys prevent version-1 completion records from silently completing the revised lesson.
3. **Reset/reassembly.** `RESET_VIEW` restores selection, visibility, isolate, explosion, camera mode, V8 RPM, playback, speed, time offset and crank angle. It preserves the learner's sound-mute preference. V12 playback controls are reset only when a V12 model was active.
4. **Lesson contract.** `scripts/test-v8-guided-lesson.mjs` checks canonical model identity, version, lesson limitations, the 720-degree objective, unique assessment IDs/choices, correct-answer completion rules and reset behavior. It is wired into `validate:lessons`.
5. **Current-shell Playwright flow.** `e2e/v8-guided-lesson.spec.ts` opens the current Quick starts menu, selects `V8 Engine`, waits for the `Guided Lesson` control, then exercises the full walkthrough and assessment gating. It records page and console errors plus bounded launcher diagnostics if the button does not appear.

## Acceptance gate

This PR is not considered complete until the current-head GitHub workflow passes, including the full lesson walkthrough in Chromium. If the `Guided Lesson` launcher remains unavailable, the test's captured evidence must be used to repair the actual activation path rather than bypassing the UI.

## Trust limits

The lesson remains `EDUCATIONAL_DRAFT` pending qualified subject-matter review. The V8 geometry, kinematics and synthesized audio remain illustrative; the lesson does not claim OEM accuracy, measured valve timing, torque, power, fuel economy or validated engine performance.
