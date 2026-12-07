# ADVIS → Rust port roadmap

Owner request (2026-12-07): "Recode this webpage in Rust", using DevForge `RustForge`
(`.agent/skills/RustForge`, routes `port-to-rust` + `port-from-typescript` from
rewrite-rs/skills @ `3401e96`).

## Rules this port follows

- **A port preserves behaviour and does nothing else.** Improvements go on the follow-up list and ship after parity is proven.
- **Leaf-first and incremental.** No big-bang rewrite. Each module goes through five phases: seam, characterize, port, run both, then cut over and delete the TypeScript.
- **Parity is measured.** A differential harness runs both implementations on the same inputs and reports how many inputs and float elements it compared and how many differed, not just pass/fail.
- **`AGENTS.md` still applies.** The port must not change the look, motion, gestures or persistence of the Spatial OS.

## End-state decision

| Layer | Size | Decision | Why |
|---|---|---|---|
| React UI, R3F/drei scene, Framer Motion, Tailwind, holographic HUD | ~50k lines TSX | **Stays in TypeScript** | Rust web UI frameworks (Leptos, Dioxus, Yew) have nothing like React Three Fiber, drei, postprocessing or Framer Motion. A rewrite would mean a new 3D engine on wgpu or three-d, rebuilt from zero. That is a new product, not a port, and it would break the single visual language `AGENTS.md` requires. |
| Third-party engines: MediaPipe Hands, pdf.js, tesseract.js, occt-wasm, avr8js | — | **Kept** | They are already WebAssembly or C++ compiled to WebAssembly. Rewriting them is out of scope. |
| Pure computation modules (solvers, simulators, interpreters, validators) | ~25k lines TS | **End state B: Rust core compiled to WASM, behind the module's existing TypeScript interface** | They are CPU-bound, deterministic and testable. These are the modules where Rust makes the product faster and more robust. |
| Backend: `server.js`, `ButlerEngine.js`, `KnowledgeEngine.js`, `api/*.js` | ~3.4k lines JS | **End state A (standalone Axum binary), but only if the deployment target changes** | Vercel runs `api/*.js` as Node functions. A Rust backend needs either Vercel's community Rust runtime or a different host. **Owner decision required** before phase 3. |

## Waves (each module goes through phases 1–5 on its own)

| Wave | Modules | Seam | Status |
|---|---|---|---|
| 1 | `src/pattern/drape.ts` (cloth solver) | `drape.worker.ts` | **Phases 1–4 done, audited**: `rust/advis-drape/`, `npm run test:drape-parity` (56 inputs, 52,224 Float32 elements, 0 differences). Cut-over waits on the toolchain decision below. |
| 2 | `electronics/CircuitModel` + `CircuitSolver` (nodal analysis), `Sequencer`, `sketch` (Arduino subset interpreter) | `ElectronicsBench` imports | Not started |
| 3 | `scientific/SimulationEngine`, `V8Kinematics`, `V8AudioMath`, `domains/AnalyticalModels`, `cad/CadExplosionMath` | Their module exports | Not started |
| 4 | `LearnEngine/ValenceValidator`, `shared/chemistry-contract.mjs`, `study/matcher` | Their module exports. The chemistry contract also runs on the server. | Not started |
| 5 | Backend (only after the hosting decision) | HTTP routes, one at a time (strangler pattern) | Blocked on owner decision |

Not planned for porting: data and catalog files (`SpatialLibrary`, `LessonCatalog`, `ChemistryDatabase`). They are data, not computation. Rust would add a serialization cost at the WASM boundary and bring no gain.

## Blockers that must be cleared before any cut-over (phase 5)

1. **Build toolchain in deployment.** Vercel (`npm run build`) and the GitHub workflow have no Rust compiler. Options:
   - Install `rustup` with the `wasm32-unknown-unknown` target in CI and Vercel.
   - Or build the `.wasm` in CI and commit it.

   This needs a decision, because it changes the release pipeline.
2. **Fallback policy.** RustForge says the TypeScript copy is deleted at cut-over. ADVIS runs offline through a service worker, so the `.wasm` must be added to the precache list in `public/advis-learning-sw.js` before cut-over.
3. **Cut-over acceptance.** The parity harness must report zero differing elements, `npm run lint` and the end-to-end tests must stay green, and the module must be checked in a real browser.
