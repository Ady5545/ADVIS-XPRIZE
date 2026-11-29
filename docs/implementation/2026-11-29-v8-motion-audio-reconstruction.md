# Phase 3 Implementation Report — V8 Motion and Audio Contracts

**Repository:** `Ady5545/ADVIS-NCSC`  
**Reconstructed:** 29 November 2026  
**Scope:** V8-only motion and synthesized-audio consistency, with pure regression contracts.

## Implemented

1. **One kinematic source of truth.** `src/scientific/V8Kinematics.ts` defines the shared bank/cylinder layout, representative firing order, crank-throw phase, slider-crank piston position and illustrative valve-lift windows. The V8 renderer and controller/HUD use the same definitions.
2. **Audio math made independently testable.** `src/scientific/V8AudioMath.ts` resolves finite synthesis profiles from bounded RPM, speed and volume inputs, and defines explicit playback gates for muted, paused and zero/invalid-RPM states.
3. **Playback controls hardened without removing browser safeguards.** The existing audio engine's AudioContext unlock listeners, suspended-context recovery and cleanup are retained. The synthesis calculations now use the pure helper functions, finite input bounds, safe volume normalization, explicit stopped state, and accurate running-context status.
4. **Regression tests added.** The motion contract checks crank-angle alignment, firing sequence and bank labels, piston travel limits, valve-lift windows and finite outputs. The audio contract checks harmonic relationships, monotonic RPM response, clamps, and non-start/mute/pause gates.
5. **CI wiring preserves previous work.** The existing `test:kinematics` now runs its reference vectors plus the new V8 motion and audio contracts. The CAD evidence and explosion/hierarchy checks remain intact.
6. **Scope stays limited.** This tranche does not make a V12 geometry change and does not label the V8 physically validated or CAD-certified.

## Verification gate

The historical V8 motion/audio contracts passed on their original branch. This reconstruction must pass current-head GitHub checks, including TypeScript, production build and browser smoke, before it is considered integrated.

## Limitations

These tests establish internal model/control consistency only. They are not a dyno comparison, measured acoustic validation, OEM-specific engine reference, or proof of physical dimensions and performance. The synthesized sound remains an educational texture, not a recording or validated acoustic model.
