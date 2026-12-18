import { expect, test } from '@playwright/test';
import {
  BLOCK_LESSONS,
  cellLabel,
  gridsEqual,
} from '../src/junior/blocks.mts';

for (const lesson of BLOCK_LESSONS) {
  test(`Class ${lesson.grade} builds cubes and finishes ${lesson.title}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?junior=1');

    await page.getByRole('button', { name: 'Build & Invent', exact: true }).click();
    await page.getByRole('button', { name: `Class ${lesson.grade}`, exact: true }).click();
    await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

    const board = page.locator('.jr-blocks');
    await expect(board).toBeVisible();

    for (let i = 0; i < lesson.steps.length; i++) {
      const step = lesson.steps[i];
      const visual = step.visual;
      if (visual.kind !== 'blocks') throw Error('Expected blocks activity');

      const resetBtn = board.getByRole('button', { name: 'Reset cubes', exact: true });
      const addBtn = board.getByRole('button', { name: /^Add cube to / });
      const removeBtn = board.getByRole('button', { name: /^Remove cube from / });
      const firstCol = board.getByRole('button', { name: /^Column A1,/ });

      for (const btn of [firstCol, resetBtn, addBtn]) {
        const box = await btn.boundingBox();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);
        expect(box?.width ?? 0).toBeGreaterThanOrEqual(48);
      }

      if (i === 0) {
        await expect(resetBtn).toBeDisabled();
        const probe = (() => {
          for (let r = 0; r < visual.rows; r++) {
            for (let c = 0; c < visual.cols; c++) {
              if (visual.initial[r][c] < visual.maxHeight) return cellLabel(r, c);
            }
          }
          return 'A1';
        })();
        await board.getByRole('button', { name: new RegExp(`^Column ${probe},`) }).press('Enter');
        await addBtn.press('Enter');
        await expect(resetBtn).toBeEnabled();
        await resetBtn.click();
        await expect(resetBtn).toBeDisabled();
        await expect(page.getByRole('button', { name: /Next step/ })).toHaveCount(0);
        expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
      }

      if (gridsEqual(visual.initial, visual.target)) {
        await board.getByRole('button', { name: /^Column C2,/ }).press('Enter');
        await addBtn.click();
        await expect(board.locator('output')).toContainText('12 cubic units');
        await removeBtn.click();
        await expect(board.locator('output')).toContainText('Matches goal!');
      } else {
        for (let r = 0; r < visual.rows; r++) {
          for (let c = 0; c < visual.cols; c++) {
            const delta = visual.target[r][c] - visual.initial[r][c];
            if (delta === 0) continue;
            const colBtn = board.getByRole('button', {
              name: new RegExp(`^Column ${cellLabel(r, c)},`),
            });
            await colBtn.press('Enter');
            await expect(colBtn).toHaveAttribute('aria-pressed', 'true');
            const action = delta > 0 ? addBtn : removeBtn;
            for (let k = 0; k < Math.abs(delta); k++) {
              await action.click();
            }
          }
        }
        await expect(board.locator('output')).toContainText(/Matches (model|goal)!|Views match!/);
      }

      await expect(board.getByRole('img')).toHaveAccessibleName(/^Block builder:/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

      const answers = page.getByRole('group', { name: 'Answer choices' });
      if (i === 1) {
        const wrongIndex = (step.correct + 1) % step.choices.length;
        await answers.getByRole('button',{name:step.choices[wrongIndex],exact:true}).click();
        await expect(page.getByText('Try another answer.')).toBeVisible();
        await expect(page.getByRole('button', { name: /Next step/ })).toHaveCount(0);
      }

      await answers.getByRole('button',{name:step.choices[step.correct],exact:true}).click();
      await expect(board).toHaveAttribute('data-revealed', 'true');
      await page
        .getByRole('button', { name: step.stage === 'Try on your own' ? 'Finish activity' : /Next step/ })
        .click();
    }

    await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('advis.junior.progress.v1') || '{}'));
    expect(saved[lesson.id]).toEqual({ version: 1, next: 2, complete: true });
  });
}

test('classroom compact projection hides block controls and solutions until reveal', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });

  for (const lesson of BLOCK_LESSONS) {
    await page.goto('/?junior=1');
    await page.getByRole('button', { name: 'Classroom', exact: true }).click();
    await page.getByRole('button', { name: 'Build & Invent', exact: true }).click();
    await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

    const view = page.getByRole('article', { name: 'Classroom projection' });
    const board = view.locator('.jr-blocks');

    for (let i = 0; i < lesson.steps.length; i++) {
      const prompt = view.getByRole('heading', { level: 1 });
      const choices = view.getByRole('group', { name: 'Answer choices' });
      const reveal = view.getByRole('button', { name: 'Reveal answer', exact: true });
      const feedback = view.getByRole('heading', { name: 'Let’s look at why.' });

      await expect(board.locator('button,output')).toHaveCount(0);
      await expect(board).not.toHaveAttribute('data-revealed', 'true');
      await expect(prompt).toBeInViewport({ ratio: 1 });
      await expect(choices).toBeInViewport({ ratio: 1 });
      await expect(reveal).toBeInViewport({ ratio: 1 });
      await expect(feedback).toHaveCount(0);
      await expect(view.locator('.jr-correct-label')).toHaveCount(0);

      await reveal.click();

      await expect(board).toHaveAttribute('data-revealed', 'true');
      await expect(board.locator('output')).toBeVisible();
      await expect(feedback).toBeInViewport({ ratio: 1 });
      await expect(view.locator('.jr-correct-label')).toHaveCount(1);

      const next = view.getByRole('button', { name: /Next step|Finish activity/ });
      await expect(next).toBeInViewport({ ratio: 1 });
      await next.click();
    }

    expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
  }
});
