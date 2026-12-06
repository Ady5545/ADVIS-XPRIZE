import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';

const base = process.argv[2];
assert.ok(base === '/' || base === '/ADVIS-NCSC/');
const server = await preview({ base, preview: { host: '127.0.0.1', port: 0 } });
let browser;
try {
  const { port } = server.httpServer.address();
  const url = new URL(base + '?junior=1', 'http://127.0.0.1:' + port);
  browser = await chromium.launch();
  const context = await browser.newContext();
  context.setDefaultTimeout(30_000);
  const page = await context.newPage();
  await page.goto(url.href);
  await expect(page.getByRole('heading', {name:/Little discoveries/i})).toBeVisible();
  await expect.poll(() => page.evaluate(async () => {
    if (navigator.serviceWorker.controller?.state !== 'activated') return false;
    const urls = performance.getEntriesByType('resource').map(entry => entry.name)
      .filter(name => /\.(js|css)$/.test(new URL(name).pathname));
    return urls.length > 0 && (await Promise.all(urls.map(url => caches.match(url)))).every(Boolean);
  }), {timeout:120_000}).toBe(true);
  const registration = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  assert.equal(registration, url.origin + base);
  await context.setOffline(true);
  await page.reload();
  const openCount = async () => {
    await page.getByRole('button',{name:/Maths World/}).click();
    await page.getByRole('button',{name:/Count with me/}).click();
  };
  await openCount();
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'Count next star'}).click();
  await page.getByRole('button',{name:'Next step'}).click();
  await page.reload();
  await openCount();
  await expect(page.getByText('Try together · 2/3')).toBeVisible();
  await page.getByRole('button',{name:'5',exact:true}).click();
  await page.getByRole('button',{name:'Next step'}).click();
  await page.getByRole('button',{name:'7',exact:true}).click();
  await page.getByRole('button',{name:'Finish activity'}).click();
  await expect(page.getByRole('heading',{name:'Look what you learned!'})).toBeVisible();
  console.log('Passed warmed-cache offline reload, resume and completion at ' + base);
} finally {
  try { await browser?.close(); } finally { await server.close(); }
}
