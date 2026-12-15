import { expect, test } from '@playwright/test';

test('workstation uses rose-gold shared chrome with the existing explorer', async ({ page }) => {
  await page.goto('/?mode=workstation');
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'workstation');
  await expect(page.locator('#advis-intro')).toBeHidden();
  const palette = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    return Object.fromEntries(['canvas', 'surface', 'text', 'text-muted', 'red'].map(key => [key, style.getPropertyValue('--advis-' + key).trim()]));
  });
  expect(palette).toEqual({ canvas: '#493a36', surface: '#594641', text: '#fff5ef', 'text-muted': '#e4cfc4', red: '#a05243' });
  const explorer = page.getByRole('region', { name: 'ADVIS home workspace' });
  await expect(explorer).toBeVisible();
  await expect(page.getByRole('button', { name: /Quick starts/i })).toBeVisible();
});
