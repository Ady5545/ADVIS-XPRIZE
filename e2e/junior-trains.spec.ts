import { expect, test, type Locator } from '@playwright/test';
import {
  TRAIN_LESSONS,
  commonPrefixSteps,
  simulateTrain,
  switchNodes,
  switchesEqual,
  toggleSwitch,
  type TrainVisual,
} from '../src/junior/trains.mts';

async function expectTouchTarget(button: Locator) {
  const box = await button.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(48);
  expect(box!.width).toBeGreaterThanOrEqual(48);
}

async function solveTrainsOnBoard(board: Locator, visual: TrainVisual) {
  for (const sw of switchNodes(visual)) {
    const startDir = visual.initialSwitches[sw.id] ?? 0;
    const goalDir = visual.solution[sw.id] ?? 0;
    if (startDir !== goalDir) {
      await board
        .getByRole('button', { name: new RegExp(`^Switch ${sw.label}:`) })
        .click();
    }
  }
  const solSim = simulateTrain(visual, visual.solution);
  const stepBtn = board.getByRole('button', { name: 'Step', exact: true });
  for (let s = 0; s < solSim.maxSteps; s++) {
    await stepBtn.click();
  }
}

test('deterministic railway simulation fails initially and solves every stage cleanly', () => {
  expect(TRAIN_LESSONS).toHaveLength(5);
  expect(new Set(TRAIN_LESSONS.map((l) => l.transfer)).size).toBe(5);

  for (const [idx, lesson] of TRAIN_LESSONS.entries()) {
    expect(lesson.id).toBe(`trains-${idx + 1}`);
    expect(lesson.grade).toBe(idx + 1);
    expect(lesson.world).toBe('invent');
    expect(lesson.art).toBe('train');
    expect(lesson.steps).toHaveLength(3);
    expect(new Set(lesson.steps.map((s) => s.correct)).size).toBe(3);

    for (const step of lesson.steps) {
      const visual = step.visual as TrainVisual;
      if (visual.kind !== 'trains') throw new Error('Expected trains visual');
      expect(step.hint.includes(step.choices[step.correct])).toBe(false);

      const initialRun = simulateTrain(visual, visual.initialSwitches);
      expect(initialRun.status).not.toBe('arrived');

      const solvedRun = simulateTrain(visual, visual.solution);
      expect(solvedRun.status).toBe('arrived');
      expect(solvedRun.nodeId).toBe(visual.goalId);
      for (const req of visual.requiredVia ?? []) {
        expect(solvedRun.visitedVia).toContain(req);
      }

      const stepZero = simulateTrain(visual, visual.solution, 0);
      expect(stepZero.status).toBe('ready');
      expect(stepZero.nodeId).toBe(visual.startId);
    }
  }

  const probe = TRAIN_LESSONS[1].steps[0].visual as TrainVisual;
  const flipped = toggleSwitch(probe.initialSwitches, 'A');
  expect(switchesEqual(flipped, probe.initialSwitches)).toBe(false);
  expect(commonPrefixSteps(['start', 'A', 'oak'], ['start', 'A', 'B', 'mill'])).toBe(1);
});

test.describe('Toy railway solo 320px lessons', () => {
  test.use({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' });

  for (const lesson of TRAIN_LESSONS) {
    test(`Class ${lesson.grade} switches, steps, resets, and finishes ${lesson.title}`, async ({ page }) => {
      await page.goto('/?junior=1');
      await page.getByRole('button', { name: 'Build & Invent', exact: true }).click();
      await page.getByRole('button', { name: `Class ${lesson.grade}`, exact: true }).click();
      await page.getByRole('button', { name: lesson.title }).click();

      const board = page.getByRole('region', { name: 'Toy railway' });
      await expect(board).toBeVisible();

      for (let i = 0; i < lesson.steps.length; i++) {
        const step = lesson.steps[i];
        const visual = step.visual as TrainVisual;
        if (visual.kind !== 'trains') throw new Error('Expected trains visual');

        const firstSwitch = switchNodes(visual)[0];
        const switchBtn = board.getByRole('button', {
          name: new RegExp(`^Switch ${firstSwitch.label}:`),
        });
        const stepBtn = board.getByRole('button', { name: 'Step', exact: true });
        const resetBtn = board.getByRole('button', { name: 'Reset', exact: true });
        const status = board.getByRole('status');

        await expect(status).toContainText(/^Goal:/);
        await expect(resetBtn).toBeDisabled();

        if (i === 0) {
          for (const btn of await board.locator('button').all()) {
            await expectTouchTarget(btn);
          }

          await switchBtn.press('Enter');
          await expect(resetBtn).toBeEnabled();
          await stepBtn.press('Space');
          await resetBtn.press('Enter');
          await expect(resetBtn).toBeDisabled();
          await expect(status).toContainText(/^Goal:/);

          const initialSim = simulateTrain(visual, visual.initialSwitches);
          for (let s = 0; s < initialSim.maxSteps; s++) {
            await stepBtn.click();
          }
          await expect(status).not.toContainText(/^Arrived/);
          await resetBtn.click();
          await expect(resetBtn).toBeDisabled();
        }

        await solveTrainsOnBoard(board, visual);
        await expect(status).toContainText(/^Arrived at /);
        await expect(board.getByRole('img')).toHaveAccessibleName(/^Train arrived at /);
        expect(
          await page.getByTestId('junior-root').evaluate((el) => el.scrollWidth <= el.clientWidth),
        ).toBe(true);

        const answers = page.getByRole('group', { name: 'Answer choices' });
        if (i === 1) {
          const wrongIndex = (step.correct + 1) % step.choices.length;
          await answers.getByRole('button',{name:step.choices[wrongIndex],exact:true}).click();
          await expect(page.getByText('Try another answer.')).toBeVisible();
          await expect(page.getByRole('button', { name: /Next step/ })).toHaveCount(0);
        }

        await answers.getByRole('button',{name:step.choices[step.correct],exact:true}).click();
        await expect(board).toHaveAttribute('data-revealed', 'true');
        await expect(board.locator('button')).toHaveCount(0);

        await page
          .getByRole('button', {
            name: step.stage === 'Try on your own' ? 'Finish activity' : /Next step/,
          })
          .click();
      }

      await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
      await expect(page.getByText(lesson.transfer)).toBeVisible();
      const saved = await page.evaluate(() =>
        JSON.parse(localStorage.getItem('advis.junior.progress.v1') || '{}'),
      );
      expect(saved[lesson.id]).toEqual({ version: 1, next: 2, complete: true });
    });
  }
});

test('classroom 1280x720 projection hides railway controls and solution until reveal', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });

  for (const lesson of TRAIN_LESSONS) {
    await page.goto('/?junior=1');
    await page.getByRole('button', { name: 'Classroom', exact: true }).click();
    await page.getByRole('button', { name: 'Build & Invent', exact: true }).click();
    await page.getByRole('button', { name: lesson.title }).click();

    const view = page.getByRole('article', { name: 'Classroom projection' });
    const board = view.getByRole('region', { name: 'Toy railway' });

    for (let i = 0; i < lesson.steps.length; i++) {
      const prompt = view.getByRole('heading', { level: 1 });
      const choices = view.getByRole('group', { name: 'Answer choices' });
      const reveal = view.getByRole('button', { name: 'Reveal answer', exact: true });
      const feedback = view.getByRole('heading', { name: 'Let’s look at why.' });

      await expect(board.locator('button,output')).toHaveCount(0);
      await expect(board).not.toHaveAttribute('data-revealed', 'true');
      await expect(board.getByRole('img')).toHaveAccessibleName(/Train at Start\./);
      await expect(board.getByRole('img')).not.toHaveAccessibleName(/^Solved railway route/);
      await expect(prompt).toBeInViewport({ ratio: 1 });
      await expect(choices).toBeInViewport({ ratio: 1 });
      await expect(reveal).toBeInViewport({ ratio: 1 });
      await expect(feedback).toHaveCount(0);
      await expect(view.locator('.jr-correct-label')).toHaveCount(0);

      await reveal.click();

      await expect(board).toHaveAttribute('data-revealed', 'true');
      await expect(board.getByRole('img')).toHaveAccessibleName(/^Solved railway route:/);
      await expect(feedback).toBeInViewport({ ratio: 1 });
      await expect(view.locator('.jr-correct-label')).toHaveCount(1);

      const next = view.getByRole('button', { name: /Next step|Finish activity/ });
      await expect(next).toBeInViewport({ ratio: 1 });
      await next.click();
    }

    expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
  }
});
