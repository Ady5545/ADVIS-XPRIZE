# ADVIS Junior — Grade 1 vertical slice

Branch: feat/advis-junior. Base: 9218869f3ed260c9503ab6b9315eff0463b3c524.

## Scope and architecture
Junior is a separate document mode at the existing app URL with ?junior=1. Desktop and mobile navigation use the existing menu. Entering closes the advanced workspace (explicit confirmation); unsaved in-memory adult state is not retained. Saved data remains intact. Adult and Junior entry modules are mutually exclusive dynamic imports, so the adult canvas, theme, camera, microphone, chat and bootstrap do not mount in Junior. Wake-word preference is disabled on entry/exit. Existing production service worker should cache built JS/CSS; cold offline startup is not promised until assets are available and browser-tested.

Junior has its own responsive light theme, hand-authored SVG art, mascot, two functional learning worlds, ten Grade 1 activities with demonstration/guided/independent stages, local optional English narration only for localService voices, positive correction and versioned local progress. Classroom mode is teacher-led with explicit answer reveal, matching visualization and off-screen observation suggestions. No student records are written in classroom mode.

## Educational status
English prototype, authored draft content; educator/language review still required. Competency mapping is adapted from the repository's docs/xprize/pitch-strategy.md. One practice completion is not mastery or evidence of XPRIZE outcomes. Story examples are illustrative. No validated Grades 2–5 coverage; further worlds are explicitly marked as planned. The proposed classroom deployment and safeguarding policies require separate approval before real-world school use.

## Safety
No child accounts, ads, freeform AI, camera/mic/geolocation, personal information, external content, tracking or cloud progress. No leaderboard, reward pressure or time limits. Local progress contains only known lesson ids, version, next step and completion; clear control provided. Narration is optional and only uses voices reported local by the browser. No regulatory compliance is claimed.

## Verification
Run npm run test:junior, npx tsc --noEmit --pretty false, npm run build, npm run test:e2e, and npm run lint. Production offline and device/accessibility testing remain required. Existing CAD/OCR CI history is not proof of current baseline. Do not merge or deploy without authorization.

## Source review and refinement
The initial commit was reviewed against the source and corrected to include an explicit Watch-stage demonstration, keyboard-accessible markable counters, crossed-out objects on subtraction reveal, a no-op when reselecting the current mode, and sequential progress protection. Verification is not claimed until checks run.
