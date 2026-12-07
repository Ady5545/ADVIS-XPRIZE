# Branch consolidation — 7 December 2026

## Outcome and authorization

The owner explicitly requested a dedicated Astra audit of every branch, a merge-or-close decision, execution of that decision, and deletion of every branch except `main`. Nine original non-main branches received separate GPT-6.2 Astra audits. No new branch or pull request was created.

The one-time cleanup [run 47759720491](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47759720491) succeeded. An independent GitHub API read then returned exactly one branch, `main`, at cleanup commit `09cb1af0b2eb1fba929dd05e784669ea01273a62`, and zero open pull requests. All eight newly created archival tags were checked against the reviewed original heads. This documentation commit removes the temporary cleanup workflow.

## Decisions

| Original branch | Audited head | Decision and reason |
| --- | --- | --- |
| `plan/advis-learning-first-ux` | `0799db37d1923bfc6a95a8602ef166a590cd7504` | Merged in `9c7395e06a17bea71f0f6d49d98ec08c3ec7df55`, then deleted. Opt-in Home/Learn, Junior teacher preparation and projection, accessible budgeting, and public bundle isolation passed fresh scoped validation. Default Workstation and explicit Junior routing remain intact. |
| `ai/advis-four-hour-audit` | `467ba4865d7906bae726905494437e2275f07b3c` | Merged with explicit conflict resolution in `80ed671d00b6609008002e6b6049991da3198cc2`, then deleted. Six files retain complete chemistry angles and units, accessible comparison controls, beam-length parsing and regressions. Main's newer pattern and PDF checks were preserved. |
| `audit/preserve-branch-evidence-2026-12-05` | `cafe5a558144f88a59d94701215a58027ce2833d` | Already merged by [PR #77](https://github.com/Ady5545/ADVIS-NCSC/pull/77) in `6b3a164a7b33da08e91849f4cbd0c63ed1fac706`; branch already absent at refreshed inventory. Separate Astra audit verified ancestry, all 18 changed file blobs, original historical snapshots and the preserved regression tests. |
| `integration/accessibility-authoring-2026-11-29` | `9a67e8d9452092fe0b82aec6df2d0d3052a755b2` | [PR #68](https://github.com/Ady5545/ADVIS-NCSC/pull/68) closed unmerged; branch deleted. The authoring UI can claim a failed storage write was saved; old tutor context conflicts with current imported-CAD evidence; offline HTML omits review status. Seven conflict hunks across five files. |
| `integration/v8-guided-lesson-2026-11-29` | `3a3cae234e064c21dbd69cdfc3e07f7def528d87` | [PR #67](https://github.com/Ady5545/ADVIS-NCSC/pull/67) closed unmerged; branch deleted. Required browser walkthrough failed twice, and its component-selection assumptions contradict current lesson rules. The three new questions and broader reset were not integrated. |
| `feat/core-led-spatial-os-2026-10-18` | `1625ff0c669fa85bce0feab1245b1594ed1d3dac` | [PR #49](https://github.com/Ady5545/ADVIS-NCSC/pull/49) closed unmerged; branch deleted. Turbo model/catalog changes are already present; old shell, Core and navigation conflict. Selected inactive search/session features are preserved byte-for-byte in the historical archive. |
| `feat/deep-implementation-foundation-2026-10-13` | `6c9d1d9d635c599cf382dcf8172c1cc7cb8984ab` | Retired without merging; branch deleted. Its two new validation gates fail against its locked TypeScript version. Current CAD, capability, hierarchy and lesson systems cover the active feature objectives. Historical transform composition never reached the renderer. |
| `audit/bug-hunt-reports` | `4e7c32c9432da00a8df27a7501944fd632555d86` | Retired without merging; branch deleted. All nine audit documents, three scratch report copies and 119 relocated scripts match blobs already on main. Older UI, workflow and skill changes were not applied. |
| `backup/main-before-advis-baseline-2026-11-12` | `a9918d26fc4710c2eb17ee3135c9bfcafd94dbdd` | Retired without restoring; branch deleted. Current main already incorporates the nebula work with a guarded ray, lower sample cap and offline lighting. Restoring old canvas/Core files would regress that behavior. |

## Verification

- Learning-first: complete repository contract suite, TypeScript, both production base paths, 10/10 focused root browser checks and 8/8 applicable subpath checks passed. Public-route resource isolation and warmed Junior offline reload/resume/completion passed at both bases. A separate cold Home/Learn probe observed no storage calls, worker registrations, backend calls or cross-origin requests, including after a budget answer. Real Workstation Lessons was exercised.
- Four-hour audit: the unmodified current sources reproduced the truncated angle, duplicate dipole unit, unnamed comparator controls and missing beam span. Reconciled sources passed both affected Chromium flows, chemistry resolver and intent contracts, study matcher, pattern drafting/export, TypeScript and production client/server build.
- Preservation/foundation: current CAD evidence/fidelity, explosion contracts across 19 models, 22-component V8 hierarchy, 53-model capabilities, lesson persistence and 10-lesson structure passed. Historical branch code was not declared runtime-green.
- Cleanup: a separate Astra reviewer approved workflow blob `a78b91520ab8b7801f8be406ff96db492b9a9607`. Nine real local Git scenarios passed, including stale heads, concurrent branch advancement, concurrent main rewrite, unexpected new branches, archive-tag collision and a falsely classified merged branch. GitHub then reported the actual cleanup job successful.

## Recovery and final branch policy

For each of the eight branches deleted by the cleanup job, the tag

`archive/branch-cleanup-2026-12-07/<original-branch-name>`

points to the exact full head recorded above. These are Git tags, not branches. All eight were created in the same atomic push as the branch deletions. Explicit expected-head leases prevent deletion of changed branch tips. The main ref was never included in that push. The earlier preservation head remains in main's merge history.

The temporary workflow used only a job-scoped repository contents-write token, executed no checked-out branch code, and was gated by repository, main branch, exact changed path and commit message. It is removed in this commit.

## Limits

The broader hosted browser suite had pre-existing failures; focused successes above are not a claim that the complete hosted suite is green. Newly triggered validation may still run after consolidation. Actual back-forward-cache restoration, physical projector behavior and other browser engines were not established by the scoped Chromium checks. The ten lessons retain their existing editorial reference warnings.

This task consolidated repository branches. It did not request a manual production deployment or certify production behavior. Historical bug reports remain historical evidence rather than current confirmed findings.
