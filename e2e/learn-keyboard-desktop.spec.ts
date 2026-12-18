import { expect, test } from '@playwright/test';

async function tabTo(page: import('@playwright/test').Page, target: import('@playwright/test').Locator) {
  for (let i = 0; i < 18; i++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate(element => document.activeElement === element)) return;
  }
  await expect(target).toBeFocused();
}

test('desktop keyboard navigation exposes the complete shadow measurement as a live update', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./?mode=home');
  await expect(page.locator('#advis-intro')).toBeHidden();
  await tabTo(page, page.getByRole('link', { name: 'Start learning', exact: true }));
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Why do shadows change?' })).toBeVisible();
  await expect(page.locator('#advis-intro')).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to lesson' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();

  await tabTo(page, page.getByRole('radio', { name: '45°', exact: true }));
  const measurement = page.locator('figcaption[aria-live="polite"]');
  await expect(measurement).toHaveText(/Light angle\s*45°\s*Shadow length\s*1\.00 m/);
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: '60°', exact: true })).toBeFocused();
  await expect(measurement).toHaveText(/Light angle\s*60°\s*Shadow length\s*0\.58 m/);

  await tabTo(page, page.getByRole('radio', { name: 'The post under the lower Sun has a longer shadow.' }));
  await page.keyboard.press('ArrowRight');
  await tabTo(page, page.getByRole('button', { name: 'Check answer' }));
  await page.keyboard.press('Enter');
  await expect(page.getByRole('region', { name: 'Try a new example' }).getByRole('status')).toContainText('Try once more.');
  const reset = page.getByRole('button', { name: 'Reset answer' });
  await tabTo(page, reset);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('radio', { name: 'The post under the lower Sun has a longer shadow.' })).toBeFocused();
  await page.keyboard.press('Space');
  await tabTo(page, page.getByRole('button', { name: 'Check answer' }));
  await page.keyboard.press('Enter');
  await expect(page.getByRole('region', { name: 'Try a new example' }).getByRole('status')).toContainText('Exactly.');
  const notes = page.getByText('Lesson notes', { exact: true });
  await tabTo(page, notes);
  await page.keyboard.press('Enter');
  await expect(page.getByText('Worked example:', { exact: true })).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Worked example:', { exact: true })).toBeHidden();
  await expect(notes).toBeFocused();

  // The visible material changes individual text nodes; a complete status must
  // include the metric label and unit instead of announcing an isolated number.
  await expect(measurement).toHaveAttribute('aria-atomic', 'true', { timeout: 1000 });
});
