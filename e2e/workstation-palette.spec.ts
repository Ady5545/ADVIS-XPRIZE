import { expect, test } from '@playwright/test';

test('workstation retains crimson identity with brighter shared chrome', async ({ page }) => {
  await page.goto('/?mode=workstation');
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'workstation');
  await expect(page.locator('#advis-intro')).toBeHidden();
  const palette = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    return Object.fromEntries(['canvas', 'surface', 'text', 'text-muted', 'red'].map(key => [key, style.getPropertyValue('--advis-' + key).trim()]));
  });
  expect(palette).toEqual({ canvas: '#35363f', surface: '#444650', text: '#f7f7fa', 'text-muted': '#c9cbd5', red: '#e20246' });
  const explorer = page.getByRole('region', { name: 'ADVIS home workspace' });
  await expect(explorer).toBeVisible();
  await expect(page.getByRole('button', { name: /Quick starts/i })).toBeVisible();
});
