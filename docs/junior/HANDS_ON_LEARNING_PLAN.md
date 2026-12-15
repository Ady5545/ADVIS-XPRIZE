# Junior hands-on learning: implementation pass

Keep the current Grade 1 English prototype and Young Quark. Each change must preserve the quiet teacher projection, local-only progress and offline use after a successful warm visit.

| Work | Implementation | Acceptance |
| --- | --- | --- |
| Maths and visual hints | In **Which has more?**, open a pairing board from the existing hint. Model one pair, then let the learner choose one counter from each group. Return to the ordinary answer controls; never auto-answer or advance. | Mouse, touch and keyboard, any choice order, no reuse of a counter, correct reset on a new step. Progress changes only through the existing Next action. |
| Story World | Start with one authored picture story. Let children tap cards into first/next/last order, check the order, then correct it. Keep the original activity semantics and do not add dragging, external content, or a new assessment claim. | Correct and incorrect orders, keyboard, restart, and no projected answers or forced reveal. |
| Return journey | Show a direct Continue for a saved, unfinished solo activity ahead of the world choices. Retain both worlds first on an unused browser and hide solo progress from Classroom. | Resumes the actual step after reload with the same storage format; multiple saved activities remain reachable. |
| Projector | Give the teacher a deliberate full-screen control and escape/exit path that enlarges only the projection, not teacher preparation. Retain the current reveal contract and non-full-screen fallback. | Check keyboard sequence, 1280×720 readability, reset/navigation, and no answers, teacher notes or progress changes before reveal. |
| Finish | Name the strategy practised, use a short Young Quark celebration, and offer the lesson's authored off-screen activity. Keep replay and another activity separate. | No mastery claim, no persistent effects, and reduced motion shows the final state immediately. |

Run authored content/storage checks, TypeScript and production builds, then check real browser journeys on narrow touch and desktop layouts. A passing build alone is not a claim of educator review, cold offline support or classroom validation.
