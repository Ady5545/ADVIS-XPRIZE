# ADVIS Junior — Grade 1 vertical slice

Integration branch `integration/advis-junior` combines main `f996726` with Junior `e116f23`. The original Junior branch starts at `9218869`.

## Scope and architecture
Junior is a separate document mode at the existing app URL with ?junior=1. Desktop and mobile navigation use the existing menu. Entering closes the advanced workspace (explicit confirmation); unsaved in-memory adult state is not retained. Saved data remains intact. Adult and Junior entry modules are mutually exclusive dynamic imports, so the adult canvas, theme, camera, microphone, chat and bootstrap do not mount in Junior. Wake-word preference is disabled on entry/exit. After the first online visit and service worker warm-up, Junior can reload and resume offline. The first-ever visit requires a connection.

Junior has its own responsive light theme, hand-authored SVG art, mascot, two functional learning worlds, ten Grade 1 activities with demonstration/guided/independent stages, local optional English narration only for localService voices, positive correction and versioned local progress. Classroom mode is teacher-led with explicit answer reveal, matching visualization and off-screen observation suggestions. No student records are written in classroom mode.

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
