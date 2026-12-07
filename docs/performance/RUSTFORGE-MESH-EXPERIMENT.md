# RustForge / fast-anything — bounded mesh-inspection experiment

**Base:** `a4bdd66cf1dc6769162e9e3ca23cb14793844ffe` (main, 7 December 2026). **Branch:** `perf/rustforge-fast-anything`.
**Status:** Stage 1 passed; stage 2a hosted browser admission probe committed for verification; production source, dependencies, routes, deployment and main unchanged. The owner requested a new branch and execution; release/merge and further candidate selection are not authorized by this request.

## Decision and skill routing

Follow the controlling [learning-first plan, §4](../advis-learning-first/IMPLEMENTATION_PLAN.md#4-conditional-performance-work-rust-only-if-proved). The sole initial candidate is `inspectTriangleMesh` in `src/AutonomousModelEngine/MeshQuality.ts`, called by `generateLocalAssembly`. It receives a Three.js BufferGeometry, calls computeBoundingBox (observable mutation), and consumes typed arrays and geometry methods. It is **not** an eligible plain-data return-only native replacement as written. A scanner result cannot override that. Node-API output is not browser WASM. OCCT, drape, rendering, GPU, network, and other candidates are excluded.

DevForge main pinned at `c781c7b01b5d16ecba8f524c384b5377eb01be5f`: [AutoForge](https://github.com/Affan0786isOP/DevForge/blob/c781c7b01b5d16ecba8f524c384b5377eb01be5f/.agent/skills/AutoForge/SKILL.md) owns lifecycle; [RustForge](https://github.com/Affan0786isOP/DevForge/tree/c781c7b01b5d16ecba8f524c384b5377eb01be5f/.agent/skills/RustForge) owns the selective acceleration route, including its fast-anything workflow, runtime/installation, safety/verification and provenance; worktree isolation, TDD/writing-good-tests, minimal engineering and QualityForge code-review preparation apply. AgentForge capability checks found no actual dispatch tool in this session: workstreams are sequential GPT-6.2, **not independent subagents**. Independent reviewer remains a release gate. No unrelated UI or animation change.

## Stages and stop gates

1. **Baseline and eligibility (this branch).** Use real local assembly generation with bounded synthetic fixtures; run existing assembly regression, twice compare deterministic results, record 30 warm iterations per fixture with A/A p50/p95, and sample V8 CPU. Use the reviewed fast-anything upstream pin `029942b822119bdbcb8a7762c59d257aec026a51` (1.6.0) in an ephemeral read-only CI runner; doctor/languages, scan --explain and scan --calibrate only. Record exact tool versions and observed blockers. The workload is an esbuild-generated Node bundle with Three external; scan is discovery only, **never** port/enable the bundle or other targets. A Node trace is not the required real browser trace. Existing hosted browser smoke failures on base run 47759927580 are unrelated pre-existing evidence, not fixed by this work.
2. **Admission.** On a real desktop browser, reproduce the same actual workstation assembly creation (small and large), cold/warm/worker contexts, both build bases and a representative mid-range machine; measure CPU vs GPU/network/GC/copy costs. If mesh inspection is not the dominant remaining CPU cost, stop and record no Rust. No automatic substitute candidate. Node timing alone does not admit a Rust port.
3. **Parity and alternatives.** Only after admission and separate prototype/toolchain approval, characterize original reports (normal/position/index checks, bounds mutation, normalization, degeneracy, welded topology, signed volume, error ordering) with independent fixtures. Compare existing TS, minimal optimized TS, and TS worker under same typed batched boundary; preserve bounding-box mutation on original owner, JS numeric/tie semantics and geometry ownership. If a pure plain-data Node seam is compatible, use fast-anything recording, Rust implementation, verify, enable only in isolated test copy, bench and check --max-slowdown 0, disable; never force. Keep holdouts private; do not commit .fast, recordings, native binaries or credentials. Otherwise use native RustForge porting/differential tools and document why. No native addon in production browser.
4. **Conditional WASM spike.** Only if previous gates support Rust: isolated lazy worker module, single-threaded, bounded typed inputs/outputs, feature flag off, cancellation terminal with no retry after cancel, supported failure fallback to TS only for current eligible request. Preserve default Workstation, Home/Learn/Junior isolation, no new browser requests for public modes, source/API semantics and offline caches. Test both build bases, desktop Chromium/WebKit, host asset/CSP/cache compatibility, physical representative hardware, and clean reproducible build. No release if host cannot safely support it.
5. **Quality and integration.** Independent reviewer (when available), fix/retest, compare against best validated TS/worker alternative. Proposed existing roadmap gates: p95 ≥25% improvement or ≥100 ms when p95 ≥400 ms; ≥30 deterministic iterations, cold costs separated, no >5% p95 regression on other required hardware, no >10% peak memory growth, ≤100 kB gzip incremental lazy WASM+glue absent separate approval; no public route bytes, privacy, cancellation, scientific or fallback regression. Record parity, exact measurements, distribution, toolchain, artifacts, rollback. Any inconclusive or failed evidence means no Rust release; leave main untouched.

## Run stage 1 locally

Requires repo dependencies installed from lockfile, Node 22+, and an explicitly approved verified fast-anything tool installation. No server, credentials, customer data or deployment.

```sh
node scripts/test-local-assembly.mjs
mkdir -p .tmp/mesh-quality-profile
./node_modules/.bin/esbuild scripts/mesh-quality-workload.mjs --bundle --platform=node --format=esm --packages=external --keep-names --sourcemap=inline --outfile=.tmp/mesh-quality-profile/workload.mjs
node .tmp/mesh-quality-profile/workload.mjs
node .tmp/mesh-quality-profile/workload.mjs --timings
node .tmp/mesh-quality-profile/workload.mjs --timings
node --cpu-prof --cpu-prof-dir=.tmp/mesh-quality-profile --cpu-prof-name=baseline.cpuprofile .tmp/mesh-quality-profile/workload.mjs
node scripts/summarize-mesh-profile.mjs .tmp/mesh-quality-profile/baseline.cpuprofile
fast-anything doctor
fast-anything languages
fast-anything scan --explain -- node .tmp/mesh-quality-profile/workload.mjs
fast-anything --json scan --calibrate -- node .tmp/mesh-quality-profile/workload.mjs
```

Use a disposable checkout. The branch-only CI workflow performs these checks on synthetic data. Timing is host-specific; the two runs provide initial A/A context, not a Rust speedup or performance pass. `.tmp/` is ignored; `.fast/` must remain untracked and not be shared. CI publishes bounded summaries, not recordings, and does not port, enable or deploy. Local environment lacks installed Three/esbuild, Rust/Cargo, fast-anything and network connectivity; actual execution must be verified from the isolated CI run or another authorized environment. No measured results claimed at authoring time.

## Stage 1 evidence (7 December 2026)

[CI run 47775396443](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47775396443), commit `13572403d4f2d3f4d387711cdbcf7d60634f061f`: all steps passed on Node 22.23.5, Rust/Cargo 1.100.1, pinned fast-anything 1.6.0. Two A/A runs, 30 warm iterations each:

| Fixture | Vertices | Triangles | p50 ms (runs 1/2) | p95 ms (runs 1/2) |
|---|---:|---:|---:|---:|
| Small | 316 | 204 | 0.61 / 0.81 | 2.09 / 2.19 |
| Mixed | 4,206 | 7,852 | 7.40 / 6.96 | 16.18 / 18.15 |
| Large | 113,032 | 209,408 | 104.61 / 96.81 | 120.50 / 113.27 |

3,485 timed V8 samples: 2,297.379 ms inclusive mesh inspection of 3,657.063 ms inclusive local assembly (62.82%); 57.53% of all sampled time. This is Node evidence only, not browser latency or a speedup. All emitted scan candidates were marked `worth_porting: false`; the bundled entry-script blocker is a measurement harness limitation, and the production inspector's geometry mutation is an independent semantic blocker. No recording, native port or enable was attempted. The hosted runner reported deprecated action runtime warnings, not a test failure.

## Stage 2a: hosted browser admission probe

The new branch-only workflow builds minified Vite production bundles with local source maps for each base and uses the existing command dock (`Ask ADVIS`, `Send command`) to generate the identical synthetic fixtures. It captures per-command CDP main-thread profiles with source-mapped inclusive inspection/assembly stacks, non-idle/GC time, wall click-to-visible-title time, resource and optional heap observations. Three fresh browser contexts per fixture, each followed by a same-document warm command with a distinct model name. External HTTP requests and remote generation are blocked; no production credentials, deployment, or persisted user data. It validates the existing local assembly contract first, checks title visibility/no remote generation/no page errors, and closes each isolated context. Source maps are never published by this workflow.

Limitations: hosted headless Chromium is not representative physical hardware or WebKit; routed contexts disable HTTP cache and service workers are blocked for reproducibility. The warm command measures loaded-document behavior, not a warmed HTTP or controlled service-worker cache. Click-to-title is not a first rendered frame/GPU benchmark. CPU source maps can miss inlined frames; missing or sparse candidate samples are inconclusive. These probes cannot alone admit a WASM prototype. Stage 2 still needs representative desktop/browser and cache evidence, followed by the parity/TypeScript alternatives gate. No production code or feature flag has changed.

## Stage 2a result and admission decision (7 December 2026, Claude)

The branch was merged into `claude/practical-faraday-7ywp9z` so it could be deleted. Two defects in `scripts/mesh-quality-browser.mjs` had kept the probe from running. Both are now fixed:

- The remote-generation route regex was over-escaped, which made the script fail to parse.
- CDP `timeDeltas` can include small negative values, and the script rejected them. They are now counted as zero.

The fixed predicate matches `/api/advis` and `/ADVIS-NCSC/api/chemistry/...`. It does not match `/api/advisor`, `/apix/advis` or `/api/history`. `CHROMIUM_PATH` optionally selects a local browser. Both workflows are now manual (`workflow_dispatch`) because their trigger branch no longer exists.

**Run:**
- Chromium 158 (headless, SwiftShader) in a cloud container.
- Base `/`, a `VERCEL=1 vite build --sourcemap` build of the experiment branch.
- `node scripts/test-local-assembly.mjs` passed first.
- 3 repeats per fixture. Each repeat is a fresh document followed by a warm command in the same document.
- 0 page errors, 0 external requests and 0 remote-generation requests.

All times are in milliseconds and show the range across the 3 repeats.

| Fixture | Phase | Click to visible title | Active main thread | Assembly (inclusive) | Mesh inspection (inclusive) | Mesh share of active % |
|---|---|---|---|---|---|---|
| small | fresh | 4402.0–4536.2 | 4436.5–4584.1 | 2.9–4.0 | 0.1–1.1 | 0.0–0.0 |
| small | warm | 1659.8–1770.2 | 1731.4–1843.2 | 1.1–1.8 | 0.0–0.2 | 0.0–0.0 |
| mixed | fresh | 3934.2–4737.0 | 4595.6–4782.8 | 27.1–34.7 | 1.3–12.8 | 0.0–0.3 |
| mixed | warm | 1793.6–1890.9 | 1858.1–1995.7 | 12.0–20.8 | 4.2–11.3 | 0.2–0.6 |
| large | fresh | 4415.8–5406.5 | 5092.9–5588.9 | 134.8–243.8 | 61.1–112.5 | 1.2–2.0 |
| large | warm | 2440.5–2704.8 | 2549.3–2852.5 | 119.3–148.8 | 39.0–58.7 | 1.4–2.1 |

**Decision: stop; no Rust for mesh inspection.** In the real browser flow, mesh inspection takes at most 2.1% of active main-thread time, even for the large 80-part fixture. It is 39–113 ms of a 2.4–5.6 s interaction. The Node profile's 63% share was a share of the assembly function alone, not of the user-visible task. Under §4 of the learning-first plan, a candidate that is not the dominant remaining CPU cost is stopped, and no other candidate is chosen automatically.

**Limits:**
- Base `/ADVIS-NCSC/` was not run.
- One hosted headless Chromium only, not WebKit or physical mid-range hardware.
- The SwiftShader GPU inflates frame and render time, but the share is computed against active main-thread CPU.

The owner's separate performance-only programme is tracked in `docs/rust-port/ROADMAP.md`.
