# ADVIS → Rust port roadmap

Owner request (2026-12-07): "Recode this webpage in Rust", using DevForge `RustForge`
(`.agent/skills/RustForge`, routes `port-to-rust` + `port-from-typescript` from
rewrite-rs/skills @ `3401e96`).

## Rules this port follows

- **A port preserves behaviour and does nothing else.** Improvements go on the follow-up list and ship after parity is proven.
- **Leaf-first and incremental.** No big-bang rewrite. Each module goes through five phases: seam, characterize, port, run both, then cut over and delete the TypeScript.
- **Parity is measured.** A differential harness runs both implementations on the same inputs and reports how many inputs and float elements it compared and how many differed, not just pass/fail.
- **`AGENTS.md` still applies.** The port must not change the look, motion, gestures or persistence of the Spatial OS.

## Scope (revised 2026-12-07)

The owner narrowed the port to **the performance-heavy parts of the site only**. A module is ported only when measurement shows it costs real CPU time on the user's device. Everything else stays in TypeScript: the React/R3F interface, light pure logic, data catalogs and the backend. The earlier plan of porting every computation module and the backend (waves 2–5 of the first draft) is cancelled.

## Measured candidates (Node 22, this container)

| Module | Workload | Cost | Thread | Verdict |
|---|---|---|---|---|
| Cloth drape (`src/pattern/drape.ts`) | skirt, 120 steps | ~70 ms TS, ~60 ms wasm | worker | Ported (wave 1) |
| AVR emulator (`src/electronics/avr.ts` over `avr8js`) | 1 s of 16 MHz | 331 ms | **main** | **Heavy**: playback spends ~33 ms per 100 ms tick, the trace takes ~1.3 s, and scrubbing the robot slider to 60 s takes ~19 s |
| Arduino sketch interpreter | blink, 60 s | 1–2 ms | main | Light, not ported |
| Circuit solver | ≤64 components | <1 ms | main | Light, not ported (the wave started earlier was cancelled) |
| Hologram particles | 46 points | negligible | rAF | Light |
| Mesh inspection (`inspectTriangleMesh`, local assembly from the command dock), from the GPT-6.2 experiment merged from `perf/rustforge-fast-anything` | browser, small/mixed/large fixtures | ≤2.1% of active main thread (39–113 ms of 2.4–5.6 s, large fixture) | main | Light in the real flow; stopped, no Rust (see `docs/performance/RUSTFORGE-MESH-EXPERIMENT.md`) |
| 3D steady state (idle hologram, idle V12 workspace) | Chromium CPU profile, 6 s | JS 0–4% of main thread | main / GPU | Light on the CPU: frame time is spent rendering on the GPU (SwiftShader here), which Rust cannot speed up |
| Opening the V12 engine (Demonstrations → Project into 3D Workspace) | Chromium CPU profile | ~560 ms in drei `RoundedBox` → `toCreasedNormals` (BufferGeometryUtils), ~660 ms shader compile/link | main | **Heavy, one-off.** Each `RoundedBox` instance recomputes creased normals; the generators render many (V8Precision 36 call sites, V12IndustrialCutaway 20, many in loops). Recommended fix is TypeScript, not Rust: share one geometry per size. Shader compile time is driver/GPU work and Rust cannot change it. |

## Waves

| Wave | Module | Seam | Status |
|---|---|---|---|
| 1 | `src/pattern/drape.ts` (cloth solver) | `drape.worker.ts` | **Phases 1–5 done**: `rust/advis-drape/`. Cut-over complete: `drape.ts` deleted, the worker runs the wasm, built on every deploy. `npm run test:drape-parity` compares against the frozen TypeScript oracle `scripts/fixtures/drape-reference.json` (56 inputs, 52,224 Float32 elements, 0 mismatching). |
| — | `RoundedBox` creased-normal cost on model load | generators | **Done in TypeScript** (not Rust): `src/generators/SharedRoundedBox.tsx` shares one geometry per size; `toCreasedNormals` time on V12 open ~355 → ~32 ms; geometry identical to drei (101 parameter sets) |
| — | AVR emulator off the main thread | `src/electronics/avr.worker.ts` | **Done in TypeScript**: on-demand worker; trace freeze 734 ms → sandbox floor; parity 51,163 comparisons |
| 2 | AVR emulator in Rust | `rust/advis-avr/`, `src/electronics/avrRust.ts` | **Phases 1–4 done; behind an off-by-default switch** (`localStorage['advis_avr_engine'] = 'rust'`). Lockstep with avr8js after every instruction, CPU plus timers 0–2, interrupts, GPIO and USART TX: 0 mismatches over 4.13M instructions. All `AvrBatch` streams are equal. p95 time to emulate 60 s: −74 to −80% in node, −59 to −64% in Chromium, against a 25% bar. Making it the default (phase 5) needs owner approval. |

## Blockers before any cut-over (phase 5)

1. **Build toolchain in deployment. Resolved (owner decision): install Rust in the builds.** `vercel.json` `installCommand` runs `sh scripts/vercel-install.sh`, which installs a minimal Rust toolchain with the `wasm32-unknown-unknown` target when cargo is absent (kept short in a script; the 367-character inline command coincided with failing deployments); the GitHub workflow uses `dtolnay/rust-toolchain`; `npm run build` builds the `.wasm` on every deploy and no generated binaries are committed. `rust/advis-drape/rust-toolchain.toml` pins the toolchain to Rust 1.100.1 for all environments (as does `rust/advis-avr/rust-toolchain.toml`, CI and `scripts/vercel-install.sh`). Every later wave repeats this pattern.
2. **Fallback policy and offline. Resolved for wave 1.** `vite.config.ts` already adds `dist/assets/*.wasm` to `precache-manifest.json` and the service worker caches `.wasm`; verified with a real build and an offline browser run (the drape worked with the network off). No TypeScript fallback is kept, as RustForge prescribes.
3. **Cut-over acceptance (applies to every wave).** The parity harness must report zero mismatches, `npm run lint` and the end-to-end tests must stay green, and the module must be checked in a real browser. Wave 1 met all three.
