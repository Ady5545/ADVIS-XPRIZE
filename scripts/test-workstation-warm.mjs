import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';

const base = process.argv[2];
assert.ok(base === '/' || base === '/ADVIS-NCSC/', 'Expected base argument "/" or "/ADVIS-NCSC/".');

// Exact OpenCASCADE ASCII BREP for a 10 x 20 x 30 mm solid box (volume = 6000 mm^3).
const BOX_BREP = `
CASCADE Topology V3, (c) Open Cascade
Locations 0
Curve2ds 24
1 0 0 1 0
1 0 0 1 0
1 30 0 0 -1
1 0 0 0 1
1 0 -20 1 0
1 0 0 1 0
1 0 0 0 -1
1 0 0 0 1
1 0 0 1 0
1 0 10 1 0
1 30 0 0 -1
1 10 0 0 1
1 0 -20 1 0
1 0 10 1 0
1 0 0 0 -1
1 10 0 0 1
1 0 0 0 1
1 0 0 1 0
1 30 0 0 1
1 0 0 1 0
1 0 0 0 1
1 0 20 1 0
1 30 0 0 1
1 0 20 1 0
Curves 12
1 0 0 0 0 0 1
1 0 0 30 -0 1 0
1 0 20 0 0 0 1
1 0 0 0 -0 1 0
1 10 0 0 0 0 1
1 10 0 30 -0 1 0
1 10 20 0 0 0 1
1 10 0 0 -0 1 0
1 0 0 0 1 0 -0
1 0 0 30 1 0 -0
1 0 20 0 1 0 -0
1 0 20 30 1 0 -0
Polygon3D 0
PolygonOnTriangulations 0
Surfaces 6
1 0 0 0 1 0 -0 0 0 1 0 -1 0
1 0 0 0 -0 1 0 0 0 1 1 0 -0
1 0 0 30 0 0 1 1 0 -0 -0 1 0
1 0 20 0 -0 1 0 0 0 1 1 0 -0
1 0 0 0 0 0 1 1 0 -0 -0 1 0
1 10 0 0 1 0 -0 0 0 1 0 -1 0
Triangulations 0

TShapes 34
Ve
1e-07
0 0 30
0 0

0101101
*
Ve
1e-07
0 0 0
0 0

0101101
*
Ed
 1e-07 1 1 0
1  1 0 0 30
2  1 1 0 0 30
2  2 2 0 0 30
0

0101000
-34 0 +33 0 *
Ve
1e-07
0 20 30
0 0

0101101
*
Ed
 1e-07 1 1 0
1  2 0 0 20
2  3 1 0 0 20
2  4 3 0 0 20
0

0101000
-31 0 +34 0 *
Ve
1e-07
0 20 0
0 0

0101101
*
Ed
 1e-07 1 1 0
1  3 0 0 30
2  5 1 0 0 30
2  6 4 0 0 30
0

0101000
-31 0 +29 0 *
Ed
 1e-07 1 1 0
1  4 0 0 20
2  7 1 0 0 20
2  8 5 0 0 20
0

0101000
-29 0 +33 0 *
Wi

0101100
-32 0 -30 0 +28 0 +27 0 *
Fa
0  1e-07 1 0

0111000
+26 0 *
Ve
1e-07
10 0 30
0 0

0101101
*
Ve
1e-07
10 0 0
0 0

0101101
*
Ed
 1e-07 1 1 0
1  5 0 0 30
2  9 6 0 0 30
2  10 2 0 0 30
0

0101000
-24 0 +23 0 *
Ve
1e-07
10 20 30
0 0

0101101
*
Ed
 1e-07 1 1 0
1  6 0 0 20
2  11 6 0 0 20
2  12 3 0 0 20
0

0101000
-21 0 +24 0 *
Ve
1e-07
10 20 0
0 0

0101101
*
Ed
 1e-07 1 1 0
1  7 0 0 30
2  13 6 0 0 30
2  14 4 0 0 30
0

0101000
-21 0 +19 0 *
Ed
 1e-07 1 1 0
1  8 0 0 20
2  15 6 0 0 20
2  16 5 0 0 20
0

0101000
-19 0 +23 0 *
Wi

0101100
-22 0 -20 0 +18 0 +17 0 *
Fa
0  1e-07 6 0

0111000
+16 0 *
Ed
 1e-07 1 1 0
1  9 0 0 10
2  17 2 0 0 10
2  18 5 0 0 10
0

0101000
-23 0 +33 0 *
Ed
 1e-07 1 1 0
1  10 0 0 10
2  19 2 0 0 10
2  20 3 0 0 10
0

0101000
-24 0 +34 0 *
Wi

0101100
-14 0 -22 0 +13 0 +32 0 *
Fa
0  1e-07 2 0

0111000
+12 0 *
Ed
 1e-07 1 1 0
1  11 0 0 10
2  21 4 0 0 10
2  22 5 0 0 10
0

0101000
-19 0 +29 0 *
Ed
 1e-07 1 1 0
1  12 0 0 10
2  23 4 0 0 10
2  24 3 0 0 10
0

0101000
-21 0 +31 0 *
Wi

0101100
-10 0 -18 0 +9 0 +28 0 *
Fa
0  1e-07 4 0

0111000
+8 0 *
Wi

0101100
-27 0 -10 0 +17 0 +14 0 *
Fa
0  1e-07 5 0

0111000
+6 0 *
Wi

0101100
-30 0 -9 0 +20 0 +13 0 *
Fa
0  1e-07 3 0

0111000
+4 0 *
Sh

0101100
-25 0 +15 0 -11 0 +7 0 -5 0 +3 0 *
So

1100000
+2 0 *

+1 0
`;

async function waitForSwCached(page, rootScope, extraEntries = []) {
  await expect.poll(() => page.evaluate(async ({ scope, entries }) => {
    if (navigator.serviceWorker.controller?.state !== 'activated') return false;
    const rootHit = await caches.match(scope);
    if (!rootHit) return false;
    const resourceUrls = performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .filter((name) => /\.(js|css)$/.test(new URL(name).pathname));
    const urls = new Set([
      ...entries.map((entry) => new URL(entry, window.location.origin).href),
      ...resourceUrls,
    ]);
    if (urls.size === 0) return false;
    const matches = await Promise.all([...urls].map((href) => caches.match(href)));
    return matches.every(Boolean);
  }, { scope: rootScope, entries: extraEntries }), { timeout: 120_000 }).toBe(true);
}

const server = await preview({ base, preview: { host: '127.0.0.1', port: 0 } });
let browser;
try {
  const { port } = server.httpServer.address();
  const origin = `http://127.0.0.1:${port}`;
  const rootScope = origin + base;
  const juniorUrl = new URL(base + '?junior=1', origin);
  const workstationUrl = new URL(base + '?mode=workstation', origin);
  const manifestUrl = new URL(base + 'precache-manifest.json', origin);

  browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  context.setDefaultTimeout(30_000);

  let offline = false;
  let strictOfflineApiCheck = false;
  const pageErrors = [];
  const disallowedOfflineRequests = [];

  context.on('request', (request) => {
    if (!offline) return;
    const reqUrl = new URL(request.url());
    if ((reqUrl.protocol === 'http:' || reqUrl.protocol === 'https:') && reqUrl.origin !== origin) {
      disallowedOfflineRequests.push(request.url());
      return;
    }
    if (reqUrl.origin === origin) {
      if (strictOfflineApiCheck && /\/api\//i.test(reqUrl.pathname)) {
        disallowedOfflineRequests.push(request.url());
      } else if (/\/api\/(advis|chemistry)\b/i.test(reqUrl.pathname)) {
        disallowedOfflineRequests.push(request.url());
      }
    }
  });

  const page = await context.newPage();
  page.on('pageerror', (error) => {
    pageErrors.push(error.message || String(error));
  });

  // 1. Fresh Junior visit first, then verify service worker activation and scope.
  await page.goto(juniorUrl.href);
  await expect(page.getByRole('heading', { name: /Little discoveries/i })).toBeVisible();
  await waitForSwCached(page, rootScope);
  const registrationScope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  assert.equal(registrationScope, rootScope);

  // 2. Transition to Workstation and wait for the entire flat precache-manifest.json to cache.
  await page.goto(workstationUrl.href);
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'workstation');
  const navigation = page.getByRole('navigation', { name: 'Workspace navigation' });
  await expect(navigation).toBeVisible();

  const manifest = await page.evaluate(async (href) => {
    const response = await fetch(href, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Failed to fetch precache-manifest.json: HTTP ${response.status}`);
    return response.json();
  }, manifestUrl.href);
  assert.ok(Array.isArray(manifest) && manifest.length > 0, 'precache-manifest.json must be a non-empty flat array');
  assert.ok(
    manifest.every((entry) => typeof entry === 'string' && entry.startsWith(base)),
    `Expected all precache-manifest.json entries to start with ${base}`,
  );
  await waitForSwCached(page, rootScope, manifest);

  // 3. Disconnect and reload Workstation offline.
  offline = true;
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'workstation');
  await expect(navigation).toBeVisible();
  strictOfflineApiCheck = true;

  // 4. Exercise real offline CAD box via CAD Reference Lab UI -> CadKernelService -> occt-wasm.
  await navigation.getByRole('button', { name: /CAD Reference Lab/i }).click();
  const cadWorkspace = page.locator('[data-cad-workspace="true"]');
  await expect(cadWorkspace).toBeVisible();
  await cadWorkspace.locator('input[type="file"]').first().setInputFiles({
    name: 'advis-offline-box.brep',
    mimeType: 'text/plain',
    buffer: Buffer.from(BOX_BREP, 'utf8'),
  });
  const inspector = cadWorkspace.locator('[data-cad-lab-inspector]');
  await expect(inspector.getByText('MODEL LOADED', { exact: true })).toBeVisible({ timeout: 60_000 });
  await expect(inspector.getByText('BREP', { exact: true })).toBeVisible();
  await expect(inspector.getByText(/6000\.00\s+mm/)).toBeVisible();
  await expect(inspector.getByText(/10\.00\D+20\.00\D+30\.00\s+mm/)).toBeVisible();
  await expect(cadWorkspace.getByText('Mesh generated', { exact: true })).toBeVisible();
  await expect(cadWorkspace.getByText(/^[1-9]\d*\s+vertices$/)).toBeVisible();
  await expect(cadWorkspace.getByText(/^[1-9]\d*\s+triangles$/)).toBeVisible();
  await page.getByRole('button', { name: 'Close module', exact: true }).click();
  await expect(cadWorkspace).toBeHidden();

  // 5. Verify Study to Visual UI loads offline, then exercise cached local Tesseract OCR on a synthetic printed word.
  await navigation.getByRole('button', { name: /Study to Visual/i }).click();
  const studyDialog = page.getByRole('dialog', { name: 'Study material to visual' });
  await expect(studyDialog).toBeVisible();
  await studyDialog.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(studyDialog).toBeHidden();

  const ocrResult = await page.evaluate(async ({ basePath, manifestEntries }) => {
    const indexChunks = manifestEntries.filter((entry) => /\/assets\/index-[^/]+\.js$/.test(entry));
    let createWorkerFn = null;
    for (const chunkPath of indexChunks) {
      const chunkUrl = new URL(chunkPath, window.location.origin).href;
      const cached = await caches.match(chunkUrl);
      if (!cached) continue;
      const source = await cached.text();
      if (!source.includes('createWorker')) continue;
      const mod = await import(chunkUrl);
      if (typeof mod.createWorker === 'function') {
        createWorkerFn = mod.createWorker;
        break;
      }
      for (const exported of Object.values(mod)) {
        if (exported && typeof exported === 'object') {
          if (typeof exported.createWorker === 'function') {
            createWorkerFn = exported.createWorker;
            break;
          }
          if (typeof exported.default?.createWorker === 'function') {
            createWorkerFn = exported.default.createWorker;
            break;
          }
        }
      }
      if (createWorkerFn) break;
    }
    if (typeof createWorkerFn !== 'function') {
      throw new Error('Could not locate cached tesseract.js createWorker export from precache-manifest.json.');
    }

    const canvas = document.createElement('canvas');
    canvas.width = 1400;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 160px Arial, sans-serif';
    ctx.fillText('BEAM LOAD 500 N', canvas.width / 2, canvas.height / 2);

    const ocrAssets = new URL(`${basePath}ocr/`, window.location.origin).href;
    const ocrDir = ocrAssets.endsWith('/') ? ocrAssets.slice(0, -1) : ocrAssets;
    const worker = await createWorkerFn('eng', 1, {
      workerPath: `${ocrAssets}worker.min.js`,
      corePath: ocrDir,
      langPath: ocrDir,
      cacheMethod: 'write',
      workerBlobURL: false,
    });
    try {
      const result = await worker.recognize(canvas);
      return {
        text: result.data.text.trim(),
        confidence: Number(result.data.confidence),
      };
    } finally {
      await worker.terminate();
    }
  }, { basePath: base, manifestEntries: manifest });
  assert.ok(ocrResult.text.toUpperCase().includes('BEAM'), `Expected offline OCR text to contain BEAM, got: ${ocrResult.text}`);
  assert.match(ocrResult.text, /500/);
  assert.ok(Number.isFinite(ocrResult.confidence) && ocrResult.confidence > 0, 'Expected valid offline OCR confidence');

  // 6. Switch to Junior offline and complete a lesson across reload.
  await navigation.getByRole('button', { name: /ADVIS Junior/i }).click();
  await page.getByRole('button', { name: /Open Junior/i }).click();
  await expect(page.getByRole('heading', { name: /Little discoveries/i })).toBeVisible();
  const openCount = async () => {
    await page.getByRole('button', { name: /Maths World/ }).click();
    await page.getByRole('button', { name: /Count with me/ }).click();
  };
  await openCount();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Count next star' }).click();
  await page.getByRole('button', { name: 'Next step' }).click();
  await page.reload();
  await openCount();
  await expect(page.getByText('Try together · 2/3')).toBeVisible();
  await page.getByRole('button', { name: '5', exact: true }).click();
  await page.getByRole('button', { name: 'Next step' }).click();
  await page.getByRole('button', { name: '7', exact: true }).click();
  await page.getByRole('button', { name: 'Finish activity' }).click();
  await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();

  assert.deepEqual(disallowedOfflineRequests, [], `Unexpected offline network/API requests: ${disallowedOfflineRequests.join(', ')}`);
  assert.deepEqual(pageErrors, [], `Unexpected page errors: ${pageErrors.join('; ')}`);
  console.log(`Passed Junior -> Workstation warm, offline CAD box, offline OCR, and offline Junior at ${base}`);
} finally {
  try { await browser?.close(); } finally { await server.close(); }
}
