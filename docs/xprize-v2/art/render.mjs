import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(require.resolve('@playwright/test', { paths: [process.cwd()] }));

const ART_DIR = path.dirname(fileURLToPath(import.meta.url));
const THREE_DIR = path.resolve(process.cwd(), 'node_modules', 'three');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
};

async function renderScene(browser, htmlFile, outPng) {
  const page = await browser.newPage({
    viewport: { width: 1488, height: 1800 },
    deviceScaleFactor: 1,
  });

  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error(`[${htmlFile}] console.error:`, msg.text());
  });
  page.on('pageerror', (err) => {
    console.error(`[${htmlFile}] pageerror:`, err);
  });

  await page.route('http://local.app/**', async (route) => {
    const reqUrl = new URL(route.request().url());
    let filePath;
    if (reqUrl.pathname.startsWith('/three/')) {
      filePath = path.join(THREE_DIR, reqUrl.pathname.slice('/three/'.length));
    } else {
      filePath = path.join(ART_DIR, reqUrl.pathname.replace(/^\/+/, ''));
    }
    if (!fs.existsSync(filePath)) {
      await route.fulfill({ status: 404, body: 'Not found: ' + filePath });
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    await route.fulfill({
      status: 200,
      contentType: MIME[ext] || 'application/octet-stream',
      body: fs.readFileSync(filePath),
    });
  });

  await page.goto(`http://local.app/${htmlFile}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__RENDER_DONE__ === true, { timeout: 20000 });
  await page.screenshot({ path: path.join(ART_DIR, outPng), type: 'png' });
  await page.close();
  console.log(`Rendered ${outPng}`);
}

const only = process.argv[2] || 'all';
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
});
try {
  if (only === 'all' || only === 'syringe') {
    await renderScene(browser, 'syringe.html', 'syringe.png');
  }
  if (only === 'all' || only === 'gears') {
    await renderScene(browser, 'gears.html', 'gears.png');
  }
} finally {
  await browser.close();
}
