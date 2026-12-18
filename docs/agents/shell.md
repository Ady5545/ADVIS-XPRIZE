# Startup and state

## Entry modes

The workstation's Molecular Atlas and Engineering Archive share `src/scientific/AcademicCatalog.tsx` and `academic.css` inside ViewModal. The catalog index labels the dialog. Select a row to update the plate and notes, or use its arrow to open the full workspace directly. Keep previews lazy and derive entries from ScientificCatalog. Check both with `npx playwright test e2e/spatial-os-shell.spec.ts -g "Molecular Library|Engineering catalog"`.

`index.html` mounts `src/main.tsx`. It resolves one mode, dynamically imports its root and signals `advis:ready` from Ready. For a stuck intro check the boot flag, event and failed chunks before changing animation timing. Use `entryHref` in `src/entry/modes.ts` to retain base path, unrelated params and hash. Mode changes load a new document.

| URL query | Loaded code under `src/` | Responsibility |
|---|---|---|
| absent or `?mode=welcome` | `entry/Welcome.tsx` | Public entrance to Home, Workstation and Junior |
| `?mode=home` | `learning-first/home/Home.tsx` | Separate learning landing page |
| `?mode=learn` | `learning-first/learn/Learn.tsx`, `BudgetPractice.tsx` | Light angle and shadow length, answer check and budgeting practice |
| `?mode=workstation` | `AdultAppEntry.tsx` → `App.tsx` | Spatial workspace and tools |
| `?junior=1` | `junior/JuniorApp.tsx` | Grade 1 solo and classroom activities |

The first junior value wins. A value of 1 overrides mode. With no mode, junior=0 opens Workstation. Unknown modes including mode=junior fall back to Workstation. Test `e2e/learning-first-entry.spec.ts`, `e2e/startup-intro.spec.ts` and the Learn keyboard and budget specs.

### Quark

`src/main.tsx` mounts `src/companion/QuarkCompanion.tsx` alongside the selected root in every mode except Junior. Check `src/companion/companion.css` and `e2e/advis-entry-navigation.spec.ts` for overlap with navigation. The Welcome illustration lives separately in `src/entry/Welcome.tsx`.

### Junior

Within `src/junior/`, `learning.mts` owns ten three-step lessons. Maths covers counting, comparison, matching, patterns, ordering, addition and subtraction. Story covers pictures, words and retelling. Start at `DiscoveryDeck.tsx`, then inspect `CountWatch.tsx`, `PairingHint.tsx`, `StoryOrder.tsx`, `Art.tsx` or `FinishSummary.tsx` for a step.

Solo uses `advanceProgress` and sanitized local storage under `advis.junior.progress.v1`. Replays retain completion. Classroom starts fresh and skips solo persistence. `ClassroomActivity.tsx` handles teacher prep, projection and fullscreen fallback. Preserve pagehide/pageshow handling so restored pages do not expose answers. Narration needs a local English voice. Keep adult wake recognition disabled on entry and return through `navigation.ts`. Run `npm run test:junior` and relevant `npx playwright test junior-` specs.

## Workstation

`AdultAppEntry.tsx` wraps the adult app with motion and tracking providers. `App.tsx` wraps `AppContent` in an error boundary and session molecule provider. Search within App for the specific state name.

| State | Meaning and consumers |
|---|---|
| `currentView` | Internal panel selection. Workstation home shows the Core and orbital navigation. Public Home is a different document. |
| `currentSpatialObject` | One ID, multiple IDs or null. `isSpatial` also accounts for active learning and molecule sessions. Closing a panel and clearing a model are separate operations. |
| `selectedComponentId`, `hiddenComponentIds`, `componentTransforms` | Selection, visibility and edits shared between cockpit, scene and commands. |
| `systemState`, `micEnabled`, `cvEnabled` | Assistant lifecycle, speech and camera controls. Check the relevant hook and permission errors. |
| `showLessonRunner`, `inspectingLessonModel`, `showInnovationLab` | Overlays that also affect workspace animation. |

### Navigation and panels

Use `src/navigation.ts` as the inventory. `menuItems` assigns tools to an orb or System. `directStarts` filters quick starts against the catalog. `src/WorkspaceHeader.tsx` shares the same directory across screen sizes. Home leaves the workstation, Dashboard returns to the Core and ADVIS Junior uses the existing handoff. All tools (Ctrl/Cmd+K) and System work without WebGL.

| Orb | Tools |
|---|---|
| Explore | Molecules, Engineering, Compare, Demonstrations |
| Learn | Lessons, Physics Explainers, Flow Explainer, Practice Index, Study to Visual |
| Create | CAD Reference Lab, Innovation Lab, Pattern Studio |
| Technology | Electronics Bench, Robot Templates |
| System menu | Gesture Control, Telemetry, Settings, About ADVIS |

`dashboardVisible` in App gates the header and orb scene. `focusedOrb` survives module visits. Back to Core or Escape clears it. App handles exact navigation commands and accepts Quark's cancelable `advis:workspace-action` event with `detail.id` on the dashboard. Use the same view and quick-start callbacks for new entry points.

In `src/orbit/`, `layout.ts` computes positions for both the HTML buttons in `OrbitDashboard.tsx` and the dedicated perspective camera in `OrbitScene.tsx`. Keep the spatial camera independent. Project the tilted orbit and its click targets together, and check the nearest pass above the dock. Button icons work before model load or on failure. Compact layouts and reduced motion keep the targets stationary. `orbModel.ts` loads Sculta exports under `public/models/solar/` and `moons/<view-id>.glb`, including `technology-orb.glb` for Technology. Follow [Dashboard rendering](spatial.md#dashboard-rendering) for the Sculta build and update `vite.config.ts` precaching for new main planets. Test the directory and orbs with `e2e/navigation.ts` helpers.

- App directly mounts `home`, `physics-explainers`, `flow-explainer`, `practice`, `pattern-studio`, `study`, `electronics-bench` and `robot-templates`. Keep `STANDALONE_VIEWS` aligned so ViewModal stays out of the way.
- `src/ViewModal.tsx` dispatches `molecules`, `engineering`, `cad-lab`, `innovation-lab`, `compare`, `demonstration`, `lessons`, `gestures`, `telemetry`, `settings` and `about`. Check both the body and title switches. The `junior` menu item leaves the document.
- For HUD, captions, panels or dock changes check App render conditions, `InputArea.tsx`, `src/index.css`, `src/advis-theme.css` and `src/advisMotion.css`. Verify an actual mount before editing similarly named standalone files such as `WeatherWidget.tsx`, `ChatPanel.tsx` or `SystemPanels.tsx`.

### Refresh and saves

`readWorkspaceNavigation` restores `history.state.advisWorkstationV1` on the same history entry. It accepts known non-Junior menu views, an optional validated orb ID and catalog IDs (arrays of 1–16). A fresh navigation can start empty. Explicit local saves under `advis-ncsc.workspace-transforms.v1` filter transforms by catalog component ID and exclude generated edits. Keep the in-memory workspace intact if storage fails. See [assistant history](assistant.md#backend), [workshop projects](spatial.md#cad) and [lesson progress](learning.md#learning-tools) before changing reset semantics.

Run `npx playwright test e2e/orb-navigation.spec.ts e2e/launchpad-layout.spec.ts e2e/workstation-navigation.spec.ts` for the orbit, keyboard, Quark, fallback and mobile checks. Use `e2e/spatial-os-shell.spec.ts` for module and spatial workflows.
