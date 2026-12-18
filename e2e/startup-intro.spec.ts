import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('First Light hands off to Quark with Home and two usable entry paths', async ({ page }) => {
  await page.goto('/?marker=keep#bookmark', { waitUntil: 'commit' });
  await expect(page.locator('#advis-intro')).toBeVisible();
  await expect(page.locator('#advis-intro')).toBeHidden();
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'welcome');
  await expect(page.getByRole('heading', { name: /Welcome to ADVIS/ })).toBeVisible();
  await expect(page.getByText('Your science guide', { exact: true })).toBeVisible();
  const workstation = page.getByRole('link', { name: /Science Workstation/ });
  const junior = page.getByRole('link', { name: /ADVIS Junior/ });
  await expect(workstation).toHaveAttribute('href', /\?marker=keep&mode=workstation#bookmark$/);
  await expect(junior).toHaveAttribute('href', /\?marker=keep&junior=1#bookmark$/);
  await expect(page.locator('#advis-startup-orb, #advis-intro:not([hidden]), #root[inert]')).toHaveCount(0);
  await expect(page.locator('#advis-startup-fallback')).toBeHidden();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', {name:'Home', exact:true})).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(workstation).toBeFocused();
  await expect(page.locator('.qw-shell')).toHaveAttribute('data-direction', 'workstation');
  await page.keyboard.press('Tab');
  await expect(junior).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-advis-intro-variant', 'transition');
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'junior');
  await expect(page.getByTestId('junior-root')).toBeVisible();
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'welcome');
  await workstation.click();
  await expect(page.locator('html')).toHaveAttribute('data-advis-intro-variant', 'transition');
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'workstation');
});

test('the welcome remains usable on a small touch layout with reduced motion', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 667 }, hasTouch: true, reducedMotion: 'reduce',
  });
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:3000/');
    await expect(page.locator('#advis-intro')).toBeHidden();
    await expect(page.getByRole('heading', { name: /Welcome to ADVIS/ })).toBeVisible();
    const entry = page.getByRole('link', { name: /ADVIS Junior/ });
    await expect(entry).toBeVisible();
    expect(await page.locator('.qw-float').evaluate(node => getComputedStyle(node).animationName)).toBe('none');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    expect((await entry.boundingBox())!.y + (await entry.boundingBox())!.height).toBeLessThanOrEqual(667);
    await entry.tap();
    await expect(page.getByTestId('junior-root')).toBeVisible();
  } finally {
    await context.close();
  }
});

test('a failed entry shows recovery instructions, not a spinner', async ({ page }) => {
  const shell = readFileSync('index.html', 'utf8');
  await page.route('http://advis-entry.test/**', route => {
    if (route.request().url().endsWith('/src/main.tsx')) {
      return route.fulfill({ status: 404, contentType: 'text/javascript', body: '' });
    }
    return route.fulfill({ contentType: 'text/html', body: shell });
  });
  await page.goto('http://advis-entry.test/?mode=workstation');
  await expect(page.getByRole('alert')).toContainText('asset failed to load');
  await expect(page.getByRole('link', { name: 'Reload ADVIS' })).toHaveAttribute('href', /\?mode=workstation$/);
  await expect(page.locator('#advis-startup-orb')).toHaveCount(0);
});

test('Quark idles without scroll bounce, and motion can be paused', async ({ page }) => {
  await page.goto('/');
  const shell = page.locator('.qw-shell');
  const quark = page.locator('.qw-float');
  await expect(page.getByRole('img', { name: 'ADVIS', exact: true })).toBeVisible();
  await expect(page.locator('.qw-portal-art')).toHaveCount(2);
  await expect(page.getByText('NCSC', { exact: true })).toHaveCount(0);
  expect(await quark.evaluate(node => getComputedStyle(node).animationIterationCount)).toBe('infinite');
  await page.getByRole('button', { name: 'Pause motion' }).click();
  expect(await quark.evaluate(node => getComputedStyle(node).animationPlayState)).toBe('paused');
  await page.getByRole('button', { name: 'Resume motion' }).click();
  expect(await quark.evaluate(node => getComputedStyle(node).animationPlayState)).toBe('running');

  for (const [width, height] of [[1440, 900], [1280, 720], [390, 844], [375, 667]]) {
    await page.setViewportSize({ width, height });
    await page.mouse.move(width / 2, height / 2);
    await page.mouse.wheel(0, 600);
    await expect.poll(() => shell.evaluate(node => ({
      document: document.scrollingElement!.scrollTop,
      welcome: node.scrollTop,
      excess: node.scrollHeight - node.clientHeight,
    }))).toEqual({ document: 0, welcome: 0, excess: 0 });
  }

  // Real overflow (short viewport or a highly zoomed layout) remains reachable.
  await page.setViewportSize({ width: 320, height: 380 });
  await page.mouse.move(160, 220);
  await page.mouse.wheel(0, 900);
  await expect.poll(() => shell.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.scrollingElement!.scrollTop)).toBe(0);
  await expect(page.getByRole('link', { name: 'ADVIS Junior', exact: true })).toBeInViewport();
});


test('First Light plays on every Workstation entry and refresh and can be skipped', async ({ page }) => {
  await page.goto('/?mode=workstation', { waitUntil: 'commit' });
  const intro = page.locator('#advis-intro');
  await expect(intro).toBeVisible();
  await expect(page.locator('#root')).toHaveAttribute('inert', '');
  await page.keyboard.press('Escape');
  await expect(intro).toBeHidden();
  await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
  await page.reload({ waitUntil: 'commit' });
  await expect(page.locator('html')).toHaveAttribute('data-advis-intro-variant', 'first-light');
  await expect(intro).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(intro).toBeHidden();
  await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
});

test('First Light shows a static, skippable brand reveal for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?mode=workstation', { waitUntil: 'commit' });
  await expect(page.locator('#advis-intro')).toBeVisible();
  expect(await page.locator('.ai-aperture').evaluate(node => getComputedStyle(node).animationName)).toBe('none');
  await expect(page.locator('#advis-intro')).toBeHidden();
  await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
});


test('refresh replays First Light and restores the selected V12 catalog model', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/?mode=workstation');
  await expect(page.locator('#advis-intro')).toBeHidden();
  await page.getByRole('button', { name: /Quick starts/i }).click();
  await page.getByRole('button', { name: 'V12 Engine', exact: true }).click();
  const v12Control = page.getByTitle('Cruising speed (3,000 RPM)', { exact: true });
  await expect(v12Control).toBeVisible();
  await expect.poll(() => page.evaluate(() => history.state?.advisWorkstationV1?.model)).toBe('v12_engine');

  await page.reload({ waitUntil: 'commit' });
  await expect(page.locator('html')).toHaveAttribute('data-advis-intro-variant', 'first-light');
  await expect(page.locator('#advis-intro')).toBeVisible();
  await expect(page.locator('#advis-intro')).toBeHidden({timeout: 45_000});
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'workstation');
  await expect(v12Control).toBeVisible();
  await expect(page.getByRole('heading', { name: /Welcome to ADVIS/ })).toHaveCount(0);
});

test('refreshing the welcome replays First Light without changing its entry', async ({ page }) => {
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.locator('#advis-intro')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'welcome');
  await expect(page.locator('#advis-intro')).toBeHidden();
  await page.reload({ waitUntil: 'commit' });
  await expect(page.locator('html')).toHaveAttribute('data-advis-intro-variant', 'first-light');
  await expect(page.locator('#advis-intro')).toBeVisible();
  await expect(page.locator('#advis-intro')).toBeHidden();
  await expect(page.getByRole('heading', { name: /Welcome to ADVIS/ })).toBeVisible();
});


test('First Light remains visible during a slow entry, then releases the root on readiness', async ({ page }) => {
  const shell = readFileSync('index.html', 'utf8');
  let releaseModule!: () => void;
  const moduleGate = new Promise<void>(resolve => { releaseModule = resolve; });
  await page.route('http://advis-entry.test/**', async route => {
    if (route.request().url().endsWith('/src/main.tsx')) {
      await moduleGate;
      return route.fulfill({ contentType: 'text/javascript', body: "window.__ADVIS_BOOT_RENDER_STARTED__ = true; document.dispatchEvent(new Event('advis:ready'));" });
    }
    return route.fulfill({ contentType: 'text/html', body: shell });
  });
  try {
    await page.goto('http://advis-entry.test/', { waitUntil: 'commit' });
    await expect(page.locator('#advis-intro[data-play]')).toBeVisible();
    await expect.poll(() => page.locator('.ai-title').evaluate(node => getComputedStyle(node).opacity)).toBe('1');
    // Keep the final brand lockup until the real entry is ready.
    await page.waitForTimeout(2100);
    await expect(page.locator('#advis-intro')).toBeVisible();
    await expect(page.locator('#root')).toHaveAttribute('inert', '');
    releaseModule();
    await expect(page.locator('#advis-intro')).toBeHidden();
    await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
  } finally {
    releaseModule();
  }
});

test('internal navigation uses a nonblocking content reveal without a branded overlay', async ({ page }) => {
  const shell = readFileSync('index.html', 'utf8');
  let releaseModule!: () => void;
  const gate = new Promise<void>(resolve => { releaseModule = resolve; });
  await page.route('http://advis-entry.test/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/src/main.tsx') {
      await gate;
      return route.fulfill({ contentType: 'text/javascript', body: "window.__ADVIS_BOOT_RENDER_STARTED__ = true; document.dispatchEvent(new Event('advis:ready'));" });
    }
    if (!url.search) return route.fulfill({ contentType: 'text/html', body: '<a href="/?mode=workstation">Enter workspace</a>' });
    return route.fulfill({ contentType: 'text/html', body: shell });
  });
  try {
    await page.goto('http://advis-entry.test/');
    await page.getByRole('link', { name: 'Enter workspace' }).click({ noWaitAfter: true });
    await expect(page.locator('html')).toHaveAttribute('data-advis-intro-variant', 'transition');
    await expect(page.locator('#advis-intro')).toBeHidden();
    await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
    await expect(page.locator('html')).toHaveAttribute('data-advis-route-pending', '');
    await expect(page.locator('.ai-plate')).toBeHidden();
    await expect(page.locator('#advis-intro')).not.toHaveAttribute('data-play', '');
    releaseModule();
    await expect(page.locator('html')).not.toHaveAttribute('data-advis-route-pending', '', { timeout: 1000 });
    await expect(page.locator('#root')).not.toHaveAttribute('inert', '', { timeout: 1000 });
    await expect(page.locator('#advis-intro')).toBeHidden({ timeout: 1000 });
    await expect(page.locator('html')).not.toHaveAttribute('data-advis-route-ready', '', { timeout: 1000 });
  } finally {
    releaseModule();
  }
});
