import {answer} from './junior-answer';
import { expect, test } from '@playwright/test';

const LESSONS = [
  {
    grade: 'Class 3',
    id: 'land-water',
    title: 'Land and Water',
    step1: {
      control: 'Check Land B',
      caption: 'Land B has water all the way around on every side',
    },
    step2: {
      control: 'Trace Water B',
      caption: 'Water B sits still in a hollow with green land on all sides',
      wrongChoice: 0,
      wrongHint: /narrow channel/,
      hintMatch: /Compare Water A and Water B/,
      correctChoice: 2,
    },
    step3: {
      control: 'Measure Feature B',
      caption: 'Feature B rises high above the plain with a wide, flat top',
      correctChoice: 0,
    },
  },
  {
    grade: 'Class 4',
    id: 'machines',
    title: 'Simple Machines',
    step1: {
      control: 'Push right',
      caption: 'Pushing down on the right tilts the beam around the turning block and lifts the load',
    },
    step2: {
      control: 'Near rock',
      caption: 'Turning block placed near the heavy rock: long handle side, small push lifts it',
      wrongChoice: 2,
      wrongHint: /near your hand/,
      hintMatch: /Move the fulcrum to all three spots/,
      correctChoice: 1,
    },
    step3: {
      control: 'Long gentle ramp',
      caption: 'Long gentle ramp climbs gradually and needs a small push',
      correctChoice: 2,
    },
  },
] as const;

for (const lesson of LESSONS) {
  test(`${lesson.title} (${lesson.grade}) supports 320px keyboard exploration, authored hints, and saved progress`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?junior=1');

    await page.getByRole('button', { name: 'Science & Our World', exact: true }).click();
    await page.getByRole('button', { name: lesson.grade, exact: true }).click();
    await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

    const board = page.locator('.jr-explore');
    await expect(board).toBeVisible();

    const firstControl = board.getByRole('button', { name: lesson.step1.control, exact: true });
    await firstControl.press('Enter');
    await expect(firstControl).toHaveAttribute('aria-pressed', 'true');
    await expect(board.getByRole('img')).toHaveAccessibleName(lesson.step1.caption);
    await expect(board.getByRole('status')).toHaveText(lesson.step1.caption);

    const box = await firstControl.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

    // Exploring must not advance or persist progress before answering.
    await expect(page.getByRole('button', { name: /Next step/ })).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();

    await page.getByRole('button', { name: 'Show me', exact: true }).click();
    await expect(board).toHaveAttribute('data-revealed', 'true');
    await page.getByRole('button', { name: /Next step/ }).click();

    await page.reload();
    await page.getByRole('button', { name: new RegExp(`^Continue ${lesson.title}`) }).click();
    await expect(page.getByText(/Try together · 2\/3/)).toBeVisible();

    await board.getByRole('button', { name: lesson.step2.control, exact: true }).press('Space');
    await expect(board.getByRole('img')).toHaveAccessibleName(lesson.step2.caption);


    await answer(page,lesson.id,1,lesson.step2.wrongChoice).click();
    await expect(page.getByText('Try another answer.')).toBeVisible();
    await expect(page.getByText(lesson.step2.wrongHint)).toBeVisible();
    await expect(page.getByRole('button', { name: /Next step/ })).toHaveCount(0);

    await page.getByRole('button', { name: 'I need a hint', exact: true }).click();
    await expect(page.getByText(lesson.step2.hintMatch)).toBeVisible();

    await answer(page,lesson.id,1,lesson.step2.correctChoice).click();
    await expect(page.getByText('Great work!')).toBeVisible();
    await page.getByRole('button', { name: /Next step/ }).click();

    await expect(page.getByText(/Try on your own · 3\/3/)).toBeVisible();
    await board.getByRole('button', { name: lesson.step3.control, exact: true }).click();
    await expect(board.getByRole('img')).toHaveAccessibleName(lesson.step3.caption);

    await answer(page,lesson.id,2,lesson.step3.correctChoice).click();
    await page.getByRole('button', { name: 'Finish activity', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('advis.junior.progress.v1') || '{}'));
    expect(saved[lesson.id]).toEqual({ version: 1, next: 2, complete: true });
  });
}

test('Classroom Land and Water conceals answers before reveal and never saves', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/?junior=1');

  await page.getByRole('button', { name: 'Classroom', exact: true }).click();
  await page.getByRole('button', { name: 'Science & Our World', exact: true }).click();
  await page.getByRole('button', { name: /Land and Water/ }).click();

  const board = page.locator('.jr-explore');
  await expect(board.getByRole('button')).toHaveCount(0);
  await expect(board).not.toHaveAttribute('data-revealed', 'true');
  await expect(board.getByText(/Water all around/)).toHaveCount(0);
  await expect(board.getByRole('img')).not.toHaveAccessibleName(/Island:/);

  const reveal = page.getByRole('button', { name: 'Reveal answer', exact: true });
  await expect(reveal).toBeInViewport({ ratio: 1 });
  await reveal.click();

  await expect(board).toHaveAttribute('data-revealed', 'true');
  await expect(board.getByRole('img')).toHaveAccessibleName(/Island:/);

  await page.getByRole('button', { name: /Next step/ }).click();
  await expect(board).not.toHaveAttribute('data-revealed', 'true');
  await expect(board.getByRole('img')).not.toHaveAccessibleName(/Lake:/);
  expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
});

test('Classroom Simple Machines conceals fulcrum and push clues before reveal', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/?junior=1');

  await page.getByRole('button', { name: 'Classroom', exact: true }).click();
  await page.getByRole('button', { name: 'Science & Our World', exact: true }).click();
  await page.getByRole('button', { name: /Simple Machines/ }).click();

  const board = page.locator('.jr-explore');
  await expect(board.getByRole('button')).toHaveCount(0);
  await expect(board).not.toHaveAttribute('data-revealed', 'true');
  await expect(board.getByText(/Turning point/)).toHaveCount(0);
  await expect(board.getByRole('img')).not.toHaveAccessibleName(/Fulcrum:/);

  const reveal = page.getByRole('button', { name: 'Reveal answer', exact: true });
  await expect(reveal).toBeInViewport({ ratio: 1 });
  await reveal.click();
  await expect(board).toHaveAttribute('data-revealed', 'true');
  await expect(board.getByRole('img')).toHaveAccessibleName(/Fulcrum:/);

  // Step 2: leverage effort clues must stay concealed before reveal.
  await page.getByRole('button', { name: /Next step/ }).click();
  await expect(board).not.toHaveAttribute('data-revealed', 'true');
  await expect(board.getByText(/Small push|Medium push|Hard push/)).toHaveCount(0);
  await reveal.click();
  await expect(board.getByText(/Longer handle arm/)).toBeVisible();

  // Step 3: ramp effort clues must stay concealed before reveal.
  await page.getByRole('button', { name: /Next step/ }).click();
  await expect(board).not.toHaveAttribute('data-revealed', 'true');
  await expect(board.getByText(/Large push|Small push/)).toHaveCount(0);
  await reveal.click();
  await expect(board.getByText(/Long gentle slope/)).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
});
