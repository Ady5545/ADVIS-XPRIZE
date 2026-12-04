import { test, expect, type Page } from '@playwright/test';

async function openWorkspace(page: Page, name: string) {
  await page.getByRole('navigation', { name: 'Workspace navigation' }).getByRole('button', { name, exact: true }).click();
}

test('Innovation Lab retains a deliberately chosen baseline when saving and reopening a study', async ({ page }, info) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/');
  await openWorkspace(page, 'Innovation Lab');
  const lab = page.locator('[data-advis-module-surface="innovation-lab"]');
  await lab.getByRole('button', { name: 'MARK BASELINE', exact: true }).click();
  const sun = lab.getByRole('slider', { name: /^Sun teeth/ });
  await sun.press('End');
  await expect(sun).toHaveValue('40');
  await lab.getByRole('button', { name: 'SAVE', exact: true }).click();
  await lab.getByRole('button', { name: 'COMPARE', exact: true }).click();
  const comparison = lab.getByLabel('Current design compared with baseline');
  await expect(comparison).toContainText('baseline 24');
  await sun.press('Home');
  await lab.getByRole('button', { name: 'LOAD', exact: true }).click();
  await expect(sun).toHaveValue('40');
  await expect(comparison).toContainText('baseline 24');
  await lab.getByRole('button', { name: 'Ring', exact: true }).click();
  await lab.getByRole('button', { name: 'Isolate selection', exact: true }).click();
  await expect(lab.getByRole('button', { name: 'Show assembly', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await lab.getByRole('button', { name: 'Show assembly', exact: true }).click();
  await lab.getByRole('slider', { name: /^Explode/ }).press('End');
  await page.screenshot({ path: info.outputPath('innovation-comparison.png') });
  await lab.getByRole('button', { name: 'Close module' }).click();
  await openWorkspace(page, 'Innovation Lab');
  await lab.getByRole('button', { name: 'LOAD', exact: true }).click();
  await lab.getByRole('button', { name: 'COMPARE', exact: true }).click();
  await expect(sun).toHaveValue('40');
  await expect(comparison).toContainText('baseline 24');
  expect(errors).toEqual([]);
});

test('Demonstrations scrub and replay without projecting until the explicit action', async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/');
  await openWorkspace(page, 'Demonstrations');
  const demo = page.locator('[data-advis-module-surface="demonstration"]');
  await expect(demo).toBeVisible();
  await expect(page.getByText('ENGINEERING ASSET', { exact: true })).toHaveCount(0);
  await demo.getByRole('button', { name: 'Next demonstration step' }).click();
  await expect(demo.locator('figure')).toContainText('Compression · 180°');
  await expect(page.getByText('ENGINEERING ASSET', { exact: true })).toHaveCount(0);
  const angle = demo.getByRole('slider', { name: 'Crank angle', exact: true });
  await angle.press('End');
  await expect(demo.locator('figure')).toContainText('Exhaust · 720°');
  await demo.getByRole('button', { name: 'Replay sequence', exact: true }).click();
  await demo.getByRole('button', { name: 'Pause Sequence', exact: true }).click();
  await expect.poll(async () => Number(await angle.inputValue())).toBeLessThan(720);
  await demo.getByRole('button', { name: 'Solar tracker', exact: true }).click();
  await expect(angle).toHaveCount(0);
  await demo.getByRole('button', { name: 'Next demonstration step' }).click();
  await expect(demo).toContainText('Phase 2: Closed-Loop Solar Noon Alignment');
  await demo.getByRole('button', { name: 'V12 engine', exact: true }).click();
  await page.screenshot({ path: info.outputPath('demonstration-cycle.png') });
  await demo.getByRole('button', { name: 'Project into 3D Workspace', exact: true }).click();
  await expect(demo).toHaveCount(0);
  await expect(page.getByText('ENGINEERING ASSET', { exact: true })).toBeVisible();
});

test('Physics readings can be pinned without changing when the current state advances', async ({ page }, info) => {
  test.setTimeout(90_000);
  await page.goto('/');
  await openWorkspace(page, 'Physics Explainers');
  const dialog = page.getByRole('dialog', { name: 'Physics explainers', exact: true });
  await dialog.getByRole('button', { name: 'Pin current reading', exact: true }).click();
  await dialog.getByRole('button', { name: 'Step forward', exact: true }).click();
  const readings = dialog.getByRole('table', { name: 'Model measurements' });
  const position = readings.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'a', exact: true }) });
  await expect(position.getByRole('cell').nth(1)).toHaveText('0 m');
  await expect(position.getByRole('cell').nth(0)).not.toHaveText('0 m');
  await dialog.getByRole('button', { name: 'Filling a cone-shaped tank', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Pin current reading', exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Load crossing a simply supported beam', exact: true }).click();
  await expect(position.getByRole('cell').nth(1)).toHaveText('0 m');
  await page.screenshot({ path: info.outputPath('physics-pinned-reading.png') });
  await dialog.getByRole('button', { name: 'Clear pin', exact: true }).click();
  await expect(readings.getByRole('columnheader', { name: 'Pinned', exact: true })).toHaveCount(0);
});

test('Flow component tracing follows the scenario and exposes its active paths', async ({ page }, info) => {
  test.setTimeout(90_000);
  await page.goto('/');
  await openWorkspace(page, 'Flow Explainer');
  const dialog = page.getByRole('dialog', { name: 'Flow explainer', exact: true });
  await dialog.getByRole('combobox', { name: 'Trace a component', exact: true }).selectOption('sub-a');
  await dialog.getByRole('navigation', { name: 'Steps involving Subscriber A' }).getByRole('button', { name: '3. Fan out' }).click();
  await expect(dialog.getByRole('status')).toContainText('Step 3 of 3');
  await expect(dialog.getByRole('list', { name: 'Active paths' }).getByRole('listitem')).toHaveCount(2);
  await expect(dialog.getByRole('button', { name: 'Next', exact: true })).toBeDisabled();
  await page.screenshot({ path: info.outputPath('flow-component-trace.png') });
  await dialog.getByRole('combobox', { name: 'Scenario', exact: true }).selectOption('hydraulic-pump-flow');
  await expect(dialog.getByRole('combobox', { name: 'Trace a component', exact: true })).toHaveValue('');
  await expect(dialog.getByRole('status')).toContainText('Step 1 of 4');
  await expect(dialog.getByRole('button', { name: 'Previous', exact: true })).toBeDisabled();
});

test('Pattern selection links its drawing and mannequin and clears an unavailable sleeve', async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await openWorkspace(page, 'Pattern Studio');
  const dialog = page.getByRole('dialog', { name: 'Pattern Studio', exact: true });
  await dialog.getByRole('button', { name: 'Split view', exact: true }).click();
  const preview = dialog.getByRole('img', { name: /^3D preview of the garment/ });
  await dialog.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(preview).toHaveAttribute('aria-label', /Selected piece: back/);
  await expect(dialog.locator('polygon[stroke="#08718a"]')).toHaveCount(1);
  await dialog.getByText('Basic top', { exact: true }).click();
  await expect(dialog.getByRole('radio', { name: 'Basic top', exact: true })).toBeChecked();
  await dialog.getByRole('button', { name: 'Sleeve', exact: true }).click();
  await expect(preview).toHaveAttribute('aria-label', /Selected piece: sleeve/);
  await dialog.getByText('No sleeve', { exact: true }).click();
  await expect(dialog.getByRole('radio', { name: 'No sleeve', exact: true })).toBeChecked();
  await expect(preview).toHaveAttribute('aria-label', /Selected piece: whole garment/);
  await dialog.getByRole('combobox', { name: 'Seam allowance', exact: true }).selectOption('0');
  await expect(dialog.getByText('Solid line: stitching. No seam allowance.', { exact: true })).toBeVisible();
  await dialog.getByRole('combobox', { name: 'Seam allowance', exact: true }).selectOption('1.5');
  await expect(dialog.getByText('Solid line: stitching. Red dashes: cut line.', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Front', exact: true }).click();
  await page.screenshot({ path: info.outputPath('pattern-linked-inspection.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  await dialog.getByRole('button', { name: 'Flat pattern', exact: true }).click();
  await dialog.getByRole('button', { name: 'View on mannequin', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: '3D preview', exact: true })).toBeFocused();
  await dialog.getByRole('button', { name: 'View flat pieces', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: 'Flat pattern pieces', exact: true })).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});


test('fashion project preserves measurements, ease, colour and cut copies',async({page},info)=>{
  // This flow also captures both WebGL and cutting views at five viewport sizes.
  test.setTimeout(360_000);
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/');
  await openWorkspace(page,'Pattern Studio');
  const dialog=page.getByRole('dialog',{name:'Pattern Studio',exact:true});
  await dialog.getByText('Basic top',{exact:true}).click();
  await dialog.getByText('Long sleeve',{exact:true}).click();
  await dialog.getByRole('button', { name: 'Fit', exact: true }).click();
  await dialog.getByRole('spinbutton', { name: 'Bust', exact: true }).fill('99');
  await dialog.getByRole('slider').fill('1.25');
  await dialog.getByRole('button', { name: 'Cutting layout', exact: true }).click();
  await expect(dialog.getByTestId('marker-pieces')).toContainText('4 cut pieces');
  await dialog.getByLabel('Design name',{exact:true}).fill('Saved sample');
  await dialog.getByRole('navigation', { name: 'Garment properties' }).getByRole('button', { name: 'Fabric', exact: true }).click();
  await dialog.getByLabel('Custom fabric colour').fill('#123456');
  await dialog.getByLabel('Fabric appearance',{exact:true}).selectOption('gingham');
  await dialog.getByLabel('Fabric width (cm)').fill('160');
  await dialog.getByRole('button',{name:'Save design locally',exact:true}).click();
  await expect(dialog.getByText('Saved locally in this browser.',{exact:false})).toBeVisible();
  await dialog.getByLabel('Fabric width (cm)').fill('180');
  await dialog.getByRole('button', { name: 'Open design library', exact: true }).click();
  page.once('dialog',d=>d.accept());
  await dialog.getByRole('button',{name:'Open saved design',exact:true}).click();
  await expect(dialog.getByLabel('Fabric width (cm)')).toHaveValue('160');
  await dialog.getByRole('button', { name: 'Fabric', exact: true }).click();
  await expect(dialog.getByLabel('Custom fabric colour')).toHaveValue('#123456');
  await expect(dialog.getByLabel('Fabric appearance',{exact:true})).toHaveValue('gingham');
  await dialog.getByLabel('Design name',{exact:true}).fill('Another sample');
  await dialog.getByRole('button',{name:'Save design locally',exact:true}).click();
  await dialog.getByRole('button', { name: 'Open design library', exact: true }).click();
  await expect(dialog.getByRole('combobox', { name: 'Saved designs', exact: true }).locator('option')).toHaveCount(3);
  await dialog.getByRole('combobox', { name: 'Saved designs', exact: true }).selectOption('Saved sample');
  page.once('dialog',d=>d.accept());
  await dialog.getByRole('button',{name:'Open saved design',exact:true}).click();
  await expect(dialog.getByLabel('Design name',{exact:true})).toHaveValue('Saved sample');
  await dialog.getByRole('button', { name: 'Fit', exact: true }).click();
  await expect(dialog.getByRole('spinbutton', { name: 'Bust', exact: true })).toHaveValue('99');
  await expect(dialog.getByRole('slider')).toHaveValue('1.25');
  await dialog.getByRole('navigation', { name: 'Garment properties' }).getByRole('button', { name: 'Fabric', exact: true }).click();
  const marker = dialog.getByRole('region', { name: 'Fabric cutting layout' });
  const garment = dialog.getByRole('img', { name: /^3D preview of the garment/ });
  for (const [width, height] of [[1440, 900], [1366, 768], [1280, 720], [390, 844], [375, 667]]) {
    await page.setViewportSize({ width, height });
    await dialog.getByRole('button', { name: 'Cutting layout', exact: true }).click();
    await marker.getByRole('img').scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath('audit-fashion-marker-' + width + '.png'), timeout: 30_000 });
    await dialog.getByRole('button', { name: '3D garment', exact: true }).click();
    await expect(garment.locator('canvas')).toBeVisible();
    await expect(dialog.getByText('Simplified cloth drape ready.')).toBeVisible();
    await expect.poll(() => dialog.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: info.outputPath('audit-fashion-appearance-' + width + '.png'), timeout: 30_000 });
  }
});
