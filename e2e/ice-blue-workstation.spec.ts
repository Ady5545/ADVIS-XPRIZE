import { expect, test } from '@playwright/test';

test('ice-blue adult workstation retains explorer navigation and readable palette', async ({ page }) => {
  await page.goto('/?mode=workstation');
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'workstation');
  await expect(page.locator('#advis-intro')).toBeHidden();
  const palette = await page.evaluate(() => {
    const css = getComputedStyle(document.documentElement);
    return ['canvas','surface','text','red'].map(key => css.getPropertyValue('--advis-' + key).trim());
  });
  expect(palette).toEqual(['#a9cce5','#d9edf8','#13283a','#006e92']);
  await expect(page.getByRole('region', { name: 'ADVIS home workspace' })).toBeVisible();
  await page.getByRole('button', { name: /Quick starts/i }).click();
  await expect(page.getByRole('button', { name: 'V12 Engine', exact: true })).toBeVisible();
});
