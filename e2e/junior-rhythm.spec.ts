import { expect, test, type Locator } from '@playwright/test';
import { BEAT_META, describeRhythm, RHYTHM_LESSONS } from '../src/junior/rhythm.mts';

async function expectTouchTarget(button: Locator) {
  const box = await button.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(48);
  expect(box!.width).toBeGreaterThanOrEqual(48);
}

test.describe('Creative World solo visual rhythm lessons', () => {
  test.use({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' });

  for (const lesson of RHYTHM_LESSONS) {
    test(`Class ${lesson.grade} sequences and finishes ${lesson.title}`, async ({ page }) => {
      await page.goto('/?junior=1');
      const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true });

      await button('Creative World').click();
      await button(`Class ${lesson.grade}`).click();
      await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

      const board = page.locator('.jr-rhythm');

      for (const [stepIndex, step] of lesson.steps.entries()) {
        if (step.visual.kind !== 'rhythm') throw new Error('Expected rhythm visual');
        const { initial, solution, editableSlots } = step.visual;
        const initialName = describeRhythm(step.visual, initial);
        const solvedName = describeRhythm(step.visual, solution);

        await expect(board.getByRole('img')).toHaveAccessibleName(initialName);

        const soundToggle = board.getByRole('button', { name: 'Sound: Off', exact: true });
        await expect(soundToggle).toHaveAttribute('aria-pressed', 'false');
        await expect(board.getByRole('button', { name: 'Undo', exact: true })).toBeDisabled();
        await expect(board.getByRole('button', { name: 'Reset', exact: true })).toBeDisabled();

        if (lesson.grade === 1 && stepIndex === 0) {
          for (const btn of await board.locator('button').all()) {
            await expectTouchTarget(btn);
          }

          const firstLabel = BEAT_META[solution[editableSlots[0]]].label;
          await board.getByRole('button', { name: firstLabel, exact: true }).press('Enter');
          await expect(board.getByRole('button', { name: 'Undo', exact: true })).toBeEnabled();
          await board.getByRole('button', { name: 'Undo', exact: true }).click();
          await expect(board.getByRole('img')).toHaveAccessibleName(initialName);

          for (const slotIdx of editableSlots) {
            await board.getByRole('button', { name: BEAT_META[solution[slotIdx]].label, exact: true }).click();
          }
          await expect(board.getByRole('img')).toHaveAccessibleName(solvedName);

          await board.getByRole('button', { name: 'Reset', exact: true }).click();
          await expect(board.getByRole('img')).toHaveAccessibleName(initialName);

          for (const slotIdx of editableSlots) {
            await board.getByRole('button', { name: BEAT_META[solution[slotIdx]].label, exact: true }).click();
          }

          await board.getByRole('button', { name: 'Step', exact: true }).click();
          await expect(board.locator('.jr-rhythm-status')).toContainText('Step beat 1 of');

          await soundToggle.click();
          await expect(board.getByRole('button', { name: 'Sound: On', exact: true })).toHaveAttribute('aria-pressed', 'true');
          await board.getByRole('button', { name: 'Sound: On', exact: true }).click();
          await expect(soundToggle).toHaveAttribute('aria-pressed', 'false');

          await board.getByRole('button', { name: 'Play', exact: true }).click();
          await expect(board.getByRole('button', { name: 'Stop', exact: true })).toBeVisible();
          await expect(board.getByRole('button', { name: 'Play', exact: true })).toBeVisible({ timeout: 6000 });
        } else {
          for (const slotIdx of editableSlots) {
            await board.getByRole('button', { name: BEAT_META[solution[slotIdx]].label, exact: true }).click();
          }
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
        await expect(board.locator('.jr-rhythm-controls')).toHaveCount(0);
        await page.getByRole('button', { name: step.stage === 'Try on your own' ? 'Finish activity' : /Next step/ }).click();
      }

      await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
      await expect(page.getByText(lesson.transfer)).toBeVisible();
    });
  }
});

test.describe('Creative World 1280x720 classroom rhythm projection', () => {
  test.use({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });

  for (const lesson of RHYTHM_LESSONS) {
    test(`Class ${lesson.grade} hides controls, audio and solution until reveal in ${lesson.title}`, async ({ page }) => {
      await page.goto('/?junior=1');
      await page.getByRole('button', { name: 'Classroom', exact: true }).click();
      await page.getByRole('button', { name: 'Creative World', exact: true }).click();
      await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

      const view = page.getByRole('article', { name: 'Classroom projection' });
      const board = view.locator('.jr-rhythm');

      for (const step of lesson.steps) {
        if (step.visual.kind !== 'rhythm') throw new Error('Expected rhythm visual');

        await expect(board.locator('button, output, audio')).toHaveCount(0);
        await expect(board.getByRole('img')).toHaveAccessibleName(describeRhythm(step.visual, step.visual.initial));

        const prompt = view.getByRole('heading', { level: 1 });
        const choices = view.getByRole('group', { name: 'Answer choices' });
        const reveal = view.getByRole('button', { name: 'Reveal answer' });
        await expect(prompt).toBeInViewport({ ratio: 1 });
        await expect(choices).toBeInViewport({ ratio: 1 });
        await expect(reveal).toBeInViewport({ ratio: 1 });

        await reveal.click();
        await expect(board.locator('button, audio')).toHaveCount(0);
        await expect(board.getByRole('img')).toHaveAccessibleName(describeRhythm(step.visual, step.visual.solution));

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
