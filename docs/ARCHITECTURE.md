# ADVIS System Architecture

**ADVIS (Aadyant's Visual Intelligence System)** is a full-stack Spatial AI and Scientific Visualization workstation built with React 19, Three.js / React Three Fiber, Framer Motion, Tailwind CSS v4, Express, and Vercel Serverless Functions.

## High-Level Layers

| Layer | Key Modules | Responsibility |
|---|---|---|
| **Client Shell & Motion** | `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/advisMotion.css` | `<MotionConfig reducedMotion="user">` root boundary, `React.lazy` route/modal splitting, spatial HUD (`ScientificHUD`), and voice/gesture command dock (`InputArea`). |
| **3D Spatial & CAD Engine** | `src/SpatialObjectEngine.tsx`, `src/cad/CadKernelService.ts`, `src/cad/CadAssetRenderer.tsx` | R3F scene graph, GLB assembly rendering, OpenCASCADE (`occt-wasm`) STEP/BREP tessellation, and bounded in-memory CAD model caching. |
| **Chemistry & Learning** | `src/LearnEngine/ChemistryResolver.ts`, `src/learning/LessonRunner.tsx`, `src/learning/LessonProgress.ts` | Local chemistry library + PubChem 3D conformer resolution (`assertValidStructureResult`), guided lessons, and local progress persistence. |
| **AI & API Backend** | `server.js`, `ButlerEngine.js`, `api/advis.js`, `api/chemistry.js`, `api/health.js`, `api/history.js` | Gemini (`gemini-2.5-flash` / `gemini-2.0-flash`) conversational core with alternating `user`/`model` turn normalization, PubChem SDF parser, and atomic `.data/*.json` persistence. |

## Learning Workspaces

Each opens from the sidebar as a lazy-loaded full-screen window. `STANDALONE_VIEWS` in `src/App.tsx` keeps `ViewModal` closed for them.

| Folder | Pure logic | UI |
|---|---|---|
| `src/electronics/` | `CircuitModel`, `CircuitSolver` (nodal analysis), `Sequencer`, `sketch` (Arduino C++ subset), `avr` (`.hex` emulation), `robot`, `benchModel` | `ElectronicsBench`, `BreadboardView`, `ProgramPanel`, `RobotTemplates` |
| `src/explainers/physics/` | `models` (on `SimulationEngine`), `domains/AnalyticalModels`, `recordVideo` | `PhysicsExplainerWorkspace` |
| `src/explainers/flow/` | `scenarios` (data and validator) | `FlowExplainerWorkspace`, `FlowScene` |
| `src/practice/` | `practiceRows` (reads the lesson catalog and progress) | `PracticeIndex` |
| `src/study/` | `matcher` (local keyword and unit rules), `pdf` (text extraction), `ocr` (scanned pages; assets from `scripts/sync-ocr-assets.mjs`) | `StudyVisualizer` |
| `src/pattern/` | `drafting`, `drape` (cloth solver) | `PatternStudio`, `GarmentPreview` |

## Multi-Layer Caching Architecture

1. **Build Chunking (`vite.config.ts`, `src/App.tsx`, `src/ViewModal.tsx`)**:
   - `manualChunks` isolates `react-vendor`, `three-vendor`, and `ui-vendor` from application code for long-term browser cache retention.
   - Heavy secondary workspaces (`ViewModal`, `EngineeringReferenceCockpit`, `ParametricInnovationLab`, `LessonRunner`, `CADLab`, `ScientificComparator`, `DemonstrationMode`) load lazily via `React.lazy` + `Suspense`.
2. **Service Worker (`public/advis-learning-sw.js`)**:
   - Registered in production via `src/main.tsx` at `${import.meta.env.BASE_URL}advis-learning-sw.js`.
   - `advis-learning-shell-v2`: Stale-while-revalidate for JS/CSS/WASM/JSON/SVG/font assets (capped at 180 entries); Network-first for HTML navigation.
   - `advis-static-assets-v1`: Cache-first for static `.glb`/`.gltf`/`.step`/`.stp`/`.brep`/`.brp` assets (capped at 40 entries).
   - `/api/*`, `/health`, and media streams are strictly bypassed (`NO_CACHE_PATHS`).
3. **Origin & Edge HTTP Headers (`server.js`, `vercel.json`)**:
   - `/assets/*`: `public, max-age=31536000, immutable`.
   - `/models/*`: `max-age=604800` (7 days).
   - `index.html` and `advis-learning-sw.js`: `no-cache` / `must-revalidate`.
4. **Runtime Caches**:
   - `src/cad/CadAssetRenderer.tsx`: Bounded 16-entry `Map<string, Promise<CadModelData>>` with automatic rejection eviction.
   - `src/LearnEngine/ChemistryResolver.ts`: 40-entry, 30-minute TTL memory + `sessionStorage` cache (`advis.chem.cache.v1`) re-validated via `assertValidStructureResult`.
   - `api/chemistry.js`: 100-entry, 1-hour TTL in-memory LRU cache around PubChem lookups.
