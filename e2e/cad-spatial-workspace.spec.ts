import { test, expect } from '@playwright/test';

const viewport = { width: 1366, height: 768 };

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

// A separate named face makes selection observable independently of the
// default, first component. OBJ indices continue across object declarations.
const assemblyObj = [
  cubeObj,
  'o ADVIS Test Marker',
  'v 2 0 0',
  'v 2.25 0 0',
  'v 2 0.25 0',
  'f 9 10 11',
].join('\n');

test('CAD Lab native fullscreen fits the viewport and restores the imported workspace', async ({ page }) => {
  // Fullscreen import, editing and restore run in software WebGL on CPU-only hosts.
  test.setTimeout(300_000);
  await page.setViewportSize(viewport);
  await page.goto('/?mode=workstation');

  const navigation = page.getByRole('navigation', { name: 'Workspace navigation' });
  await navigation.getByRole('button', { name: /CAD Reference Lab/i }).click();

  const workspace = page.locator('[data-cad-workspace="true"]');
  await expect(workspace).toBeVisible();

  await workspace.locator('input[type="file"]').first().setInputFiles({
    name: 'advis-test-assembly.obj',
    mimeType: 'text/plain',
    buffer: Buffer.from(assemblyObj),
  });

  await expect(workspace.getByText('MODEL LOADED', { exact: true })).toBeVisible();
  await expect(workspace.getByText('Section plane', { exact: true })).toBeVisible();
  await expect(workspace.getByText('Mesh generated', { exact: true })).toBeVisible();
  const normalBounds = await workspace.boundingBox();
  if (!normalBounds) throw new Error('CAD workspace is not measurable before fullscreen.');
  expect(normalBounds.height).toBeGreaterThan(0);

  await workspace.locator('[data-cad-lab-header]').getByRole('button', { name: 'Open full screen' }).click({ timeout: 15_000 });
  await expect(workspace).toHaveAttribute('data-cad-fullscreen-mode', 'native');
  // The normal dialog scrolls. Fullscreen must fit the viewport even if the
  // unscrolled content was taller than the screen.
  await expect.poll(() => workspace.boundingBox()).toEqual({ x: 0, y: 0, ...viewport });
  await expect(workspace.locator('[data-cad-lab-header]').getByRole('button', { name: 'Exit full screen' })).toBeInViewport();
  expect(await workspace.evaluate((element) => getComputedStyle(element).position)).toBe('fixed');
  await expect(workspace.getByText('MODEL LOADED', { exact: true })).toBeVisible();
  await expect(workspace.getByText('Section plane', { exact: true })).toBeVisible();
  await expect(workspace.getByText('Mesh generated', { exact: true })).toBeVisible();
  await expect(workspace.getByText('Bounding Size', { exact: true })).toBeVisible();

  // Browser chrome owns native Escape. Exercise its fullscreenchange event
  // through the browser API, then exercise the workspace's own exit button.
  await page.evaluate(() => document.exitFullscreen());
  await expect(workspace).toHaveAttribute('data-fullscreen', 'false');
  await expect(workspace.getByText('MODEL LOADED', { exact: true })).toBeVisible();
  await expect(workspace.getByText('Bounding Size', { exact: true })).toBeVisible();
  expect(await workspace.evaluate((element) => getComputedStyle(element).position)).not.toBe('fixed');
  const restoredBounds = await workspace.boundingBox();
  if (!restoredBounds) throw new Error('CAD workspace is not measurable after fullscreen.');
  expect(Math.abs(restoredBounds.width - normalBounds.width)).toBeLessThanOrEqual(2);
  expect(Math.abs(restoredBounds.height - normalBounds.height)).toBeLessThanOrEqual(2);

  await workspace.locator('[data-cad-lab-header]').getByRole('button', { name: 'Open full screen' }).click({ timeout: 15_000 });
  await expect(workspace).toHaveAttribute('data-fullscreen', 'true');
  await page.getByRole('button', { name: 'Exit full screen' }).click();
  await expect(workspace).toHaveAttribute('data-fullscreen', 'false');

  await workspace.getByRole('checkbox', { name: 'Section plane', exact: true }).check();
  const sectionAxis = workspace.getByLabel('Section plane axis');
  await sectionAxis.selectOption('z');
  await expect(sectionAxis).toHaveValue('z');

  // Clicking a model part selects it without opening the Component Editor.
  const modelCanvas = workspace.locator('[data-cad-model-viewer] canvas');
  const canvasBounds = await modelCanvas.boundingBox();
  if (!canvasBounds) throw new Error('CAD model canvas is not measurable.');
  await modelCanvas.click({ position: { x: canvasBounds.width / 2, y: canvasBounds.height / 2 } });
  await expect(workspace.getByText('COMPONENT WORKSPACE', { exact: true })).toHaveCount(0);

  // The editor opens only through its explicit toolbar control.
  await workspace.getByRole('button', { name: 'COMPONENT EDITOR' }).click();
  await expect(workspace.getByText('COMPONENT WORKSPACE', { exact: true })).toBeVisible();
  await workspace.getByRole('button', { name: 'Close component colors' }).click();

  await workspace.getByRole('button', { name: /EXPLORER/ }).click();
  await expect(workspace.getByText('COMPONENT WORKSPACE', { exact: true })).toBeVisible();
  await workspace.getByRole('button', { name: 'Close component colors' }).click();

  await workspace.getByRole('button', { name: 'PARTS CATALOGUE' }).click();
  await expect(workspace.getByRole('complementary').getByText('AUTOMATIC PARTS CATALOGUE')).toBeVisible();
  await workspace.getByRole('button', { name: 'Close parts catalogue' }).click();

  await workspace.getByRole('button', { name: /DISTANCE/ }).click();
  await expect(workspace.getByText('MEASUREMENT TOOLKIT', { exact: true })).toBeVisible();
  await workspace.getByRole('button', { name: 'Close measurement tool' }).click();

  await workspace.getByRole('button', { name: 'Zoom in' }).click();
  await workspace.getByRole('button', { name: 'Zoom out' }).click();
  await workspace.getByRole('button', { name: 'Fit model and reset camera' }).click();
  await workspace.evaluate(() => window.dispatchEvent(new CustomEvent('advis:cad-component-query', { detail: { query: 'select ADVIS Test Marker' } })));
  await expect(workspace.getByRole('button', { name: /EXPLORER/ })).toHaveAttribute('aria-expanded', 'false');
  await workspace.getByRole('button', { name: /EXPLORER/ }).click();
  await expect(workspace.getByRole('textbox', { name: 'Component name' })).toHaveValue('ADVIS Test Marker');
  await workspace.getByRole('button', { name: 'Close component colors' }).click();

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
  await expect(comparison.getByLabel('Manual comparison alignment controls')).toBeVisible();
  await expect(comparison.getByText('Comparison scale', { exact: true })).toBeVisible();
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


test('CAD fullscreen fallback fills the viewport and Escape restores the imported workspace', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize(viewport);
  await page.goto('/?mode=workstation');
  await page.getByRole('navigation', { name: 'Workspace navigation' }).getByRole('button', { name: /CAD Reference Lab/i }).click();
  const workspace = page.locator('[data-cad-workspace="true"]');
  await expect(workspace).toBeVisible();
  await workspace.locator('input[type="file"]').first().setInputFiles({ name: 'fallback-cube.obj', mimeType: 'text/plain', buffer: Buffer.from(cubeObj) });
  await expect(workspace.getByText('MODEL LOADED', { exact: true })).toBeVisible();
  await workspace.evaluate((element) => {
    Object.defineProperty(element, 'requestFullscreen', { configurable: true, value: () => Promise.reject(new DOMException('Fullscreen unavailable in this test', 'NotAllowedError')) });
  });
  const header = workspace.locator('[data-cad-lab-header]');
  await header.getByRole('button', { name: 'Open full screen' }).click({ timeout: 15_000 });
  await expect(workspace).toHaveAttribute('data-cad-fullscreen-mode', 'fallback');
  await expect.poll(() => workspace.boundingBox()).toEqual({ x: 0, y: 0, ...viewport });
  await expect(header.getByRole('button', { name: 'Exit full screen' })).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(workspace).toHaveAttribute('data-fullscreen', 'false');
  await expect(workspace.getByText('MODEL LOADED', { exact: true })).toBeVisible();
  await expect(header.getByRole('button', { name: 'Open full screen' })).toBeVisible();
});


test('CAD rejects an invalid replacement without discarding the active model', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/?mode=workstation');
  await page.getByRole('navigation', { name: 'Workspace navigation' }).getByRole('button', { name: /CAD Reference Lab/i }).click();
  const workspace = page.locator('[data-cad-workspace="true"]');
  const sourceInput = workspace.locator('[data-cad-lab-header] input[type="file"]').first();
  await sourceInput.setInputFiles({ name: 'preserved-cube.obj', mimeType: 'text/plain', buffer: Buffer.from(cubeObj) });
  await expect(workspace.getByText('MODEL LOADED', { exact: true })).toBeVisible();
  await sourceInput.setInputFiles({ name: 'empty.obj', mimeType: 'text/plain', buffer: Buffer.from('# no geometry') });
  await expect(workspace.getByRole('alert')).toContainText(/renderable mesh geometry|vertex positions|triangle faces/i);
  await expect(workspace.getByText('MODEL LOADED', { exact: true })).toBeVisible();
  await expect(workspace.locator('[data-cad-lab-inspector]')).toContainText('preserved-cube.obj');
  await expect(workspace.locator('[data-cad-lab-status]')).toContainText('Previous model retained');
});
