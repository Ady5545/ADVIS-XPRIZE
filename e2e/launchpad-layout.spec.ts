import { expect, test } from '@playwright/test';

for (const [width, height] of [[1440, 900], [1366, 768], [1280, 720], [390, 844], [375, 667]]) {
  test(`explorer alignment and command dock at ${width}x${height}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?mode=workstation');
    const panel = page.getByRole('region', { name: 'ADVIS home workspace' });
    if (width < 1024) await page.getByRole('button', { name: 'Open ADVIS explorer' }).click();
    await expect(panel).toBeVisible();
    const cards = panel.locator('.advis-launchpad-card');
    await expect(cards).toHaveCount(5);
    const geometry = await cards.evaluateAll(elements => elements.map(card => {
      const rect = card.getBoundingClientRect();
      const icon = card.querySelector('.advis-launchpad-card-icon')!.getBoundingClientRect();
      const copy = card.querySelector('.advis-launchpad-card-copy')!.getBoundingClientRect();
      const arrow = card.querySelector('.advis-launchpad-card-arrow')!.getBoundingClientRect();
      const style = getComputedStyle(card);
      return { x: rect.x, width: rect.width, height: rect.height, arrowX: arrow.x, iconX: icon.x,
        iconWidth: icon.width, iconHeight: icon.height, radius: style.borderRadius, padding: style.padding,
        overlaps: icon.right > copy.left || copy.right > arrow.left || arrow.right > rect.right,
        overflow: card.scrollWidth > card.clientWidth || card.scrollHeight > card.clientHeight };
    }));
    for (const item of geometry) {
      for (const key of ['x', 'width', 'height', 'arrowX', 'iconX', 'iconWidth', 'iconHeight'] as const) {
        expect(Math.abs(item[key] - geometry[0][key])).toBeLessThanOrEqual(1);
      }
      expect(item.radius).toBe(geometry[0].radius);
      expect(item.padding).toBe(geometry[0].padding);
      expect(item.overlaps).toBe(false);
      expect(item.overflow).toBe(false);
    }
    await expect(page.locator('button[aria-label$="wake word microphone"]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Open Quark' }).click();
    await expect(page.getByRole('button', { name: 'Turn on ADVIS wake word', exact: true })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: testInfo.outputPath(`audit-launchpad-${width}x${height}.png`) });
    await page.getByRole('button', { name: 'Collapse Quark' }).click();
    const quickStarts = panel.getByRole('button', { name: /quick starts/i });
    await quickStarts.click();
    await expect(quickStarts).toHaveAttribute('aria-expanded', 'true');
    await expect(panel.getByRole('button', { name: 'V8 Engine', exact: true })).toBeVisible();
    await quickStarts.click();
    await expect(quickStarts).toHaveAttribute('aria-expanded', 'false');
    await panel.getByRole('button', { name: 'Collapse explorer' }).click();
    await expect(page.getByRole('button', { name: 'Open ADVIS explorer' })).toBeVisible();
  });
}
