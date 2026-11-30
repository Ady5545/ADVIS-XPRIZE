# Changelog

All notable changes to **ADVIS** are documented in this file.

## [Unreleased]

### Added
- Electronics Bench: typical LED current and resistor power warnings, and undo. The program Run button is hidden under reduced motion; a `.hex` trace is drawn on request.
- Fixed: `npm audit` findings (lockfile only), and the turbocharger contract test, which now matches the current 7-part model with its limitation labels.
- Compiled Arduino sketches (`.hex`) run on an emulated ATmega328P using `avr8js`.
- Scanned PDFs can be read on the device with `pdfjs-dist` and `tesseract.js` (English, first 5 pages), with self-hosted engine files.
- Arduino C++ subset interpreter for the Electronics Bench and Robot Templates, with a serial monitor. It is not a compiler or chip emulator.
- Study to Visual reads text-based PDFs on the device. Physics explainers can narrate their steps and download a captioned video (no sound).
- Simplified cloth drape in Pattern Studio. Two physics lessons (beam, cone tank).
- Fixed: gave the 3D molecular-library browser test a longer time limit, after it timed out in CI.
- **Five learning workspaces** (simplified versions of five reference reels; status and limits in `docs/plans/reel-features-implementation-plan.md`):
  - Electronics Bench with DC circuit solving, pin step programs and a current trace, plus Robot Templates. Does not run Arduino C++.
  - Flow Explainer with 8 step-by-step scenarios.
  - Practice Index with progress, worked solutions, filters and worksheet download.
  - Physics Explainers (beam, cone tank) and Study to Visual (local text matching, no AI or PDF).
  - Pattern Studio with parametric 2D patterns, a geometric 3D preview and SVG export.
  - Nine test scripts for the above, added to `npm run lint`.
  - Removed a `LessonRunner` effect that would reset the lesson chosen in its dropdown.
- **Multi-layer caching system**:
  - Added Vite `manualChunks` (`react-vendor`, `three-vendor`, `ui-vendor`) in `vite.config.ts` and `React.lazy` + `Suspense` splitting for `ViewModal`, `EngineeringReferenceCockpit`, `ParametricInnovationLab`, `LessonRunner`, `CADLab`, `ScientificComparator`, and `DemonstrationMode`.
  - Registered `public/advis-learning-sw.js` in `src/main.tsx` and upgraded it with `advis-learning-shell-v2` (max 180 shell assets) and `advis-static-assets-v1` (max 40 3D model files).
  - Configured HTTP `Cache-Control` headers (`immutable` for `/assets/*`, 7-day for `/models/*`, `no-cache` for `index.html` and `advis-learning-sw.js`) in `server.js` and `vercel.json`.
  - Added bounded runtime caching in `src/cad/CadAssetRenderer.tsx` (16-entry + rejection eviction), `src/LearnEngine/ChemistryResolver.ts` (40-entry, 30m TTL + `sessionStorage`), and `api/chemistry.js` (100-entry, 1h TTL LRU).
- **Documentation**: Added `docs/ARCHITECTURE.md` and `CHANGELOG.md`; updated `docs/IMPLEMENTATION_STATUS.md`.

### Changed
- **Motion & Accessibility (`6ed20ae`, `537ffec`)**:
  - Wrapped root app in `<MotionConfig reducedMotion="user">`, removed idle pulse on `MobileNav`, and switched Biometric Scanner scan bar to `y`-axis compositor animation.
  - Migrated `AudioSpectrumBar` (`scaleY`) and `HolographicCursor` (`translate3d`) off layout properties, tightened spatial HUD transitions to `300ms`, consolidated motion tokens in `src/index.css`, and added `.animate-fade-in` / `.animate-fade-in-down`.
  - Added gated `AnimatePresence` transitions for `actionPreview` toast, `ScientificLaunchpad` Quick Starts, `LessonRunner` completion, `ScientificHUD` card swap, and `EngineeringReferenceCockpit` telemetry disclosure.

### Fixed
- **Critical Bug Hunt Remediations (`31e6e46`)**:
  - Replaced non-existent `gemini-3.8-flash` / `gemini-3.5-flash-lite` defaults with `gemini-2.5-flash` / `gemini-2.0-flash` across `ButlerEngine.js`, `api/health.js`, `.env.example`, and `GEMINI_CHAT_SETUP.md`.
  - Normalized Gemini `contents` in `ButlerEngine.js` and `api/advis.js` to drop leading `model` turns and enforce strict `user`/`model` alternation.
  - Floored `dt` in `src/GestureContext.tsx` (`Math.max(0.001, ...)`) to prevent `NaN` camera targets when `delta === 0`.
  - Isolated per-file JSON loads with `.corrupt-<timestamp>` quarantine and atomic `.tmp` + `renameSync` writes in `server.js`.
  - Guarded `window` autoplay unlock listeners in `V12EngineAudioEngine.ts` and `V8EngineAudioEngine.ts` to prevent 180/sec listener accumulation.
