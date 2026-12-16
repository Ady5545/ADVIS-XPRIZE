import { expect, test } from '@playwright/test';

for (const width of [1440, 320]) {
  test.describe(`Home and Learn at ${width}px`, () => {
    test.use({ viewport: { width, height: 850 }, reducedMotion: 'reduce', hasTouch: width === 320 });

    test('uses the same mark and keeps Learn destinations clear of Quark', async ({ page }) => {
      await page.goto('/?mode=home');
      await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
      const homeMark = await page.getByRole('img', { name: 'ADVIS', exact: true }).locator('path').first().getAttribute('d');
      await expect(page.getByRole('button', { name: 'Low sun' })).toHaveAttribute('aria-pressed', 'true');
      await page.getByRole('button', { name: 'High sun' }).click();
      await page.getByRole('link', { name: 'Start learning' }).click();
      await expect(page).toHaveURL(/[?&]mode=learn/);
      await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
      const header = page.getByRole('banner');
      const homeLink = header.getByRole('link', { name: 'ADVIS Home', exact: true });
      await expect(homeLink.locator('svg path').first()).toHaveAttribute('d', homeMark!);
      await expect(homeLink.getByText('LEARN', { exact: true })).toBeVisible();
      await expect(page.getByRole('radio', { name: '45°', exact: true })).toBeChecked();
      await expect(page.getByRole('img', { name: /45 degree light angle.*1\.00 metre shadow/ })).toBeVisible();

      const quark = await page.locator('.quark-launcher').boundingBox();
      expect(quark).not.toBeNull();
      if (width === 320) {
        const mark = (await homeLink.boundingBox())!;
        expect(quark!.x - mark.x - mark.width).toBeGreaterThanOrEqual(10);
      }
      for (const link of await header.getByRole('link').all()) {
        const bounds = (await link.boundingBox())!;
        const overlaps = bounds.x < quark!.x + quark!.width && bounds.x + bounds.width > quark!.x
          && bounds.y < quark!.y + quark!.height && bounds.y + bounds.height > quark!.y;
        expect(overlaps).toBe(false);
      }
      expect(await page.locator('html').evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(width);
      if (process.env.LEARN_PROOF_DIR) await header.screenshot({ path: `${process.env.LEARN_PROOF_DIR}/header-${width}.png` });

      if (width === 320) await homeLink.tap();
      else { await homeLink.focus(); await page.keyboard.press('Enter'); }
      await expect(page).toHaveURL(/[?&]mode=home/);
      await expect(page.getByRole('link', { name: 'Start learning' })).toBeVisible();
    });
  });
}
