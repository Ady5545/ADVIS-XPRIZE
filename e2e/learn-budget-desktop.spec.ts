import { expect, test } from '@playwright/test';

test('desktop budgeting practice distinguishes spending from the remaining balance', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./?mode=learn');
  await expect(page.getByRole('heading', { name: 'Why do shadows change?' })).toBeVisible();
  await expect(page.locator('#advis-intro')).toBeHidden();
  await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
  const jump = page.getByRole('link', { name: 'Jump to budgeting practice' });
  await jump.focus();
  await expect(jump).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'What’s left in the budget?' })).toBeFocused();

  const budget = page.getByRole('region', { name: 'What’s left in the budget?' });
  const feedback = budget.getByRole('status');
  const submit = budget.getByRole('button', { name: 'Check budget answer' });
  await expect(feedback).toBeEmpty();
  await expect(feedback).toHaveAttribute('aria-atomic', 'true');
  await page.keyboard.press('Tab');
  await expect(budget.getByRole('radio', { name: '₹260' })).toBeFocused();
  await page.keyboard.press('Space');
  await page.keyboard.press('Tab');
  await expect(submit).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(feedback).toContainText('₹80 more than remains');

  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('ArrowRight');
  await expect(budget.getByRole('radio', { name: '₹320' })).toBeFocused();
  await expect(feedback).toBeEmpty();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(feedback).toContainText('what the two items cost together, not what is left');

  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(feedback).toContainText('₹500 − ₹320 leaves ₹180');
  await expect(submit).toBeFocused();
  await page.reload();
  await expect(feedback).toBeEmpty();
  await expect(budget.getByRole('radio', { checked: true })).toHaveCount(0);
});

test.describe('lesson shortcuts on a compact touchscreen', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, reducedMotion: 'reduce' });

  test('jumps to budgeting and returns without resetting the shadow experiment', async ({ page }) => {
    await page.goto('/?mode=learn');
    await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
    const shortcuts = page.getByRole('navigation', { name: 'Lesson activities' });
    const shadows = page.getByRole('heading', { name: 'Move the light' });
    const budget = page.getByRole('heading', { name: 'What’s left in the budget?' });
    const jump = shortcuts.getByRole('link', { name: 'Jump to budgeting practice' });
    if (process.env.BUDGET_PROOF_DIR) await shortcuts.screenshot({ path: `${process.env.BUDGET_PROOF_DIR}/shortcuts-320.png` });
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.tap();
    await expect(budget).toBeFocused();
    await expect(page).toHaveURL(/#advis-learn-budget$/);
    const back = page.getByRole('link', { name: 'Back to the shadow model' });
    await back.tap();
    await expect(shadows).toBeFocused();
    await expect(page).toHaveURL(/#advis-learn-observe$/);
    await page.getByRole('radio', { name: '60°', exact: true }).tap();
    await jump.tap();
    await page.getByRole('radio', { name: '₹180', exact: true }).tap();
    await page.getByRole('button', { name: 'Check budget answer' }).tap();
    await expect(page.getByRole('region', { name: 'What’s left in the budget?' }).getByRole('status')).toContainText('Correct.');
    await back.tap();
    await expect(shadows).toBeFocused();
    await expect(page.getByRole('radio', { name: '60°', exact: true })).toBeChecked();
    expect(await page.locator('html').evaluate(node => node.scrollWidth)).toBeLessThanOrEqual(320);
  });
});
