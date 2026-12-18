# Spatial workspace

## Interaction

Follow the live input path in `src/` in this order.

1. `AdultAppEntry.tsx` supplies `TrackingProvider`. `MediaPipeAdapter.tsx` takes the camera enable flag and publishes normalized hands. `useHandTracking.ts` consumes hand state and `gestureUtils.ts` to interpret movement. Check permissions, local MediaPipe assets and tracking state before tuning thresholds.
2. `App.tsx` supplies hand data and `isSpatial` to `GestureProvider`. The Canvas mounts `GestureFrameUpdater`. The live `useGestureEngine` import comes from `GestureContext.tsx`. Start with `DEFAULT_GESTURE_TUNING` and `applyNonLinearCurve` there. Check App separately for discrete open-palm, clap and swipe handling.
3. Follow `CameraRig`, `HologramCore`, `HolographicCursor` and `SpatialObjectEngine` for visible effects. Camera presets and world-space focus also arrive through `advis-camera-preset` and `advis-focus-world-point`. Check coordinate space before changing sensitivity. Keep frame updates in refs and retain damping.
   On the dashboard, `HologramCore.tsx` draws the heart and signal network from `src/orbit/coreSignal.ts` first. A continuous blue sphere (`src/orbit/corePlanet.ts`, render order 4) masks those layers except at a tilted cutaway. The width follows the 4.8-second breath, increases when listening, contracts while thinking, searching or analyzing, and responds to speech. Reduced motion freezes rotation, field lines and breathing and switches the opening directly between states. Other views retain the original signal network without the globe. Check `e2e/ice-blue-workstation.spec.ts` for rendered color coverage. The 18 navigation models use their exported glTF materials and the separate lights in `src/orbit/OrbitScene.tsx`.
4. For scripted motion start at `src/theatre/TheatrePresentationController.ts` and the molecule, V12 and orb bridges. Check cancellation on context change. For unexpected pauses inspect `animateWorkspace` and `WorkspaceAnimation` in App before changing frame timing.

### Dashboard rendering

`App.handleSendMessage` passes accepted dashboard text and final speech commands to `src/orbit/guidance.ts` after explicit navigation. Its local rules suggest one moon, its family when several matches share a parent, or nothing. Suggestions expire after five seconds and yield to manual input. They never open a tool or change keyboard focus. `OrbitDashboard` projects the two SVG segments using the same poses as the buttons and reuses `MoonPreview`. `OrbitScene` holds orbital drift and drives the shared `coreLight.w` lighting adjustment on both detail levels. Paused and reduced-motion views omit the trace and enlargement. Check with `e2e/orbital-guidance.spec.ts`.

The dashboard drafting field in `Background.tsx` shares the upper-left light direction of `OrbitScene.tsx`. The existing pose pass projects decorative shadows behind the canvas. The two model detail levels share a view-space `coreLight` vector for cool reflected light and distance shading. Orthographic transition portraits bypass this effect. Keep the environment pointer-transparent and free of independent animation loops. Check projection, focus and forced colors with the `dashboard environment` test in `e2e/ice-blue-workstation.spec.ts`.

`src/orbit/CoreFeedback.tsx` presents the dashboard's assistant state through the existing dock chip and the Core's cutaway. Microphone failures and commands without a usable offline fallback show an error for four seconds. New activity clears this display without touching recognition or the underlying assistant state. The dock retains detailed microphone guidance. Reduced motion uses fixed inclinations and openings, with on-demand updates for state changes. Run `npx playwright test e2e/core-behavior.spec.ts` for simulated voice, command failures and rendered state comparisons.

Adaptive layout in `src/orbit/layout.ts` reserves each moon track's projected extent for planet captions. Narrow, short, touch and constrained near-square windows use stationary families. Their displayed angle is zero while the animation clock retains the desktop angle. Keep button, WebGL and Core transfer projections aligned. Run `npx playwright test e2e/home-moons.spec.ts e2e/moon-previews.spec.ts --workers=1` for orbital clearance, resize, preview placement and pause checks.

Each moon's `description` in `src/navigation.ts` supplies its accessible description, dashboard preview and touch directory copy. `src/orbit/MoonPreview.tsx` chooses a side on display and resize, then follows the existing native button transform. Hover waits 260 ms and keyboard focus is immediate. Escape dismisses the preview before backing out of a planet. On touch, use All tools for descriptions, with the focused family first. Tapping a moon still opens it directly. Check `e2e/moon-previews.spec.ts`.

`src/orbit/dashboardEntrance.ts` observes First Light's natural `data-exit` once on workstation mount. The dashboard Core starts at the SVG nucleus, then `layout.ts` staggers each family on its live orbit. Buttons and WebGL use the same poses. The full reveal takes 1500 ms, internal navigation uses 800 ms from `advis:ready`, and compact layouts use 700 ms. Skip, reduced motion, fallback graphics and restored spatial views bypass it. Input ends the reveal without swallowing the action. Keep the intro timer and readiness logic independent. Check with `npx playwright test e2e/dashboard-entrance.spec.ts e2e/startup-intro.spec.ts`.

Planet focus uses a reversible 800 ms clock in `OrbitScene.tsx`. The filaments in `CoreTransfer.tsx` reach the planet before `focusProgress` brings its family forward. WebGL models and native buttons share the eased positions.

Opening a moon captures its detailed landmark once with the existing renderer (`moonPortrait.ts`). `WorkspaceTransition.tsx` keeps the portrait across dashboard unmount and uses `WorkspaceMotif.tsx` for the three diagram layers. Navigation starts immediately. The overlay ignores pointer events and is hidden from assistive technology. Returning measures the restored button again. Reduced motion and WebGL fallback bypass both transfers. Run `npx playwright test e2e/workspace-transition.spec.ts e2e/home-moons.spec.ts --workers=1` for launch and return coverage.

The Sculta build embeds a single-mesh overview in the second scene of each moon GLB. Rebuild these with `node assets/sculta/build-worlds.mjs --moons` using the regular Sculta build dependencies. The default scene retains the detailed animated landmarks.

The workstation overview shows all four planets and their fourteen tool moons. A planet opens its family. A moon opens the tool directly and receives focus again on return. Keep the accessible tool names available even when the visual captions are hidden. On compact screens and under reduced motion the orbital positions are stationary. Use `npx playwright test e2e/home-moons.spec.ts --workers=1` to check hit targets, direct opening, return focus and orbit pause/resume. Also check `e2e/launchpad-layout.spec.ts` for the expanded families, Escape and idle rendering.

When a moon menu finishes zooming and hand tracking is off, `WorkspaceAnimation` stops requesting frames. Returning to the Core, resizing, hover/focus (`motion.wake`) and loading models wake the canvas. Pausing the orbit alone keeps the Core breathing. `Background.tsx` paints its grid and gradients on resize and error state changes, switching to a quieter drafting grid without animated lights when `dashboard` is active outside error state.

`OrbitScene.tsx` keeps visited models until unmount. `finishWorld` in `src/orbit/orbModel.ts` uses the same linear lighting as the small moons (`worldFinish` in `orbOverview.ts`). The terrain picks up the family pigment (blue, jade, copper or violet) while landmark materials retain their original colors. The subject text and family tracks echo those pigments. Meanwhile, `OrbitDashboard.tsx` and `orbit.css` draw a single faint `.orb-path` ellipse, unboxed `.orb-caption` labels (underlined on hover/`:focus-visible`) with a wide-desktop-only `.orb-subject` descriptor line on unfocused planets (`aria-label` unchanged, `aria-description` set), and a `:focus-visible` outline on `.orb-target`. All 18 worlds in `assets/sculta/worlds.mjs` export named landmark meshes separately from batched static scenery so `src/orbit/worldMotion.ts` (`worldMotion`) can mount them on `THREE.Group` pivots (or drive emissive LEDs on `electronics-bench`) without geometry updates or extra RAF loops. Keep every mechanism node name in `worlds.mjs` in sync with `worldMotion.ts`. The four planets loop while orbiting (1.65x speed when hovered or keyboard-focused). Moons play a single 2.4s demo on entry and replay once on pointer hover or `:focus-visible` focus, then settle so frames stop. Under reduced motion or when hidden, `worldMotion` resets mechanisms to their rest pose. `orbModel.ts` disposes geometries, materials and both color and normal textures in `disposeOrb`. The settled and resting moon tests in `e2e/launchpad-layout.spec.ts` check WebGL submissions, hover/keyboard replay, return to motion and repeat model requests.

Edit `assets/sculta/worlds.mjs` for the Sculta-Pipe geometry and `surfaces.mjs` for the seeded terrain, which bakes JPEG base-color and tangent-space normal maps. The generated `.sculta` files hold the construction geometry before surface displacement, texture baking and batching. Rebuild all 18 sources and GLBs from the repo root with Node 22.12+ and the project dependencies installed. Install the following build-only packages in an isolated directory if needed.

```powershell
$build = Join-Path $env:TEMP 'advis-world-tools'
npm install --prefix $build sculta-3d@0.4.7 @gltf-transform/core@4.5.1 @napi-rs/canvas@1.2.1 simplex-noise@4.0.3 gltf-validator@2.0.0-dev.3.10 three-mesh-bvh@0.8.3
$env:NODE_PATH = Join-Path $build 'node_modules'
node assets/sculta/build-worlds.mjs
npx playwright test e2e/orb-navigation.spec.ts e2e/launchpad-layout.spec.ts -g "four planets|settled moons|resting moon"
```

The build validates each GLB before writing. Check `/assets/sculta/orbs.html` (`orbs.js`) on the dev server for the interactive single-canvas preview gallery (family tabs and Pause/Play) and `/?mode=workstation` for actual navigation scale.

### Manual regression

Open a model, select a part, move and release, briefly obscure the hand, then return. Expect a stable view, preserved selection and no jump or unintended command. Repeat with camera disabled and pointer controls. Test reduced motion and leaving a presentation. These checks need real input beyond shell tests.

## Models

For anatomy, `src/AdultAppEntry.tsx` imports `src/AutonomousModelEngine/precision/bootstrap.ts` for its registration side effect. Heart, brain, lungs, eye and skeleton geometry builders run lazily. Keep registration intact when splitting bundles. Check the same ID from chat, catalog and comparison.

| Change | Trace under `src/` |
|---|---|
| Catalog or search | `SpatialLibrary.ts` (`SPATIAL_LIBRARY`) → `scientific/ScientificCatalog.ts` → `ViewModal.tsx`. Check availability, aliases and the server resolver for spoken names. |
| Geometry | Find the object ID in `SpatialObjectEngine.tsx`. Follow the actual branch into `generators/`, `cad/CadAssetRenderer.tsx`, generated `ModelRegistry` or `scientific/ScientificModelRegistry.ts` → `ScientificSystemScene.tsx` → `HierarchicalComponentRenderer.tsx`. |
| Selection, visibility, transforms, cutaway or explosion | `EngineeringReferenceCockpit.tsx`, App handlers and `models/assemblies/ComponentHierarchy.ts` plus `ExplosionMath.ts`. Preserve component IDs across meshes, hierarchy, lesson targets and saved edits. Check framing in `autoFitViewport.ts`. |
| Simulation and audio | `scientific/ScientificStore.ts`, `SimulationEngine.ts`, `EngineKinematicsBus.ts`, `components/v8/V8EngineController.tsx` and `components/v12/V12EngineController.tsx`. Trace RPM and crank angle through the relevant kinematics, diagrams and audio. Test pause, scrub and resume. |
| Compare or present | `ScientificComparator.tsx` and `DemonstrationMode.tsx` via ViewModal. Imported CAD comparison has its own path below. |
| Generated assemblies | `AutonomousModelEngine/ModelBuilder.ts` → canonical resolution, planning, geometry, validators, fidelity/provenance and registry. Check `LocalAssemblySpec.ts`, `LocalDesignRecipes.ts`, `GeneratedModelEdits.ts` and `GeneratedModelEditor.tsx` for edits. Preserve the distinction between inferred geometry and measured assets. |

For a new model, verify catalog visibility, renderer dispatch, part selection, fitting, hidden parents, explosion and reset. Check capability declarations in `src/models/ModelCapabilityMatrix.ts` against actual controls. Run `npm run validate:catalog`, `npm run validate:science`, `npm run validate:capabilities` and relevant `npm run test:explosion`, `npm run test:simulation` or `npm run test:kinematics`.

## CAD

Under `src/cad/`, `CADLab.tsx` owns import and comparison. Trace `createCadImportGate` in `CadImportLifecycle.ts` and `importCadFile` in `CadKernelService.ts`. STEP/STP/BREP use kernel tessellation. Check `General3DImportService.ts` for other formats. Preserve units, provenance and fidelity in `CadTypes.ts`, `GeometryFidelity.ts` and `CadCertification.ts`. Discard stale completions after closing or replacing a file.

- Inspect `CadModelCanvas.tsx`, `CadMeasurement.ts` and `CadExplosionMath.ts` for picking and spatial tools. Check comparison in `CadModelComparison.ts` and virtual experiments in `CadVirtualExperimentPanel.tsx`. For assistant context follow [command flow](assistant.md#command-flow).
- Innovation Lab launches `ParametricInnovationLab.tsx`. The engineering cockpit also mounts `src/workshop/InnovationWorkshop.tsx` for workshop projects. `WorkshopStore.ts` uses `advis-ncsc.workshop-projects.v1`. Keep project serialization separate from catalog transform saves.
- Run `npm run test:study-project`, `npm run test:workshop`, `npm run test:explosion` as applicable and `npx playwright test e2e/cad-spatial-workspace.spec.ts`.
