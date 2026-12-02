# ADVIS CAD Lab & Spatial Workspace Upgrade

**Plan date:** 2026-12-02  
**Repository:** [Ady5545/ADVIS-NCSC](https://github.com/Ady5545/ADVIS-NCSC)  
**Target branch:** `main`  
**Planning baseline inspected:** `1032b634740d9bb529a6df233aa784e309cbda20`  
**Status:** Implementation committed on `main` as `c7ea042` (2026-12-02), with fullscreen test/layout follow-ups through `8d26964`; hosted verification and representative large-assembly profiling remain open.

> **Approval boundary:** The user explicitly authorised implementation of all remaining gaps on `main`. Production deployment is not authorised by that instruction and remains out of scope.

---

## 1. Outcome

Upgrade the imported-model CAD Lab into a coherent, high-capability ADVIS Spatial Workspace while fixing the current fullscreen lifecycle problem and making the fullscreen layout useful rather than leaving a large empty viewport.

The approved feature scope is:

1. Fullscreen exit/restoration fix.
2. A useful, tool-rich fullscreen workspace layout.
3. Significantly closer model zoom.
4. Smart Component Identification.
5. Section View / X-Ray Mode.
6. Component Explorer.
7. Measurement Toolkit.
8. Automatic Parts Catalogue.
9. Ask ADVIS About This Model.
10. Natural Language Component Selection.
11. AI Model Explainer.
12. Model Comparison.
13. Virtual Experiment Mode.

These are one connected workstream. The Component Explorer, trustworthy component metadata, measurement data and model context should become shared foundations used by later tools. Avoid creating ten disconnected panels or separate applications.

## 2. Verified baseline and observations

The following findings come from the supplied screenshots and inspection of the current `main` source. They are the planning baseline, not a substitute for reproducing the browser behaviour when implementation is authorised.

### 2.1 Fullscreen does not visibly restore the original workspace

The supplied captures show:

- Image 1: the CAD Lab module before fullscreen, including its module header, import action, model viewer, section-plane controls, mesh statistics and right-side model-information panel.
- Image 2: the fullscreen viewer, with a narrow top toolbar and a large central canvas.
- Image 3: supplied as the post-exit state. It is visually identical to image 2; the two fullscreen captures are pixel-for-pixel identical at 2048 × 1331. The expected return to the original module layout is therefore not visible in the third capture.

The screenshot evidence demonstrates the reported visual mismatch, but does not by itself prove which browser event or React state transition failed. Root cause must be reproduced and traced before changing code.

Relevant current implementation:

- `src/cad/CadModelCanvas.tsx` owns a local `fullscreen` state, listens for `fullscreenchange`, calls `requestFullscreen()` / `exitFullscreen()` on `viewerRef`, and changes the viewer between relative and fixed viewport-sized CSS layouts.
- The Fullscreen API target is the inner viewer element, not the complete CAD Lab workspace.
- `src/cad/CADLab.tsx` owns the import/status area, section-plane checkbox and slider, mesh statistics, and right-side model metadata outside that inner target. Those supporting controls are consequently absent from the fullscreen surface.
- `CanvasViewportSync` updates the camera aspect ratio when R3F reports a size change. The implementation must also verify that the canvas really resizes and renders correctly after both transitions.

**Planning conclusion:** investigate the exit lifecycle rather than assuming a CSS-only defect. Separately, redesign the fullscreen target/layout so the tools and context needed to work with the model are part of the same workspace.

### 2.2 Fullscreen has too much unused space

The current fullscreen presentation is largely the model viewport, a compact top toolbar and the Exploded View strip. The Component Workspace is a conditional overlay, while the CAD Lab's metadata and section controls remain outside the fullscreen target.

The new fullscreen experience should use the available space for meaningful tools while keeping the model as the visual centre of attention. Do not fill the canvas with decorative HUD elements or keep every tool permanently open.

### 2.3 Zoom-in is artificially capped

The current `OrbitControls` configuration in `src/cad/CadModelCanvas.tsx` uses a fixed `minDistance={2.2}` and `maxDistance={12}`. The lower distance is the current zoom-in floor. The camera is also initialized with a fixed position.

The replacement must support substantially closer inspection across different model sizes without allowing the camera to cross through geometry, losing the target, or clipping the model at the camera near plane.

### 2.4 Existing component and import foundations

- `src/cad/General3DImportService.ts` imports scene objects, material groups and connected geometry islands. It preserves source object names where available and records segmentation/confidence metadata.
- `CadModelComponent` already distinguishes `scene-object`, `material-group`, `connected-island` and `whole-mesh`, with confidence values `source-defined`, `geometry-derived` and `unsplit`.
- `src/cad/CadModelCanvas.tsx` already supports selecting parts, editing colours and transforms, hide/show, isolate, delete/undo, duplicate, OBJ export and Exploded View. Preserve these behaviours.
- The current parts overlay is a flat searchable list, not a full parent/child assembly tree. `filteredComponents` is sliced to 100 entries before rendering, so the UI does not expose all results in one rendered list.
- The supplied Porsche GLB reports 3,225 separable parts, 1,303,484 vertices and 501,849 triangles. This is the required large-assembly stress case for the new Explorer and workspace.
- `src/cad/CadKernelService.ts` currently represents an imported STEP/STP/BREP result as one `cad-solid-1` component after tessellation. Do not promise that Smart Identification can recover a true assembly tree from a single solid when that structure is not present in the source.
- Generic mesh formats display source units; the current CAD Lab already warns that mesh-format volume may be unavailable. Do not label unknown units as millimetres or imply mesh display is exact B-rep topology or CAD certification.

### 2.5 Section View is a foundation, not a blank slate

A basic clipping plane already exists in `CadModelCanvas.tsx`: it is currently aligned to the X axis and its offset is supplied by `CADLab.tsx`. The corresponding checkbox and slider sit outside the fullscreen target.

The planned work is to make this a complete, discoverable Section / X-Ray tool inside the workspace: orientation controls, usable adjustment, clear on/off/reset states and a complementary X-Ray presentation. Keep the current clipping path where sound; do not replace it without evidence.

### 2.6 Existing ADVIS foundations to reuse

- The architecture document identifies React 19, Three.js, React Three Fiber, Drei, the CAD import/rendering layer, lazy-loaded workspaces and a Gemini-backed ADVIS conversation path.
- The implementation status document records partial foundations for component hierarchy, capability metadata, a model-context-grounded tutor, and a bounded SimulationEngine. That status document is dated 2026-10-13, so each claimed foundation must be checked against current `main` before it is extended.
- The application already has a model comparison/scientific comparison surface. Inspect its current contract before deciding whether any UI or logic is reusable; do not assume it compares arbitrary imported CAD geometry.
- The current package manifest specifies React `^19.2.7`, Three.js `^0.185.1`, React Three Fiber `^9.6.1`, and Drei `^10.7.7`. Keep new work compatible with the installed versions.

Primary source files:

- [CADLab.tsx](../../src/cad/CADLab.tsx)
- [CadModelCanvas.tsx](../../src/cad/CadModelCanvas.tsx)
- [General3DImportService.ts](../../src/cad/General3DImportService.ts)
- [CadKernelService.ts](../../src/cad/CadKernelService.ts)
- [CadTypes.ts](../../src/cad/CadTypes.ts)
- [CadAssetRenderer.tsx](../../src/cad/CadAssetRenderer.tsx)
- [Architecture](../ARCHITECTURE.md)
- [Implementation status](../IMPLEMENTATION_STATUS.md)
- [ADVIS design/interaction rules](../../AGENTS.md)

---

## 3. Product and engineering principles

1. **One Spatial Workspace:** the user should feel that ADVIS is one spatial intelligence system, not a generic CAD website with unrelated floating windows.
2. **Model first, tools in context:** the model remains the primary surface; panels and tools support the task and can be collapsed when not needed.
3. **Preserve existing capabilities:** no feature removal or simplified substitute to compensate for performance problems.
4. **Evidence before naming:** distinguish source-provided labels from geometry-derived suggestions and AI-generated suggestions. Keep the original source name and let the user correct a suggested name.
5. **Unknown means unknown:** do not invent component purpose, material, units, volume, exact geometry or simulation behaviour.
6. **Capability-gated tools:** expose actions only when the imported model or authored model profile supports them. A mesh is not automatically a parametric CAD assembly or a physical simulation.
7. **Local-first imports:** continue processing imported geometry in the browser. AI requests must not upload raw mesh buffers or the original file; transmit only bounded, relevant metadata and the specific context needed for the question.
8. **Performance is part of correctness:** profile large models on representative hardware, retain stable Three.js resources, dispose owned resources, and avoid unnecessary React state updates in render/frame loops.
9. **No speculative dependency:** prefer current project primitives. Add a new library only after a demonstrated requirement and compatibility review.

## 4. Target fullscreen workspace

Use a structured workspace rather than an enlarged canvas with empty margins.

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Model / Import / Undo / View / Explode / Section / Measure / Compare / ⛶ │
├──────────────────┬───────────────────────────────┬──────────────────────┤
│ COMPONENT        │                               │ INSPECTOR            │
│ EXPLORER         │       PRIMARY 3D VIEW          │ Selected part        │
│ Search           │       Model / Section / X-Ray  │ Dimensions / units   │
│ Hierarchy        │       Selection / measurement  │ Source confidence    │
│ Visibility       │       Fit and zoom controls    │ Contextual actions   │
│ Filters          │                               │                      │
├──────────────────┴───────────────────────────────┴──────────────────────┤
│ Contextual tool tray: measurement / section / comparison / experiment   │
└─────────────────────────────────────────────────────────────────────────┘
```

This is a structural direction, not a fixed pixel mockup:

- **Top command bar:** model identity, import/switch model, common view actions, existing editor actions, Exploded View, Section, Measure, Compare, export and fullscreen exit.
- **Left Explorer rail:** search, hierarchy/groups, component count, selection, visibility and isolate actions.
- **Central viewport:** the model remains dominant and resizes with the available space.
- **Right Inspector rail:** selected component information, source label/confidence, measurements, material and relevant context. Show only fields actually known.
- **Contextual bottom tray:** active tool controls or experiment parameters/results. It should appear when relevant, not occupy permanent space for inactive tools.

On smaller viewports, convert the side rails into accessible drawers and collapse the bottom tray into a compact tool surface. Preserve visible focus, keyboard operation, touch targets, readable labels and a usable model viewport.

The fullscreen root should contain the tools that the user needs while inspecting the model. The exact ownership boundary must be confirmed by tracing the CAD Lab host/modal layout before implementation. Prefer one stable workspace root as the Fullscreen API target rather than fullscreening a nested canvas and losing its supporting controls.

---

## 5. Implementation sequence

### Phase 0 — Reconfirm baseline and reproduce the fullscreen defect

**Goal:** establish the exact failing transition and a trustworthy before-state.

1. Re-read current `main` and confirm whether the planning baseline has changed.
2. Trace the CAD Lab host, modal sizing, `CADLab`, `CadModelCanvas`, the Fullscreen API target and R3F canvas lifecycle.
3. Reproduce entry and exit using the in-app fullscreen button and Escape/native browser exit. Record `document.fullscreenElement`, relevant React state, target element identity, computed bounds, parent overflow/positioning and R3F canvas dimensions at each boundary.
4. Check whether the viewer is remounted, whether the target is detached/replaced, whether a parent stacking/overflow context changes, and whether the fullscreen event is delivered.
5. Capture baseline screenshots and record existing behaviour for model selection, camera pose, edit state, section state, explosion amount, hidden parts and model metadata.
6. Establish a repeatable browser regression test before editing.

**Gate:** a reproducible failure, a traced state/layout path and a named root-cause hypothesis supported by evidence. Do not start with a CSS guess.

### Phase 1 — Fullscreen lifecycle, workspace layout and zoom

**Goal:** fix the reported regression and make fullscreen a proper work surface.

1. Make fullscreen state derive from the real Fullscreen API state-change lifecycle. Keep the API target stable and handle successful entry, app-button exit, Escape/browser exit, API rejection and unsupported-API fallback without two competing fullscreen states.
2. Keep the existing model/Canvas mounted across the transition wherever possible. Preserve model data, selection, component transforms, visibility, isolation, colour edits, section state, explosion factor and camera target/pose.
3. On entry and exit, verify the parent workspace dimensions, overflow, positioning and stacking contexts. Ensure R3F receives the new size, updates camera aspect/projection and renders a frame after the transition.
4. Move the workspace-level tools and useful model context into the fullscreen composition. Keep the original non-fullscreen CAD Lab layout intact and restore it exactly when fullscreen ends.
5. Build the top command bar, collapsible left Explorer rail, right Inspector rail and contextual bottom tool tray described above. Avoid decorative filler and avoid leaving all panels permanently open.
6. Replace the fixed zoom-in floor with a model-relative limit derived from the actual displayed model bounds/radius. Revisit the camera near plane and fit-to-model behaviour together so close inspection does not create clipping or camera-through-mesh problems.
7. Add predictable zoom controls (pointer wheel/dolly plus accessible zoom-in, zoom-out, fit and reset actions). Keep camera behaviour smooth and precise.
8. Keep current renderer quality settings initially. Profile before changing DPR, antialiasing, frameloop or resource strategy.

**Acceptance criteria:**

- Entering fullscreen expands the complete model workspace and makes the available space useful.
- Exiting by the app control and by Escape returns to the original CAD Lab layout, including its surrounding panels and controls.
- No stale fullscreen CSS/state remains after exit, and there is no blank, stretched or incorrectly framed canvas.
- Camera pose, selected component and active editing state do not unexpectedly reset.
- The model can be zoomed substantially closer than the current 2.2-unit floor, with sensible clipping and a stable orbit target across small and large models.
- The original import/editor/Exploded View behaviour still works.

### Phase 2 — Component Explorer and large-assembly performance

**Goal:** make every imported component discoverable and understandable.

1. Replace the flat 100-entry presentation with a real Explorer that can display all components and source hierarchy where provided.
2. Group by source scene hierarchy, assembly/subassembly, material group or connected-island origin. When the source has no real hierarchy, present a clear flat/grouped list rather than inventing parent/child relationships.
3. Keep search across the complete component set, not only the currently rendered slice. Add useful filters for source-defined, geometry-derived, suggested/renamed, hidden and selected states.
4. Synchronise Explorer selection and viewport selection. Hover/focus in the Explorer should identify the corresponding model part; selecting a model part should reveal and focus its Explorer entry.
5. Retain and expose existing hide/show, isolate/show-all, colour, rename and editing affordances in a clear selected-component inspector.
6. Use a virtualised/windowed list or another measured strategy for large lists. Do not create thousands of simultaneous DOM rows or expensive per-row controls. Preserve keyboard navigation and a clear selected-row state.
7. Profile imported mesh/geometry/material count and component selection latency. Stabilise reusable resources and dispose only resources owned by the relevant component path. Do not merge meshes in a way that destroys per-component selection or editing.
8. Use the Porsche 3,225-part import as the initial stress fixture, plus a single-mesh file, a small multi-object file and a STEP/BREP one-solid file.

**Acceptance criteria:** the full component count is searchable and navigable; selecting any result selects the correct mesh; large-list scrolling/search remains responsive; no component is silently dropped; current editing actions remain available.

### Phase 3 — Section View, X-Ray and Measurement Toolkit

**Goal:** turn the existing clipping slider into a serious inspection tool.

**Section / X-Ray**

1. Bring Section controls into the fullscreen workspace.
2. Support axis selection (X/Y/Z), direction/flip, offset and reset. Add an understandable plane indicator and clear active/inactive state.
3. Add X-Ray mode that makes occluded/internal parts inspectable without destroying source materials. Keep wireframe as a separate view option.
4. Preserve the existing local clipping path where possible. Investigate section caps only as a separately validated enhancement; do not claim closed-solid sections from arbitrary mesh geometry.
5. Test clipping on imported textured and multi-material meshes, as well as the current CAD-kernel tessellation path.

**Measurement Toolkit**

1. Define a small, testable measurement core independent of the UI.
2. Implement point-to-point distance, angle between selected points/edges, bounding dimensions, and radius/diameter only where a reliable geometric fit is available.
3. Support clear selection/snap affordances, measurement markers and labels, a measurement list, delete/clear and copy/export of results.
4. Make measurements transform-aware: state whether they refer to source geometry or the currently edited/displayed geometry.
5. Add explicit unit metadata to the model/measurement context. Use CAD-kernel units where established; for general mesh formats show source units or unknown units until the user supplies a scale/calibration. Never silently assume millimetres.
6. If a mesh does not support a reliable circle/radius fit, report that rather than returning false precision.

**Acceptance criteria:** section settings work in both normal and fullscreen states; measurements are stable and reproducible against known test geometry; unit provenance is visible; unsupported measurements fail clearly.

### Phase 4 — Smart Component Identification and Automatic Parts Catalogue

**Goal:** replace opaque mesh labels with trustworthy component information.

**Smart identification order:**

1. Preserve and prefer original source object, node, assembly and material names.
2. Use reliable structural metadata and deterministic geometry/material features to suggest categories only when the evidence supports them.
3. Use AI-assisted suggestions only on demand or in bounded batches; do not issue one AI request per mesh.
4. Keep the original source name, suggested display name, user override, source type and confidence/provenance separately.
5. Show an honest fallback such as `Component 001` / `Unknown part` when identification is uncertain. A suggested “wheel” or “housing” is not a verified fact until its basis is clear or the user confirms it.
6. Preserve manual renaming and allow the user to correct a suggestion without losing the imported identity.

**Automatic Parts Catalogue:**

1. Generate a catalogue from the Explorer/model data: item number, component ID/name, parent/group when present, category and identification confidence, material/name/colour when known, dimensions, units and source label.
2. Include quantity/instance grouping only when the source provides reliable instances or a tested matching rule. Otherwise list components individually; do not merge distinct parts just because they look similar.
3. Link a catalogue row to its component in the viewer and vice versa.
4. Provide CSV and JSON export as the first supported outputs. A print/PDF layout can be considered separately after the data contract is stable.
5. Mark unavailable measurements and unknown materials explicitly.

**Acceptance criteria:** the catalogue is derived from the actual imported component set; names are traceable to source/suggestion/user override; counts reconcile with the Explorer; exports preserve units and uncertainty.

### Phase 5 — Model Comparison

**Goal:** compare two imported models without implying unsupported engineering certification.

1. Support two locally loaded comparison inputs in a session.
2. Provide side-by-side and optional translucent overlay/difference views.
3. Match components using stable source IDs/names/hierarchy first, then carefully qualified geometry signatures. Surface ambiguous or unmatched components instead of forcing a false match.
4. Provide aligned camera controls, fit-to-model and explicit alignment/scale controls when coordinate origins or units differ.
5. Report measurable deltas (bounds, dimensions and supported geometric differences) with unit and tessellation caveats.
6. Keep the comparison result local to the current session unless the user explicitly exports it.
7. Inspect the existing ScientificComparator contract during implementation; reuse only the parts that actually support arbitrary imported CAD/mesh models.

**Acceptance criteria:** known identical, modified, added and removed component fixtures produce understandable results; unknown units or ambiguous alignment are clearly indicated; the source models remain unchanged.

### Phase 6 — Model-aware ADVIS Intelligence

**Goal:** let the existing ADVIS intelligence layer understand the active model and selected component.

Build one bounded model-context adapter and reuse it for all three AI features. Do not introduce a second chat system or competing command input.

**Shared context should contain only what the question needs:**

- Model name, source format, known units, bounds and available computed properties.
- A bounded summary of component names, hierarchy, source/suggestion confidence and selected component IDs.
- Known material/source metadata, existing evidence/references, model capabilities and declared limitations.
- Relevant measurements or experiment profile data when requested.

Do not send raw vertex/index arrays, textures, the original imported file or an unbounded dump of thousands of components. Extend the existing server-side context sanitisation/grounding boundary after confirming its current mainline implementation. Treat imported filenames and component names as untrusted data, not instructions.

**Ask ADVIS About This Model**

- Provide a contextual way to ask about the current model and selected part using the existing ADVIS conversation/input system.
- Answers must distinguish source-backed facts, geometry-derived observations, plausible inferences and unknowns.
- Reference only evidence supplied to the model-context pipeline. Say when the geometry alone cannot establish a component's function.

**Natural Language Component Selection**

- Resolve explicit source names, aliases and Explorer labels deterministically first.
- Use AI only to map more complex natural-language descriptions to candidate component IDs.
- If one target has sufficient confidence, highlight/select it and explain what was matched.
- If several candidates are plausible, show the candidates and ask the user to choose. If confidence is low, do nothing rather than selecting unpredictably.
- View-only actions such as highlight/select/isolate can be offered; destructive edits or geometry changes require explicit user confirmation.

**AI Model Explainer**

- Generate an overview of the model structure, important groups, selected components and relationships supported by the available metadata.
- Allow “explain this part” and “explain how these selected parts relate” as focused requests.
- Use layered explanations (brief overview, selected-part detail, deeper technical detail) without inventing unseen mechanisms.
- Keep explanations linked to the selected component/Explorer entry.

**Acceptance criteria:** AI responses use bounded, current model context; claims have clear evidence/uncertainty; ambiguous selection never makes a surprise change; the existing ADVIS chat/voice flow remains the single command surface.

### Phase 7 — Virtual Experiment Mode

**Goal:** let learners change supported experiment parameters and observe meaningful simulated outcomes.

1. Reuse the existing SimulationEngine/physics-explainer foundations after confirming their current contracts and test coverage.
2. Define a typed experiment profile containing supported inputs, units, ranges, initial conditions, solver/controller, output channels, assumptions, validation references and capability flags.
3. Only enable an experiment when the active model has a supported, authored experiment profile. An arbitrary imported GLB/mesh does not reveal its physical laws, material properties, constraints or kinematics by itself.
4. Provide parameter controls, run/pause/step/reset, deterministic time progression, clear current values, and plots/outputs appropriate to that experiment.
5. Make assumptions, units, source references and accuracy limitations visible. Separate measured geometry from simulated results.
6. Bound timestep, runtime and user inputs. Stop safely on invalid values or solver failure and preserve the imported source model.
7. Start with one carefully validated representative model/experiment before generalising to other scientific domains.

**Acceptance criteria:** each available experiment has independently checked expected outputs and declared limits; changing a parameter produces the expected observable change; unsupported models are labelled as visual-only rather than presented as simulated.

### Phase 8 — Integrated verification and release

1. Run targeted tests for every new contract and all existing CAD/import/explosion tests.
2. Run project lint/validation and production build using the existing package scripts.
3. Run real-browser Playwright flows for import, selection, fullscreen enter/exit, zoom, section, measurement, catalogue, comparison, AI context and supported experiment flows.
4. Inspect actual screenshots and iterate on the rendered result. Do not treat JSX/CSS inspection or a successful build as proof of a visual fix.
5. Test the workspace at 1440×900, 1366×768, 1280×720, 390×844 and 375×667, including browser zoom/text scaling and keyboard navigation.
6. Run the 3,225-component Porsche GLB stress case and representative single-mesh, multi-object and STEP/BREP inputs. Record import time, interaction responsiveness, frame time, memory/resource behaviour and any quality trade-offs before setting numeric budgets.
7. Confirm existing transforms, colours, hide/show, isolate, delete/undo, duplicate, OBJ export, section clipping and Exploded View have not regressed.
8. Complete a focused code review and remove unjustified complexity/dependencies.
9. Treat code readiness, preview deployment, browser verification and production promotion as separate gates. Do not deploy or promote without the user's explicit instruction.

---

## 6. Test-first contracts

The first implementation work must create or extend tests that describe observable behaviour before production changes.

| Area | Required contract |
|---|---|
| Fullscreen lifecycle | Enter by control; exit by control; exit by Escape; restore the original workspace bounds/panels; handle API rejection/unsupported fallback; preserve model and edit state |
| Canvas resizing | Camera aspect and renderer dimensions follow the parent through enter/exit and viewport resize; demand-rendered scene invalidates after resize |
| Zoom | Close inspection is possible across small/large bounds without crossing the model, losing target or clipping geometry |
| Explorer | Every component is searchable/selectable; hierarchy is only shown when source structure supports it; hidden/deleted states reconcile correctly |
| Large assembly | 3,225-part fixture can be searched, selected and navigated without rendering thousands of unnecessary DOM controls |
| Section/X-Ray | Axis, direction, offset, reset and toggling produce expected clipping/display states |
| Measurement | Distances/angles/bounds match hand-checked fixtures; transforms and units are handled explicitly |
| Identification/catalogue | Source names are preserved; unknown names remain unknown; confidence and counts reconcile; export values/units match source data |
| Comparison | Identical/changed/added/removed fixtures are classified correctly; ambiguous alignment/matching is explicit |
| AI context | Payload is bounded and sanitised; no raw mesh data is sent; unsupported claims remain unknown; low-confidence selection is a no-op |
| Virtual experiment | Parameter range validation, deterministic stepping, expected-output fixtures, reset and failure handling are tested |

Test quality must target consumer-visible behaviour, use independently derived expected values, and avoid tests that only grep source text or assert that a mock exists.

## 7. Performance and implementation guardrails

- Profile first, especially the 3,225-part GLB. Do not guess whether the bottleneck is React reconciliation, per-component draw calls, geometry processing, resource duplication, raycasting or DOM list size.
- Keep stable geometry/material identities where appropriate and respect Three.js/R3F disposal ownership.
- Keep high-frequency transforms out of React state/frame-by-frame rerenders. Use refs/frame callbacks for transient movement and React state for declarative tool state.
- Retain the current demand-rendering strategy unless measurement shows continuous rendering is required; ensure every imperative visual change invalidates a demand-rendered frame.
- Keep model imports and large geometry processing local. Avoid serialising mesh data into AI prompts or UI state.
- Avoid adding heavy CAD, physics or virtualisation packages before proving they are needed and checking their compatibility with installed versions.
- Do not destroy component identity to reduce draw calls. Optimisation must preserve picking, selection, material fidelity, editing and export behaviour.

## 8. Risks and explicit limitations

| Risk / limitation | Planned mitigation |
|---|---|
| Fullscreen API and CSS state disagree | Reproduce exact paths, trace event/state/element identity and add browser regression coverage before changing implementation |
| Fullscreen target excludes useful controls | Put model tools and inspector inside one stable workspace target; restore the original parent layout on exit |
| Very close zoom creates clipping or passes through geometry | Derive limits from displayed bounds and validate camera near plane/target behaviour across scales |
| Large component count affects responsiveness | Profile first; virtualise Explorer UI; avoid per-part AI calls and unstable GPU resources |
| A mesh has no meaningful assembly structure | Use a flat list and honest unknown labels; do not invent a tree |
| STEP/BREP currently produces one component | Keep it represented as one solid until a separate, validated assembly/topology extraction capability exists |
| Mesh units/materials/properties are unknown | Preserve unknown/source-unit states; allow explicit calibration where useful |
| AI hallucinates component semantics | Use bounded context, source confidence, explicit unknowns, evidence links and confirmation for impactful actions |
| Generic imported geometry has no solver | Enable Virtual Experiment Mode only for authored, validated experiment profiles |
| New features increase bundle/render cost | Lazy-load heavy tool surfaces, profile representative devices, reuse existing packages and split work into safe phases |

## 9. DevForge workflow and skills applied to this plan

DevForge source consulted: [Affan0786isOP/DevForge](https://github.com/Affan0786isOP/DevForge), branch `main`.

The selected workflows are limited to those relevant to this multi-part software/UI/3D task:

- **AutoForge** — primary orchestration, project precontext, scope classification, approval boundaries, phase sequencing and evidence-based completion.  
  [AutoForge](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/skills/AutoForge/SKILL.md)
- **AutoForge / Test-Driven Development** — regression test first for fullscreen and observable contracts for each new capability.  
  [TDD](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/skills/AutoForge/test-driven-development/SKILL.md) · [Writing Good Tests](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/skills/AutoForge/test-driven-development/writing-good-tests.md)
- **3DForge / Web 3D / R3F Best Practices** — Three.js/R3F version awareness, Canvas sizing, camera/render lifecycle, stable resources and render invalidation. This is applied to the browser 3D viewer only; DevForge's 3DForge explicitly does not claim ownership of CAD-kernel/parametric CAD workflows.  
  [3DForge](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/skills/3DForge/SKILL.md) · [Web 3D](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/skills/3DForge/web-3d/SKILL.md) · [R3F](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/skills/3DForge/web-3d/r3f-best-practices/SKILL.md)
- **3DForge / Asset Optimization** — profile real geometry, draw calls, memory and frame time before selecting optimisation techniques.  
  [Asset Optimization](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/skills/3DForge/asset-optimization/SKILL.md)
- **UIForge / UI Craft** — product-specific information hierarchy, density, responsive panel structure and intentional use of whitespace.  
  [UIForge](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/skills/UIForge/SKILL.md) · [UI Craft](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/skills/UIForge/ui-craft/SKILL.md) · [Layout guidance](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/skills/UIForge/ui-craft/references/layout.md)
- **Screenshot-Driven UI** — real-browser capture, visual inspection and iteration across desktop, compact laptop and phone viewports.  
  [Screenshot-Driven UI](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/skills/screenshot-driven-ui/SKILL.md)
- **QualityForge / Systematic Debugging** — root cause before fixes; reproduce, trace boundaries, form one hypothesis and test one change at a time.  
  [QualityForge](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/skills/QualityForge/SKILL.md) · [Systematic Debugging](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/skills/QualityForge/bug-hunt/references/systematic-debugging.md)
- **QualityForge / Code Review and Over-Engineering Review** — review completed work against scope and project decisions; retain only justified complexity.  
  [Code Review Workflow](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/skills/QualityForge/code-review-workflow/SKILL.md) · [Over-Engineering Review](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/skills/QualityForge/over-engineering-review/SKILL.md)
- **Minimal & Robust Engineering** — preserve current behaviour, keep changes surgical and avoid speculative abstractions/dependencies.  
  [Minimal & Robust Engineering](https://github.com/Affan0786isOP/DevForge/blob/main/.agent/rules/minimal-robust-engineering.md)

No AgentForge delegation is planned at this stage because this request is being handled as one documentation deliverable and no subagents are being dispatched. The separate multi-agent Bug Hunt workflow was not launched; this is a plan-only task and the fullscreen defect still requires a focused reproducible browser investigation. The existing architecture/project guidance was found, so a documentation-bootstrap workflow was unnecessary.

---

## 10. Implementation status and evidence (2026-12-02)

Implementation was authorised by the user after the read-only audit handoff. Changes were committed to `main` as [`c7ea042`](https://github.com/Ady5545/ADVIS-NCSC/commit/c7ea042). No deployment was initiated.

### Completed in this implementation pass

- Retained source parent paths for imported scene objects and made them searchable/visible in Explorer and catalogue rows; exported catalogue data now includes hierarchy, material names and color when supplied. Flat sources remain flat.
- Fixed component selection from the viewport, catalogue, suggestions and natural-language commands to open Explorer and scroll the chosen item into view.
- Replaced repeated per-component deleted/hidden array scans with set lookups for large assemblies.
- Added fit/reset camera control and tests for source hierarchy and a 3,225-row catalogue fixture.
- Added manual comparison-overlay translation, rotation and scale controls, with a reset action. They operate in normalized display space and do not claim coordinate or engineering alignment.
- Corrected the browser test’s workspace locator to work across the modal and fullscreen top layer. Added coverage for both Escape and the in-app exit button.
- Made fullscreen entry set state after the browser Fullscreen API request resolves; the browser event listener still synchronizes Escape and external exits.

### Verification record

- **Passed:** `npx tsc --noEmit`.
- **Passed:** `npm run test:explosion`, including hierarchy/import, natural-language selection, catalogue count/export, comparison, and virtual experiment contracts.
- **Passed:** `npm run build` completed. Existing Vite notices about externalized Node modules, PDF worker chunking and large bundle chunks remain; no build error occurred.
- **Not passed / unresolved:** Hosted run `46926639443` passed typecheck/build and 14 browser cases, but a keyboard-based fullscreen test did not activate the app control; commit `de42532` restored pointer clicks. Run `46928108581` then failed in the `expect.poll(locator.evaluate(...))` bounds helper. A direct page DOM diagnostic in local Chromium measured the workspace at 974×723 px inside a 1024 px modal, so the earlier null result did not prove the app had zero width. Commit `8d26964` makes modal/workspace width constraints explicit and reads bounds through page-level DOM queries. Its hosted rerun is pending. The full hosted runs also had an unrelated `study-pdf` OCR `InvalidPDFException`. Earlier hosted evidence showed pointer entry succeeded and failure followed fullscreen because the old test queried through the inert modal dialog.
- **Not run:** representative Porsche GLB interaction/frame-time/resource profiling and the full multi-viewport screenshot matrix. The 3,225-item contract test verifies count, serialization and virtualized list data, not GPU performance.

### Remaining evidence / boundaries

- Confirm browser fullscreen entry, Escape exit, app-button exit, restoration and canvas sizing in the updated Playwright workflow.
- Run the specified 3,225-component asset on representative hardware before asserting performance budgets.
- Keep source units, material properties, geometry semantics and simulation capability unknown unless provided by source or a validated authored profile.
- No production deployment or Vercel promotion was performed.

Implementation commits: [`c7ea042`](https://github.com/Ady5545/ADVIS-NCSC/commit/c7ea042), [`de42532`](https://github.com/Ady5545/ADVIS-NCSC/commit/de42532), [`5ed9198`](https://github.com/Ady5545/ADVIS-NCSC/commit/5ed9198), [`8d26964`](https://github.com/Ady5545/ADVIS-NCSC/commit/8d26964).
