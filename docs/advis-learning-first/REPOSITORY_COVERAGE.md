# Repository coverage and baseline

**Scope:** immutable ADVIS-NCSC `f9967267956513d2a17898fd9b9a222e6caa146e` (main), pinned DevForge `fa57952342b51d54275a0318f9fdce3382018440`, compared with Junior `e16c8f56a81cd1d8b2c03501d83dbc657e7ce2b6`. This is a planning audit, not a proof of exhaustive semantic understanding, clean CI, shipped functionality, or source ownership.

## Inventory reconciliation

[Git tree](https://api.github.com/repos/Ady5545/ADVIS-NCSC/git/trees/f9967267956513d2a17898fd9b9a222e6caa146e?recursive=1): untruncated, **2,335 tracked files, 82,098,958 bytes**. Partitioned by path and exact Git blob SHAs:

| Bucket | Files | Level of inspection |
| --- | ---: | --- |
| ADVIS app, tests, plans, docs, wiring, archived helpers, local rules, and generated dependency lock | 530 | Full text retrieved; structural line scan and focused semantic review of redesign-facing flows. Includes all 246 src files, 50 scripts, 11 E2E specs, 4 API and 4 shared files, 40 text docs, 5 plan docs, both public text files, CI, root files and 28 text files under local rule directories. Dependency lock parsed as 431 package entries, not a dependency security audit. |
| Non-identical or ADVIS-local text in `.agent/skills/` | 302 | Fetched text (or deduplicated by exact SHA); structural scan, not a runtime dependency or every-line semantic review. Includes two paths for the identical 2,326,397-byte token measurement utility; scanned one exact copy end-to-end (50,033 split lines). No local skill/script executed. |
| Exact byte matches to pinned DevForge blobs | 1,078 | Git blob equality, audited as tool imports; no redundant all-file semantic reread. The canonical live skills selected for this plan were fetched separately. The repository's historical synchronization doc pins an older version and also documents local-only extensions. |
| Vendored/reference examples in `reference_repos/` | 407 | Inventoried path/type, not audited as application product source; do not alter/import them based on this plan. Validate actual runtime dependencies/asset licensing before any future reuse. |
| Opaque visuals, audio/video/font or geometry and PDF pitch exports outside those imported buckets | 18 | Path/size/hash inventory; no frame extraction, PDF rendering, or binary inspection. Associated text pitch docs read via docs coverage. See exact exclusion list below. |
| Total | 2,335 | All tracked entries classified from source tree; working directory, ignored files, credentials, users' content and external deployments are outside the audit. |

### What actually happened

- Full text staged for **832 tracked text paths** across first two buckets, allowing two identical utility paths to count once for retrieval. ~339,956 split lines including duplicate count; `split('\n')` counts a trailing empty line when present, not SLOC. Batch read line bodies for structural evidence of imports/exports, URL parsing, requests, storage, sensor/API access, and tests. This is machine traversal; it does **not** mean 339,956 lines were placed in model context and semantically read individually. One transient fetch timeout (`update_states.js`) succeeded on retry. No first-party text fetch blocker remained under this scope.
- Focused semantic review covered root handoff and architecture; local AGENTS intent and design compatibility; public boot/SEO, Vite/base paths/hosting and worker; routing/mode/currentView, storage and sensor/UI initialization; Express and serverless adapters, key configuration, current request limits and fallback; focused lesson/study/supporting workstation boundaries; baseline workflow/test suite and Junior separation. Client flow review in long files used full fetched text plus targeted line ranges, not every line individually reasoned about. Next reviewers should independently read exact edited ownership files end-to-end before writing code. Worked plans are design proposals, not measurements on a running build.
- Full application tests were **not run** in this docs-only pass. Hosted job inspection shows the exact main source run [47618705966](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47618705966) and separate consolidated Junior run [47655856140](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47655856140) both failed the browser startup/narrow viewport test step. Earlier main evidence is 50 passed, eight failed and one flaky; don't treat historical scoped Junior wins as all-app green or use older failure counts for a newer SHA. Reproduce main vs candidate with comparable browser, traces and workers. No branch/deployment protection or host alias state qualified by a docs source audit.
- Reading historical project documents is not approval to execute scripts, to pull in vendor code, to register an external service, to merge Junior or to deploy. A different release authority can still be required for collaborator-owned routes, content, school use and privacy policy.

### Code map for implementation ownership and targeted deep read

- **App wiring / state:** `src/main.tsx` mounts the main app with tracking and imports precision bootstrap; `src/App.tsx` (2,839 split lines) coordinates messages, permissions, voice, model selection, tool routes and workspace transforms. `Sidebar.tsx`, `MobileNav.tsx`, `ViewModal.tsx` represent existing discovery/dialog behavior. `src/index.css`, `advis-theme.css`, `advisMotion.css` style the old world; avoid CSS leaks into new entry. `TrackingProvider.tsx`, `MediaPipeAdapter.tsx`, `useSpeechRecognition.ts`, `GestureContext.tsx` remain behind explicitly selected spatial scope.
- **Provider and persistence:** `ButlerEngine.js`, `server.js`, `api/advis.js`, `api/health.js`, `api/history.js`, `api/chemistry.js`, `KnowledgeEngine.js`, `src/MemoryService.ts`, `src/MemoryManager.tsx`; verify separately on each host. Do not reinterpret the existing history and snapshot storage as an authenticated multi-user boundary.
- **Educational and engineering:** `src/LearnEngine/` chemistry/workspace; `src/learning/` schema, session, catalog, progress; `src/study/` PDF/OCR and matcher; `src/practice/` lesson-based recall; `src/explainers/` physics and flow; `src/pattern/` garment drafting/preview; `src/electronics/` bench/solver/programming/robot; `src/cad/` import, models, certification and measurement. `src/scientific/`, `src/generators/`, `src/AutonomousModelEngine/` and asset infrastructure are preservation areas, not first-wave redesign tasks. `src/workshop/`, `src/theatre/`, `src/models/` have their own schemas/state/behavior; use contracts rather than moving internals.
- **Build and offline:** `index.html`, `vite.config.ts`, `vercel.json`, `.env.example`, `public/advis-learning-sw.js`, `package.json`, `package-lock.json`, `playwright.config.ts`, `.github/workflows/static.yml`, `scripts/` and `e2e/`. Root historical patch/fix scripts and borrowed examples are not application entry points or instructions to run.
- **Junior and classroom:** on separate active `integration/advis-junior`, consult its own `docs/junior/IMPLEMENTATION.md`, research and teacher starter kit, plus exact-head CI; this main tree does not contain it.

### Exact opaque, non-imported exclusions

- `.agent/rules/frontend-creation/unslop/references/refs/beacon-engraving.webp`
- `.agent/rules/frontend-creation/unslop/references/refs/meadow-3d.webp`
- `.agent/rules/frontend-creation/unslop/references/refs/story-dashboard-frames.webp`
- `.agent/rules/frontend-creation/unslop/references/refs/unslop-dashboard-after.webp`
- `.agent/rules/frontend-creation/unslop/references/refs/unslop-hero-after.webp`
- `.agent/skills/token-optimizer/assets/dashboard-demo.gif`
- `.agent/skills/token-optimizer/assets/dashboard-demo.mp4`
- `.agent/skills/token-optimizer/assets/dashboard-overview.png`
- `.agent/skills/token-optimizer/token-optimizer/assets/dashboard-demo.gif`
- `.agent/skills/token-optimizer/token-optimizer/assets/dashboard-demo.mp4`
- `.agent/skills/token-optimizer/token-optimizer/assets/dashboard-overview.png`
- `docs/xprize/pdf/ADVIS-XPRIZE-all-3.pdf`
- `docs/xprize/pdf/pitch-review.pdf`
- `docs/xprize/pdf/pitch-script.pdf`
- `docs/xprize/pdf/pitch-strategy.pdf`
- `public/models/base.glb`
- `public/models/ldr.glb`
- `public/models/resistor_10k.glb`
