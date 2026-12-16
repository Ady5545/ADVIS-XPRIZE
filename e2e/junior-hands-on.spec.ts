import { expect, test } from '@playwright/test';

test('the visual compare hint teaches pairing without recording or revealing an answer', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/?junior=1');
  await page.getByRole('button', { name: 'Maths World', exact: true }).click();
  await page.getByRole('button', { name: /Which has more/ }).click();
  await expect(page.getByRole('heading', { name: 'Make pairs' })).toHaveCount(0);
  await page.getByRole('button', { name: 'I need a hint' }).click();
  const board = page.getByRole('region', { name: 'Make pairs' });
  await expect(board.getByRole('heading')).toBeFocused();
  await expect(board.locator('[data-pair="1"]')).toHaveCount(2);
  await expect(board.getByRole('button', { name: 'Group A, mango 1, pair 1' })).toBeDisabled();
  await board.getByRole('button', { name: 'Group B, mango 3', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(board.getByRole('status')).toContainText('Group A');
  await board.getByRole('button', { name: 'Group A, mango 2', exact: true }).click();
  await expect(board.locator('[data-pair="2"]')).toHaveCount(2);
  await expect(page.getByText(/B has 2 left over/)).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
  await page.getByRole('button', { name: 'Group B', exact: true }).click();
  await expect(board).toHaveCount(0);
  await expect(page.getByText(/B has 2 left over/)).toBeVisible();
  await page.getByRole('button', { name: /Next step/ }).click();
  await expect(board).toHaveCount(0);
  await expect(page.getByText('Try together · 2/3')).toBeVisible();
});

test('Story retell lets learners fix an incorrect tap order without losing their lesson', async ({ page }) => {
  await page.goto('/?junior=1');
  await page.getByRole('button', { name: 'Story World', exact: true }).click();
  await page.getByRole('button', { name: /First, next, last/ }).click();
  await page.getByRole('button', { name: 'Mina plants a seed', exact: true }).click();
  await page.getByRole('button', { name: /Next step/ }).click();
  const board = page.getByRole('region', { name: 'Put the story in order' });
  await expect(board.locator('.jr-picture-pick')).toHaveCount(3);
  await board.getByRole('button', { name: 'She waters it.', exact: true }).click();
  await board.getByRole('button', { name: 'Mina plants a seed.', exact: true }).click();
  await board.getByRole('button', { name: 'A little sprout grows.', exact: true }).click();
  await expect(board.getByRole('status')).toContainText('Not quite');
  const strip = board.getByRole('list', { name: 'Your story' });
  await expect(strip.getByRole('listitem').nth(1)).toContainText('Mina plants a seed.');
  await strip.getByRole('button', { name: 'Remove Mina plants a seed from Next', exact: true }).press('Enter');
  await expect(board.getByRole('button', { name: 'Mina plants a seed.', exact: true })).toBeFocused();
  await expect(strip.getByRole('button', { name: 'Remove A little sprout grows from Next', exact: true })).toBeVisible();
  await expect(strip.getByRole('listitem').last()).toContainText('Not picked yet');
  const firstCard = board.locator('.jr-picture-pick').first();
  await board.getByRole('button', { name: 'Try again' }).press('Enter');
  await expect(board.locator('.jr-picture-pick[aria-pressed=true]')).toHaveCount(0);
  await expect(firstCard).toBeFocused();
  await board.getByRole('button', { name: 'Show order' }).press('Enter');
  const revealed = board.getByRole('list', { name: 'Story order' });
  await expect(revealed).toBeVisible();
  await expect(revealed.getByRole('listitem').first()).toContainText('Mina plants a seed.');
  await expect(revealed.getByRole('button')).toHaveCount(0);
  await board.getByRole('button', { name: 'Try it myself' }).press('Enter');
  await expect(firstCard).toBeFocused();
  for (const caption of ['Mina plants a seed.', 'She waters it.', 'A little sprout grows.']) {
    const card = board.getByRole('button', { name: caption, exact: true });
    await card.focus();
    await page.keyboard.press('Enter');
  }
  await expect(board.getByRole('status')).toContainText('You put the story in order');
  await expect(page.getByText('Try together · 2/3')).toBeVisible();
  await page.getByRole('button', { name: 'A sprout grows', exact: true }).click();
  await expect(board).toHaveCount(0);
  await expect(page.getByText('Last, a little sprout grows.', { exact: true })).toBeVisible();
});

test('Continue goes directly to an unfinished step and stays out of Classroom', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('advis.junior.progress.v1', JSON.stringify({
    compare: { version: 1, next: 1, complete: false },
  })));
  await page.goto('/?junior=1');
  const resume = page.getByRole('button', { name: 'Continue Which has more? · Step 2' });
  await expect(resume).toBeVisible();
  const maths = page.getByRole('button', { name: 'Maths World', exact: true });
  expect((await resume.boundingBox())!.y).toBeLessThan((await maths.boundingBox())!.y);
  await resume.click();
  await expect(page.getByText('Try together · 2/3')).toBeVisible();
  await page.getByRole('button', { name: 'Classroom', exact: true }).click();
  await expect(resume).toHaveCount(0);
  await expect(page.getByText(/activities practised/)).toHaveCount(0);
});

test.describe('Story strip on a narrow touch screen', () => {
  test.use({ viewport: { width: 320, height: 800 }, hasTouch: true, reducedMotion: 'reduce' });

  test('tapping a chosen scene clears its slot without advancing', async ({ page }) => {
    await page.goto('/?junior=1');
    await page.getByRole('button', { name: 'Story World', exact: true }).tap();
    await page.getByRole('button', { name: /First, next, last/ }).tap();
    await page.getByRole('button', { name: 'Mina plants a seed', exact: true }).tap();
    await page.getByRole('button', { name: /Next step/ }).tap();
    const board = page.getByRole('region', { name: 'Put the story in order' });
    const strip = board.getByRole('list', { name: 'Your story' });
    await board.getByRole('button', { name: 'She waters it.', exact: true }).tap();
    const remove = strip.getByRole('button', { name: 'Remove She waters it from First', exact: true });
    await expect(remove).toBeVisible();
    const bounds = await remove.boundingBox();
    expect(bounds!.width).toBeGreaterThanOrEqual(44);
    expect(bounds!.height).toBeGreaterThanOrEqual(44);
    await remove.tap();
    await expect(strip.getByText('Not picked yet')).toHaveCount(3);
    await expect(board.getByRole('button', { name: 'She waters it.', exact: true })).toBeFocused();
    await expect(page.getByText('Try together · 2/3')).toBeVisible();
    expect(await page.locator('html').evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(320);
  });
});
