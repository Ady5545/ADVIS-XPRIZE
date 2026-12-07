# Desktop validation: learning-first branch

This is a test record, not deployment approval. It distinguishes checks on the source branch from checks on a built site. No hosted service, learner records, or credentials are needed.

## Recheck Junior → Workstation → Back on a built site

From a clean checkout, install the locked dependencies and Chromium, then run both build variants:

```sh
npm ci --legacy-peer-deps
npx playwright install chromium
npm run build
ADVIS_PREVIEW_BASE=/ADVIS-NCSC/ npx playwright test --config playwright.classroom-preview.config.ts

VERCEL=1 npx vite build
ADVIS_PREVIEW_BASE=/ npx playwright test --config playwright.classroom-preview.config.ts
```

`VERCEL=1` selects the root asset base for the local build. Neither build deploys anything. The extra Playwright configuration only serves the existing `dist/` on loopback; it refuses to reuse a process on its port. The normal dev-server test command and timeouts are unchanged.

The history test opens classroom preparation, checks that a teacher note is visible, opens the actual Spatial Workstation, clicks **Lessons** and waits for **Search lessons**. Only then does it go Back. It must see the Junior landing, with neither the teacher note nor the classroom projection present. A blank Workstation or the old stand-in cannot satisfy this check. This proves user-visible navigation, not a particular browser cache mechanism.

## What full GitHub CI established

| Exact revision | Full browser run | Result |
| --- | --- | --- |
| Junior on main, `e16c8f5` | [47671944648](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47671944648) | 56 passed, 13 failed |
| Redesign, `8737994` | [47673406514](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47673406514) | 55 passed, 20 failed; all six new desktop tests passed |

Both builds and warmed Junior offline checks passed. The same 13 test names failed in both full runs, including both existing phone-navigation cases. This does **not** mean their error signatures were identical: for example the copper-connectivity test stopped at a screenshot on main but at an Electronics bench click on the branch.

The seven additional failures on the redesign run were all pre-existing test cases. The failing steps or timeouts were:

| Existing test | Reported failure on the redesign run |
| --- | --- |
| CAD invalid replacement | Expected validation alert not found |
| Flow lifecycle | Timed out waiting for the Flow explainer |
| Filtered recall | Timed out filling Practice index search |
| Authored lesson catalog | Exceeded test timeout |
| Local assembly geometry | Exceeded test timeout |
| Generated model editor | Color control did not show the expected value within timeout |
| Demonstrations | Demonstration surface did not close within timeout |

Two of these **test names** (Flow and filtered recall) also failed in [an earlier run of exactly the same main revision](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47655856140). The Flow failure was at a different step; matching names alone is not a root-cause diagnosis.

## Reproduce the focused comparison

Run the following on each of the two pinned revisions. Use the same Node version, lockfile, Chromium, hardware, worker count and retry policy. Keep test bodies and timeouts unchanged.

```sh
npx playwright test --workers=1 --retries=0 \
  e2e/cad-spatial-workspace.spec.ts:179 e2e/flow-lifecycle.spec.ts:29 \
  e2e/learning-workflows.spec.ts:39 e2e/lesson-library.spec.ts:3 \
  e2e/spatial-os-shell.spec.ts:267 e2e/spatial-os-shell.spec.ts:309 \
  e2e/workstation-experiments.spec.ts:42
```

### Matched local result (2026-12-06 UTC)

All seven passed on main `e16c8f5` (2.2 min), then all seven passed on the redesign `8737994` (2.3 min). These six existing spec files and their test logic, the lockfile and standard Playwright config were byte-identical across the revisions. Each run used the actual app and its local dev server, a single worker and zero retries. No waits or assertions were relaxed.

Both checkouts used the same locked dependencies (Playwright 1.65.1), Node 24.22.3 and the available Chromium 141 headless shell. A temporary config selected that browser executable and a private loopback port, disabled failure videos, and disabled external browser name resolution. This is not the hosted environment: CI uses Node 22, its provisioned browser and the whole suite with retries. A passing isolated subset does not clear the red full runs or exclude order/resource-dependent failures. No runtime fix is justified by this comparison alone. Next: inspect hosted traces and compare repeated, focused runs under the same CI image before modifying legacy code.

Using the read-only preview configuration above (with only the local Chromium executable, network restriction and no failure videos overridden), all three classroom tests passed on the built root and all three passed on the built repository subpath. The control was the real lesson-catalog search. A separate Chromium back/forward-cache probe observed `pageshow.persisted === false` on the subpath: Back returned to Junior with notes hidden, but this does not establish an actual cached-snapshot restore. Physical classrooms, WebKit and other browsers remain unverified.

### Two-case local replay with the hosted Node and Chromium versions

CAD invalid replacement and Lessons launch both passed on the first attempt on `e16c8f5` (27.9 s) and `8737994` (23.9 s). The later test-only `229e5dd` does not alter those cases or their runtime inputs. We used Node 22.23.5, Chromium 159.0.8154.6, Playwright 1.65.1, one worker and one available retry, keeping the original timeouts. Local Debian, npm 11.19.1, narrower ordering, external browser DNS restrictions and failure-video settings differ from hosted CI. Trace output was outside the source tree because in-tree output caused Vite reloads locally; hosted logs did not show this behavior. The full hosted runs are still red.

## Cold public-entry JavaScript isolation

At baseline `b9b740c`, the built HTML preloaded Three and the entry statically imported Vite's dynamic-import helper from that vendor chunk. The fix assigns only `\0vite/preload-helper.js` to a neutral chunk. It does not turn preload handling off. Both base paths use the existing Vite/Rollup versions, with no app or worker changes.

| Route | Root JS bytes, before → after | Repository subpath JS bytes, before → after |
| --- | ---: | ---: |
| Home | 1,755,656 → 232,934 | 1,755,689 → 232,967 |
| Learn | 1,758,632 → 235,910 | 1,758,665 → 235,943 |
| Workstation | 3,293,930 → 3,294,050 | 3,293,974 → 3,294,094 |

Totals are unique requested JavaScript files through the target control appearing, three fresh Chromium 159 contexts per mode/base, with cache disabled by request routing and service workers/external traffic blocked. Per-file gzip estimates for public routes fell about 436 KB; these are not transfer measurements or a hosted latency claim. Local Workstation time to Lessons was noisier and median higher in the three post-change samples: Three now begins at the Workstation import instead of every HTML preload. This focused run is not enough to establish a Workstation latency impact either way.

Run the committed smoke after each matching build and verify the existing warmed offline test separately:

```sh
npm run build
node scripts/test-public-entry-production.mjs /ADVIS-NCSC/
node scripts/test-junior-offline.mjs /ADVIS-NCSC/
VERCEL=1 npx vite build
node scripts/test-public-entry-production.mjs /
node scripts/test-junior-offline.mjs /
```

The smoke requires the public routes not to request Three, API or model assets and requires the real Workstation Lessons search and Three request. Junior's fresh install and warmed offline reload, resume, and completion were verified at both bases. The worker is unchanged: an already-cached HTML response can still use old hashed assets offline, and a connected client gets newer HTML over the existing network-first navigation policy. This is not evidence that all pre-upgrade or fetched-once offline cache states behave identically; neither cache contents nor version are force-reset by this change.
