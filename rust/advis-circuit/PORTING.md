# advis-circuit: port of `CircuitModel.ts` (solver parts) + `CircuitSolver.ts`

Status: phases 1-4 done (seam, characterize, port, run both). Production still uses TypeScript.
Note: a message from the parent session said wave 2 may be cancelled because a 64-component solver is not
performance-heavy. Treat this crate as optional; nothing depends on it.

## Correspondence
| TypeScript | Rust |
|---|---|
| `stripOfHole`, `validateCircuit`, `groupConnected`, `buildNetlist` | `model.rs` (`strip_of_hole`, `validate_circuit`, `UnionFind`/`group_connected`, `build_netlist`) |
| `gaussianSolve`, `solveState`, `idealEdges`, `longestPaths`, `findUnlimitedLoop`, `findAmbiguousLed`, `solveCircuit` | `solver.rs` |
| `Number#toString` in messages | `jsnum.rs` (tested) |
| wasm boundary | `ffi.rs` (only `unsafe`, wasm32 only), `lib.rs::solve_circuit_json`, `src/electronics/circuitWasm.ts` |
| `scripts/test-circuit-solver.mjs` cases | `tests/solver.rs` (subset) + every circuit in `scripts/test-circuit-parity.mjs` |

Not ported (not needed by the solver): `serializeCircuit`, `parseCircuit`, `netAtHole`, exported constants.

## Intended divergences
- Malformed JSON text (TS cannot receive it) -> refused result, one `INVALID_STRUCTURE` diagnostic, message "The circuit is not valid JSON: ...".
- Where TS would throw `TypeError` (`via.get(at)!` missing; unreachable for validated circuits) -> same refused shape via `CircuitError::BrokenPredecessorChain`.
- JSON numbers outside f64 range (e.g. `1e400`) fail to parse here; `JSON.parse` gives Infinity (then rejected as INVALID_VALUE).
- `referenceOfNet` is optional in the TS type but always present in its output; always emitted here.
- Extra export `solve_circuit_with_limit(ptr,len,f64)` carries `maxIterations`.

## Quirks kept
`!(abs > 1e-12)` NaN catch; `if (factor)` skipping 0/-0/NaN; strict `>` pivoting; four sequential stamps when both pins share a net;
net naming by the union-find root (`parent[rootB]=rootA`); output order by active-part first use; `-0` currents preserved.

## Follow-ups (not done)
wasm is 239 KB (serde_json); try `opt-level="s"`/wasm-opt. Cut-over needs toolchain in CI/Vercel and SW precache.

## Verification (real output)
- `cargo test`: 4 unit + 5 integration passed; `cargo clippy --all-targets -- -D warnings` (native and wasm32) clean; `cargo fmt --check` ok.
- `npm run test:circuit` passes.
- `npm run test:circuit-parity`: circuits compared 679 (79 fixed, 600 seeded random); outcomes solved=325, SINGULAR_SYSTEM=27, OPEN_CIRCUIT=20, SOURCE_SHORT=154, LED_NO_CURRENT_LIMIT=8, rejected input=138, NOT_CONVERGED=7; numeric fields compared 1542; differences 0 (JSON text differences 0); max abs diff 0.
- Timing, 41-part ladder, mean of 300: TypeScript 1.081 ms, Rust/WASM incl. JSON 0.373 ms (informational).
- Mutation check: changing `CURRENT_EPSILON_A` made the harness report a difference.
