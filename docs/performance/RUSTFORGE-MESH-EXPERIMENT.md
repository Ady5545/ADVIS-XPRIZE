# RustForge / fast-anything — bounded mesh-inspection experiment

**Base:** `a4bdd66cf1dc6769162e9e3ca23cb14793844ffe` (main, 7 December 2026). **Branch:** `perf/rustforge-fast-anything`.
**Status:** Stage 1 evidence harness; production source, dependencies, routes, deployment and main unchanged. The owner requested a new branch and execution; release/merge and further candidate selection are not authorized by this request.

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
