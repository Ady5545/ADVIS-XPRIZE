import { expect, test } from '@playwright/test';

for (const width of [1440, 320]) {
  test(`Home’s light study compares shadows and keeps destinations visible at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?mode=home');
    await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
    await expect(page.getByRole('img', { name: 'ADVIS', exact: true })).toBeVisible();
    const nav = page.getByRole('navigation', { name: 'ADVIS destinations' });
    const quark = await page.locator('.quark-companion').boundingBox();
    const workstation = await nav.getByRole('link', { name: 'Spatial Workstation' }).boundingBox();
    expect(quark).not.toBeNull();
    expect(workstation).not.toBeNull();
    const overlap = quark!.x < workstation!.x + workstation!.width && quark!.x + quark!.width > workstation!.x
      && quark!.y < workstation!.y + workstation!.height && quark!.y + quark!.height > workstation!.y;
    expect(overlap).toBe(false);
    const study = page.getByRole('group', { name: 'Sun position' });
    const high = study.getByRole('button', { name: 'High sun' });
    const low = study.getByRole('button', { name: 'Low sun' });
    const shadow = page.getByTestId('home-shadow-span');
    const readings = page.getByRole('status').filter({ hasText: 'Shadow length' });
    await expect(readings).toHaveCount(1);
    await expect(readings.getByText('25°', { exact: true })).toBeVisible();
    await expect(readings).toContainText('2.14× rod height');
    const long = Number(await shadow.getAttribute('width'));
    await expect(low).toHaveAttribute('aria-pressed', 'true');
    await high.focus();
    await page.keyboard.press('Enter');
    await expect(high).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('A higher sun casts a shorter shadow.')).toBeVisible();
    await expect(readings.getByText('55°', { exact: true })).toBeVisible();
    await expect(readings).toContainText('0.70× rod height');
    expect(Number(await shadow.getAttribute('width'))).toBeLessThan(long);
    await low.click();
    await expect(page.getByText('A lower sun casts a longer shadow.')).toBeVisible();
    expect(Number(await shadow.getAttribute('width'))).toBe(long);
    expect(await page.locator('html').evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(page.getByRole('link', { name: 'Start learning' })).toHaveAttribute('href', /mode=learn/);
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Junior' })).toHaveAttribute('href', /junior=1/);
  });
}
