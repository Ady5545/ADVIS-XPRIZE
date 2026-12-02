import { test, expect } from '@playwright/test';

const cubeObj = [
  'o ADVIS Test Cube',
  'v -1 -1 -1',
  'v 1 -1 -1',
  'v 1 1 -1',
  'v -1 1 -1',
  'v -1 -1 1',
  'v 1 -1 1',
  'v 1 1 1',
  'v -1 1 1',
  'f 1 2 3 4',
  'f 5 8 7 6',
  'f 1 5 6 2',
  'f 2 6 7 3',
  'f 3 7 8 4',
  'f 5 1 4 8',
].join('\n');

test('CAD Lab fullscreen contains the full workspace and restores it on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');

  const navigation = page.getByRole('navigation', { name: 'Workspace navigation' });
  await navigation.getByRole('button', { name: /CAD Reference Lab/i }).click();

  const dialog = page.getByRole('dialog');
  const workspace = dialog.locator('[data-cad-workspace="true"]');
  await expect(workspace).toBeVisible();

  await dialog.locator('input[type="file"]').first().setInputFiles({
    name: 'advis-test-cube.obj',
    mimeType: 'text/plain',
    buffer: Buffer.from(cubeObj),
  });

  await expect(workspace.getByText('MODEL LOADED', { exact: true })).toBeVisible();
  await expect(workspace.getByText('Section plane', { exact: true })).toBeVisible();
  await expect(workspace.getByText('Mesh generated', { exact: true })).toBeVisible();
  const normalBounds = await workspace.boundingBox();
  expect(normalBounds).not.toBeNull();

  await workspace.getByRole('button', { name: 'Open full screen' }).click();
  await expect(workspace).toHaveAttribute('data-fullscreen', 'true');
  const fullscreenBounds = await workspace.boundingBox();
  expect(fullscreenBounds).not.toBeNull();
  expect(fullscreenBounds!.width).toBeGreaterThan(normalBounds!.width);
  expect(fullscreenBounds!.height).toBeGreaterThan(normalBounds!.height);
  expect(await workspace.evaluate((element) => getComputedStyle(element).position)).toBe('fixed');
  await expect(workspace.getByText('MODEL LOADED', { exact: true })).toBeVisible();
  await expect(workspace.getByText('Section plane', { exact: true })).toBeVisible();
  await expect(workspace.getByText('Mesh generated', { exact: true })).toBeVisible();
  await expect(workspace.getByText('Bounding Size', { exact: true })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(workspace).toHaveAttribute('data-fullscreen', 'false');
  await expect(workspace.getByText('MODEL LOADED', { exact: true })).toBeVisible();
  await expect(workspace.getByText('Bounding Size', { exact: true })).toBeVisible();
  expect(await workspace.evaluate((element) => getComputedStyle(element).position)).not.toBe('fixed');
  const restoredBounds = await workspace.boundingBox();
  expect(restoredBounds).not.toBeNull();
  expect(Math.abs(restoredBounds!.width - normalBounds!.width)).toBeLessThanOrEqual(2);
  expect(Math.abs(restoredBounds!.height - normalBounds!.height)).toBeLessThanOrEqual(2);

  await workspace.getByLabel('Section plane').check();
  const sectionAxis = workspace.getByLabel('Section plane axis');
  await sectionAxis.selectOption('z');
  await expect(sectionAxis).toHaveValue('z');

  await workspace.getByRole('button', { name: /EXPLORER/ }).click();
  await expect(workspace.getByText('COMPONENT WORKSPACE', { exact: true })).toBeVisible();
  await workspace.getByRole('button', { name: 'Close component colors' }).click();

  await workspace.getByRole('button', { name: 'PARTS CATALOGUE' }).click();
  await expect(workspace.locator('[role="complementary"]').getByText('AUTOMATIC PARTS CATALOGUE')).toBeVisible();
  await workspace.getByRole('button', { name: 'Close parts catalogue' }).click();

  await workspace.getByRole('button', { name: /DISTANCE/ }).click();
  await expect(workspace.getByText('MEASUREMENT TOOLKIT', { exact: true })).toBeVisible();
  await workspace.getByRole('button', { name: 'Close measurement tool' }).click();

  await workspace.getByRole('button', { name: 'Zoom in' }).click();
  await workspace.getByRole('button', { name: 'Zoom out' }).click();

  await workspace.getByLabel('Import comparison model').setInputFiles({
    name: 'advis-test-cube-comparison.obj',
    mimeType: 'text/plain',
    buffer: Buffer.from(cubeObj),
  });
  const comparison = workspace.locator('[data-cad-comparison="true"]');
  await expect(comparison).toBeVisible();
  await expect(comparison.getByText('MODEL COMPARISON', { exact: true })).toBeVisible();
  await expect(comparison.getByText('Unique name matches', { exact: true })).toBeVisible();
  await comparison.getByRole('button', { name: 'OVERLAY' }).click();
  await expect(comparison.getByText('BLUE · ORIGINAL', { exact: true })).toBeVisible();
  await expect(comparison.getByRole('button', { name: 'SIDE BY SIDE' })).toBeVisible();
  await comparison.getByRole('button', { name: 'SIDE BY SIDE' }).click();
  await expect(comparison.getByText('LEFT · ORIGINAL', { exact: true })).toBeVisible();
  await comparison.getByRole('button', { name: 'Close model comparison' }).click();

  await workspace.getByRole('button', { name: 'VIRTUAL EXPERIMENT' }).click();
  const experiment = workspace.locator('[data-cad-experiment="true"]');
  await expect(experiment).toBeVisible();
  await expect(experiment.getByText(/not connected to the imported mesh/i)).toBeVisible();
  await expect(experiment.getByText('MODEL VALIDATION LEVEL', { exact: true })).toBeVisible();
  await experiment.getByRole('button', { name: 'Close virtual experiment' }).click();
});
