// Run against the already-built dist for the supplied asset base.
import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';

const base = process.argv[2];
assert.ok(base === '/' || base === '/ADVIS-NCSC/');
const server = await preview({ base, preview: { host: '127.0.0.1', port: 0 } });
const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
const three = /\/three-vendor-[^/]+\.js$/;
let browser;
try {
  browser = await chromium.launch();
  for (const mode of ['welcome', 'home', 'learn', 'workstation']) {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      serviceWorkers: 'block',
    });
    try {
      const paths = [];
      await context.route('**/*', route => {
        const url = new URL(route.request().url());
        // Keep assets on loopback and don't ask a backend for account history.
        return url.origin !== origin || url.pathname.startsWith('/api/')
          ? route.abort() : route.continue();
      });
      context.on('request', request => {
        const url = new URL(request.url());
        if (url.origin === origin) paths.push(url.pathname);
      });
      const page = await context.newPage();
      await page.goto(origin + base + (mode === 'welcome' ? '' : '?mode=' + mode));
      if (mode === 'workstation') {
        await page.getByRole('navigation', { name: 'Workspace navigation' })
          .getByRole('button', { name: 'Lessons', exact: true }).click();
        await expect(page.getByRole('region', { name: 'Lesson library' })
          .getByRole('searchbox', { name: 'Search lessons' })).toBeVisible();
        assert.ok(paths.some(path => three.test(path)), 'Workstation must still load Three');
      } else {
        if (mode === 'welcome') {
          await expect(page.getByRole('heading', { name: /Welcome to ADVIS/ })).toBeVisible();
          await expect(page.getByRole('link', { name: /Science Workstation/ })).toHaveAttribute('href', origin + base + '?mode=workstation');
          await expect(page.getByRole('link', { name: /ADVIS Junior/ })).toHaveAttribute('href', origin + base + '?junior=1');
          assert.deepEqual(paths.filter(path => /AdultAppEntry|JuniorApp/i.test(path)), [], 'No mode is loaded before selection');
        } else if (mode === 'home') {
          await expect(page.getByRole('link', { name: 'Start learning', exact: true })).toBeVisible();
        } else {
          await expect(page.getByRole('heading', { name: 'Why do shadows change?' })).toBeVisible();
        }
        assert.deepEqual(paths.filter(path => three.test(path) ||
          /\/(?:api|models|mediapipe)\//.test(path)), [], mode + ' must not load Workstation resources');
      }
      assert.ok(paths.filter(path => /\/assets\//.test(path)).every(path => path.startsWith(base + 'assets/')),
        'Asset requests must honor ' + base);
    } finally {
      await context.close();
    }
  }
  console.log('Passed cold Welcome/Home/Learn isolation and Workstation Lessons at ' + base);
} finally {
  try { await browser?.close(); } finally { await server.close(); }
}
