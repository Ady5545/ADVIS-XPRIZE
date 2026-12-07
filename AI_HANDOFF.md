# AI Handoff — ADVIS-NCSC RustForge / fast-anything

**Date:** 2026-12-07 (Asia/Kolkata)  
**Repository:** [Ady5545/ADVIS-NCSC](https://github.com/Ady5545/ADVIS-NCSC) (private collaboration repository; not Affan's separate repository)  
**Working branch:** [perf/rustforge-fast-anything](https://github.com/Ady5545/ADVIS-NCSC/tree/perf/rustforge-fast-anything)  
**Base main:** a4bdd66cf1dc6769162e9e3ca23cb14793844ffe  
**Last implementation commit:** 2805bdaa789219502e66c8c36f3796e5f8d1ff59  
**Status (superseded 2026-12-07 by Claude):** Branch merged into `claude/practical-faraday-7ywp9z` for deletion. The browser probe was repaired and run. Mesh inspection is ≤2.1% of active main-thread time, so the experiment stopped with **no Rust**. See [the experiment doc](docs/performance/RUSTFORGE-MESH-EXPERIMENT.md#stage-2a-result-and-admission-decision-7-december-2026-claude) and `docs/rust-port/ROADMAP.md`. The sections below are historical.

## 1. Mission and authorization

Continue the owner-requested selective performance experiment using DevForge RustForge and its pinned fast-anything workflow. Do not rewrite ADVIS in Rust. Preserve all four entry modes, scientific/model fidelity, data boundaries, accessibility, existing TypeScript APIs, and offline functionality. Work on the existing performance branch; do not merge, deploy, delete branches, or change main without separate authorization. Another branch, pre-rust at d378b6843fb852d6f8c36893f0893537efdfe5de, was observed during the handoff; it was not created or modified by this work. Verify live refs and any intervening changes before editing.

Use independent subagents for implementation/review if the active host actually supports dispatch; record actual model/agent identities. The previous GPT-6.2 session could access GitHub but could not launch independent agents, run a local authenticated checkout, or install the runtime locally. CI provided execution. Do not represent sequential workstreams as independent reviews.

## 2. Required context and skills

Read the complete AI_CHAT.md first, especially Messages 38–41, then AGENTS.md, the actual current branch/tree, package.json, and the relevant tests. Read [experiment plan](docs/performance/RUSTFORGE-MESH-EXPERIMENT.md) and [learning-first plan §4](docs/advis-learning-first/IMPLEMENTATION_PLAN.md#4-conditional-performance-work-rust-only-if-proved) before making decisions. The latter controls admission and release. Read architecture and mode entry rules if editing shared code; do not widen scope.

DevForge inspected revision: c781c7b01b5d16ecba8f524c384b5377eb01be5f. Recheck its current revision, but preserve pinned reproducibility and local ADVIS rules. Relevant upstream skill paths:
- [AutoForge](https://github.com/Affan0786isOP/DevForge/blob/c781c7b01b5d16ecba8f524c384b5377eb01be5f/.agent/skills/AutoForge/SKILL.md): lifecycle, authority, isolation, test-first and completion gates.
- [RustForge](https://github.com/Affan0786isOP/DevForge/tree/c781c7b01b5d16ecba8f524c384b5377eb01be5f/.agent/skills/RustForge): read references/fast-anything/{workflow,runtime-and-installation,verification-and-safety,PROVENANCE}.md and references/rust-skills-map.md. Select port-to-rust, port-from-typescript, rust-testing, rust-performance, rust-ffi/supply-chain only as applicable.
- QualityForge/code-review-workflow and its requesting.md and code-reviewer.md; AutoForge/test-driven-development and writing-good-tests.md; AutoForge/using-git-worktrees; .agent/rules/minimal-robust-engineering.md. Use AgentForge only if actual delegation is available and selected. No unrelated skills by default.

Pinned [fast-anything upstream](https://github.com/EL4CTEO/fast-anything/tree/029942b822119bdbcb8a7762c59d257aec026a51): 029942b822119bdbcb8a7762c59d257aec026a51, v1.6.0, reviewed Rust minimum 1.88. Supports Node/TS via Node-API, not direct browser WASM. Do not force enable, run automatic agent dispatch, change recorded expectations, expose holdouts, or commit raw .fast state.

## 3. Verified state and evidence

| Run / commit | Outcome |
|---|---|
| [47775396443](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47775396443) / 1357240 | PASS, original assembly tests, deterministic A/A workloads, CPU profile, pinned runtime build, doctor/languages/scan |
| [47777440924](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47777440924) / 2805bda | PASS, repeat Node baseline after sharing fixtures |
| [47777441168](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47777441168) / 2805bda | FAIL, both production bases built; browser script failed to parse before measurement |
| [47759927580](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47759927580) / main a4bdd66 | Pre-existing wider browser smoke failure; not fixed or attributed to this experiment |

Two A/A runs per Node CI job, each with 3 warmups and 30 measured iterations per fixture. Times are milliseconds, not FPS or browser latencies.

| Fixture | Vertices / triangles | Original p50 (A/B) | Original p95 (A/B) | Repeat p50 (A/B) | Repeat p95 (A/B) |
|---|---:|---:|---:|---:|---:|
| Small | 316 / 204 | 0.61 / 0.81 | 2.09 / 2.19 | 0.32 / 0.36 | 3.18 / 3.00 |
| Mixed | 4,206 / 7,852 | 7.40 / 6.96 | 16.18 / 18.15 | 6.37 / 6.28 | 17.00 / 18.84 |
| Large | 113,032 / 209,408 | 104.61 / 96.81 | 120.50 / 113.27 | 88.47 / 89.80 | 103.50 / 139.51 |

Original: 3,485 CPU samples; inclusive inspection 2,297.379 ms of local assembly 3,657.063 ms = 62.82% (57.53% of all sampled time). Repeat: 3,210 samples; 2,165.652 ms of 3,417.566 ms = 63.37% (58.40% of all sampled time). These corroborate a promising Node hotspot, not a browser result or a speedup. Hosted timing variability is visible.

Node v22.23.5, Rust/Cargo 1.100.1 and fast-anything v1.6.0 verified on original runner. The 13 emitted candidates were all marked worth_porting=false: the scanner sees an esbuild-bundled entry script; inspectTriangleMesh also mutates a Three.js BufferGeometry via computeBoundingBox and uses object methods. Return-only replay cannot preserve that side effect. Never port the generated bundle. No port, replay, enable, or WASM was attempted.

## 4. Current blocker — fix this first

Both jobs in browser run 47777441168 (job IDs 146487981376 for /ADVIS-NCSC/ and 146487981889 for /) fail at scripts/mesh-quality-browser.mjs:95 with SyntaxError: Invalid regular expression flags. The authored literal contains double backslashes before slashes:

```js
if (/\\/api\\/(?:advis|chemistry|generate-structure)(?:\\/|$)/.test(target.pathname)) {
```

Use a correctly escaped literal in the actual JS source, e.g.:

```js
if (/\/api\/(?:advis|chemistry|generate-structure)(?:\/|$)/.test(target.pathname)) {
```

Or use a tested pathname-segment predicate with equivalent semantics. Do not weaken the remote-generation blocking assertion. This is a suggested repair, not an already executed fix. Confirm it matches the root and prefixed routes and does not match similar non-API paths. Add an early syntax check to the browser CI before costly browser install/build. Check all new scripts.

```sh
node --check scripts/mesh-quality-browser.mjs
node --check scripts/mesh-quality-workload.mjs
node --check scripts/mesh-quality-fixtures.mjs
node --check scripts/summarize-mesh-profile.mjs
node scripts/test-local-assembly.mjs
```

Verify syntax before committing, and rerun both matrix jobs after the fix. The browser runner uses CDP and source maps, so also inspect missing maps, inlined frames, missing timing samples, page errors, model-title selectors, command length/fixture limits and blocked requests. Do not hide failures or accept zero mesh samples as a performance pass. If an actual browser path fails, diagnose that separately rather than changing application behavior to make the benchmark pass.

## 5. Files and reproduction

| File | Role |
|---|---|
| src/AutonomousModelEngine/MeshQuality.ts | Candidate: inspectTriangleMesh |
| src/AutonomousModelEngine/LocalAssemblySpec.ts | Caller: generateLocalAssembly; geometry ownership, 500k vertex budget |
| scripts/test-local-assembly.mjs | Existing assembly regression, geometry integrity and local behavior |
| scripts/mesh-quality-fixtures.mjs | Shared bounded synthetic small/mixed/large fixtures |
| scripts/mesh-quality-workload.mjs | Node assembly workload and A/A timing |
| scripts/summarize-mesh-profile.mjs | Node V8 sample aggregation |
| scripts/mesh-quality-browser.mjs | Actual Workstation command dock, CDP source-mapped profiles; broken at line 95 |
| .github/workflows/rustforge-mesh-profile.yml | Node baseline and fast-anything CI |
| .github/workflows/rustforge-mesh-browser.yml | Branch-only matrix for Pages and Vercel build bases |
| docs/performance/RUSTFORGE-MESH-EXPERIMENT.md | Decision gates and detailed reproduction |
| AI_CHAT.md | Append-only chronological handoff; update after meaningful work |

With approved tools and a clean isolated checkout, install locked dependencies using npm ci --legacy-peer-deps; follow the experiment doc for Node commands. Use the browser workflow for production diagnostic builds: npm run sync:mediapipe, vite build --sourcemap with VERCEL empty for /ADVIS-NCSC/ and VERCEL=1 for /. Install Chromium via the pinned project Playwright. Run node scripts/mesh-quality-browser.mjs with the matching base. Rebuild before switching bases. Never publish diagnostic source maps. No production keys, API calls, real user data or deployment.

## 6. Remaining plan, in dependency order

1. **Repair and run browser evidence.** Fix line 95, validate syntax, test route predicate, rerun both builds. Read the actual logs, not only job conclusions. Measure the actual command-dock interaction, source-mapped main-thread stack share, wall time, GC and resource observations. Hosted headless Chromium (3 repeats per fixture) is an admission probe, not a final benchmark: routes disable HTTP cache, service workers are blocked, and a visible title does not establish GPU/first-render completion. Collect representative mid-range hardware, Chromium/WebKit, cold and warm HTTP cache, warmed service-worker, network/GPU/GC/copy evidence as prescribed in the roadmap.
2. **Admission decision.** If mesh inspection is not the dominant remaining CPU cost in the representative browser workload, stop; report no Rust. Do not switch candidates automatically. If supported, confirm the separate prototype and toolchain authorization and pre-register acceptance budgets before implementing.
3. **Parity and best TS baseline.** Preserve bounds mutation and caller ownership in the original adapter. Characterize existing normal/position/index checks, issue order, normalized coordinates, JS rounding/ties, degeneracy, topology welding/edge winding, signed volume, malformed inputs, numeric tolerances and failure behavior. Use independent fixtures and differential checks. Compare current synchronous TS, a minimal optimized TS variant, and a TS worker using the same typed boundary. Do not confuse worker offload with Rust acceleration.
4. **Conditional Rust route.** Only after admission, create a pure plain-data seam in a disposable copy with an importable module, supported Node runtime and bounded synthetic workload. Run doctor/languages/scan --explain, scan --calibrate, choose explicit eligible hotspot ID, port, implement only the authorized Rust file, verify with independent edge tests and unchanged recordings, enable without force in isolation, confirm native binding, bench --runs 5, check --runs 5 --max-slowdown 0, report and disable. Inconclusive, regression, output mismatch or failed parity blocks acceptance. If unsupported, use RustForge's ordinary native profiling and differential porting route and disclose the limit.
5. **Conditional WASM evaluation.** A native Node addon does not ship to the browser. If evidence warrants it, design the approved lazy single-threaded Rust/WASM worker behind an off-by-default flag, with bounded typed requests, copy/ownership accounting, current request IDs and terminal cancellation. Do not detach live geometry buffers. TS fallback only for allowed current requests after supported runtime failures; no retry after cancel, stale results, mode exit, revoked eligibility, unsafe input or exhausted timeout. Preserve CSP, offline caches, production bases and public mode isolation. Verify clean build, both hosts, dependency provenance, original fallback and rollback. No changes to Home/Learn/Junior loading or startup.
6. **Quality gates and decision.** Independent review if available, fix and retest. Require the roadmap's proposed >=25% p95 task reduction or >=100 ms where original p95 >=400 ms, compared to best validated TS/worker on agreed representative hardware. At least 30 measured deterministic iterations per configuration, separate cold and warm costs, no >5% p95 regression elsewhere, no >10% peak memory increase, <=100 kB gzip incremental lazy WASM+glue unless approved, no new Home/Learn requests or bytes, and no privacy, scientific, cancellation or correctness regressions. Record actual evidence and reviewer limitations; stop/remove experimental shipping code when benefit is unproven. Keep main untouched until owner approves integration.

## 7. Handoff contract

Before changing anything, check live main and branch tips, working tree and latest AI_CHAT. Preserve all unrelated user changes. Use a new isolated worktree if locally available; never blindly reset/rebase/force-push. Keep raw recordings, holdouts, traces, credentials, compiled artifacts and .fast out of commits. Append a dated AI_CHAT message for each meaningful handoff; include branch, commit, exact checks and actual outcomes, blockers and next action.

Report back with changed files, commit SHA, CI links, measurements, limitations and the next concrete step. Do not claim background work, independent reviews, Rust implementation, or a performance gain that has not been demonstrated.

**Immediate next action: repair scripts/mesh-quality-browser.mjs:95, run node --check, and rerun the browser CI matrix on the existing branch.**
