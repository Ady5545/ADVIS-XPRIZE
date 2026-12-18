import { expect, test, type Locator } from '@playwright/test';
import {
  PIPE_LESSONS,
  cellLabel,
  initialRotations,
  rotatableCoords,
  rotateTile,
  simulatePipes,
  solutionRotations,
  type PipeVisual,
} from '../src/junior/pipes.mts';

async function expectTouchTarget(button: Locator) {
  const box = await button.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(48);
  expect(box!.width).toBeGreaterThanOrEqual(48);
}

async function solvePipesOnBoard(board: Locator, visual: PipeVisual) {
  const current = initialRotations(visual);
  const rotateBtn = board.getByRole('button', { name: 'Rotate', exact: true });
  for (const [r, c] of rotatableCoords(visual)) {
    const turns = (visual.solution[r][c] - current[r][c] + 4) % 4;
    if (turns === 0) continue;
    await board.getByRole('button', { name: cellLabel(r, c), exact: true }).click();
    for (let t = 0; t < turns; t++) {
      await rotateBtn.click();
    }
  }
}

test('deterministic pipe simulation fails initially and solves every stage cleanly', () => {
  expect(PIPE_LESSONS).toHaveLength(5);
  expect(new Set(PIPE_LESSONS.map((l) => l.transfer)).size).toBe(5);

  for (const [idx, lesson] of PIPE_LESSONS.entries()) {
    expect(lesson.id).toBe(`pipes-${idx + 1}`);
    expect(lesson.grade).toBe(idx + 1);
    expect(lesson.world).toBe('invent');
    expect(lesson.art).toBe('pipe');
    expect(lesson.steps).toHaveLength(3);
    expect(new Set(lesson.steps.map((s) => s.correct)).size).toBe(3);

    for (const step of lesson.steps) {
      const visual = step.visual as PipeVisual;
      if (visual.kind !== 'pipes') throw new Error('Expected pipes visual');

      const initial = initialRotations(visual);
      const before = simulatePipes(visual, initial);
      expect(before.solved).toBe(false);
      expect(before.leaks.length).toBeGreaterThan(0);

      const solved = simulatePipes(visual, solutionRotations(visual));
      expect(solved.solved).toBe(true);
      expect(solved.leaks).toHaveLength(0);
      expect(solved.wateredFlowers).toBe(solved.totalFlowers);
      expect(solved.totalFlowers).toBeGreaterThan(0);
    }
  }

  const probe = (PIPE_LESSONS[0].steps[0].visual as PipeVisual);
  const start = initialRotations(probe);
  const turned = rotateTile(start, 1, 1);
  expect(turned[1][1]).toBe((start[1][1] + 1) % 4);
  expect(start[1][1]).toBe(probe.grid[1][1].rot);
});

test.describe('Pipe-building solo 320px lessons', () => {
  test.use({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' });

  for (const lesson of PIPE_LESSONS) {
    test(`Class ${lesson.grade} rotates, tests water, and finishes ${lesson.title}`, async ({ page }) => {
      await page.goto('/?junior=1');
      await page.getByRole('button', { name: 'Build & Invent', exact: true }).click();
      await page.getByRole('button', { name: `Class ${lesson.grade}`, exact: true }).click();
      await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

      const board = page.locator('.jr-pipes');
      await expect(board).toBeVisible();

      for (let i = 0; i < lesson.steps.length; i++) {
        const step = lesson.steps[i];
        const visual = step.visual as PipeVisual;
        if (visual.kind !== 'pipes') throw new Error('Expected pipes visual');

        const firstCoord = rotatableCoords(visual)[0];
        const firstTileBtn = board.getByRole('button', {
          name: cellLabel(firstCoord[0], firstCoord[1]),
          exact: true,
        });
        const rotateBtn = board.getByRole('button', { name: 'Rotate', exact: true });
        const testBtn = board.getByRole('button', { name: 'Test water', exact: true });
        const resetBtn = board.getByRole('button', { name: 'Reset', exact: true });

        if (i === 0) {
          await expectTouchTarget(firstTileBtn);
          await expectTouchTarget(rotateBtn);
          await expectTouchTarget(testBtn);
          await expectTouchTarget(resetBtn);
          await expect(resetBtn).toBeDisabled();

          await firstTileBtn.press('Enter');
          await rotateBtn.press('Space');
          await testBtn.press('Enter');
          await expect(resetBtn).toBeEnabled();
          await resetBtn.click();
          await expect(resetBtn).toBeDisabled();

          await testBtn.click();
          await expect(board.locator('output')).toContainText(/leaked/);
          await resetBtn.click();
        }

        await solvePipesOnBoard(board, visual);
        await testBtn.click();

        await expect(board.locator('output')).toHaveText(/watered with no leaks!/);
        await expect(board.getByRole('img')).toHaveAccessibleName(/with no leaks/);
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
        await expect(board.locator('.jr-pipes-controls')).toHaveCount(0);

        await page
          .getByRole('button', { name: step.stage === 'Try on your own' ? 'Finish activity' : /Next step/ })
          .click();
      }

      await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
      await expect(page.getByText(lesson.transfer)).toBeVisible();
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('advis.junior.progress.v1') || '{}'));
      expect(saved[lesson.id]).toEqual({ version: 1, next: 2, complete: true });
    });
  }
});

test('classroom 1280x720 projection hides pipe controls and solutions until reveal', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });

  for (const lesson of PIPE_LESSONS) {
    await page.goto('/?junior=1');
    await page.getByRole('button', { name: 'Classroom', exact: true }).click();
    await page.getByRole('button', { name: 'Build & Invent', exact: true }).click();
    await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

    const view = page.getByRole('article', { name: 'Classroom projection' });
    const board = view.locator('.jr-pipes');

    for (let i = 0; i < lesson.steps.length; i++) {
      const prompt = view.getByRole('heading', { level: 1 });
      const choices = view.getByRole('group', { name: 'Answer choices' });
      const reveal = view.getByRole('button', { name: 'Reveal answer', exact: true });
      const feedback = view.getByRole('heading', { name: 'Let’s look at why.' });

      await expect(board.locator('button,output')).toHaveCount(0);
      await expect(board).not.toHaveAttribute('data-revealed', 'true');
      await expect(board.getByRole('img')).not.toHaveAccessibleName(/with no leaks/);
      await expect(prompt).toBeInViewport({ ratio: 1 });
      await expect(choices).toBeInViewport({ ratio: 1 });
      await expect(reveal).toBeInViewport({ ratio: 1 });
      await expect(feedback).toHaveCount(0);
      await expect(view.locator('.jr-correct-label')).toHaveCount(0);

      await reveal.click();

      await expect(board).toHaveAttribute('data-revealed', 'true');
      await expect(board.getByRole('img')).toHaveAccessibleName(/with no leaks/);
      await expect(feedback).toBeInViewport({ ratio: 1 });
      await expect(view.locator('.jr-correct-label')).toHaveCount(1);

      const next = view.getByRole('button', { name: /Next step|Finish activity/ });
      await expect(next).toBeInViewport({ ratio: 1 });
      await next.click();
    }

    expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
  }
});
