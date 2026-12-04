# ADVIS — Model Generator Refinement Programme

Created 2026-12-04. Baseline: `64905a9fce61d772b451a5a3f023038c7674db81` (main). Owner requested the plan and implementation. Companion: [existing visual fidelity and local intelligence plan](../plans/advis-visual-fidelity-and-local-intelligence.md); parent: [master roadmap](advis-master-upgrade-roadmap.md).

## Objective and requirements

A single ADVIS-native generation and editing pipeline for recognizable, interactive 3D objects: from natural-language request, known dimensions, user-provided specifications, licensed reference assets, or explicitly supported local inference. Prefer measured/reference geometry over plausible-looking invention. Preserve real part identity, inspection, isolation, explosion, source-immutable customization and all existing science/CAD paths. The base experience remains on-device; a hosted AI API is not required. Never silently substitute a generic object for a specific named product. Never infer certified internals or physical performance from appearance alone.

Current system: ModelBuilder -> ModelPlanner / canonical resolver -> GeometryGenerator -> LocalAssemblySpec / AdvancedGeometry / curated generators -> RenderIntegrityGuard + ModelFidelity -> ModelRegistry -> SpatialObjectEngine -> GeneratedModelEditor. Local templates support eleven (after this increment) or fewer category families; the set is finite. Exact manufacturer reconstruction and learned image/text-to-3D inference are not implemented.

Evidence at baseline: [CI 47318277962](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47318277962) passed local geometry, TypeScript, Vite production build and preceding contract checks; Chromium running at inspection. Recent THAR reconstruction requires actual visual comparison. Prior fullscreen failures remain separate. Do not cancel CI unnecessarily, skip assertions, or label structural checks visual accuracy.

Policy: deep overall roadmap, compact individual increments; dependency context, impact verification, no delegation. DevForge AutoForge, Gravitas, 3DForge and screenshot-driven UI as applicable. No project-wide rewrite, new large dependencies or production deployment without separate authorization. Source-only connector available in this session; execute fresh hosted tests and distinguish authored from executed tests.

## Architecture and delivery phases

### G0 — Baseline, benchmark and acceptance contract (P0)
- [ ] G0.1 Record exact main and live deployment, current checks, browser failures, device profiles; preserve a reproducible baseline.
- [ ] G0.2 Create representative benchmark fixture manifest: THAR ROXX (external shape only), headphones, furniture, ergonomic device, hollow vessel, engineered component, scientific model and unsupported product. Include provenance, intended dimensions, known/unknown structures, allowed errors and license.
- [ ] G0.3 Capture front/side/rear/top/isometric and exploded views using fixed cameras, consistent neutral lighting and render size; keep screenshots tied to commit. Collect generation time, triangle/draw-call counts and memory on representative hardware.
- Gate: reproducible benchmarks with clear reference provenance and separately recorded runtime/visual/scientific acceptance.

### G1 — Robust geometry foundation (P0, start here)
- [ ] G1.1 Correct curved sweep end caps by deriving them from the same sampled frames and perimeter vertices. Add inner wall and annular ends for hollow tubes. Reject invalid wall thickness and degenerate paths. Files: AdvancedGeometry.ts; test-local-assembly.mjs.
- [ ] G1.2 Add reusable triangle audit (finite attributes, index validity, non-degenerate faces, optional welded-edge closure/winding diagnostics). Distinguish zero-area triangles and seam duplicates from invalid geometry. For generated sweeps require a closed, consistently oriented welded edge graph. Self-intersection and fabrication suitability remain separate checks.
- [ ] G1.3 Require generated local assemblies to provide their own geometry, not unrelated registry fallback. Measure transformed vertices with shared AssemblyBounds, validate numeric transforms, release unregistered geometry on failure. Files: LocalAssemblySpec.ts, RenderIntegrityGuard.ts, ModelBuilder.ts.
- [ ] G1.4 Add validated fillets/bevels, variable-thickness shells, improved radial interpolation, exact plane/circular profile tools and robust boolean operations. Evaluate existing OCCT kernel before adding dependency; preserve parametric inputs. Verify real openings, no accidental overlap, normals and scale.
- Gate: valid representative geometry, bore ray tests, seam/edge/winding tests, transformed bounds tests, malformed-input rejection, no remote calls, fresh typecheck/build. Do not claim full mesh self-intersection/manifold verification on all legacy shapes.

### G2 — Intent and parametric assembly planning (P1)
- [ ] G2.1 Typed local intent grammar: distinguish create / edit / inspect / compare; support colors, materials, dimensions, units, counts and shape modifiers, explicitly reject ambiguous/unsupported combinations.
- [ ] G2.2 Versioned assembly feature schema with stable identifiers, reusable profiles, symmetry/patterns, component hierarchies, named mounting points, constraints, explicit source vs inferred values. No execution of arbitrary generated code.
- [ ] G2.3 Parametric constraint solver for dimensions and part relationships; preserve wall thickness, fit, fastening and alignment when feasible; surface conflicting constraints with actionable feedback.
- [ ] G2.4 Expand compositional design families rather than endless hardcoded exact products: housings, pipes/fittings, wheels, mechanical assemblies, consumer devices, furniture, architecture and organic educational models. Unknown named products remain unsupported until source available.
- Gate: deterministic builds for equivalent specs; unit/constraint fixtures; edits do not accidentally create a new model; no unsupported claims.

### G3 — Reference-first assets and provenance (P1)
- [ ] G3.1 Define manifest for stable asset ID, author/source URL, license, asset hash, units, orientation, bounds, version, component hierarchy, reference views, evidence grade.
- [ ] G3.2 Reuse existing CAD/GLTF ingestion; map exact identifiers to reviewed local assets, normalize transforms, preserve material groups and independent parts. Do not silently retrieve arbitrary web meshes or execute asset scripts.
- [ ] G3.3 Add reference image import and evidence annotation (calibrated side/front/rear views; known length; visible landmarks). Store user images locally and respect rights.
- [ ] G3.4 Reconstruct THAR exterior using licensed OEM-quality asset or multi-view measured outlines. Separate unknown internals from sourced evidence. Apply same reference workflow to headphones and other exact products.
- Gate: every exact named-product model has traceable source and license; measured envelope tolerance defined per fixture; direct visual review against correctly aligned references; no imaginary internals.

### G4 — Surface reconstruction and geometry refinement (P1)
- [ ] G4.1 Multi-view silhouettes and landmark coordinates; camera/scale calibration; robust contour extraction; permit manual correction.
- [ ] G4.2 Generate closed surface patches using sections, curves, lofts/sweeps or reviewed reconstruction backend; validate silhouette projections and dimensions; keep separate parts and seams.
- [ ] G4.3 Refinement loop: compare projected masks/landmarks against references, adjust bounded parameters, record before/after per-view metrics. Independent review of appearance, not just a numeric score.
- [ ] G4.4 Mesh cleanup, seam/weld diagnostics, remeshing/decimation and normal/UV handling; never destroy part IDs or original source.
- Gate: measured improvement versus baseline, fixture-specific thresholds declared before evaluation; correct silhouette and fit; no claim of hidden geometry recovery.

### G5 — General local AI generation (P2, architectural gate)
- [ ] G5.1 Research current locally runnable text-to-3D, image-to-3D and multi-view reconstruction candidates; verify model license, weights size, hardware/runtime support, output representation and commercial rights from primary sources.
- [ ] G5.2 Run a bounded offline feasibility benchmark on target hardware; decide browser WebGPU/WASM vs opt-in local companion; no forced large downloads or hosted inference. Establish fallback and user consent for device resource use.
- [ ] G5.3 Build a versioned typed inference adapter returning meshes, confidence, provenance, timings and failure reason; untrusted outputs pass validation and resource limits before registry.
- [ ] G5.4 Separate visible object segmentation, inferred part hypotheses, and verified source parts. Provide correction workflow; do not present generated segmentation as confirmed teardown.
- Gate: real local inference demo, reproducible evaluation, bounded memory/cancellation, safe import, and explicit uncertainty; no claim of universal or perfect generation.

### G6 — Materials and presentation (P2)
- [ ] G6.1 PBR presets for painted metal, plastic, wood, ceramic, rubber, glass and fabric; texture slots and material identity, physically plausible roughness/metalness.
- [ ] G6.2 UVs, curated texture references/license, optional local procedural texture generation; avoid leaking user images. Preserve component material editing and color override.
- [ ] G6.3 Consistent inspection lighting and camera views, selectable solid/wireframe/X-ray, no gratuitous effects; compare real screenshots against references.
- Gate: review visual quality in actual Chromium at five viewport sizes; budgets measured; no inaccessible controls.

### G7 — Full model authoring and project persistence (P2)
- [ ] G7.1 Extend current edit overlay to stable model/part identity, add/remove/duplicate/reorder parts, rename/group, visibility and versioned undo/redo; source remains immutable.
- [ ] G7.2 Feature-level geometry edits (profile, wall, fillet, hole, joint); transactional rebuild and selection preservation; block invalid constraints.
- [ ] G7.3 Save/load versioned local assemblies, project history, geometry references and validated migrations; no cross-project edit leakage.
- [ ] G7.4 Export GLB/OBJ/STL with actual transforms, materials and unit metadata where supported; round-trip tests; no claim of engineering STEP or fabrication unless separately validated.
- Gate: save/load and import/export round trip, reversible edit tests, model-specific provenance after changes, mobile/keyboard usability.

### G8 — Semantic interaction and digital twins (P2)
- [ ] G8.1 Preserve part trees, verified relationships and user-defined joints; explosion based on meaningful subassemblies and collision-aware paths where validated.
- [ ] G8.2 Add named part commands, bounded dimension/material edits, placement snapping, measurement and reversible command preview.
- [ ] G8.3 Connect existing tutor/voice/gesture flows using validated typed actions; retain visible mouse/keyboard equivalents; low confidence no action.
- Gate: no workspace reset after tracking loss, safe undo, no invented mechanical connections or simulation results.

### G9 — Performance, reliability and offline operation (P1, cross-cutting)
- [ ] G9.1 Mesh/triangle/material budgets and generation cancellation; move expensive CPU generation to worker where measured beneficial; bounded queues and fail-safe errors.
- [ ] G9.2 Model registry lifecycle, source-specific geometry lookup, memory reclamation and LOD/instancing where semantics preserved; stress repeated generation and editing.
- [ ] G9.3 Cache verified assets with version/hash, local-only inference path and explicit optional download controls. No hidden network generation dependency.
- Gate: profile on budget and mid-range devices; record peak memory, frame-time and generation latency; offline contracts pass; no loss of existing behavior.

### G10 — Quality gates and integration (P0)
- [ ] G10.1 Automated matrix: primitive/advanced mesh, named assets, metric prompts, unsupported queries, edit/history, export, security, deterministic outputs and malformed data.
- [ ] G10.2 Real Chromium and manual browser screenshot comparison of every benchmark; include native/fallback fullscreen regression as a release dependency.
- [ ] G10.3 Independent scientific/reference review and regression checks; maintain evidence ledger, docs, known limitations.
- [ ] G10.4 Release only after explicit authorization and verified account/project; confirm exact deployed commit and production browser smoke checks.
- Gate: fresh targeted tests + typecheck + build + relevant full browser evidence, visual acceptance, production separately authorized.

## Test protocol and execution ledger

Use `node scripts/test-local-assembly.mjs`, `node scripts/test-thar-roxx-assembly.mjs`, existing headphone assembly tests, `npx tsc --noEmit --pretty false`, `npm run build`, and targeted Playwright before full suite. Test geometry using numerical vertices and ray intersections, not just component counts. A source commit is not a passing test. Do not promote approximate/illustrative models to verified based on structural metrics. Record source SHA, checks and gaps for every increment.

| Package | State | Evidence / next action |
|---|---|---|
| G0.1 | Partial | Baseline 64905a9; hosted geometry, TS, Vite passed, browser not yet completed at inspection. |
| G1.1–G1.3 | Implemented, unverified | Same commit as this plan: shared-frame solid/hollow sweep, triangle audit and owned-geometry guard with transformed bounds; tests authored. Fresh CI required. |
| G2.4 | Started | Add straight hollow pipe and elbow pipe local designs to exercise reusable operator. |
| G1.4, G2–G10 | Open | Follow dependency order. G9 cross-cutting; research and benchmark G5 before selecting an inference runtime. |

Ruling: commit the plan and the first bounded geometry increment atomically to avoid an extra main-branch push cancelling CI. No source assets, renderer screenshots or device profiling were actually inspected in this increment. No Vercel deployment requested.
