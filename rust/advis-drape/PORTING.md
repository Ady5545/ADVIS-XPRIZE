# advis-drape: port of `src/pattern/drape.ts` to Rust/WebAssembly

Phases 1-5 done (leaf-first, behaviour-preserving). Phase 5 (cut-over) is described at the end: production now
runs this crate through `drape.worker.ts`, and `src/pattern/drape.ts` is deleted.

## Item correspondence

| TypeScript | Rust |
| --- | --- |
| `drape(patches, {pinnedAbove, bodyAt, steps})` | `drape(&[Patch], &DrapeOptions) -> Result<Vec<Vec<f32>>, DrapeError>` (`src/lib.rs`) |
| `DrapePatch {positions, indices}` | `Patch<'a> {positions: &[f64], indices: &[u32]}` |
| `DrapeOptions` | `DrapeOptions {pinned_above, body: ElliptBody, steps}` (default 120 via `DrapeOptions::new`) |
| worker's `bodyAt` closure | `ElliptBody::at` (`{waist_radius, hip_radius, hip_depth, depth}`) |
| `WELD/GRAVITY/DAMPING/ITERATIONS` | same consts |
| string key of `Math.round(x/WELD)` | `weld_cell` -> `[u64;3]` of f64 bits of `js_round(v/WELD)+0.0` (`js_round` = JS half-up rounding; `+0.0` merges -0/0) |
| `Math.hypot(dx,dy,dz)` | `hypot3` (V8 algorithm) |
| `Math.min/Math.max` | `js_min/js_max` (NaN-propagating) |
| `Math.atan2/sin` | `libm::atan2/libm::sin` |
| weld `Map`/`Set`, edge key `min*count+max` | `HashMap<[u64;3],u32>`, `HashSet<u64>` (same first-seen order) |
| `src/pattern/drapeWasm.ts` (new) | JS wrapper over `src/wasm.rs` exports `advis_alloc/advis_dealloc/advis_drape` |

## Test correspondence

`scripts/test-drape.mjs` skirt assertions (finite, waist pinned, seams sewn, hem hangs in < 40 and folds > 1,
outside body >= 11.99, stretch bound, determinism) -> Rust `tests::skirt_scenario` + `tests::deterministic`.
Extra Rust tests: `js_round_matches_spec`, `hypot_matches_known_v8_values`, `empty_inputs`, `error_cases`,
`hypot_matches_node_table`, `wasm_shim_roundtrip` (shim exercised natively, success and error path).
`scripts/test-drape-parity.mjs` is the differential harness (50 inputs, bitwise Float32 comparison).

## Intended divergences

- Invalid input is an error (JS silently produces NaN garbage): positions or indices length not a multiple of 3,
  index out of range, non-finite position (JS would weld all NaNs together under the key "NaN"), non-finite
  options. Also non-positive waist/hip radius, hip depth or depth (the worker already rejects these). The wasm
  wrapper throws `RangeError`. None of these are in the parity corpus (tested for rejection only).
- `steps` is mapped to the JS loop count in `drapeWasm.ts` (NaN or <= 0 -> 0, else `ceil`); steps above 4294967295 (incl. Infinity) throw `RangeError` (JS would loop practically forever). Rust `steps` is a `u32`.
- The wrapper rejects any index that is not a non-negative integer (`RangeError('index out of range')`) instead of letting `Uint32Array.set` truncate 1.5 to 1.
- Indices are `u32` (JS accepts any number; negative/fractional indices are garbage in JS anyway).
- `bodyAt` is not a callback: only the worker's elliptical profile exists in Rust.
- Weld key is f64 bits of the rounded cell rather than a decimal string; equivalent for finite input
  (including huge values, where `i64` would saturate).
- Math source is target-specific: wasm32 builds call `f64::sin`/`f64::atan2` from std (compiler-builtins' vendored musl/fdlibm libm) while native builds use the `libm` crate (a `cfg(not(wasm32))` dependency). Vercel's build image has no C compiler, and libm's build script needs a linker, so the wasm build must not depend on it. Both are the same fdlibm algorithms; bit-exactness with V8 is proven by `npm run test:drape-parity`.

## Quirks kept

Gauss-Seidel edge order (first-seen), `|| 1e-9` for zero/NaN length, pinned test on the welded first-seen start
position, welded vertices keep the first-seen position (later patches' own coordinates are discarded), ripple
association `((0.05*min)*sin)`, unreferenced vertices are still welded/ripple'd/simulated, indices-less
patches work, a degenerate triangle (repeated index) contributes its non-degenerate edges only, no fused
multiply-add anywhere (Rust does not contract by default).

## Follow-ups

- (Done) direct hypot cross-check: `tests::hypot_matches_node_table`, 36 triples with node-generated bit patterns; 13 differ from plain sqrt.
- `libm::sin/atan2` are used explicitly so native tests match V8's fdlibm. In wasm, swapping them for std's gave 0 differing
  elements in the corpus (std also resolves to a software libm there), so the explicit choice is for native fidelity.
- `pkg/` and `target/` are git-ignored; the wasm is built on every deploy (see Phase 5).

## Verification (commands and real results)

All run from `/home/user/ADVIS-NCSC` (cargo ones in `rust/advis-drape`), cargo 1.97.0.

- `cargo build --release --target wasm32-unknown-unknown` -> ok (wasm is 49,223 bytes).
- `cargo test` -> 8 passed, 0 failed.
- `cargo clippy --all-targets -- -D warnings` -> clean; also `cargo clippy --target wasm32-unknown-unknown -- -D warnings` clean.
- `cargo fmt` -> applied (only to this crate).
- `npm run test:drape` -> "Cloth drape tests passed."
- `npm run test:drape-parity` (builds the wasm first) ->
  - Inputs compared: 56 (includes steps 1.5, 0.2, -1, NaN, 2.0000001, 0); float elements compared: 52224; NaN elements in reference output: 0
  - Differing elements (bitwise): 0; max abs diff: 0; shape mismatches: 0; error cases rejected: ok (also steps Infinity / 2^32, fractional and negative indices)
- Harness sensitivity (temporary mutations, reverted): `f64::round` instead of `js_round` -> 538 differing elements
  (weld half-boundary cases); plain `sqrt` instead of V8 hypot -> 2 differing elements in the mesh corpus (the Rust table test is the strong check); `floor` instead of `ceil` for steps -> caught by the fractional steps cases; std `sin/atan2` -> 0 differing.
- Timing, skirt case (2 patches x 651 vertices, 120 steps), median of 10 after a warm-up, node:
  TS ~68-69 ms, wasm ~60-61 ms (informational; wasm timing includes copying in/out).

(The phase 1-4 run above predates the cut-over; see Phase 5 for the final verification.)

## Phase 5: cut-over (done)

Owner decision: install Rust in the builds and build the wasm on every deploy; no generated binaries in git.

Deleted: `src/pattern/drape.ts` (the TypeScript solver). Its `DrapePatch` type moved to `src/pattern/drapeWasm.ts`.

Changed:
- `src/pattern/drape.worker.ts` loads `rust/advis-drape/pkg/advis_drape.wasm` once (lazy, cached promise; a failed load is not
  cached so a later request retries) via `import wasmUrl from '...wasm?url'` and
  `WebAssembly.instantiate(await (await fetch(wasmUrl)).arrayBuffer())`, then calls `drapeWasm`. Same validation, same message
  protocol (`{ positions }` with a transfer list, or `{ error }`; load failures read "Cloth solver failed to load: ...").
  `GarmentPreview.tsx` needed no logic change (only a comment that named `drape.ts`).
- Toolchain: `rust/advis-drape/rust-toolchain.toml` (pinned to Rust 1.100.1, minimal profile plus clippy/rustfmt, wasm32 target) so local, CI and Vercel agree;
  `scripts/build-drape-wasm.mjs` finds cargo on PATH or `~/.cargo/bin` and runs in the crate directory;
  `npm run build` and `npm run dev` build the wasm first; `vercel.json` `installCommand` runs `sh scripts/vercel-install.sh`, which installs the pinned Rust 1.100.1 toolchain; `.github/workflows/static.yml` installs Rust and runs `cargo fmt --check`, `cargo clippy -D warnings`,
  `cargo test` and `npm run test:drape-parity`; `npm run lint` includes `test:drape-parity`.
- Oracle: `scripts/fixtures/drape-reference.json` holds, per corpus input (56), an id, the element count and the SHA-256 of the
  raw little-endian Float32 bytes of each patch, recorded from the TypeScript `drape()` immediately before deletion
  (`node scripts/test-drape-parity.mjs --record`, which needs a checkout that still has `src/pattern/drape.ts`, i.e. git
  history before the cut-over). The seeded corpus lives in `scripts/test-drape-parity.mjs`; the test now compares the wasm
  against the fixture hashes. Mutation check: `f64::round` instead of `js_round` makes 4 inputs (the weld half-boundary
  cases) fail; reverted.
- `scripts/test-drape.mjs` now runs the same assertions through `drapeWasm` (waist = hip = 12, depth = 1, hipDepth = 1, which is
  equivalent to the old `bodyAt: () => [12, 12]`); it builds the wasm if missing.
- Offline: `vite.config.ts` already collects `dist/assets/*.wasm` into `precache-manifest.json`, and the service worker serves
  `.wasm` from its shell cache (`isShellAsset`). No change was needed; verified in a real build and an offline browser run.

Verification: `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test` (8 passed), `npm run test:drape`,
`npm run test:drape-parity` (56 inputs, 52,224 elements, 0 mismatching), `npx tsc --noEmit`, `npm run build`, `npm run lint`,
the Pattern Studio e2e specs, and a production-server browser run (wasm served as `application/wasm`, 200; "Simplified cloth
drape ready."; works offline from the service worker cache).
