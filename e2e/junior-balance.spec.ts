import { expect, test, type Locator } from '@playwright/test';
import {
  BALANCE_LESSONS,
  beamTilt,
  sideMoment,
  type BalanceVisual,
} from '../src/junior/balance.mts';

async function expectTouchTarget(button: Locator) {
  const box = await button.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(48);
  expect(box!.width).toBeGreaterThanOrEqual(48);
}

async function clickTimes(button: Locator, count: number) {
  for (let i = 0; i < count; i++) await button.click();
}

async function exerciseBoard(board: Locator, visual: BalanceVisual) {
  for (const btn of await board.locator('button').all()) {
    await expectTouchTarget(btn);
  }

  const beam = board.locator('.jr-balance-beam');
  const status = board.locator('output');
  const reset = board.getByRole('button', { name: 'Reset', exact: true });
  const startAngle = String(beamTilt(visual.start));

  await expect(reset).toBeDisabled();
  await expect(beam).toHaveAttribute('data-angle', startAngle);

  const probeName = {
    'both-weight': 'Add right weight',
    'right-weight': 'Add right weight',
    'left-weight': 'Remove left weight',
    mystery: 'Increase mystery weight',
    'right-dist': 'Move right weight farther',
    'right-torque': 'Increase right weight',
  }[visual.control];

  const probeBtn = board.getByRole('button', { name: probeName, exact: true });
  await probeBtn.press('Enter');
  await expect(reset).toBeEnabled();
  expect(await beam.getAttribute('data-angle')).not.toBe(startAngle);

  await reset.press('Space');
  await expect(reset).toBeDisabled();
  await expect(beam).toHaveAttribute('data-angle', startAngle);

  if (visual.control === 'both-weight' || visual.control === 'left-weight') {
    const dl = visual.solution.left[0].weight - visual.start.left[0].weight;
    if (dl !== 0) {
      const btn = board.getByRole('button', {
        name: dl > 0 ? 'Add left weight' : 'Remove left weight',
        exact: true,
      });
      await clickTimes(btn, Math.abs(dl));
    }
  }

  if (visual.control === 'both-weight' || visual.control === 'right-weight') {
    const dr = visual.solution.right[0].weight - visual.start.right[0].weight;
    if (dr !== 0) {
      const btn = board.getByRole('button', {
        name: dr > 0 ? 'Add right weight' : 'Remove right weight',
        exact: true,
      });
      await clickTimes(btn, Math.abs(dr));
    }
  }

  if (visual.control === 'mystery') {
    const target = [...visual.solution.left, ...visual.solution.right].find((item) => item.mystery)!;
    await clickTimes(board.getByRole('button', { name: 'Increase mystery weight', exact: true }), target.weight);
  }

  if (visual.control === 'right-dist' || visual.control === 'right-torque') {
    const startLast = visual.start.right[visual.start.right.length - 1];
    const solLast = visual.solution.right[visual.solution.right.length - 1];
    const dw = solLast.weight - startLast.weight;
    if (dw !== 0) {
      const wBtn = board.getByRole('button', {
        name: dw > 0 ? 'Increase right weight' : 'Decrease right weight',
        exact: true,
      });
      await clickTimes(wBtn, Math.abs(dw));
    }
    const dd = solLast.dist - startLast.dist;
    if (dd !== 0) {
      const dBtn = board.getByRole('button', {
        name: dd > 0 ? 'Move right weight farther' : 'Move right weight closer',
        exact: true,
      });
      await clickTimes(dBtn, Math.abs(dd));
    }
  }

  const solAngle = beamTilt(visual.solution);
  await expect(beam).toHaveAttribute('data-angle', String(solAngle));
  const expectedOutcome = solAngle === 0 ? 'Balanced!' : solAngle > 0 ? 'Right drops' : 'Left drops';
  await expect(status).toContainText(expectedOutcome);
}

test('balance lessons cover grades 1-5, valid moments, varied answers, and non-spoiling hints', () => {
  expect(BALANCE_LESSONS).toHaveLength(5);
  expect(new Set(BALANCE_LESSONS.map((l) => l.transfer)).size).toBe(5);

  for (const [idx, lesson] of BALANCE_LESSONS.entries()) {
    expect(lesson.id).toBe(`balance-${idx + 1}`);
    expect(lesson.grade).toBe(idx + 1);
    expect(lesson.world).toBe('invent');
    expect(lesson.art).toBe('balance');
    expect(lesson.steps).toHaveLength(3);
    expect(lesson.steps.map((s) => s.stage)).toEqual(['Watch', 'Try together', 'Try on your own']);
    expect(new Set(lesson.steps.map((s) => s.correct)).size).toBe(3);

    for (const step of lesson.steps) {
      expect(step.visual.kind).toBe('balance');
      if (step.visual.kind !== 'balance') continue;
      expect(new Set(step.choices).size).toBe(step.choices.length);
      const answer = step.choices[step.correct];
      expect(step.hint.trim().length).toBeGreaterThan(0);
      expect(step.hint.toLowerCase()).not.toContain(answer.toLowerCase());
      for (const [choiceIdx, text] of Object.entries(step.retryHints ?? {})) {
        if (Number(choiceIdx) !== step.correct) {
          expect(text.trim().length).toBeGreaterThan(0);
          expect(text.toLowerCase()).not.toContain(answer.toLowerCase());
        }
      }
      if (lesson.grade === 2 || lesson.grade === 3 || lesson.grade === 5) {
        expect(sideMoment(step.visual.solution.left)).toBe(sideMoment(step.visual.solution.right));
        expect(beamTilt(step.visual.solution)).toBe(0);
      }
    }
  }
});

test.describe('Build & Invent solo 320px balance puzzles', () => {
  test.use({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' });

  for (const lesson of BALANCE_LESSONS) {
    test(`Class ${lesson.grade} explores moments, resets, and completes ${lesson.title}`, async ({ page }) => {
      const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true });
      await page.goto('/?junior=1');
      await button('Build & Invent').click();
      await button(`Class ${lesson.grade}`).click();
      await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

      const board = page.getByRole('region', { name: 'Balance beam' });
      await expect(board).toBeVisible();

      for (const [stepIndex, step] of lesson.steps.entries()) {
        const visual = step.visual as BalanceVisual;
        if (visual.kind !== 'balance') throw new Error('Expected balance visual');

        await exerciseBoard(board, visual);
        expect(await page.getByTestId('junior-root').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
        await expect(page.getByRole('button', { name: /Next step/ })).toHaveCount(0);

        if (stepIndex === 0) {
          expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
        }

        const answers = page.getByRole('group', { name: 'Answer choices' });
        if (stepIndex === 1) {
          const wrongIndex = (step.correct + 1) % step.choices.length;
          await answers.getByRole('button',{name:step.choices[wrongIndex],exact:true}).click();
          await expect(page.getByText('Try another answer.')).toBeVisible();
          await expect(page.getByRole('button', { name: /Next step/ })).toHaveCount(0);
        }

        await answers.getByRole('button',{name:step.choices[step.correct],exact:true}).click();
        await expect(board).toHaveAttribute('data-revealed', 'true');
        await expect(board.locator('button, output')).toHaveCount(0);
        expect(await board.locator('[data-evidence]').count()).toBeGreaterThan(0);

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

test.describe('Build & Invent 1280x720 classroom balance projection', () => {
  test.use({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });

  for (const lesson of BALANCE_LESSONS) {
    test(`Class ${lesson.grade} shows level starting beam without controls or results until reveal in ${lesson.title}`, async ({
      page,
    }) => {
      await page.goto('/?junior=1');
      await page.getByRole('button', { name: 'Classroom', exact: true }).click();
      await page.getByRole('button', { name: 'Build & Invent', exact: true }).click();
      await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

      const view = page.getByRole('article', { name: 'Classroom projection' });
      const board = view.getByRole('region', { name: 'Balance beam' });

      for (const step of lesson.steps) {
        const visual = step.visual as BalanceVisual;
        const prompt = view.getByRole('heading', { level: 1 });
        const choices = view.getByRole('group', { name: 'Answer choices' });
        const reveal = view.getByRole('button', { name: 'Reveal answer', exact: true });
        const feedback = view.getByRole('heading', { name: 'Let’s look at why.' });

        await expect(board.locator('button, output, [data-evidence]')).toHaveCount(0);
        await expect(board).not.toHaveAttribute('data-revealed', 'true');
        await expect(board.locator('.jr-balance-beam')).toHaveAttribute('data-angle', '0');
        await expect(board.getByRole('img')).toHaveAccessibleName(/^Level balance beam\./);
        await expect(prompt).toBeInViewport({ ratio: 1 });
        await expect(choices).toBeInViewport({ ratio: 1 });
        await expect(reveal).toBeInViewport({ ratio: 1 });
        await expect(feedback).toHaveCount(0);
        await expect(view.locator('.jr-correct-label')).toHaveCount(0);

        await reveal.click();

        await expect(board).toHaveAttribute('data-revealed', 'true');
        await expect(board.locator('button, output')).toHaveCount(0);
        await expect(board.locator('.jr-balance-beam')).toHaveAttribute('data-angle', String(beamTilt(visual.solution)));
        expect(await board.locator('[data-evidence]').count()).toBeGreaterThan(0);
        await expect(feedback).toBeInViewport({ ratio: 1 });
        await expect(view.locator('.jr-correct-label')).toHaveCount(1);

        const next = view.getByRole('button', { name: /Next step|Finish activity/ });
        await expect(next).toBeInViewport({ ratio: 1 });
        await next.click();
      }

      await expect(page.getByRole('heading', { name: 'Independent classroom check' })).toBeVisible();
      expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
    });
  }
});
