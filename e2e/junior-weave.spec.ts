import { expect, test } from '@playwright/test';
import { describeWeave, WEAVE_LESSONS } from '../src/junior/weave.mts';

test.describe('Creative World solo paper weaving lessons', () => {
  test.use({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' });

  for (const lesson of WEAVE_LESSONS) {
    test(`Class ${lesson.grade} edits crossings, resets and weaves ${lesson.title}`, async ({ page }) => {
      const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true });
      await page.goto('/?junior=1');
      await button('Creative World').click();
      await button(`Class ${lesson.grade}`).click();
      await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

      const board = page.getByRole('region', { name: 'Paper weaving loom' });
      const reset = board.getByRole('button', { name: 'Reset', exact: true });

      for (const [stepIndex, step] of lesson.steps.entries()) {
        const v = step.visual;
        if (v.kind !== 'weave') throw new Error('Expected weave visual');

        const initialName = describeWeave(v.initial);
        const solvedName = describeWeave(v.solution);
        const status = board.getByRole('status');

        await expect(board.getByRole('img')).toHaveAccessibleName(initialName);
        await expect(reset).toBeDisabled();
        expect(
          await board
            .locator('button')
            .evaluateAll((items) => items.every((el) => el.offsetHeight >= 48 && el.offsetWidth >= 48)),
        ).toBe(true);

        // Keyboard toggle & reset check
        const [firstRow, firstCol] = v.editable[0];
        const firstBtn = board.getByRole('button', {
          name: new RegExp(`^Row ${firstRow + 1} column ${firstCol + 1}:`),
        });
        await firstBtn.press('Enter');
        await expect(board.getByRole('img')).not.toHaveAccessibleName(initialName);
        await expect(reset).toBeEnabled();

        await reset.press('Space');
        await expect(board.getByRole('img')).toHaveAccessibleName(initialName);
        await expect(reset).toBeDisabled();

        // Weave to the target solution
        for (const [r, c] of v.editable) {
          if (v.initial[r][c] !== v.solution[r][c]) {
            await board
              .getByRole('button', { name: new RegExp(`^Row ${r + 1} column ${c + 1}:`) })
              .click();
          }
        }

        await expect(board.getByRole('img')).toHaveAccessibleName(solvedName);
        await expect(status).toContainText('Strips interlocked');
        expect(
          await page.getByTestId('junior-root').evaluate((el) => el.scrollWidth <= el.clientWidth),
        ).toBe(true);

        if (stepIndex === 0) {
          expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
        }

        await page
          .getByRole('group', { name: 'Answer choices' })
          .getByRole('button', { name: step.choices[step.correct], exact: true })
          .click();
        await expect(board.locator('.jr-weave-controls')).toHaveCount(0);
        await button(stepIndex === 2 ? 'Finish activity' : /Next step/).click();
      }

      await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
      await expect(page.getByText(lesson.transfer)).toBeVisible();
    });
  }
});

test.describe('Creative World 1280x720 classroom weaving projection', () => {
  test.use({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });

  for (const lesson of WEAVE_LESSONS) {
    test(`Class ${lesson.grade} hides controls and woven result until reveal in ${lesson.title}`, async ({
      page,
    }) => {
      await page.goto('/?junior=1');
      await page.getByRole('button', { name: 'Classroom', exact: true }).click();
      await page.getByRole('button', { name: 'Creative World', exact: true }).click();
      await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

      const view = page.getByRole('article', { name: 'Classroom projection' });
      const board = view.getByRole('region', { name: 'Paper weaving loom' });

      for (const step of lesson.steps) {
        const v = step.visual;
        if (v.kind !== 'weave') throw new Error('Expected weave visual');

        await expect(board.locator('button, output')).toHaveCount(0);
        await expect(board).toHaveAttribute('data-result-revealed', 'false');
        await expect(board.getByTestId('weave-result-hidden')).toHaveCount(1);
        await expect(board.getByTestId('weave-result-panel')).toHaveCount(0);
        await expect(board.getByRole('img')).toHaveAccessibleName(describeWeave(v.initial));

        const prompt = view.getByRole('heading', { level: 1 });
        const choices = view.getByRole('group', { name: 'Answer choices' });
        const reveal = view.getByRole('button', { name: 'Reveal answer' });
        await expect(prompt).toBeInViewport({ ratio: 1 });
        await expect(choices).toBeInViewport({ ratio: 1 });
        await expect(reveal).toBeInViewport({ ratio: 1 });

        await reveal.click();
        await expect(board.locator('button')).toHaveCount(0);
        await expect(board).toHaveAttribute('data-result-revealed', 'true');
        await expect(board.getByTestId('weave-result-hidden')).toHaveCount(0);
        await expect(board.getByTestId('weave-result-panel')).toHaveCount(1);
        await expect(board.getByRole('img')).toHaveAccessibleName(describeWeave(v.solution));
        await expect(board.getByRole('status')).toContainText(v.patternName);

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
