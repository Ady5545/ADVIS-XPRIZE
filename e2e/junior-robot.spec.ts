import { expect, test, type Locator } from '@playwright/test';
import {
  DIRECTION_LABEL,
  ROBOT_LESSONS,
  expandProgram,
  simulateRobot,
  type RobotVisual,
} from '../src/junior/robot.mts';

async function expectTouchTarget(button: Locator) {
  const box = await button.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(48);
  expect(box!.width).toBeGreaterThanOrEqual(48);
}

async function enterProgram(board: Locator, visual: RobotVisual) {
  for (const instr of visual.solution) {
    if (instr.kind === 'move') {
      await board.getByRole('button', { name: DIRECTION_LABEL[instr.dir], exact: true }).click();
    } else {
      for (const dir of instr.body) {
        await board.getByRole('button', { name: DIRECTION_LABEL[dir], exact: true }).click();
      }
      await board.getByRole('button', { name: `Repeat ×${instr.count}`, exact: true }).click();
    }
  }
}

test('deterministic robot simulation solves every lesson stage and flags bugs', () => {
  for (const lesson of ROBOT_LESSONS) {
    expect(lesson.world).toBe('invent');
    expect(lesson.art).toBe('robot');
    expect(lesson.steps).toHaveLength(3);

    for (const step of lesson.steps) {
      if (step.visual.kind !== 'robot') throw new Error('Expected robot visual');
      const solved = simulateRobot(step.visual, step.visual.solution);
      expect(solved.status).toBe('solved');
      expect(solved.stepsRun).toBe(expandProgram(step.visual.solution).length);

      if (step.visual.initialProgram) {
        const buggy = simulateRobot(step.visual, step.visual.initialProgram);
        expect(buggy.status).not.toBe('solved');
      }
    }
  }
});

test.describe('Robot coding solo 320px lessons', () => {
  test.use({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' });

  for (const lesson of ROBOT_LESSONS) {
    test(`Class ${lesson.grade} codes, runs, and finishes ${lesson.title}`, async ({ page }) => {
      await page.goto('/?junior=1');
      await page.getByRole('button', { name: 'Build & Invent', exact: true }).click();
      await page.getByRole('button', { name: `Class ${lesson.grade}`, exact: true }).click();
      await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

      const board = page.locator('.jr-robot');
      await expect(board).toBeVisible();

      for (let i = 0; i < lesson.steps.length; i++) {
        const step = lesson.steps[i];
        if (step.visual.kind !== 'robot') throw new Error('Expected robot visual');
        const visual = step.visual;

        const rightBtn = board.getByRole('button', { name: 'Right', exact: true });
        const stepBtn = board.getByRole('button', { name: 'Step', exact: true });
        const runBtn = board.getByRole('button', { name: 'Run', exact: true });
        const undoBtn = board.getByRole('button', { name: 'Undo', exact: true });
        const resetBtn = board.getByRole('button', { name: 'Reset', exact: true });

        if (i === 0) {
          await expectTouchTarget(rightBtn);
          await expectTouchTarget(runBtn);
          await expectTouchTarget(undoBtn);
          await expect(resetBtn).toBeDisabled();

          if (visual.initialProgram?.length) {
            await runBtn.press('Enter');
            await expect(board.locator('output')).not.toHaveText(/Star reached/);
            await resetBtn.click();
            await expect(resetBtn).toBeDisabled();
          } else {
            await rightBtn.press('Enter');
            await stepBtn.click();
            await undoBtn.click();
            await expect(undoBtn).toBeDisabled();
          }
        }

        if (visual.initialProgram?.length) {
          for (let k = 0; k < visual.initialProgram.length; k++) {
            await undoBtn.click();
          }
        }

        await enterProgram(board, visual);
        await runBtn.click();

        await expect(board.locator('output')).toHaveText(/Star reached/);
        await expect(board.getByRole('img')).toHaveAccessibleName(/Bot reached the star/);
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
        await expect(board.locator('.jr-robot-controls')).toHaveCount(0);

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

test('classroom 1280x720 projection hides robot controls and solutions until reveal', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });

  for (const lesson of ROBOT_LESSONS) {
    await page.goto('/?junior=1');
    await page.getByRole('button', { name: 'Classroom', exact: true }).click();
    await page.getByRole('button', { name: 'Build & Invent', exact: true }).click();
    await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

    const view = page.getByRole('article', { name: 'Classroom projection' });
    const board = view.locator('.jr-robot');

    for (let i = 0; i < lesson.steps.length; i++) {
      const step = lesson.steps[i];
      if (step.visual.kind !== 'robot') throw new Error('Expected robot visual');

      const prompt = view.getByRole('heading', { level: 1 });
      const choices = view.getByRole('group', { name: 'Answer choices' });
      const reveal = view.getByRole('button', { name: 'Reveal answer', exact: true });
      const feedback = view.getByRole('heading', { name: 'Let’s look at why.' });

      await expect(board.locator('button,output')).toHaveCount(0);
      await expect(board).not.toHaveAttribute('data-revealed', 'true');
      if (!step.visual.initialProgram?.length) {
        await expect(board.locator('.jr-robot-queue')).toHaveCount(0);
      }
      await expect(board.getByRole('img')).not.toHaveAccessibleName(/Bot reached the star/);
      await expect(prompt).toBeInViewport({ ratio: 1 });
      await expect(choices).toBeInViewport({ ratio: 1 });
      await expect(reveal).toBeInViewport({ ratio: 1 });
      await expect(feedback).toHaveCount(0);
      await expect(view.locator('.jr-correct-label')).toHaveCount(0);

      await reveal.click();

      await expect(board).toHaveAttribute('data-revealed', 'true');
      await expect(board.getByRole('img')).toHaveAccessibleName(/Bot reached the star/);
      await expect(feedback).toBeInViewport({ ratio: 1 });
      await expect(view.locator('.jr-correct-label')).toHaveCount(1);

      const next = view.getByRole('button', { name: /Next step|Finish activity/ });
      await expect(next).toBeInViewport({ ratio: 1 });
      await next.click();
    }

    expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
  }
});
