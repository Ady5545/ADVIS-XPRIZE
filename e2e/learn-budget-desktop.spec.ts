import { expect, test } from '@playwright/test';

test('desktop budgeting practice distinguishes spending from the remaining balance', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./?mode=learn');
  await expect(page.getByRole('heading', { name: 'Why do shadows change?' })).toBeVisible();
  await expect(page.locator('#advis-intro')).toBeHidden();
  const jump = page.getByRole('link', { name: 'Jump to budgeting practice' });
  await jump.focus();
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
