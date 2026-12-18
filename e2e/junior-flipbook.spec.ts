import { expect, test, type Locator } from '@playwright/test';
import { describeFlipbook, FLIPBOOK_LESSONS } from '../src/junior/flipbook.mts';

async function expectTouchTarget(button: Locator) {
  const box = await button.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(48);
  expect(box!.width).toBeGreaterThanOrEqual(48);
}

test.describe('Creative World solo flipbook animation lessons', () => {
  test.use({ viewport: { width: 320, height: 800 }, reducedMotion: 'no-preference' });

  for (const lesson of FLIPBOOK_LESSONS) {
    test(`Class ${lesson.grade} builds, plays and finishes ${lesson.title}`, async ({ page }) => {
      await page.goto('/?junior=1');
      const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true });

      await button('Creative World').click();
      await button(`Class ${lesson.grade}`).click();
      await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

      const board = page.locator('.jr-flipbook');

      for (const [stepIndex, step] of lesson.steps.entries()) {
        if (step.visual.kind !== 'flipbook') throw new Error('Expected flipbook visual');
        const { initial, solution, editableIndex } = step.visual;
        const initialName = describeFlipbook(step.visual, initial);
        const solvedName = describeFlipbook(step.visual, solution);
        const solutionLabel = solution[editableIndex].label;

        await expect(board.getByRole('img')).toHaveAccessibleName(initialName);
        await expect(board.getByRole('button', { name: 'Play', exact: true })).toHaveAttribute('aria-pressed', 'false');
        await expect(board.getByRole('button', { name: 'Undo', exact: true })).toBeDisabled();
        await expect(board.getByRole('button', { name: 'Reset', exact: true })).toBeDisabled();

        if ((lesson.grade === 1 && stepIndex === 0) || (lesson.grade === 5 && stepIndex === 2)) {
          for (const btn of await board.locator('button').all()) {
            await expectTouchTarget(btn);
          }

          await board.getByRole('button', { name: solutionLabel, exact: true }).press('Enter');
          await expect(board.getByRole('img')).toHaveAccessibleName(solvedName);
          await expect(board.getByRole('button', { name: 'Undo', exact: true })).toBeEnabled();

          await board.getByRole('button', { name: 'Undo', exact: true }).click();
          await expect(board.getByRole('img')).toHaveAccessibleName(initialName);

          await board.getByRole('button', { name: solutionLabel, exact: true }).click();
          await board.getByRole('button', { name: 'Reset', exact: true }).click();
          await expect(board.getByRole('img')).toHaveAccessibleName(initialName);

          await board.getByRole('button', { name: 'Page 1', exact: true }).click();
          await expect(board.locator('.jr-flipbook-status')).toContainText('Page 1 of 4');

          await board.getByRole('button', { name: solutionLabel, exact: true }).click();

          await board.getByRole('button', { name: 'Step', exact: true }).click();
          await expect(board.locator('.jr-flipbook-status')).toContainText(`Page ${((editableIndex + 1) % 4) + 1} of 4`);

          await board.getByRole('button', { name: 'Play', exact: true }).click();
          await expect(board.getByRole('button', { name: 'Stop', exact: true })).toHaveAttribute('aria-pressed', 'true');
          await expect(board.getByRole('button', { name: 'Play', exact: true })).toBeVisible({ timeout: 6000 });
        } else {
          await board.getByRole('button', { name: solutionLabel, exact: true }).click();
        }

        await expect(board.getByRole('img')).toHaveAccessibleName(solvedName);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

        if (stepIndex === 0) {
          expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
        }

        await page
          .getByRole('group', { name: 'Answer choices' })
          .getByRole('button', { name: step.choices[step.correct], exact: true })
          .click();
        await expect(board.locator('.jr-flipbook-controls')).toHaveCount(0);
        await page.getByRole('button', { name: step.stage === 'Try on your own' ? 'Finish activity' : /Next step/ }).click();
      }

      await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
      await expect(page.getByText(lesson.transfer)).toBeVisible();
    });
  }
});

test.describe('Creative World reduced-motion manual flipbook experience', () => {
  test.use({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' });

  for (const grade of [1, 5] as const) {
    test(`Class ${grade} disables timed playback and supports manual Step & edit`, async ({ page }) => {
      const lesson = FLIPBOOK_LESSONS.find((l) => l.grade === grade)!;
      const step = lesson.steps[0];
      if (step.visual.kind !== 'flipbook') throw new Error('Expected flipbook visual');

      await page.goto('/?junior=1');
      await page.getByRole('button', { name: 'Creative World', exact: true }).click();
      await page.getByRole('button', { name: `Class ${grade}`, exact: true }).click();
      await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

      const board = page.locator('.jr-flipbook');
      await expect(board.getByRole('button', { name: 'Play', exact: true })).toBeDisabled();
      await expect(board.locator('.jr-flipbook-status')).toContainText('Manual step mode');

      await board.getByRole('button', { name: 'Step', exact: true }).click();
      await expect(board.locator('.jr-flipbook-status')).toContainText('Page 2 of 4');

      const solutionLabel = step.visual.solution[step.visual.editableIndex].label;
      await board.getByRole('button', { name: solutionLabel, exact: true }).click();
      await expect(board.getByRole('img')).toHaveAccessibleName(describeFlipbook(step.visual, step.visual.solution));
    });
  }
});

test.describe('Creative World 1280x720 classroom flipbook projection', () => {
  test.use({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });

  for (const lesson of FLIPBOOK_LESSONS) {
    test(`Class ${lesson.grade} shows frame evidence and hides controls/solution until reveal in ${lesson.title}`, async ({ page }) => {
      await page.goto('/?junior=1');
      await page.getByRole('button', { name: 'Classroom', exact: true }).click();
      await page.getByRole('button', { name: 'Creative World', exact: true }).click();
      await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

      const view = page.getByRole('article', { name: 'Classroom projection' });
      const board = view.locator('.jr-flipbook');

      for (const step of lesson.steps) {
        if (step.visual.kind !== 'flipbook') throw new Error('Expected flipbook visual');

        await expect(board.locator('button, output')).toHaveCount(0);
        await expect(board.getByRole('img')).toHaveAccessibleName(describeFlipbook(step.visual, step.visual.initial));

        const prompt = view.getByRole('heading', { level: 1 });
        const choices = view.getByRole('group', { name: 'Answer choices' });
        const reveal = view.getByRole('button', { name: 'Reveal answer' });
        await expect(prompt).toBeInViewport({ ratio: 1 });
        await expect(choices).toBeInViewport({ ratio: 1 });
        await expect(reveal).toBeInViewport({ ratio: 1 });

        await reveal.click();
        await expect(board.locator('button')).toHaveCount(0);
        await expect(board.getByRole('img')).toHaveAccessibleName(describeFlipbook(step.visual, step.visual.solution));

        const feedback = view.getByRole('heading', { name: 'Let’s look at why.' });
        const next = view.getByRole('button', { name: /Next step|Finish activity/ });
        await expect(feedback).toBeInViewport({ ratio: 1 });
        await expect(next).toBeInViewport({ ratio: 1 });
        await next.click();
      }

      await expect(page.getByRole('heading', { name: 'Independent classroom check' })).toBeVisible();
      expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
    });
  }
});
