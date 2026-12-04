# ADVIS visual fidelity and on-device intelligence

Date 2026-12-04 · Baseline `31c548c` · Companion to the master upgrade roadmap

## Product goal

A learner can ask for an object, open a convincing model, peel away its systems or housings, select one part, and zoom close enough to understand how it fits and works. ADVIS interprets commands and builds supported assemblies on the device. Visual credibility, depth of inspection and responsive controls carry the prototype. Keep calculation labels and scientific provenance accurate at the level needed to understand what is on screen.

The supplied recording shows an atlas with a searchable parts view and individual pieces, and a V8 with animated internals synchronized with diagrams. The anatomy still shows a second exploration mode in which entire systems separate. The airplane still shows a whole-aircraft hierarchy that can also break down at subsystem level. Use those interactions and the visible depth of the parts as acceptance references. Use original or appropriately licensed asset files for the shipped geometry.

## What ADVIS already has

- `HumanAnatomyModel.ts` and `HumanAnatomyLayers.ts` supply a selectable procedural atlas. Replace visible forms incrementally behind stable anatomy IDs and keep the teaching content attached.
- `SpatialObjectEngine.tsx`, the scientific registry and CAD Lab already render assemblies and support inspection. Extend those paths for detailed models and reuse their existing controls.
- `ModelBuilder`, `ModelPlanner` and the geometry generators already construct models locally. Existing headphone internals were described in text but absent from the three-piece geometry.
- `App.tsx` currently routes some commands locally and also has a hosted chat path. KnowledgeEngine.js has network retrieval. Local-only must become a property of the default runtime, with explicit boundaries and offline browser tests.

## Implementation sequence

| Phase | Build | Acceptance |
|---|---|---|
| 0. First local assembly | Enhance the existing headphone generator with a separate headband pad, pivots, hollow rear shells, cushions, electronics, baffles, coils, magnets, driver diaphragms and acoustic screens. Route headphone build commands past generic chemistry matching. Ask which object the user means for the ambiguous example name. | Generate the model with blocked network. Confirm independent geometry and picking for both drivers. Explode both cups, isolate a coil and reassemble. Record a full silhouette and two close-ups. |
| 1. Visual assembly contract | Define manifest fields for persistent part ID, parent/system, authored origin, local bounds, material, source, LOD variants and explode direction/stage. Use existing component metadata and asset loader. Add selection outline, hierarchy search, focus, hide, isolate, restore, system explosion and section plane. | Stable selection across LOD changes and explode/reassemble. A nested child can be found through search and clicked in the viewport. Reset recovers the original transforms. |
| 2. Inspection camera and lighting | Use bounds-relative fit, focus pivot on selected component, adaptive near/far clipping and a camera speed proportional to distance. Provide explicit orbit, zoom, section and reset controls. Create a studio lighting preset with lighting and materials that reveal shape at close and wide views. | Inspect a small part from a whole-body or whole-aircraft view with no visible near-plane cutting through the selected part. Keyboard, mouse and touch all support the path. |
| 3. Anatomy flagship | Source or commission a licensed, registered full-body atlas. Begin with skeleton and thorax. Add musculature, organs, vessels and nerves in that order once registration is proven. Assign structure names, laterality and system IDs. Deliver intact, exploded-by-system and exploded-within-region views. | Whole-body to rib, muscle or vessel in three deliberate actions. Isolate paired left/right structures separately. Verify overlap, seams, naming, material appearance and mesh credit with an anatomy reviewer. Start with one complete thorax before expanding. |
| 4. Aircraft and V8 flagships | Build an educational airliner with fuselage frames, wing spars and ribs, cabin, landing gear and an independently explodable turbofan. Refine V8 surfaces, valves, fasteners and cutaways and synchronize visible motion to the existing crank-angle state. | Airliner separates first by subsystem, then by real visible parts. V8 overview, exploded pose and valve close-up remain readable and consistent. Geometry and motion are judged independently from prototype telemetry. |
| 5. On-device command brain | Route all typed commands through the local resolver first. Index aliases, local notes, models, hierarchies and part labels. Parse model, part and desired action into typed commands. Dispatch deterministic actions before introducing an optional downloaded on-device interpreter for paraphrases. Restrict its output to validated actions and local evidence. | With all outbound service routes blocked, run show, select, isolate, section, explode, zoom, reset and explain on at least three model families. Cancel stale requests and keep ambiguous commands inert until clarified. |
| 6. Local geometry expansion | Resolve an exact asset when its identity and source are known. Use authored category templates for missing objects and constrain composition by attachment points, dimensions, symmetry and part relationships. Save editable variants with separate source and modification history. Import user-supplied CAD/references offline to close product-specific gaps. | A JBL request resolves to the correct product/variant when in a sourced pack, or gives an explicit category option when unknown. A generated model has inspectable interiors and is reproducible from its template, parameters and version. |
| 7. Offline runtime migration | Move tutor retrieval to bundled/indexed knowledge packs. Replace the live chat dependency, remote lookups and history sync in the default flow with local providers. Bundle or explicitly install packs in advance. Gate speech recognition on local support and keep typed commands available. Surface install/storage status and purge controls. | Fresh install followed by airplane mode supports model construction, anatomy browsing, typed commands, local explanations, saving and reopening. Browser traces show zero calls to hosted AI, external search, speech recognition or account services during offline operation. |
| 8. Scale and release | Stream by region, part and detail level. Batch repeated fasteners when helpful and keep part IDs available to picking. Make high detail available on demand, release discarded GPU resources, and recover from context loss without losing the project. Carry the prior audit fixes through release checks. | Record cold and warm time-to-model, orbit response, frame times, GPU memory where available and repeated open/close on reference laptop and phone. Compare against the same asset revisions and capture wide, exploded and isolated close-up views. |

## Fidelity tiers and user feedback

| Model source | What the workspace can say |
|---|---|
| Licensed reference geometry | Exact variant only where the manifest identifies it and the source covers the relevant geometry. Label unavailable internals separately. |
| Reconstructed from references | List known reference views and identify inferred parts or dimensions. |
| Local procedural assembly | Describe the category and modeled systems. Preserve the requested name separately from the assembly title. |
| Unknown category or missing essential references | Ask a short clarifying question, offer a supported category or open an imported asset. |

A product name alone supplies no reliable internal geometry. Deep zoom exposes the finest detail in the loaded source, with inspection camera limits adapted to the selected object. Offer higher-resolution assets and mesh variants where the current source is visibly exhausted.

## Verification and order of delivery

Start with the headphone geometry and local routing. Next ship the shared camera and assembly tools against the headphone and atlas thorax. Then finish the full atlas and the airliner, and widen the local command set while migrating away from the hosted path. Every model release needs fixed wide/close-up screenshots, stable IDs, an import or generation test, a selection/explosion browser test and a source review. Close the earlier CAD fullscreen, simulation-state, chemistry display and cache issues as bounded reliability items alongside the visual program. Treat scientific displays without validated measurements as illustrative.

## Named vehicle prototype

`Show me Thar Roxx` selects a dedicated locally generated vehicle. The model uses AX7L nominal dimensions and wheel proportions and includes independently inspectable bodywork, cabin, lighting, wheels and illustrative engine-bay parts. The source references support exterior dimensions and design cues. Manufacturer CAD and teardown geometry remain necessary for exact surfaces, materials and internal details.

- [Mahindra brochure and dimensions](https://auto.mahindra.com/on/demandware.static/-/Sites-amc-Library/default/dwe05c971f/thar-roxx/THAR-ROXX-Brochure-for-web.pdf#page=22)
- [Mahindra release and exterior design description](https://www.mahindra.com/sites/default/files/2024-08/SEIntimationUpdatedPressReleaseThar5Door15thAugust2024.pdf#page=4)

## Building an arbitrary assembly locally

Use the command dock with a name and part definition. Coordinates are in model units and rotation is in degrees. Each part has a stable ID and can be selected individually. Set an explicit explode offset to control how the part separates.

```text
build assembly {"name":"Inspection fixture","parts":[{"id":"base","name":"Base plate","shape":"rounded-box","size":[3,0.2,2],"color":"#768391"},{"id":"pin","name":"Locating pin","shape":"cylinder","size":[0.25,1,0.25],"position":[0,0.6,0],"explode":[0,1,0]}]}
```

Supported primitive shapes are box, rounded-box, cylinder, sphere, cone and torus. Import authored meshes or CAD through CAD Reference Lab for complex curvature, scans, or exact source geometry. For a name without a local reference or applicable template, ADVIS reports that the reference is missing instead of constructing unrelated geometry. Model construction runs locally, including unsupported-command handling.

## 2026-12-04 — THAR ROXX exterior reconstruction revision

Owner supplied a screenshot of the generated model and a vehicle reference and reported a substantial appearance mismatch. Structural part counts did not establish visual fidelity. Replace disconnected panels with metre-based silhouette profiles and closed cross-section lofts; use actual split six-slot grille apertures, separate round projector/DRL and fog-light geometry, angular wheel openings, five-door shell with pillars and beltline, separate angular wheel spokes and preserved inspection IDs. Maintain the nominal published envelope; internal shapes and unsourced cross-sections remain illustrative. References: [Mahindra launch exterior design](https://www.mahindra.com/news-room/press-release/en/mahindra-launches-the-suv-thar-roxx), [Autocar front/rear design details](https://www.autocarindia.com/stories/mahindra-thar-roxx-in-pictures-1353).

The shared fidelity check now treats component/vertex counts as structural checks only, never proof of engineering specification or product likeness. Preserve an explicit accuracy disclosure and verify model envelope, actual wheel clearance and grille openings with geometric ray intersections. Capture assembled and exploded browser screenshots for direct review; acceptance still requires comparing the rendered model against the supplied reference. Local generation and part selection remain intact. No exact OEM mesh or internal accuracy is claimed. Next: reference-aligned front/side/rear silhouettes, registered mesh packs with source/licensing and measured silhouette deviation; no invented fidelity percentage.

## Reusable local model generator — first geometry compiler increment

Policy: bounded extension of the existing generation pipeline; preserve the canonical resolver, chemistry and current spatial controls. Do not replace the entire architecture or require an external inference API.

Implemented: four bounded mesh operators (revolution profiles including hollow shells, perforated polygon extrusions, capped curved tube sweeps, elliptical section lofts), explicit material properties, per-part categories, exact requested local bounds, finite vertex/normal checks, and a 500,000-vertex aggregate budget. Authored local recipes for mugs, vases, lamps, stools and bookcases exercise the same validated compiler used by user-defined assemblies. Example commands: `build a blue ceramic mug`, `generate a table lamp`, `show me a flower vase`, `create a wooden stool`, `make a bookcase`. These designs are illustrative and independent of any brand or measured reference. Do not assert nonexistent mechanical connections between consecutive custom parts. THAR ROXX default paint matches the supplied light exterior reference. 

For arbitrary objects, use the existing `build assembly` command with `shape: "lathe"` and a radial `profile`; `shape: "extrude"` with a simple `outline` and optional nonoverlapping `holes`; `shape: "sweep"` with a 3D `path` and positive `radius`; or `shape: "loft"` with increasing `sections` of `{y,rx,rz}`. Every part still provides `id`, `name`, `size`, optional `position`, `rotation`, `explode`, `color`, `category`, and `finish` coefficients between 0 and 1. Shapes are centered and scaled to their local size before assembly transforms. Profiles are bounded; invalid or intersecting polygon boundaries are rejected. A general-purpose on-device learned text/image-to-3D model is NOT yet integrated; unknown exact products still require appropriate source assets or explicit geometry. Do not infer hidden internals from a single photograph. 

Verification: previous THAR ROXX geometry contract and TypeScript/build passed in run 47313708282; browser visual review pending. New regression checks target real openings, hollow geometry, finite normals, bounds, five offline design commands and malformed input. Capture assembled screenshots of new examples via hosted Chromium. Fresh full CI and reference-based screenshot inspection remain required.

## Generated-model customization increment — 2026-12-04

Planning policy: compact / dependency / impact / no delegation. Scope: generated assemblies with model-owned BufferGeometry for every part; canonical scientific and imported CAD models retain their existing tools. Decision: use a model-scoped immutable edit overlay rather than modifying source meshes or trying to overwrite baked vertex colors. Each edit can be undone/redone; assembly X/Y/Z sizes measure transformed vertex bounds before camera/explosion, and individual part dimensions are local bounds before assembly scaling. Support absolute dimensions, proportional sizing, part translation and Euler rotation, per-part or whole-model recolor and PBR roughness/metalness/clearcoat, and reset. `Edit model` is available in the spatial HUD; typed local commands include `paint model red`, `paint selected part #00aaff`, `set model width to 5`, `set selected part height to 2`, `undo model edit`, and `reset model edits`. THAR uses metres; other assemblies use model units. These are reversible visual design edits, not OEM-certified dimensions or recalculated physical simulations. Session-only; persistent export, adding/removing parts, topology editing and constraints remain future work. Do not claim the editor visually verified until actual screenshots have been inspected. Tests cover transformed bounds, scoped color/finish, source immutability, undo/redo, reset, invalid inputs, and desktop/mobile UI interaction.
