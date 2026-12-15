import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('Quark offers two immediately usable entry paths without the old loader', async ({ page }) => {
  await page.goto('/?marker=keep#bookmark');
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'welcome');
  await expect(page.getByRole('heading', { name: /Welcome to ADVIS/ })).toBeVisible();
  await expect(page.getByText('YOUR SCIENCE GUIDE')).toBeVisible();
  const workstation = page.getByRole('link', { name: /Science Workstation/ });
  const junior = page.getByRole('link', { name: /ADVIS Junior/ });
  await expect(workstation).toHaveAttribute('href', /\?marker=keep&mode=workstation#bookmark$/);
  await expect(junior).toHaveAttribute('href', /\?marker=keep&junior=1#bookmark$/);
  await expect(page.locator('#advis-startup-orb, #advis-intro, #root[inert]')).toHaveCount(0);
  await expect(page.locator('#advis-startup-fallback')).toBeHidden();

  await page.keyboard.press('Tab');
  await expect(workstation).toBeFocused();
  await expect(page.locator('.qw-shell')).toHaveAttribute('data-direction', 'workstation');
  await page.keyboard.press('Tab');
  await expect(junior).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'junior');
  await expect(page.getByTestId('junior-root')).toBeVisible();
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'welcome');
  await workstation.click();
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'workstation');
});

test('the welcome remains usable on a small touch layout with reduced motion', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 667 }, hasTouch: true, reducedMotion: 'reduce',
  });
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:3000/');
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
