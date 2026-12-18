# Startup and state

## Entry modes

`index.html` mounts `src/main.tsx`. It resolves one mode, dynamically imports its root and signals `advis:ready` from Ready. For a stuck intro check the boot flag, event and failed chunks before changing animation timing. Use `entryHref` in `src/entry/modes.ts` to retain base path, unrelated params and hash. Mode changes load a new document. Learn’s ADVIS wordmark links back to public Home (`e2e/learn-home-navigation.spec.ts`).

| URL query | Loaded code under `src/` | Responsibility |
|---|---|---|
| absent or `?mode=welcome` | `entry/Welcome.tsx` | Public entrance to Home, Workstation and Junior |
| `?mode=home` | `learning-first/home/Home.tsx` | Separate learning landing page; Field Note 01 reports the selected sun angle and shadow length relative to the rod (`e2e/home-light-study.spec.ts`) |
| `?mode=learn` | `learning-first/learn/Learn.tsx`, `BudgetPractice.tsx` | Light angle and shadow length with an optional 45° reference, answer check and budgeting practice |
| `?mode=workstation` | `AdultAppEntry.tsx` → `App.tsx` | Spatial workspace and tools |
| `?junior=1` | `junior/JuniorApp.tsx` | Grade 1 solo and classroom activities |

The first junior value wins. A value of 1 overrides mode. With no mode, junior=0 opens Workstation. Unknown modes including mode=junior fall back to Workstation. Test `e2e/learning-first-entry.spec.ts`, `e2e/startup-intro.spec.ts` and the Learn keyboard and budget specs.

### Quark

`src/main.tsx` mounts `src/companion/QuarkCompanion.tsx` alongside the selected root in every mode except Junior. Check `src/companion/companion.css` and `e2e/advis-entry-navigation.spec.ts` for overlap with navigation. On Home, the nonmodal guide dismisses when focus leaves or a pointer lands outside; Escape and Close return focus to the launcher. Check `e2e/home-quark-disclosure.spec.ts` for keyboard and compact touch behavior. The Welcome observatory illustration lives separately in `src/entry/Welcome.tsx`; its scoped palette follows the adult ice-blue canvas, frosted white surfaces, ink text and deep cyan actions without changing Workstation CSS. Field Atlas puts the heading to the left of a decorative contour map, with staggered Workstation (+37°) and Junior (−37°) portals and Quark in a small upper-right inset. At less available width, including enlarged text, the portals are flat below Quark. The motion toggle pauses animation without changing that layout. The Welcome headline uses self-hosted Chakra Petch 700 (SIL OFL, license beside the asset) with a shallow static shadow. Other Welcome text retains the shared ADVIS sans stack; the Quark inset light sweep starts once First Light clears, and reduced motion removes it while retaining the static design. Pause settles unfinished entrance effects without replaying them on Resume. Check the Welcome portal geometry and native route links with `e2e/welcome-portal-tiles.spec.ts`.

### Junior

Within `src/junior/`, `learning.mts` owns ten three-step lessons. Maths covers counting, comparison, matching, patterns, ordering, addition and subtraction. Story covers pictures, words and retelling. Start at `DiscoveryDeck.tsx`, then inspect `CountWatch.tsx`, `PairingHint.tsx`, `StoryOrder.tsx`, `Art.tsx` or `FinishSummary.tsx` for a step.

Solo uses `advanceProgress` and sanitized local storage under `advis.junior.progress.v1`. Replays retain completion. Classroom starts fresh and skips solo persistence. `ClassroomActivity.tsx` handles teacher prep, projection and fullscreen fallback. Preserve pagehide/pageshow handling so restored pages do not expose answers. Narration needs a local English voice. Keep adult wake recognition disabled on entry and return through `navigation.ts`. Run `npm run test:junior` and relevant `npx playwright test junior-` specs.

## Workstation

`AdultAppEntry.tsx` wraps the adult app with motion and tracking providers. `App.tsx` wraps `AppContent` in an error boundary and session molecule provider. Search within App for the specific state name.

| State | Meaning and consumers |
|---|---|
| `currentView` | Internal panel selection. Workstation home shows the launchpad. Public Home is a different document. |
| `currentSpatialObject` | One ID, multiple IDs or null. `isSpatial` also accounts for active learning and molecule sessions. Closing a panel and clearing a model are separate operations. |
| `selectedComponentId`, `hiddenComponentIds`, `componentTransforms` | Selection, visibility and edits shared between cockpit, scene and commands. |
| `systemState`, `micEnabled`, `cvEnabled` | Assistant lifecycle, speech and camera controls. Check the relevant hook and permission errors. |
| `showLessonRunner`, `inspectingLessonModel`, `showInnovationLab` | Overlays that also affect workspace animation. |

### Navigation and panels

Use `menuItems` in `src/Sidebar.tsx` as the inventory. Check `MobileNav.tsx`, `ScientificLaunchpad.tsx`, `ScientificHUD.tsx` and the App command view mapping when adding destinations.

- App directly mounts `home`, `physics-explainers`, `flow-explainer`, `practice`, `pattern-studio`, `study`, `electronics-bench` and `robot-templates`. Keep `STANDALONE_VIEWS` aligned so ViewModal stays out of the way.
- `src/ViewModal.tsx` dispatches `molecules`, `engineering`, `cad-lab`, `innovation-lab`, `compare`, `demonstration`, `lessons`, `gestures`, `telemetry`, `settings` and `about`. Check both the body and title switches. The `junior` menu item leaves the document.
- For HUD, captions, panels or dock changes check App render conditions, `InputArea.tsx`, `src/index.css`, `src/advis-theme.css` and `src/advisMotion.css`. Verify an actual mount before editing similarly named standalone files such as `WeatherWidget.tsx`, `ChatPanel.tsx` or `SystemPanels.tsx`.

### Refresh and saves

`readWorkspaceNavigation` restores `history.state.advisWorkstationV1` on the same history entry. It accepts known non-Junior menu views and catalog IDs (arrays of 1–16). A fresh navigation can start empty. Explicit local saves under `advis-ncsc.workspace-transforms.v1` filter transforms by catalog component ID and exclude generated edits. Keep the in-memory workspace intact if storage fails. See [assistant history](assistant.md#backend), [workshop projects](spatial.md#cad) and [lesson progress](learning.md#learning-tools) before changing reset semantics.

Check `npx playwright test e2e/workstation-navigation.spec.ts e2e/spatial-os-shell.spec.ts` and `e2e/launchpad-layout.spec.ts` for layout changes.
