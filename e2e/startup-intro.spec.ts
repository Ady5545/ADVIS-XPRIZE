import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const shell = readFileSync('index.html', 'utf8');
const mockEntry = "setTimeout(() => { document.getElementById('root').innerHTML='<button>Workspace ready</button>'; window.__ADVIS_BOOT_RENDER_STARTED__=true; document.documentElement.dataset.advisEntry='workstation'; }, 1900);";

test.beforeEach(async ({ page }) => {
  await page.route('http://advis-intro.test/**', route => {
    if (route.request().url().endsWith('/src/main.tsx')) {
      return route.fulfill({ contentType: 'text/javascript', body: mockEntry });
    }
    return route.fulfill({ contentType: 'text/html', body: shell });
  });
});

test('first Workstation entry is skippable and never fakes readiness', async ({ page }) => {
  await page.goto('http://advis-intro.test/');
  await expect(page.getByRole('button', { name: 'Skip intro' })).toBeVisible();
  await expect(page.locator('#root')).toHaveJSProperty('inert', true);
  await page.keyboard.press('Escape');
  await expect(page.locator('#advis-intro')).toBeHidden();
  await expect(page.locator('#root')).toHaveJSProperty('inert', false);
  await expect(page.getByRole('button', { name: 'Workspace ready' })).toBeVisible();
  await expect(page.locator('#advis-startup-fallback')).toBeHidden();
  await page.reload();
  await expect(page.locator('#advis-intro')).toBeHidden();
});

test('alternate entry and reduced motion never play the Workstation intro', async ({ page }) => {
  for (const query of ['?junior=1&mode=home', '?mode=home', '?mode=learn']) {
    await page.goto('http://advis-intro.test/' + query);
    await expect(page.locator('#advis-intro')).toBeHidden();
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('http://advis-intro.test/');
  await expect(page.locator('#advis-intro')).toBeHidden();
  await expect(page.locator('#root')).toHaveJSProperty('inert', false);
});

test('module failure replaces the intro with an accessible diagnostic', async ({ page }) => {
  await page.route('**/src/main.tsx', route => route.fulfill({
    status: 404, contentType: 'text/javascript', body: '',
  }));
  await page.goto('http://advis-intro.test/');
  await expect(page.getByRole('alert')).toContainText('asset failed to load');
  await expect(page.locator('#advis-intro')).toBeHidden();
  await expect(page.locator('#root')).toHaveJSProperty('inert', false);
});
