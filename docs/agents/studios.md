# Workstation studios

These tools mount directly from `src/App.tsx`. Check close and reopen behavior when changing workers, playback or storage.

## Electronics Bench and Robot Templates

Start under `src/electronics/`.

| Symptom | Trace |
|---|---|
| Incorrect circuit, reading or layout | `ElectronicsBench.tsx` → `CircuitModel.ts`, `benchModel.ts`, `CircuitSolver.ts` → `BreadboardView.tsx`, `Bench3DView.tsx`, `BenchInstrumentPanel.tsx`. The DC steady-state solver uses idealized parts. Preserve singular-system diagnostics. |
| Wrong pin timing | `ProgramPanel.tsx`, `Sequencer.ts`, `BenchSignals.ts`, `playback.ts`. `compileProgram` in `sketch.ts` handles a bounded integer sketch subset. Check `SKETCH_LIMITS` before extending syntax. |
| Compiled program fails | `HexLoader.tsx`, `loadHex` in `avr.ts`, `avr.worker.ts`, `avrCore.ts`. Intel HEX runs through bounded ATmega328P emulation. Check the implemented timers, digital outputs and serial support before assuming peripheral support. |
| Engine mismatch | avr8js is the default. `advis_avr_engine` in local storage selects `rust` on module load. Reload and check the console for fallback. Trace `avrRust.ts` into `rust/advis-avr/`. |
| Robot motion | `RobotTemplates.tsx` and `poseAt` in `robot.ts` animate car, drone and arm examples. Check sketch, HEX, bench input or arm controls. Motion is illustrative kinematics. |

Circuit JSON persists under `advis.electronics-bench.v1` with import/export. The separate `robotBridge.ts` publishes and reads sampled pin history under `advis.electronics.robot-pin-history.v1`. Check session fallback, same-page events and cross-tab storage events. A saved circuit alone does not imply a fresh pin trace.

Run the relevant checks with `npm run` followed by `test:circuit`, `test:bench-examples`, `test:sequencer`, `test:sketch`, `test:avr`, `test:avr-worker-parity`, `test:avr-engine-parity`, `test:robot` or `test:robot-bridge`. Browser coverage starts at `e2e/electronics-workflows.spec.ts`.

## Pattern Studio

Under `src/pattern/`, `PatternStudio.tsx` owns design selection, measurements, ease, fabric and library management. Preserve the legacy `PATTERN_PROJECT_KEY` read path alongside `PATTERN_LIBRARY_KEY`. See `PatternDesignProject.ts` for serialization.

- Follow `drafting.ts` → `PatternDrawing.tsx` for outlines. Check `FabricSwatches.ts`, `FabricMarker.ts` and `FabricMarkerPanel.tsx` for fabric choices and layout. Verify physical dimensions and page tiling in `print.ts`.
- `GarmentPreview.tsx` wraps outlines onto a form, then requests drape via `drape.worker.ts` → `drapeWasm.ts` → `rust/advis-drape/`. Keep the base geometry available while calculating. Match returned surfaces to the current geometry and dispose replaced surfaces.
- Run `npm run test:pattern-drafting`, `npm run test:pattern-print`, `npm run test:drape` and `npm run test:drape-parity`. Rebuild WASM after Rust changes.
