# advis-drape: port of `src/pattern/drape.ts` to Rust/WebAssembly

Phase 1-4 (leaf-first, behaviour-preserving). Production still uses the TypeScript solver; `drape.worker.ts`,
`drape.ts`, `GarmentPreview.tsx`, vite config, `build` and `lint` are untouched.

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
- Not wired to the worker or vite; loading the .wasm in production (fetch/URL handling, fallback) is a later phase.
- `pkg/` and `target/` are git-ignored; CI does not build wasm yet.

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

Not run: browser execution of the wasm, `npm run lint`/`build` (unchanged), any CI.
