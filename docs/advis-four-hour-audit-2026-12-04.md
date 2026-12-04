# ADVIS live audit and fixes — 2026-12-04

Audit through 07:39 UTC. Keep production observations, current-source tests, and review-branch fixes separate. Do not merge or deploy this branch during the audit.

## Baselines

- Live browser: https://advis-ncsc.vercel.app/ on Chrome. Repository evidence before the audit associated the alias with `2d471089`; independently verify the alias again before attributing later behavior to it.
- Review branch `ai/advis-four-hour-audit` started from current main `9218869f3ed260c9503ab6b9315eff0463b3c524`. That snapshot already contains CAD fullscreen/import and Study PDF/OCR corrections not necessarily on the live alias.
- [Draft PR #75](https://github.com/Ady5545/ADVIS-NCSC/pull/75) separately covers Flow modal behavior, Robot playback, seven interaction cases and five viewports. Check its latest CI before duplicating the work.
- Workflow: DevForge AutoForge, UIForge/screenshot-driven verification, and QualityForge evidence-first diagnosis. Use harmless fixtures, and label everything not actually exercised.

## 03:46–03:51 UTC: First live pass

| Surface | What was verified | Remaining checks |
|---|---|---|
| Home and navigation | Shell rendered, workspace navigation and command dock appeared; microphone initially off. | Mobile, keyboard, Settings, About, gestures, telemetry, command results and offline state. |
| Molecules / Builder | Library opened, displayed 18 teaching records, and the Methane action opened the builder. Live DOM showed Water `Bond Angle:1` and polarity presentation `1.85 D D`. | Focused full-branch browser run, other filters, molecule builder editing, invalid lookups. |
| Practice Index | Opened and a search was issued; the no-results response was not verified. | Search result filtering, empty state and topic launch. |
| Pattern Studio | Opened, showed a drafting grid and 3D preview controls. Bust control accepted 94 cm. | Link between edited value and drafted geometry, 3D changes, measurement limits, SVG and print. |
| Engineering and model viewers | Not exercised in this pass. | Catalog filters, representative viewer, component selection, fallback and direct navigation. |
| CAD Reference Lab, Compare, Innovation Lab | Not exercised in this pass. | Representative safe import, invalid import, measurements, fullscreen, comparison, workshop persistence. |
| Lessons and Demonstrations | Not exercised in this pass. | Start, progress, resume, model handoff and accessible exit. |
| Physics and Flow | Not exercised in this pass. | Input and model state, reset, unsupported cases, keyboard. Check PR #75 first. |
| Study to Visual | Not exercised in this pass. | Synthetic PDF/OCR, cancel, invalid input, latest-main lifecycle independently. |
| Electronics Bench and Robot Templates | Not exercised in this pass. | Example circuit, edit, observable outputs, reset and handoff. Check PR #75 first. |
| Voice, gestures, permissions | Microphone started off. No device permissions requested. | Use explicit test fixtures or installed capabilities; verify denial and recovery without unexpected captures. |

### Fix: Chemistry card metrics

`src/ViewModal.tsx` indexed the first character of the canonical `bondAngles` string and added a dipole unit already present in the source. `e65570da` renders the complete angle, retains the no-value fallback and leaves the data's unit intact. The cards have accessible names to anchor the checks. `5376d605` adds browser regression assertions for Water (104.5°; 1.85 D), Methane (109.5°), and Sulfur Hexafluoride (90.0°, 180.0°).

Verified by compiling both TSX snapshots and running the actual metrics JSX against the pinned chemistry database with React server rendering. The old fragment reproduced both wrong values; the corrected fragment passed all four values and the missing-angle fallback. The modified Playwright spec compiled; the full-app browser regression has not yet been run on the review branch.

## Next pass

Check the review branch’s test availability and PR #75 CI. Prioritize Study to Visual and Electronics on the live app with synthetic data. Record a concrete outcome for each action before making changes. Keep the chemistry source fix separate from further scientific content review.
