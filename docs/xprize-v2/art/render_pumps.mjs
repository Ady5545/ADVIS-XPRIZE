import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..', '..');
const threeBuildDir = path.join(repoRoot, 'node_modules', 'three', 'build');
const htmlPath = path.join(__dirname, 'pump_scene.html');

const WIDTH = 2560;
const HEIGHT = 1440;

async function main() {
  const browser = await chromium.launch({
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
  });

  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1,
  });

  const page = await context.newPage();

  // Serve local Three.js modules without network or TCP port binding
  await page.route('https://local.render/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/pump_scene.html') {
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: fs.readFileSync(htmlPath, 'utf8'),
      });
      return;
    }
    if (url.pathname.startsWith('/three/')) {
      const file = path.basename(url.pathname);
      const target = path.join(threeBuildDir, file);
      if (fs.existsSync(target)) {
        await route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: fs.readFileSync(target, 'utf8'),
        });
        return;
      }
    }
    await route.abort();
  });

  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error('BROWSER ERROR:', msg.text());
  });
  page.on('pageerror', (err) => {
    console.error('PAGE ERROR:', err);
  });

  const results = {};
  for (const state of ['open', 'closed']) {
    await page.goto('https://local.render/pump_scene.html', { waitUntil: 'domcontentloaded' });
    const dataUrl = await page.evaluate(
      ({ st, w, h }) => window.renderPumpState(st, w, h),
      { st: state, w: WIDTH, h: HEIGHT }
    );
    const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
    const outPng = path.join(__dirname, `pump-${state}.png`);
    fs.writeFileSync(outPng, Buffer.from(base64, 'base64'));
    results[state] = await page.evaluate(() => window.__RENDER_COORDS__);
    console.log(`Saved ${outPng} (${WIDTH}x${HEIGHT})`);
  }

  fs.writeFileSync(
    path.join(__dirname, 'pump-coords.json'),
    JSON.stringify(results, null, 2)
  );

  // Verify exact displacement match
  const o = results.open;
  const c = results.closed;
  const dHandle = +(c.handle_center.y - o.handle_center.y).toFixed(6);
  const dPistonTop = +(c.piston_top.y - o.piston_top.y).toFixed(6);
  const dPistonBot = +(c.piston_bottom.y - o.piston_bottom.y).toFixed(6);
  console.log('Normalized dY:', { dHandle, dPistonTop, dPistonBot });
  console.log('Pixel dY (at 1440px):', {
    dHandlePx: +(dHandle * HEIGHT).toFixed(2),
    dPistonTopPx: +(dPistonTop * HEIGHT).toFixed(2),
    dPistonBotPx: +(dPistonBot * HEIGHT).toFixed(2),
  });

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
