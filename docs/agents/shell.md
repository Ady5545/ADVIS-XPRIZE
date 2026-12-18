# Startup and state

## Entry modes

`index.html` mounts `src/main.tsx`. It resolves one mode, dynamically imports its root and signals `advis:ready` from Ready. For a stuck intro check the boot flag, event and failed chunks before changing animation timing. Use `entryHref` in `src/entry/modes.ts` to retain base path, unrelated params and hash. Mode changes load a new document. Learn’s ADVIS wordmark links back to public Home (`e2e/learn-home-navigation.spec.ts`).

| URL query | Loaded code under `src/` | Responsibility |
|---|---|---|
| absent or `?mode=welcome` | `entry/Welcome.tsx` | Public entrance to Home, Workstation and Junior |
| `?mode=home` | `learning-first/home/Home.tsx` | Separate learning landing page; Field Note 01 reports the selected sun angle and shadow length relative to the rod (`e2e/home-light-study.spec.ts`) |
| `?mode=learn` | `learning-first/learn/Learn.tsx`, `BudgetPractice.tsx` | Light angle and shadow length with an optional 45° reference, answer check and budgeting practice |
| `?mode=workstation` | `AdultAppEntry.tsx` → `App.tsx` | Spatial workspace and tools |
| `?junior=1` | `junior/JuniorApp.tsx` | Classes 1–5 solo and classroom pilot |

The first junior value wins. A value of 1 overrides mode. With no mode, junior=0 opens Workstation. Unknown modes including mode=junior fall back to Workstation. Test `e2e/learning-first-entry.spec.ts`, `e2e/startup-intro.spec.ts` and the Learn keyboard and budget specs.

### Quark

The Workstation mounts one `WorkstationQuark` from `App.tsx`, including during spatial inspection. `QuarkSurface.tsx` moves its stable portal into the foreground dialog so the composer remains available and retains drafts and attachments. `navigationIntent.ts` uses the shared inventory in `src/navigation.ts` and available models from `SPATIAL_LIBRARY`. The launcher stays at the bottom right across model and tool changes. Hover triggers one articulated wave unless motion is reduced. The Voice disclosure shares space with suggestions. Long replies, recent messages and catalog results use page buttons so the composer stays in view. `contextSuggestions.ts` derives actions from App state and the bench states in `benchGuide.ts`. Keep home shortcuts on home only. Typed commands and reviewed voice transcripts use the same App handler. App waits for destination surfaces before confirming an open. Check `e2e/spatial-os-shell.spec.ts` for Workstation interactions and `e2e/advis-entry-navigation.spec.ts` for public entry navigation.

`src/main.tsx` mounts `src/companion/QuarkCompanion.tsx` alongside the selected root on Welcome, Home and Learn. Check `src/companion/companion.css` and `e2e/advis-entry-navigation.spec.ts` for overlap with navigation. On Home, the nonmodal guide dismisses when focus leaves or a pointer lands outside; Escape and Close return focus to the launcher. Check `e2e/home-quark-disclosure.spec.ts` for keyboard and compact touch behavior. The Welcome observatory illustration lives separately in `src/entry/Welcome.tsx`; its scoped palette follows the adult ice-blue canvas, frosted white surfaces, ink text and deep cyan actions without changing Workstation CSS. Field Atlas puts the heading to the left of a decorative contour map, with staggered Workstation (+37°) and Junior (−37°) portals and Quark in a small upper-right inset. At less available width, including enlarged text, the portals are flat below Quark. The motion toggle pauses animation without changing that layout. The Welcome headline uses self-hosted Chakra Petch 700 (SIL OFL, license beside the asset) with a shallow static shadow. Other Welcome text retains the shared ADVIS sans stack; the Quark inset light sweep starts once First Light clears, and reduced motion removes it while retaining the static design. Pause settles unfinished entrance effects without replaying them on Resume. Check the Welcome portal geometry and native route links with `e2e/welcome-portal-tiles.spec.ts`.

In Junior solo mode, `AskQuark.Provider` connects Young Quark to the activity help dialog. The inline Junior guide uses the same lesson state for hints and feedback. Classroom mode keeps the dialog disabled.

### Junior

Junior scrolls inside `.junior-root`. The sticky header uses its measured height for focus clearance. `JuniorScroll.tsx` owns the firefly rail, wheel scaling and short navigation sparkles. `ScrollSprite.tsx` supplies the artwork and `discoveryMotion.css` controls card motion. `SkyMotion.tsx` adds pausable solo scenery. Shuffle via `answerOrder` once per question and keep original indices for grading and retries. Run `npx playwright test junior-motion junior-scroll junior-discovery-deck junior-learning.spec junior-classroom-desktop junior-next`. Keep the projection surface independent.

Within `src/junior/`, `learning.mts` assembles 434 three-step lessons. Maths includes five clock lessons in `time.mts`. Keep `ClockBoard.tsx` on the start time until teacher reveal. Run `npx playwright test junior-clock`. Each world covers Classes 1–5. The seven garden picture strips live in `garden.mts` and share SVG art with the home screen via `Butterfly.tsx`. Run `npx playwright test junior-garden` for their phone flows. See the [Junior product plan](../junior/PRODUCT_PLAN.md). Each world has a class filter in `JuniorApp.tsx` that resets on entry. `SharingBoard.tsx` handles the three sharing lessons by visual kind. Test `e2e/junior-sharing.spec.ts`. Maths covers counting, comparison, matching, patterns, ordering, addition, subtraction, sharing and rupee change. `shop.mts` and `ShopBoard.tsx` implement Market Shop. `science.mts` and `ScienceBoard.tsx` implement four SVG experiments. The other four science lessons use `life.mts` with `LifeBoard.tsx` (plants and organs) and `explore.mts` with `ExploreBoard.tsx` (geography and machines). Earth Day & Night can import `EarthGlobe.tsx` on request in solo mode. Keep the same quarter-turn state when switching views. Solo feedback lives in `src/companion/JuniorGuide.tsx`, separate from the adult launcher. Run `npx playwright test junior-science junior-life junior-explore junior-shop junior-quark junior-discovery-deck`. Story covers pictures, words and retelling. Start at `DiscoveryDeck.tsx`, then inspect `CountWatch.tsx`, `PairingHint.tsx`, `StoryOrder.tsx`, `Art.tsx` or `FinishSummary.tsx` for a step.

The measurement, sentence and habitat lessons each have one record per class. Start with `measure.mts`, `sentences.mts` or `habitats.mts` and their corresponding boards in `Art.tsx`. For sentence tiles, keep narration and projection in the same mixed order until reveal. Run `npx playwright test junior-measure junior-sentences junior-habitats junior-projector-desktop`.

The five world IDs and labels live in `worlds.mts`. Build & Invent uses `invent.mts` and `InventBoard.tsx`. Creative World uses `creative.mts` and `CreativeBoard.tsx`. Both share their illustrated icons through `WorkshopArt.tsx`. Run `npx playwright test junior-invent junior-creative junior-discovery-deck junior-projector-desktop` and keep all five worlds visible on fresh 360×800 entry.

For weather observations, robot coding and rhythm, open `weather.mts`, `robot.mts` or `rhythm.mts` and their corresponding boards. Keep weather readings unmarked until teacher reveal. Rhythm must work without sound, and playing sounds must never request microphone access. Verify with `npx playwright test junior-weather junior-robot junior-rhythm junior-projector-desktop`.

Picture mysteries in Story, cube models in Build & Invent and flipbooks in Creative World each span Classes 1–5. Use `clues.mts`, `blocks.mts` and `flipbook.mts` with the matching visual dispatch in `Art.tsx`. Test with `npx playwright test junior-clues junior-blocks junior-flipbook junior-projector-desktop`. Keep clue pinning optional and the source pictures visible before teacher reveal.

For Classes 1–5, pair `place.mts` with `PlaceBoard.tsx`, `maps.mts` with `MapBoard.tsx` and `wordLab.mts` with `WordBoard.tsx`. Keep experimental changes temporary and classroom solutions hidden until reveal. Word playback uses the existing local voice in solo mode. Run `npx playwright test junior-place junior-maps junior-word junior-projector-desktop`.

For the garden charts, water pipes and picture composition sets, use `charts.mts`, `pipes.mts` and `scenes.mts` with `ChartBoard.tsx`, `PipeBoard.tsx` and `SceneBoard.tsx`. Pipe tests trace connected ports from the source. Check every flower and every leak. `Art.tsx` loads maps, pipes and scenes on demand. Keep these chunks in the Junior offline pack. Run `npx playwright test junior-charts junior-pipes junior-scenes junior-maps junior-projector-desktop`.

Number-line hops, magnet investigations and comic dialogue span Classes 1–5. Pair `hops.mts` with `HopBoard.tsx`, `magnets.mts` with `MagnetBoard.tsx` and `comics.mts` with `ComicBoard.tsx`. Use integer pad indices, one changed variable in each fair comparison, and authored responses for the comic characters. Keep experiment state local to the current step. Run `npx playwright test junior-hops junior-magnets junior-comics junior-projector-desktop`.

For picture shelf directions, beam balance and paper weaving, start with `shelf.mts`, `balance.mts` and `weave.mts` and the corresponding boards. Preserve adjacent shelf moves and track the turning effect of each weight at its position. Check the starting state before teacher reveal. Run `npx playwright test junior-shelf junior-balance junior-weave junior-projector-desktop`.

For light, toy trains and pixel art, pair `light.mts`, `trains.mts` and `pixels.mts` with their boards. Keep mirror paths, switch routes and tile transformations consistent with the revealed answer. Run `npx playwright test junior-light junior-trains junior-pixels junior-projector-desktop`.

For calendar jumps, floating objects, branching stories and birdsong, see `calendar.mts`, `float.mts`, `endings.mts` and `melody.mts`. Their lazy boards share the Junior offline pack. Date math uses UTC. Only Hear tune starts audio. Run `npx playwright test junior-discoveries junior-projector-desktop` for interaction and projection.

For garden plots, picnic packing, animal tracks, ramps and mosaics, open `plots.mts`, `picnic.mts`, `tracks.mts`, `ramps.mts` or `tiles.mts` with the matching singular board in `src/junior/`. These five boards use the shared `daytrip.css` imported by `Art.tsx`. Keep the import there so the offline pack contains the styles. Run `npm run test:junior` and `npx playwright test junior-discoveries junior-projector-desktop`.

For juice measures, poetry, water states, cargo lifts and puppet theatre, see `juice.mts`, `poems.mts`, `states.mts`, `lifts.mts`, `puppets.mts` and their singular board components. `JuniorApp.readStep` leaves gaps in unfinished poems. Hear poem uses the current trial and only an available local voice. `e2e/junior-discoveries.spec.ts` enumerates legal crate orders and tests a minimum-move delivery.

For the token bag, post office, wind lab, toy sorter and pottery wheel see `chance.mts`, `mail.mts`, `wind.mts`, `sorter.mts`, `pots.mts` and their boards. The bag draws with replacement from a fixed pool after any required removal. Keep random picks independent of grading. Run `npm run test:junior` and `npx playwright test junior-discoveries junior-projector-desktop`.

For the fairground, poster studio, sound lab, canal locks and printmaking see `tickets.mts`, `posters.mts`, `sound.mts`, `locks.mts`, `prints.mts` and their boards. Keep experiments separate from scored choices. Run `npm run test:junior` and `npx playwright test junior-discoveries junior-projector-desktop`.

Marble machines, Pip’s stage, material tests, belt drives and paper folds live in `marbles.mts`, `acting.mts`, `materials.mts`, `belts.mts`, `folds.mts` and their lazy boards. Keep the tray within 24 marbles at every step, including wrong guesses. Test the fan direction after a handle turn and the hidden state before teacher reveal with `npx playwright test junior-discoveries junior-projector-desktop`.

Number pyramids, vocabulary, pond ecology, waterwheels and stained glass use `pyramids.mts`, `meaning.mts`, `pond.mts`, `wheels.mts` and `glass.mts` in Junior. The vocabulary lessons share SpellingBoard with spelling. Keep the missing word hidden during narration until reveal. The discovery, projector and next-activity specs cover the five boards.

For digit locks, spelling, seed dispersal, drawbridges and kite design, use the Junior files named `dials.mts`, `spelling.mts`, `seeds.mts`, `bridges.mts` and `kites.mts`. Check all five classes with `npm run test:junior` and the discovery, projector and next-activity specs. Match the exact card heading when names overlap.

For biscuit packing, Mili’s story strip, Moon phases, tilt mazes and flower arrangements, start at `cookies.mts`, `kitten.mts`, `moon.mts`, `mazes.mts` and `bouquets.mts` in the Junior directory. Each has a lazy board in `Art.tsx`. Narration reads all three pictures in order. Check maze routes with `npm run test:junior` and the phone, projector and navigation specs below.

Bus routes, editing, rivers, cranes and dance use the matching files in `src/junior/` named `bus.mts`, `edits.mts`, `rivers.mts`, `cranes.mts` and `dance.mts`. Keep the editor narration on the draft until reveal. The crane tests compute minimum moves independently and play them through the controls.

The pegboard, dictionary shelf, animal cycles, lighthouse signals and illustrated camera live in `pegs.mts`, `dictionary.mts`, `cycles.mts`, `signals.mts`, `framing.mts` and their lazy boards. For direct activity changes, start at `playNext` and `saveStep` in `JuniorApp.tsx` and the next card in `FinishSummary.tsx`. Keep the same world and class even in All. Run `npx playwright test junior-next junior-learning.spec junior-discoveries junior-projector-desktop`.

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
