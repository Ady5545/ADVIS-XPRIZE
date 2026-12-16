import { expect, test } from '@playwright/test';
import { openWorkspaceTool, workspaceNav } from './navigation';

for (const [width, height] of [[390, 844], [375, 667]]) {
  test(`phone navigation reaches workstations above the home workspace at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/?mode=workstation');
    await expect(workspaceNav(page).getByRole('link', { name: 'ADVIS Home' })).toBeVisible();
    await openWorkspaceTool(page, 'Innovation Lab');
    const innovation = page.getByRole('dialog', { name: 'INNOVATION LAB', exact: true });
    await expect(innovation).toBeVisible();
    await innovation.getByRole('button', { name: 'Close module', exact: true }).click();
    await openWorkspaceTool(page, 'Physics Explainers');
    const physics = page.getByRole('dialog', { name: 'Physics explainers', exact: true });
    await expect(physics).toBeVisible();
    await physics.getByRole('button', { name: 'Close', exact: true }).click();
    await openWorkspaceTool(page, 'Lessons');
    await expect(page.getByRole('region', { name: 'Lesson library' }).getByRole('status')).toHaveText('10 of 10 guided lessons');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
