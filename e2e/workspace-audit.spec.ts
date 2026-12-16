import { test, expect, type Page } from '@playwright/test';

async function launch(page: Page, destination: string, title: string) {
  const navigation = page.getByRole('navigation', { name: 'Workspace navigation' });
  await navigation.getByRole('button', { name: destination, exact: true }).click();
  const dialog = page.getByRole('dialog', { name: title, exact: true });
  await expect(dialog).toBeVisible();
  return dialog;
}

const destinations = [
  ['Physics Explainers', 'Physics explainers', 'Close'],
  ['Flow Explainer', 'Flow explainer', 'Close flow explainer'],
  ['Practice Index', 'Practice index', 'Close practice index'],
  ['Study to Visual', 'Study material to visual', 'Close'],
  ['Pattern Studio', 'Pattern Studio', 'Close'],
  ['Electronics Bench', 'Electronics bench', 'Close'],
  ['Robot Templates', 'Robot templates', 'Close'],
] as const;

for (const [destination, title, close] of destinations) {
  test(destination + ': opens, interacts, closes and returns to home', async ({ page }, info) => {
    test.setTimeout(120_000);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('/?mode=workstation');
    const dialog = await launch(page, destination, title);
    if (destination === 'Physics Explainers') {
      const step = dialog.getByRole('button', { name: 'Step forward', exact: true });
      const back = dialog.getByRole('button', { name: 'Step back', exact: true });
      await expect(back).toBeDisabled();
      await step.click();
      await expect(back).toBeEnabled();
      await dialog.getByRole('button', { name: 'Reset', exact: true }).click();
      await expect(back).toBeDisabled();
    } else if (destination === 'Flow Explainer') {
      // Native modality prevents pointer and focus interaction with the home workspace.
      await expect(dialog).toHaveJSProperty('open', true);
      await expect(dialog.getByRole('status')).toContainText('Step 1 of');
      await dialog.getByRole('button', { name: 'Next', exact: true }).click();
      await expect(dialog.getByRole('status')).toContainText('Step 2 of');
      await dialog.getByRole('button', { name: 'Previous', exact: true }).click();
      await expect(dialog.getByRole('status')).toContainText('Step 1 of');
    } else if (destination === 'Study to Visual') {
      const input = dialog.getByLabel('Or paste your text');
      await input.fill('Simply supported beam with a moving point load of 500 N and span of 4 m.');
      await dialog.getByRole('button', { name: 'Find a visual' }).click();
      await expect(dialog.getByRole('region', { name: 'Results' })).toBeVisible();
    } else if (destination === 'Pattern Studio') {
      await expect(dialog.getByRole('heading', { name: '3D preview' })).toBeVisible();
      await dialog.getByRole('button', { name: 'Flat pattern', exact: true }).click();
      await expect(dialog.getByRole('heading', { name: 'Flat pattern pieces' })).toBeVisible();
      await dialog.getByRole('button', { name: 'Zoom in', exact: true }).click();
      await expect(dialog.getByRole('button', { name: 'Fit to width' })).toHaveAttribute('aria-pressed', 'true');
    } else if (destination === 'Electronics Bench') {
      const example = dialog.getByRole('button', { name: /^Example:/ }).first();
      await expect(example).toBeVisible();
      await example.click();
      await expect(dialog.getByRole('button', { name: 'Undo', exact: true })).toBeEnabled();
      await dialog.getByRole('button', { name: 'Undo', exact: true }).click();
      await expect(dialog.getByRole('button', { name: 'Undo', exact: true })).toBeDisabled();
    } else if (destination === 'Robot Templates') {
      await dialog.getByRole('button', { name: 'Step 0.5 s', exact: true }).click();
      await expect(dialog.getByText(/t = 0\.5 s \(limit/)).toBeVisible();
      await dialog.getByRole('button', { name: 'Reset', exact: true }).click();
      await expect(dialog.getByText(/t = 0\.0 s \(limit/)).toBeVisible();
    } else {
      await expect(dialog.getByRole('button', { name: /Download worksheet for/ }).first()).toBeVisible();
    }
    await page.screenshot({ path: info.outputPath('audit-workspace.png'), timeout: 30_000 });
    if (destination === 'Flow Explainer') {
      await page.keyboard.press('Escape');
    } else {
      await dialog.getByRole('button', { name: close, exact: true }).click();
    }
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'Workspace navigation' })).toBeVisible();
    expect(errors, 'Unexpected uncaught browser errors').toEqual([]);
  });
}

const viewports = [[1440, 900], [1366, 768], [1280, 720], [390, 844], [375, 667]] as const;
for (const [width, height] of viewports) {
  test('home responsive screenshot: ' + width + 'x' + height, async ({ page }, info) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width, height });
    await page.goto('/?mode=workstation');
    const navigation = page.getByRole('navigation', { name: width < 1024 ? 'Mobile primary navigation' : 'Workspace navigation' });
    await expect(navigation).toBeVisible();
    await page.getByRole('button', { name: 'Open Quark' }).click();
    await expect(page.getByRole('textbox', { name: 'Ask ADVIS' })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: info.outputPath('audit-home.png'), timeout: 30_000 });
    expect(errors, 'Unexpected uncaught browser errors').toEqual([]);
  });
}
