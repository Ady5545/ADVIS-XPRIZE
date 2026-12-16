# ADVIS task index

Pick the closest row. Paths in these guides start at the repository root unless a section names a directory. Search by symbol inside large files. Use the nearest test to see expected behavior.

| Task or symptom | Read | First source |
|---|---|---|
| Startup, blank page, public Home, Learn, Junior, navigation | [Entry modes](shell.md#entry-modes) | `src/main.tsx`, `src/entry/modes.ts` |
| Dashboard, orbs, mobile, panels, settings, refresh or reset | [Workstation](shell.md#workstation) | `src/navigation.ts`, `src/orbit/`, `src/App.tsx` |
| Voice, text, attachments, tutor context, local commands, Gemini | [Command flow](assistant.md#command-flow) | `handleSendMessage`, `processButlerTurn` |
| API differences, projects, memory, history | [Backend](assistant.md#backend) | `server.js`, `api/advis.js` |
| Hand tracking, pointer, camera, hologram, animation | [Interaction](spatial.md#interaction) | `src/GestureContext.tsx`, `CameraRig` |
| Engineering catalog, assemblies, generated models, simulation, comparison, demos | [Models](spatial.md#models) | `src/SpatialObjectEngine.tsx` |
| CAD Reference Lab, Innovation Lab, saved workshop | [CAD](spatial.md#cad) | `src/cad/CADLab.tsx` |
| Molecules, chemistry queries, molecular editing | [Chemistry](learning.md#chemistry) | `src/LearnEngine/ChemistryResolver.ts` |
| Lessons, progress, study notes, OCR, physics, flow, practice | [Learning tools](learning.md#learning-tools) | `src/learning/LessonRunner.tsx`, `src/study/StudyVisualizer.tsx` |
| Circuits, AVR, robots, sewing, cloth simulation | [Studios](studios.md) | `src/electronics/`, `src/pattern/` |
| Install, test, deploy, offline, WASM, debugging | [Development](development.md) | `package.json`, `.github/workflows/static.yml` |

## Scope and evidence

- The live UI starts at `index.html` → `src/main.tsx`. Follow the selected entry before editing. A file name, a test-only import or a design proposal alone does not establish a live feature.
- Prefer current imports, render conditions and tests over older summaries such as [the architecture overview](../ARCHITECTURE.md). Consult topic plans only for design history. Root patch scripts, `reference_repos/`, `dist/`, `.data/` and dependency trees are poor starting points.
- For cross-cutting changes follow one action through its producer, state owner, consumer and persistence boundary. Check worker URLs, lazy imports and custom events when ordinary import searches miss a dependency.
- Preserve the [product rules](../../AGENTS.md). When adding a feature, update its row or section with its entry, state owner, limits and smallest useful check.
