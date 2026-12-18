# ADVIS Junior learning pilot

See the [product plan and acceptance gates](PRODUCT_PLAN.md). The original integration history and verification notes below describe the Class 1 baseline. The current English pilot adds three sharing lessons, Market Shop and eight science activities for Classes 2–4, plus seven illustrated garden lessons across Classes 1–5. Five Maths activities use a shared SVG clock with whole-hour, half-hour, quarter-hour and five-minute jumps. The garden lessons reuse the picture strip, local narration and three-stage question flow. Each class also has a measurement board, a sentence puzzle and a habitat investigation. All 15 records reuse the existing step and progress model. Changes within a board are temporary. Choosing Next saves the step in solo mode.

Integration branch `integration/advis-junior` combines main `f996726` with Junior `e116f23`. The original Junior branch starts at `9218869`.

## Scope and architecture
Junior is a separate document mode at the existing app URL with ?junior=1. Desktop and mobile navigation use the existing menu. Entering closes the advanced workspace (explicit confirmation); unsaved in-memory adult state is not retained. Saved data remains intact. Adult and Junior entry modules are mutually exclusive dynamic imports, so the adult canvas, theme, camera, microphone, chat and bootstrap do not mount in Junior. Wake-word preference is disabled on entry/exit. After the first online visit and service worker warm-up, Junior can reload and resume offline. The first-ever visit requires a connection.

Junior has its own responsive light theme, hand-authored SVG art, mascot, five learning worlds and 434 activities with demonstration/guided/independent stages, local optional English narration only for localService voices, positive correction and versioned local progress. Classroom mode is teacher-led with explicit answer reveal, matching visualization and off-screen observation suggestions. No student records are written in classroom mode.

The 15 picture mystery, cube and flipbook activities reuse the three-stage flow. In Story World, learners can pin evidence, check it and change their selections. The classroom sees the source cards from the start. Supporting clues are marked only after reveal. Pins and edits stay within the current step.

**Next activity** opens the following lesson in catalogue order within the current world and class, including when the filter is All. It preserves the library filter. At the last activity, solo learners can return to the earliest unfinished one in that class. The shortcut disappears when none remain. Teachers can advance from the finish screen only and stop at the end of the class list.

Solo learners can change activities before finishing. Only a revealed step can advance progress. An unanswered step stays available, a revealed final step records completion, and replay never removes completion. The new activity resumes its saved step or starts at Watch. The teacher path starts at Watch with answers concealed and never reads solo progress to choose a step. Both finish screens keep Choose another activity and Play again.

Solo scenery moves continuously unless paused in the header or reduced motion is requested. Classroom omits it. Both modes independently shuffle each question’s choices when opened, retaining their order through hints, retries and reveal. Repeated answer positions are possible by chance.

The navigation bar stays visible as the page scrolls. Drag the firefly, tap its track, or focus it and use the arrows, Page Up, Page Down, Home or End. Vertical wheel and trackpad deltas are scaled to 55% inside Junior. Touch swipes, zoom gestures and nested scrollers retain native behaviour. The teacher projection keeps its own scroll surface. Forced colours use the native scrollbar. Card motion and sparkle bursts are limited to solo navigation with motion enabled.

Pyramid rows are calculated from a base. The missing brick is replaced only for a trial or a reveal. Vocabulary uses the existing spelling tiles with whole words or phrases. The pond, waterwheel and glass boards are lazy SVG activities. Population changes and mill output are illustrative models. Glass colours follow a preset palette.

The number lock changes one digit or swaps neighbours. The spelling board previews a tile in a word gap. Seed experiments compare ways seeds travel. Drawbridges combine clearance, road barriers and crossing order. The kite studio changes one design feature at a time. Each uses the existing solo progress and classroom reveal rules.

Biscuit packing moves one biscuit or a full row and supports Undo. Mili’s picture strip uses the same scene order for the illustration, number buttons and local narration. The Moon board shows eight snapshots of a simplified lunar month, with a mid-northern view for sky directions. The tilt maze stops at walls or bumpers. Passing over the star does not finish a route. Catalogue tests check minimum tilt counts and the uniqueness of first-move answers. The bouquet studio compares shape, height, balance, contrast and focal point. These boards have no autoplay, remote assets or extra progress keys.

The bus shows who gets on and off, with reversible stops and a running history. The editing desk previews one change at a time. Read aloud uses the draft until reveal. In the river model, compare soil loss only when slope and rainfall match. The crane counts arrow moves and keeps occupied bays clear when lowering cargo. The dance studio uses still poses and manual beats. All five boards load on demand, use the existing step and progress rules and conceal controls in Classroom.

The pegboard counts sides, gaps, square corners, perimeter units or filled cells. The dictionary shelf supports swapping and testing guide words. The animal diagrams support stage inspection and missing-stage trials. The lighthouse uses static signals and an even parity check. The camera crops illustrated SVG scenes locally without requesting camera access.

The marble machine runs one operation per turn. Missing-input tasks let children try each starting count. Pip acts out a line with a choice of three poses. Local narration reads the script. Material tests use illustrative results for the pictured samples. The first towel comparison deliberately uses unequal sheet counts. Belt drives assume no slipping. Fan turns equal handle turns times the driver-to-fan diameter ratio, with a crossed belt reversing the direction. Paper folds reflect points across each crease in reverse fold order, counting coincident holes once.

Five more boards share the lazy loading and teacher reveal flow. The fairground uses star prices with up to six tickets per ride. Three-ride discounts apply only to wheel rides. In Class 5 the number of rides and bill together determine a unique order. Children can try poster strips in any combination. Before reveal, narration reads the request without supplying either strip. Sound uses a silent diagram with a fixed time window to compare vibration rates. The lock needs matching water levels to open a gate and both gates shut to change the level. The press models relief, masks, mirrored lettering, plate position and layer order.

The token bag draws from equally likely tokens and returns each pick. Class 5 keeps one specified token aside. The authored answer depends on the pool. Post office narration reads the letter without choosing a door. Wind tracks model qualitative differences in movement. The toy sorter evaluates rules on the belt before displaying both bins. Pottery challenges change one vessel feature at a time against a reference sketch. These boards load on demand and share the existing solo and teacher reveal flow.

The juice counter measures in equal cups and millilitres. The poetry board shows trial words and syllables, with optional local narration. The water board illustrates changes of state and qualitative comparisons of drying. Cargo lifts count one move for each floor travelled. Loading and dropping at a stop cost zero moves. Puppet theatre changes expressions, poses, props, positions and lighting. All five boards use the existing solo progress and classroom reveal flow.

Garden plots, picnic packing, track comparisons, ramp trials and mosaics add 25 lessons. Each board loads on demand. Plant row and Add side finish the current row or edge. Picnic notes use the existing picture vocabulary. Ramp distances and the stride key describe classroom models. A track overlap orders events only at the crossing. All five boards support keyboard exploration and Reset in solo mode. The existing teacher reveal shows the completed picture without enabling student controls.

Calendar trail uses fixed UTC dates and counts jumps from zero. The water tank models selected objects in fresh water. Its loading marks illustrate displacement in one example boat. Woodland paths offer three authored outcomes per scene. Birdsong uses five pitch rows, a silent Step button and optional local Web Audio playback. Stop, page exit and board cleanup release playback resources. In all four sets, exploration leaves progress untouched. Next step or Finish activity saves solo progress after the reveal.

Each class can investigate light, operate a toy railway and make pixel art. These boards load on demand from the Junior pack. Experiment controls and Check art give feedback without recording a completed step. Classroom projection waits for teacher reveal to display the solution.

Classes 1–5 can trace directions on a nine-picture shelf, change weights on a beam and edit a paper weave. The shelf only permits horizontal or vertical moves to neighbouring pictures. Tapping a previous stop shortens the route. The balance model compares the sum of weight times distance on each side. The tilt illustrates direction and is limited for readability. Experiment state lasts for one step.

Each class has a frog number line, a magnet investigation and a comic dialogue activity. Frog positions use whole pad indices so tenths stay exact. The magnet and comic boards load on demand and work after Junior offline preparation. Classroom projection starts with the original scene. Only an answer advances saved solo progress.

Classes 1–5 each have a garden chart, a water pipe puzzle and a picture composition activity. Children move a guide across a chart, rotate and test pipe connections or rearrange a paper landscape. Only the lesson answers advance progress. The map, pipe and composition boards load when opened and are cached during Junior offline preparation.

Each class has a place-value board in Maths, a map in Science and a word builder in Story. Learners can bundle or split units, explore a town and swap letter or word tiles. Hear word is available after selecting a tile when an English voice is installed locally. These experiments are temporary. Only answering a step advances solo progress. Classroom projection hides the solution and interactive controls until the teacher reveals the worked example.

Each class has a weather diary in Science, a robot coding activity in Build & Invent and a rhythm activity in Creative World. These use the existing lesson IDs and versioned progress format for saving step completion. Day selections, command sequences and beats are temporary. Rain gauges use sample data on a common 0–10 mm scale. Class 5 learners can redistribute rainfall equally and restore the original readings. Rhythm playback starts silent and requires no microphone.

## Expanded pilot

The home screen opens Maths (11 lessons), Story (3) or Science & Our World (8). The two multi-class worlds have an optional filter. Reopening a world resets it. The authored catalogue in [learning.mts](../../src/junior/learning.mts) imports [shop.mts](../../src/junior/shop.mts), [science.mts](../../src/junior/science.mts), [life.mts](../../src/junior/life.mts) and [explore.mts](../../src/junior/explore.mts). Board controls change the picture locally. Only the lesson's explicit advance action updates progress.

[JuniorGuide](../../src/companion/JuniorGuide.tsx) presents Young Quark inside the standard solo lesson. Watch offers a demonstration, wrong answers offer a retry cue, and reveal explains the result. Count with me retains its dedicated Watch scene. Junior does not mount the floating launcher or store a separate companion preference. Projected lessons have no solo guide or board controls.

Ask Quark opens the same mascot’s help dialog in solo mode. From home it offers all five worlds. In a world it suggests the first unfinished activity in the selected class, or a replay if all are complete. During an activity, the dialog uses the authored hints and only explains the answer after reveal. Questions stay on the device. Optional dictation starts only when requested and requires local English recognition.

## Colour and navigation

[DiscoveryDeck](../../src/junior/DiscoveryDeck.tsx) draws the abstract landscape, butterflies and five illustrated destinations. [Spectrum](../../src/junior/spectrum.css) carries blue through Maths, purple and pink through Story, teal through Science, orange through Build & Invent and violet through Creative World. [World definitions](../../src/junior/worlds.mts) are shared by navigation and offline checks. Lesson colours follow catalogue order within a world so they stay consistent when filtered. The practice strip reflects the existing completed count. It does not store scores or track streaks.

Keep large colour shapes around the learning object. Decorative art is hidden from assistive technology and stays out of projected questions. Keep text labels, pressed states and explicit feedback available without relying on colour. On small screens the current stage has a name and the others keep their numbers. Check the fresh 360×800 home, class filters, solo answers, finish and teacher projection with `npx playwright test junior-discovery-deck junior-learning junior-projector-desktop`.

## Earth exploration

In solo mode choose Science & Our World → Earth Day & Night → Explore in 3D. The same quarter-turn control advances the house through day, sunset, night and sunrise. Back to 2D preserves the turn. Exploring does not answer the question or advance progress. Projection and revealed answers use the original diagram. If the optional renderer fails, the learner can finish with the diagram.

Junior downloads its own offline pack including the optional globe chunk. Only an explicit request mounts the globe. Workstation requests the remaining assets when opened. Use the [offline handoff](OFFLINE_CACHE_HANDOFF.md) for measurements and upgrade checks.

## Educational status
English prototype, authored draft content; educator/language review still required. Competency mapping is adapted from the repository's docs/xprize/pitch-strategy.md. One practice completion is not mastery or evidence of XPRIZE outcomes. Story examples are illustrative. No validated Grades 2–5 coverage; further worlds are explicitly marked as planned. The proposed classroom deployment and safeguarding policies require separate approval before real-world school use.

## Safety
No child accounts, ads, freeform AI, camera/mic/geolocation, personal information, external content, tracking or cloud progress. No leaderboard, reward pressure or time limits. Local progress contains only known lesson ids, version, next step and completion; clear control provided. Narration is optional and only uses voices reported local by the browser. No regulatory compliance is claimed.

## Verification
Run npm run test:junior, npx tsc --noEmit --pretty false, npm run build, npm run test:e2e, and npm run lint. For production offline verification, build the Pages configuration and run `node scripts/test-junior-offline.mjs /ADVIS-NCSC/`. Rebuild with `VERCEL=1 npx vite build` and run `node scripts/test-junior-offline.mjs /`. Both checks passed locally in headless Chromium 158. Physical device and assistive technology review remain open. Existing CAD/OCR CI history is not proof of current baseline. Do not merge or deploy without authorization.

## Source review and refinement
The initial commit was reviewed against the source and corrected to include an explicit Watch-stage demonstration, keyboard-accessible markable counters, crossed-out objects on subtraction reveal, a no-op when reselecting the current mode, and sequential progress protection. Verification is not claimed until checks run.

## Design research

See [Attention, learning and CoComelon](ATTENTION_AND_LEARNING.md) for the Grade 1 evidence review, proposed counting pilot, and evaluation gates. This is research, not shipped lesson behavior.

### Count with me reference implementation

On `feat/junior-count-with-me`, the Watch step starts at zero. Each explicit count action adds one persistent numeral; the third action reveals the total, or the learner/teacher may select **Show total**. An explicit **Next step** still separates demonstration from practice. Optional local narration speaks the prompt, not the result. Guided mangoes and independent apples are unchanged. The reference is a design input, not an asset used by the app. The new Playwright case captures the 1586×992 mid-count state and checks both phone widths; the isolated Junior render and interactions passed in Chromium. Exact-commit full-app CI and service-worker evidence are still required before merge.

## Teacher preparation

Start with the [Grade 1 teacher starter kit](TEACHER_STARTER_KIT.md) for classroom setup, all ten activity cards, no-device alternatives, and educator-review gates.

See the [Junior offline cache handoff](OFFLINE_CACHE_HANDOFF.md) for historical measurements of background downloads and the proposed compatibility gates. The handoff did not change cache behavior; remeasure current main before applying its proposal.
