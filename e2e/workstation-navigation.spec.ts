import { expect, test } from '@playwright/test';

for (const [width, height] of [[390, 844], [375, 667]]) {
  test(`phone navigation reaches workstations above the home explorer at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/?mode=workstation');
    const navigation = page.getByRole('navigation', { name: 'Mobile primary navigation', exact: true });
    await navigation.getByRole('button', { name: 'More destinations', exact: true }).click();
    await navigation.getByRole('button', { name: 'Innovation Lab', exact: true }).click();
    const innovation = page.getByRole('dialog', { name: 'INNOVATION LAB', exact: true });
    await expect(innovation).toBeVisible();
    await innovation.getByRole('button', { name: 'Close module', exact: true }).click();
    await navigation.getByRole('button', { name: 'More destinations', exact: true }).click();
    await navigation.getByRole('button', { name: 'Physics Explainers', exact: true }).click();
    const physics = page.getByRole('dialog', { name: 'Physics explainers', exact: true });
    await expect(physics).toBeVisible();
    await physics.getByRole('button', { name: 'Close', exact: true }).click();
    await navigation.getByRole('button', { name: 'Lessons', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Lesson library' }).getByRole('status')).toHaveText('10 of 10 guided lessons');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
