# Science and learning

For public Learn or Junior use [entry modes](shell.md#entry-modes). The following paths run in Workstation.

## Chemistry

When reproducing a lookup, account for the resolver's in-memory and browser caches. Check `advis.chem.offline.v1`, the 30-minute expiry and the 40-entry limit before interpreting a missing network request.

1. Trace the Molecules panel through `src/scientific/ScientificCatalog.ts` and `src/LearnEngine/ChemistryDatabase.ts`. For text queries follow `shared/chemistry-intent.mjs` and `openChemistryStructure` in App. Keep ambiguous names, unsupported compounds and cancellation distinct.
2. In `src/LearnEngine/ChemistryResolver.ts`, `resolveChemistryStructure` tries the supported providers by priority. Check local registry data in `MolecularEngine.ts` first. PubChem lookup posts to the origin-relative /api/chemistry. Inspect `api/chemistry.js` and `shared/chemistry-contract.mjs` for parsing and validation. Keep the matching declaration files synchronized. Preserve provider identity and coordinate provenance. Generated 3D coordinates must remain labelled as such.
3. In `src/LearnEngine/`, follow `LearnWorkspace.tsx`, `ChemistryVisuals.tsx` and `GenericChemistryVisuals.tsx` for teaching steps. Editable molecules use `SessionMoleculeContext.tsx`, `MolecularBuilderHUD.tsx`, `MolecularVisuals.tsx` and `ValenceValidator.ts`. Check switching from a lesson into the builder, then closing it and returning to the scene.

Check `npm run test:chemistry`, `npm run test:chemistry-intent` and `npm run test:scientific-catalog`. Exercise a known local compound and a failed remote request separately.

## Learning tools

For equation changes start with `src/domains/AnalyticalModels.ts` and `npm run test:domains`. The physics workspace calls `calculateSimplySupportedBeam` and `calculateConeTankFill`. Check both the calculation and its diagram before changing displayed units.

**Authored lessons.** `src/LessonLibrary.tsx` launches the runner through App. In `src/learning/` follow `LessonCatalog.ts` → `LessonSchema.ts` → `LessonRunner.tsx` and `LessonSession.ts`. App's `handleOpenLessonModel` and `handleLessonAction` bridge into model selection, explosion, view mode, RPM, cycle scrubbing and reset. Check step requirements separately from display actions. `LessonProgress.ts` stores `advis-ncsc.lesson-progress.v1`. Keep lesson, question and component IDs stable. Run `npm run validate:lessons` and `npm run test:lesson-progress`.

**Quark tutoring.** In the Workstation, `src/companion/tutorGuide.ts` reads the visible lesson or Practice choice through `src/learning/lessonEvidence.ts`. It keeps recall and the recent topic list in memory. It never submits a lesson answer. Try “quiz me on circuits”, “check my reasoning: I = V/R”, “B”, “hint”, then “reveal the answer”. The authored checks live in `scripts/test-quark-tutor.ts`. Quark passes PDF attachments and notes requested for study to Study to Visual as local files. Confirm that file text is reviewed there before opening a visual.

**Study to Visual.** In `src/study/`, `StudyVisualizer.tsx` coordinates text, files and PDF extraction via `pdfDocument.ts`. Scans need `ocr.ts`. See `ocrContracts.ts` for page, byte and pixel limits. English data ships locally. Hindi, Bengali, Tamil, Telugu, Marathi and Gujarati data use a CDN. Check `matcher.ts`, `review.ts`, `sequences.ts` and `StudySequence.tsx` for detected topics, values and review before opening an explainer. Preserve cancellation and reject stale results after changing files. Run `npm run test:study-matcher`, `npm run test:study-pdf` and `npm run test:study-ocr`.

**Physics and flow.** `src/explainers/physics/models.ts` owns parameters, units and ranges for examples such as a moving beam load and filling cone. Match changes to `PhysicsDiagrams.tsx` and `PhysicsExplainerWorkspace.tsx`. Check `recordVideo.ts` for recording. In `src/explainers/flow/`, `scenarios.ts` defines nodes, paths and steps for hydraulic flow and distributed systems examples including queues, replication and sharding. Check `FlowScene.tsx` and `FlowExplainerWorkspace.tsx` for playback and cleanup. App passes initial parameters or scenario IDs and clears them on close. Run `npm run test:physics-explainers`, `npm run test:flow` and `npx playwright test e2e/flow-lifecycle.spec.ts`.

**Practice.** `src/practice/PracticeIndex.tsx` and `practiceRows.ts` connect topics to lessons and examples. Check the corresponding App callbacks. `RecallPractice.tsx` and `recall.ts` run session-only recall rounds. Scores do not complete lesson tasks. Run `npm run test:practice-index`. For integrated checks use `e2e/learning-workflows.spec.ts`, `e2e/lesson-library.spec.ts` and `e2e/study-pdf.spec.ts`.
