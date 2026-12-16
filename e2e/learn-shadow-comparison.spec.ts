import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

for (const width of [1440, 320]) {
  test.describe(`Shadow comparison at ${width}px`, () => {
    test.use({ viewport: { width, height: 780 }, hasTouch: width === 320 });

    test('holds 45° fixed while the selected angle changes', async ({ page }) => {
      await page.goto('/?mode=learn');
      await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
      const toggle = page.getByRole('button', { name: 'Compare with 45°' });
      const panel = page.locator('#advis-shadow-comparison');
      await expect(panel).toBeHidden();
      if (width === 320) await toggle.tap();
      else { await toggle.focus(); await page.keyboard.press('Enter'); }
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(panel.getByText('The shadows are the same length.')).toBeVisible();

      const baseline = panel.locator('[data-shadow-bar="reference"]');
      const chosen = panel.locator('[data-shadow-bar="current"]');
      const referenceWidth = (await baseline.boundingBox())!.width;
      expect((await chosen.boundingBox())!.width).toBeCloseTo(referenceWidth, 1);
      const low = page.getByRole('radio', { name: '30°', exact: true });
      const high = page.getByRole('radio', { name: '60°', exact: true });
      if (width === 320) await low.tap();
      else { await page.getByRole('radio', { name: '45°', exact: true }).focus(); await page.keyboard.press('ArrowLeft'); }
      await expect(low).toBeChecked();
      await expect(panel.getByText('The 30° shadow is 0.73 m longer than at 45°.')).toBeVisible();
      expect((await chosen.boundingBox())!.width / referenceWidth).toBeCloseTo(Math.sqrt(3), 2);
      if (process.env.SHADOW_PROOF_DIR) await panel.screenshot({ path: `${process.env.SHADOW_PROOF_DIR}/comparison-${width}.png` });
      if (width === 320) await high.tap();
      else { await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); }
      await expect(high).toBeChecked();
      await expect(panel.getByText('The 60° shadow is 0.42 m shorter than at 45°.')).toBeVisible();
      expect((await chosen.boundingBox())!.width / referenceWidth).toBeCloseTo(1 / Math.sqrt(3), 2);
      expect((await baseline.boundingBox())!.width).toBe(referenceWidth);
      expect(await page.locator('html').evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(width);
      await toggle.click();
      await expect(panel).toBeHidden();
      await expect(high).toBeChecked();
    });
  });
}
