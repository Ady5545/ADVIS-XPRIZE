import { test, expect, type Locator, type Page } from '@playwright/test';

test.use({ actionTimeout: 15_000 });

async function openFlow(page: Page) {
  await page.getByRole('navigation', { name: 'Workspace navigation', exact: true })
    .getByRole('button', { name: 'Flow Explainer', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Flow explainer', exact: true });
  await expect(dialog).toBeVisible();
  return dialog;
}

async function expectLabelsInsideScene(dialog: Locator, names: string[]) {
  const labels = dialog.locator('[data-flow-node-label]');
  await expect(labels).toHaveText(names);
  for (let index = 0; index < names.length; index++) await expect(labels.nth(index)).toBeVisible();
  await expect.poll(() => dialog.evaluate((element) => {
    const canvas = element.querySelector('canvas');
    if (!canvas) return false;
    const bounds = canvas.getBoundingClientRect();
    return bounds.width > 0 && bounds.height > 0 && [...element.querySelectorAll('[data-flow-node-label]')].every((label) => {
      const box = label.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && box.left >= bounds.left - 1 && box.right <= bounds.right + 1
        && box.top >= bounds.top - 1 && box.bottom <= bounds.bottom + 1;
    });
  })).toBe(true);
}

test('Flow labels survive scenario changes and resize, then close cleanly with Escape and Close', async ({ page }) => {
  test.setTimeout(120_000);
  const pageErrors: string[] = [];
  const lifecycleErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (/synchronously unmount a root|removeChildFromContainer|Failed to execute 'removeChild'/.test(message.text())) {
      lifecycleErrors.push(message.text());
    }
  });
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/?mode=workstation');

  let dialog = await openFlow(page);
  await expectLabelsInsideScene(dialog, ['Publisher', 'Topic', 'Subscriber A', 'Subscriber B']);
  await dialog.getByRole('combobox', { name: 'Scenario', exact: true }).selectOption('unique-id-generation');
  const generatorLabels = ['Machine ID registry', 'Clock on machine A', 'Generator A', 'Calling service', 'Generator B'];
  await expectLabelsInsideScene(dialog, generatorLabels);
  await expect(dialog.locator('[data-flow-node-label="publisher"]')).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(dialog.getByRole('status')).toContainText('Step 2 of');

  await page.setViewportSize({ width: 390, height: 844 });
  await expectLabelsInsideScene(dialog, generatorLabels);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('[data-flow-node-label]')).toHaveCount(0);

  await page.setViewportSize({ width: 1366, height: 768 });
  dialog = await openFlow(page);
  await expectLabelsInsideScene(dialog, ['Publisher', 'Topic', 'Subscriber A', 'Subscriber B']);
  await dialog.getByRole('button', { name: 'Close flow explainer', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('[data-flow-node-label]')).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Workspace navigation', exact: true })).toBeVisible();
  // Give React's passive unmount effects a chance to finish before checking errors.
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  expect(pageErrors, 'Unexpected uncaught browser errors').toEqual([]);
  expect(lifecycleErrors, 'Flow labels must not create nested-root teardown errors').toEqual([]);
});
