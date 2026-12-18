# Junior offline cache: measured cost and acceptance gates

## Current implementation

Vite locates the Junior root by finding the chunk that contains `src/junior/JuniorApp.tsx`. Lazy boards share helpers with the app, so the chunk can lack a facade module ID. The map, pipe, scene, magnet, comic, balance, weaving, light, railway, pixel, calendar, float, woodland story, melody, plot, picnic, track, ramp, mosaic, juice, poem, water state, lift, puppet, token bag, post office, wind, sorting, pottery, fairground, poster, sound, canal lock, printmaking, marble machine, acting, material, belt drive, paper folding, pegboard, dictionary, animal cycle, lighthouse, camera, bus, editing, river, crane, dance, biscuit, kitten, Moon, maze, bouquet, digit lock, spelling, seed travel, drawbridge, kite, pyramid, vocabulary, pond, waterwheel and glass boards load on demand and must remain available after a warm offline reload. The offline check also opens the next Maths activity from the counting recap.

Vite follows the entry's static dependencies and the Junior root's static and dynamic dependencies including CSS. It writes `junior-manifest.json`, preserves the full `precache-manifest.json` for compatibility and embeds disjoint asset lists in the built service worker. No client supplies URLs. Junior warms only its pack. Workstation warms Junior first and then its additional files.

The worker groups cache entries by registration path, build and pack. It reuses concurrent warm jobs and writes the shell last. Incomplete downloads can retry on the next visit. If an older build is open, its exact asset URLs remain available. Cleanup preserves the previous complete generation of each mode and skips multi-client sessions. The two pre-split caches remain read-only fallbacks. The first visit needs a connection.

Run `npm run test:offline` for isolated failure, retry, concurrency and scope checks. After a Pages build, run `node scripts/measure-junior.mjs /ADVIS-NCSC/` and `node scripts/test-junior-offline.mjs /ADVIS-NCSC/`. Repeat with `/` after building with VERCEL=1. Use fresh browser contexts. The measurement sums on-disk sizes of requested manifest paths, including repeat requests. It is not compressed network transfer.

### Local Chromium measurements, 17 December 2026

| Production build | Manifest requests | Unique files | Uncompressed requested bytes |
| --- | ---: | ---: | ---: |
| Root before split | 79 | 70 | 67,031,977 |
| Root with globe | 20 | 11 | 740,512 |
| Pages with globe | 20 | 11 | 740,546 |

The full build now lists 72 assets. These figures count manifest files only, including separate page and worker requests. The root comparison represents about 98.9% fewer requested bytes. The globe is cached for offline use, but its JavaScript runs only on request.

Run `node scripts/test-workstation-warm.mjs /ADVIS-NCSC/` or `node scripts/test-workstation-warm.mjs /` against the matching build. This checks the Junior to Workstation transition, a 10 × 20 × 30 mm BREP box, synthetic text recognized by the cached OCR library, and offline return to Junior. It does not test scanned PDF import. The concurrency, fallback and scope checks use mocked service-worker events. A live two-scope deployment upgrade and physical-device storage-pressure checks remain field tests.

## Historical baseline and original acceptance criteria

Historical evidence (2026-12-10): diagnosis and proposal, not an implemented fix. These measurements describe the named baseline, not the current main branch. Baseline: `afe537f6824ef967b6cba638fc67012bc2b8ec31`. Junior renders without loading the adult UI, but its service worker still warms the adult asset pack.

## What a Junior-only visit requested

Opened `/ADVIS-NCSC/?junior=1` on a local static server in a fresh Chromium 158 desktop context. No interaction during capture, no API requests. The server counted finished HTTP 200 responses and uncompressed body lengths for paths in the generated 63-entry precache manifest. Request counts include duplicates; these are not unique cache sizes, compressed production transfers, or page-load timings.

| Fresh context | All requests | Manifest requests | Manifest bytes | Desktop CAD WASM |
| --- | ---: | ---: | ---: | ---: |
| Service workers blocked (diagnostic control only) | 7 | 6 | 278,788 | No request |
| Current service worker allowed | 73 | 69 | 66,721,065 | One request, 22,225,005 bytes; response present in Cache Storage |

After warming, the Junior user could disconnect, reload, count three stars, advance, reload again, and resume at **Try together · 2/3**. This is evidence for the Pages base only, not evidence that CAD, OCR or root-base offline worked in this run.

The document, Vite entry graph, precache worker/manifest logic and CAD WASM were real. An unavailable Rust toolchain meant that the unrelated garment/AVR engines were represented by minimal local WASM modules. They were neither used nor validated. Full-build transfer totals can therefore differ. Do not ship placeholders or use them to pass release gates.

## Reproduce and compare

1. Check out the baseline, install the lockfile (`npm ci --legacy-peer-deps`), build the real worker prerequisites with the pinned Rust target, and run the normal production frontend build. Serve the built output on loopback under its configured base with a request log. Record status, path and actual response body length, not resource timing from the page (it misses worker fetches).
2. Open Junior in a fresh browser context with workers blocked and record the requests after the heading appears and the network goes idle. Repeat in a **new** context with workers allowed. Wait for activation and warm completion; on the existing build check that the manifest's hashed OCCT WASM response is cached. Never reuse a previous context's cache.
3. Compare successful requests with the actual generated manifest, separately listing CAD, OCR, media/model assets and duplicates. Check `node scripts/test-junior-offline.mjs /ADVIS-NCSC/`. Rebuild with the root base and rerun with `/`. Do not treat a missing CAD cache entry alone as proof that it wasn't downloaded: check the server log.

## Smallest design to take through review

Keep one worker URL/scope **per deployment base** and preserve the shell/navigation fallback. Build a Junior pack from its actual entry graph (including shared JS/CSS), rather than substring exclusions against filenames. Warm that pack when visiting Junior; a later Workstation visit requests the existing complete pack, including OCR/CAD. Readiness must mean all required assets for that pack/build are cached, not merely that a worker is activated. Repeated and simultaneous requests should share a single warm operation. Do not substitute unregistering the worker, or removing adult assets globally.

Namespace cache keys and readiness by **scope path + build + pack**: Cache Storage is shared across an origin, not isolated by service-worker scope. When migrating from the old shared v4 shell/static v1 caches, stage new assets first; retain fallback for still-open old clients. Do not delete another scope's caches or purge all shared old entries when only one scope upgraded. Failed/partial warms must remain retryable, not marked ready.

## Required before any runtime change can ship

- **Cold Junior, both bases:** zero requests for CAD WASM, adult OCR, 3D models or Workstation-only assets (not just absent from storage). The first ever offline visit must not claim readiness. After a successful Junior warm, disconnect: reload, open Count with me, advance, reload, resume, and finish. No progress migration.
- **Workstation first and Junior → Workstation:** allow full Workstation warm, disconnect and reload. Exercise local CAD on a simple box and offline OCR on a synthetic printed word; compare results to the existing baseline, not merely presence of asset files. Reopen Junior offline and complete a lesson. No calls to remote generation or recognition.
- **Concurrent tabs, upgrade and failure:** start both modes together; do not redownload the shared pack or lose offline features. On a shared origin, warm old/root and old/Pages scopes, leave an old tab open, update one scope, then test online/offline reload in both. Simulate interrupted warming and retry without clearing existing working caches. No readiness claim for incomplete packs. No accounts, telemetry or real classroom material.

The original report predates the pack split described above.
