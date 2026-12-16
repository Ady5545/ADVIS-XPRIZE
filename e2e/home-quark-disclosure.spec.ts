import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' });

test('Home Quark closes when keyboard focus leaves and restores focus on Escape', async ({ page }) => {
  await page.goto('/?mode=home');
  await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
  const launcher = page.getByRole('button', { name: 'Quark', exact: true });
  const panel = page.getByRole('region', { name: 'Quark help' });
  await launcher.focus();
  await page.keyboard.press('Enter');
  await expect(panel).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  expect(await page.evaluate(() => document.activeElement?.closest('.quark-companion') === null)).toBe(true);
  await expect(panel).toBeHidden({ timeout: 1000 });
  await launcher.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(panel.getByRole('button', { name: 'Close Quark' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(launcher).toBeFocused();
});

test.describe('compact touch Home', () => {
  test.use({ hasTouch: true });

  test('Quark dismisses on an outside tap and leaves the lesson link usable', async ({ page }) => {
    await page.goto('/?mode=home');
    await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
    const launcher = page.getByRole('button', { name: 'Quark', exact: true });
    const panel = page.getByRole('region', { name: 'Quark help' });
    await launcher.tap();
    await expect(panel.getByRole('link', { name: /Start a guided lesson/ })).toBeVisible();
    if (process.env.QUARK_SCREENSHOT) await page.screenshot({ path: process.env.QUARK_SCREENSHOT });
    await page.touchscreen.tap(4, 4);
    await expect(panel).toBeHidden({ timeout: 1000 });
    await page.getByRole('link', { name: 'Start learning' }).tap();
    await expect(page).toHaveURL(/mode=learn/);
  });
});
