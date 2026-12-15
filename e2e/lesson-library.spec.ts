import { expect, test } from '@playwright/test';

test('sidebar Lessons opens the authored catalog and launches its selected lesson', async ({ page }) => {
  await page.goto('/?mode=workstation');
  await page.getByRole('navigation', { name: 'Workspace navigation' }).getByRole('button', { name: 'Lessons', exact: true }).click();
  const library = page.getByRole('region', { name: 'Lesson library' });
  await expect(library.getByRole('status')).toHaveText('10 of 10 guided lessons');
  await library.getByRole('searchbox', { name: 'Search lessons' }).fill('hydrogen');
  await expect(library.getByRole('status')).toHaveText('1 of 10 guided lessons');
  await library.getByRole('button', { name: 'Start Understanding the Hydrogen Atom', exact: true }).click();
  const runner = page.getByRole('dialog', { name: 'Guided learning lesson' });
  await expect(runner.getByRole('heading', { name: 'Understanding the Hydrogen Atom', exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Lesson library' })).toHaveCount(0);
});

test('the preserved V12 guide opens Demonstrations instead of returning home', async ({ page }) => {
  await page.goto('/?mode=workstation');
  await page.getByRole('navigation', { name: 'Workspace navigation' }).getByRole('button', { name: 'Lessons', exact: true }).click();
  const library = page.getByRole('region', { name: 'Lesson library' });
  await library.locator('summary').filter({ hasText: 'More guided visualizations' }).click();
  await library.getByRole('button', { name: /V12 Engine 4-Stroke Mechanical Cycle/ }).click();
  await expect(page.getByRole('dialog', { name: 'SCIENTIFIC DEMONSTRATIONS', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Project into 3D Workspace', exact: true })).toBeVisible();
});

test('lesson catalog remains usable when persistent storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Unavailable', 'SecurityError'); } });
  });
  await page.goto('/?mode=workstation');
  await page.getByRole('navigation', { name: 'Workspace navigation' }).getByRole('button', { name: 'Lessons', exact: true }).click();
  const library = page.getByRole('region', { name: 'Lesson library' });
  await expect(library.getByRole('status')).toHaveText('10 of 10 guided lessons');
  await library.getByLabel('Lesson subject', { exact: true }).selectOption('PHYSICS');
  await expect(library.getByRole('button', { name: 'Start A Load Crossing a Beam', exact: true })).toBeVisible();
});
