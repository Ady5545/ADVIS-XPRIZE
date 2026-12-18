# Development and diagnosis

## Run locally

Use a recent Node 22 release as in the static workflow, npm, and Rust via rustup with Cargo. Check both crates' `rust-toolchain.toml` files for pinned versions. From the repository root use the following setup on a fresh checkout.

```sh
npm install --legacy-peer-deps
rustup target add wasm32-unknown-unknown
npm run dev
```

The dev script synchronizes MediaPipe and OCR assets, builds drape and AVR WASM, then starts Express with Vite middleware. Default port is 3000. Try `http://localhost:3000/?mode=workstation` and check `/api/health` independently. Running only Vite skips Express. If Cargo fails check the active toolchain inside each crate and rerun `npm run build:drape-wasm` or `npm run build:avr-wasm`.

## Configuration

| Setting | Where to look |
|---|---|
| `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_MULTIMODAL_MODEL` | Server-side environment. See `.env.example`, `server.js` dotenv and `ButlerEngine.js`. Keep credentials out of Vite variables, logs and commits. |
| `PORT`, `DISABLE_HMR`, `NODE_ENV` | Express listener, dev middleware and production file serving. Set NODE_ENV to production when serving the built bundle. |
| `VITE_ADVIS_API_BASE_URL` | Build-time client setting for `advisApiUrl` in App. Defaults to same origin. Check each fetch before assuming it uses this helper. Chemistry uses a root-relative URL. |
| `ADVIS_ALLOWED_ORIGINS` | Comma-separated additional origins for serverless handlers. Check preflight and actual origin when the static site calls another host. |

## Verify changes

1. Run the nearest package script in the feature guide. Inspect `package.json` for exact chains. `npm run lint` runs many validators and runtime tests. It does not cover every script. For TypeScript diagnostics use `npx tsc --noEmit` separately.
2. Install Chromium once with `npx playwright install chromium`. Use `npx playwright test e2e/workstation-navigation.spec.ts` or the relevant spec. `npm run test:e2e` runs the configured suite. `playwright.config.ts` starts dev, waits on 127.0.0.1 port 3000 and may reuse a local server. Check for a stale process if an edit appears ignored.
3. `npm run build` prepares assets and WASM, runs chemistry and selected CAD tests, builds the Vite client and bundles Express via esbuild. `npm start` runs `dist/server.cjs` and still requires external packages. Build success alone leaves other flows untested.

## Deployment and offline issues

- `.github/workflows/static.yml` describes the Pages build and CI checks. `vite.config.ts` uses /ADVIS-NCSC/ outside Vercel and / on Vercel. Use the configured base for asset paths. Pages serves static content and needs a reachable API for remote functions.
- `vercel.json` selects `scripts/vercel-install.sh`, build output and cache headers. Compare [serverless and Express routes](assistant.md#backend) before assuming deployment parity.
- `src/main.tsx` registers `public/advis-learning-sw.js` after load in production Workstation and Junior. Welcome, Home and Learn can still be under an existing worker's scope. The main entry posts `advis:warm` for its mode. `emitPrecacheManifest` writes the Junior dependency graph and full manifest, embedding both packs in the production worker. Inspect `junior-manifest.json`, `precache-manifest.json` and scope-specific caches. See [offline verification](../junior/OFFLINE_CACHE_HANDOFF.md). Test both a fresh online visit and a warmed offline reload. Remote AI, PubChem and uncached language assets need connectivity. Run `npm run test:offline`.
- For camera failures check secure context, permissions, local assets and `advis-camera-permission-denied`. For missing 3D content isolate asset URL, WebGL availability, renderer dispatch and animation gating. For lost work distinguish history-entry state, browser storage, worker memory and server persistence before clearing anything.
