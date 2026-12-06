import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const note = 'Have the class predict A, B or same.';
const firstExplanation = 'Match one from each group. B has 2 left over.';
const secondExplanation = 'Each object has a partner. Both groups have the same number.';
test.use({ viewport: { width: 1366, height: 768 } });

async function openProjection(page: Page) {
  await page.goto('./?junior=1');
  await page.getByRole('button', { name: 'Classroom', exact: true }).click();
  await page.getByRole('button', { name: /Maths World/ }).click();
  await page.getByRole('button', { name: /Which has more/ }).click();
  await expect(page.getByRole('heading', { name: 'Which group has more?' })).toBeFocused();
}
async function assertConcealed(page: Page) {
  await expect(page.getByText(note, { exact: false })).toHaveCount(0);
  await expect(page.getByText(firstExplanation, { exact: true })).toHaveCount(0);
  await expect(page.getByText(secondExplanation, { exact: true })).toHaveCount(0);
  await expect(page.getByLabel('One-to-one matching')).toHaveCount(0);
  const projection = page.getByRole('article', { name: 'Classroom projection' });
  const tree = await projection.ariaSnapshot();
  expect(tree).not.toContain('Teacher notes');
  expect(tree).not.toContain('B has 2 left over');
  expect(tree).not.toMatch(/Group B Answer|Let’s look at why/);
}

test('desktop classroom prep and projection are separate and keyboard-operable', async ({ page }) => {
  await openProjection(page);
  await assertConcealed(page);

  const prep = page.getByRole('button', { name: 'Teacher preparation' });
  page.once('dialog', dialog => dialog.dismiss());
  await prep.focus();
  await page.keyboard.press('Enter');
  await assertConcealed(page);

  page.once('dialog', dialog => dialog.accept());
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Teacher preparation' })).toBeFocused();
  await expect(page.getByText(note, { exact: false })).toBeVisible();
  await expect(page.getByRole('article', { name: 'Classroom projection' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Reveal answer' })).toHaveCount(0);
  expect(new URL(page.url()).search).toBe('?junior=1');
  expect(await page.evaluate(() => JSON.stringify(history.state))).not.toMatch(/Teacher|lesson|answer/i);

  const show = page.getByRole('button', { name: 'Show projection' });
  await show.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Which group has more?' })).toBeFocused();
  await assertConcealed(page);

  const reveal = page.getByRole('button', { name: 'Reveal answer' });
  await reveal.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Let’s look at why.' })).toBeFocused();
  await expect(page.getByText(firstExplanation, { exact: true })).toBeVisible();
  await expect(page.getByText(secondExplanation, { exact: true })).toHaveCount(0);
  await expect(page.getByText(note, { exact: false })).toHaveCount(0);
  await page.getByRole('button', { name: /Next step/ }).click();
  await assertConcealed(page);
});

test('refresh while preparing cannot restore notes or modify existing solo progress', async ({ page }) => {
  await openProjection(page);
  const saved = '{"count":{"version":1,"next":1,"complete":false}}';
  await page.evaluate(value => localStorage.setItem('advis.junior.progress.v1', value), saved);
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Teacher preparation' }).click();
  await expect(page.getByText(note, { exact: false })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: /Little discoveries/i })).toBeVisible();
  await expect(page.getByText(note, { exact: false })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBe(saved);
});

test('returning from a usable Workstation does not re-open classroom prep', async ({ page }) => {
  await openProjection(page);
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Teacher preparation' }).click();
  await expect(page.getByText(note, { exact: false })).toBeVisible();
  const localExit = new URL(page.url());
  localExit.searchParams.set('junior', '0');
  await page.goto(localExit.href, { waitUntil: 'domcontentloaded' });
  // Waiting for DOMContentLoaded alone can pass even if Workstation never mounts.
  const navigation = page.getByRole('navigation', { name: 'Workspace navigation', exact: true });
  await navigation.getByRole('button', { name: 'Lessons', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Lesson library' }).getByRole('searchbox', { name: 'Search lessons' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: /Little discoveries/i })).toBeVisible();
  await expect(page.getByText(note, { exact: false })).toHaveCount(0);
  await expect(page.getByRole('article', { name: 'Classroom projection' })).toHaveCount(0);
});

