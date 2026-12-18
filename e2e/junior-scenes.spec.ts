import { expect, test, type Locator } from '@playwright/test';
import {
  describeScene,
  orderedElements,
  SCENE_LESSONS,
  type SceneDepth,
  type SceneHorizon,
  type SceneMode,
  type SceneSize,
  type SceneVisual,
} from '../src/junior/scenes.mts';

const DEPTH_BUTTON: Record<SceneMode, Record<SceneDepth, string>> = {
  depth: { back: 'Back', mid: 'Middle', front: 'Front' },
  horizon: { back: 'Horizon', mid: 'Middle', front: 'Front' },
  perspective: { back: 'Far', mid: 'Mid', front: 'Near' },
  overlap: { back: 'Back', mid: 'Middle', front: 'Front' },
  size: { back: 'Back', mid: 'Middle', front: 'Front' },
};

const HORIZON_BUTTON: Record<SceneHorizon, string> = {
  low: 'Low horizon',
  mid: 'Mid horizon',
  high: 'High horizon',
};

const SIZE_BUTTON: Record<SceneSize, string> = {
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
};

async function trigger(button: Locator, key?: 'Enter' | 'Space') {
  if (key) await button.press(key);
  else await button.click();
}

async function arrangeToSolution(board: Locator, visual: SceneVisual, useKeyboard: boolean) {
  if (visual.horizonEditable && visual.solutionHorizon !== visual.initialHorizon) {
    await trigger(
      board.getByRole('button', { name: HORIZON_BUTTON[visual.solutionHorizon], exact: true }),
      useKeyboard ? 'Enter' : undefined,
    );
  }

  const editable = visual.solution.filter((item) => item.editable);
  const overlapOrder = orderedElements('overlap', visual.solution);

  for (const [idx, target] of editable.entries()) {
    const start = visual.initial.find((item) => item.id === target.id)!;
    if (editable.length > 1) {
      await trigger(
        board.getByRole('button', { name: target.label, exact: true }),
        useKeyboard && idx === 0 ? 'Space' : undefined,
      );
    }

    if (visual.mode === 'overlap') {
      const isFront = overlapOrder[overlapOrder.length - 1]?.id === target.id;
      await trigger(
        board.getByRole('button', { name: isFront ? 'In front' : 'Behind', exact: true }),
        useKeyboard ? 'Enter' : undefined,
      );
      break;
    }

    if ((visual.mode === 'depth' || visual.mode === 'horizon' || visual.mode === 'perspective') && target.depth !== start.depth) {
      await trigger(
        board.getByRole('button', { name: DEPTH_BUTTON[visual.mode][target.depth], exact: true }),
        useKeyboard ? 'Enter' : undefined,
      );
    }

    if ((visual.mode === 'size' || visual.mode === 'perspective') && target.size !== start.size) {
      await trigger(
        board.getByRole('button', { name: SIZE_BUTTON[target.size], exact: true }),
        useKeyboard ? 'Space' : undefined,
      );
    }
  }
}

test.describe('Creative World solo picture composition lessons', () => {
  test.use({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' });

  for (const lesson of SCENE_LESSONS) {
    test(`Class ${lesson.grade} arranges, saves progress and completes ${lesson.title}`, async ({ page }) => {
      await page.goto('/?junior=1');
      const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true });

      await button('Creative World').click();
      await button(`Class ${lesson.grade}`).click();
      await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

      const board = page.getByRole('region', { name: 'Picture composition studio' });

      for (const [stepIndex, step] of lesson.steps.entries()) {
        if (step.visual.kind !== 'scenes') throw new Error('Expected scenes visual');
        const visual = step.visual;
        const initialName = describeScene(visual, visual.initial, visual.initialHorizon);
        const solvedName = describeScene(visual, visual.solution, visual.solutionHorizon);

        await expect(board.getByRole('img')).toHaveAccessibleName(initialName);
        await expect(board.getByRole('button', { name: 'Reset', exact: true })).toBeDisabled();

        const buttons = await board.locator('button').all();
        for (const btn of buttons) {
          const box = await btn.boundingBox();
          expect(box).not.toBeNull();
          expect(box!.height).toBeGreaterThanOrEqual(48);
          expect(box!.width).toBeGreaterThanOrEqual(48);
        }

        if (visual.mode === 'perspective' && stepIndex === 0) {
          const guide = board.getByRole('button', { name: 'Guide lines', exact: true });
          await expect(guide).toHaveAttribute('aria-pressed', 'false');
          await guide.press('Enter');
          await expect(guide).toHaveAttribute('aria-pressed', 'true');
        }

        await arrangeToSolution(board, visual, stepIndex === 0);
        await expect(board.getByRole('img')).toHaveAccessibleName(solvedName);
        await expect(board.getByRole('button', { name: 'Reset', exact: true })).toBeEnabled();

        if (stepIndex === 0) {
          await board.getByRole('button', { name: 'Reset', exact: true }).click();
          await expect(board.getByRole('img')).toHaveAccessibleName(initialName);
          await arrangeToSolution(board, visual, false);
          await expect(board.getByRole('img')).toHaveAccessibleName(solvedName);
        }

        expect(await page.getByTestId('junior-root').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);

        if (stepIndex === 0) {
          expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
        }

        await page
          .getByRole('group', { name: 'Answer choices' })
          .getByRole('button', { name: step.choices[step.correct], exact: true })
          .click();
        await expect(board.locator('.jr-scenes-controls')).toHaveCount(0);
        await button(stepIndex === 2 ? 'Finish activity' : /Next step/).click();

        if (stepIndex < 2) {
          const stored = await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'));
          expect(stored).not.toBeNull();
          expect(JSON.parse(stored!)[lesson.id]).toEqual({ version: 1, next: stepIndex + 1, complete: false });
        }
      }

      await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
      await expect(page.getByText(lesson.transfer)).toBeVisible();

      const completed = await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'));
      expect(completed).not.toBeNull();
      expect(JSON.parse(completed!)[lesson.id]).toEqual({ version: 1, next: 2, complete: true });
    });
  }
});

test.describe('Creative World 1280x720 classroom picture composition projection', () => {
  test.use({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });

  for (const lesson of SCENE_LESSONS) {
    test(`Class ${lesson.grade} shows starting scene and hides controls and solution until reveal in ${lesson.title}`, async ({ page }) => {
      await page.goto('/?junior=1');
      await page.getByRole('button', { name: 'Classroom', exact: true }).click();
      await page.getByRole('button', { name: 'Creative World', exact: true }).click();
      await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

      const view = page.getByRole('article', { name: 'Classroom projection' });
      const board = view.getByRole('region', { name: 'Picture composition studio' });

      for (const step of lesson.steps) {
        if (step.visual.kind !== 'scenes') throw new Error('Expected scenes visual');

        await expect(board.locator('button, output')).toHaveCount(0);
        await expect(board.getByRole('img')).toHaveAccessibleName(
          describeScene(step.visual, step.visual.initial, step.visual.initialHorizon),
        );

        const prompt = view.getByRole('heading', { level: 1 });
        const choices = view.getByRole('group', { name: 'Answer choices' });
        const reveal = view.getByRole('button', { name: 'Reveal answer' });
        await expect(prompt).toBeInViewport({ ratio: 1 });
        await expect(choices).toBeInViewport({ ratio: 1 });
        await expect(reveal).toBeInViewport({ ratio: 1 });

        await reveal.click();
        await expect(board.locator('button, output')).toHaveCount(0);
        await expect(board.getByRole('img')).toHaveAccessibleName(
          describeScene(step.visual, step.visual.solution, step.visual.solutionHorizon),
        );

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
