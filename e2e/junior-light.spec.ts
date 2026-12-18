import { expect, test, type Locator } from '@playwright/test';
import {
  LIGHT_LESSONS,
  ROUTE_ANGLES,
  formatTilt,
  type LightVisual,
} from '../src/junior/light.mts';

async function expectTouchTarget(button: Locator) {
  const box = await button.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(48);
  expect(box!.width).toBeGreaterThanOrEqual(48);
}

async function exerciseBoard(board: Locator, visual: LightVisual, stepIndex: number) {
  const buttons = await board.locator('button').all();
  for (const btn of buttons) {
    await expectTouchTarget(btn);
  }

  const status = board.locator('output');
  const img = board.getByRole('img');
  const reset = board.getByRole('button', { name: 'Reset', exact: true });
  await expect(reset).toBeDisabled();

  if (visual.mode === 'sources') {
    const nonSource = visual.items.find((item) => !item.emitsLight)!;
    const source = visual.items[visual.targetIndex];
    await board.getByRole('button', { name: nonSource.label, exact: true }).press('Enter');
    await expect(status).toContainText('stays dark without another light');
    await expect(img).toHaveAccessibleName(new RegExp(nonSource.label));
    await expect(reset).toBeEnabled();

    await board.getByRole('button', { name: source.label, exact: true }).press('Space');
    await expect(status).toContainText('glows on its own in the dark!');
    await expect(img).toHaveAccessibleName(/makes its own light/);

    if (stepIndex === 0) {
      await reset.click();
      await expect(reset).toBeDisabled();
      await expect(status).toContainText('Tap an item');
    }
    return;
  }

  if (visual.mode === 'materials') {
    const other = visual.items.find((_, idx) => idx !== visual.targetIndex)!;
    const target = visual.items[visual.targetIndex];
    await board.getByRole('button', { name: other.label, exact: true }).press('Enter');
    await expect(status).toContainText(other.label);
    await expect(reset).toBeEnabled();

    await board.getByRole('button', { name: target.label, exact: true }).press('Space');
    await expect(status).toContainText(target.clarity);
    await expect(img).toHaveAccessibleName(new RegExp(target.clarity));

    if (stepIndex === 0) {
      await reset.click();
      await expect(reset).toBeDisabled();
      await expect(status).toContainText('Tap a sheet');
    }
    return;
  }

  if (visual.mode === 'reflect') {
    const first = visual.presets[0];
    const target = visual.presets[visual.targetPreset];
    await board.getByRole('button', { name: first.label, exact: true }).press('Enter');
    await expect(reset).toBeEnabled();
    await expect(status).not.toContainText('Choose a test button');

    await board.getByRole('button', { name: target.label, exact: true }).press('Space');
    await expect(status).toContainText('sharp beam bounces');

    if (stepIndex === 0) {
      await reset.click();
      await expect(reset).toBeDisabled();
      await expect(status).toContainText('Choose a test button');
    }
    return;
  }

  if (visual.mode === 'aim') {
    const turnMinus = board.getByRole('button', { name: 'Turn −', exact: true });
    const turnPlus = board.getByRole('button', { name: 'Turn +', exact: true });
    const delta = visual.solutionTilt - visual.startTilt;
    const move = delta > 0 ? turnPlus : turnMinus;
    const steps = Math.abs(delta) / visual.stepDeg;

    await move.press('Enter');
    await expect(reset).toBeEnabled();
    await expect(status).toContainText(formatTilt(visual.startTilt + Math.sign(delta) * visual.stepDeg));
    await reset.press('Space');
    await expect(reset).toBeDisabled();

    for (let j = 0; j < steps; j++) {
      await move.click();
    }
    await expect(status).toContainText('hits the star!');
    await expect(img).toHaveAccessibleName(/hits the star target/);
    return;
  }

  if (visual.mode === 'route') {
    const m1 = board.getByRole('button', { name: /^Turn M1 / });
    const m2 = board.getByRole('button', { name: /^Turn M2 / });
    const firstBtn = (await m1.count()) > 0 ? m1 : m2;
    await firstBtn.press('Enter');
    await expect(reset).toBeEnabled();
    await reset.press('Space');
    await expect(reset).toBeDisabled();

    if (!visual.lockMirror1) {
      const startIdx = ROUTE_ANGLES.indexOf(visual.startAngles[0] as (typeof ROUTE_ANGLES)[number]);
      const solIdx = ROUTE_ANGLES.indexOf(visual.solutionAngles[0] as (typeof ROUTE_ANGLES)[number]);
      const clicks = (solIdx - startIdx + ROUTE_ANGLES.length) % ROUTE_ANGLES.length;
      for (let j = 0; j < clicks; j++) await m1.click();
    }
    if (!visual.lockMirror2) {
      const startIdx = ROUTE_ANGLES.indexOf(visual.startAngles[1] as (typeof ROUTE_ANGLES)[number]);
      const solIdx = ROUTE_ANGLES.indexOf(visual.solutionAngles[1] as (typeof ROUTE_ANGLES)[number]);
      const clicks = (solIdx - startIdx + ROUTE_ANGLES.length) % ROUTE_ANGLES.length;
      for (let j = 0; j < clicks; j++) await m2.click();
    }
    await expect(status).toContainText('star lit!');
    await expect(img).toHaveAccessibleName(/reaches the star target/);
  }
}

test('light lessons cover Classes 1-5 with varied answers, paper transfers and non-spoiling hints', () => {
  expect(LIGHT_LESSONS).toHaveLength(5);
  expect(new Set(LIGHT_LESSONS.map((l) => l.transfer)).size).toBe(5);

  for (const [idx, lesson] of LIGHT_LESSONS.entries()) {
    expect(lesson.id).toBe(`light-${idx + 1}`);
    expect(lesson.grade).toBe(idx + 1);
    expect(lesson.world).toBe('science');
    expect(lesson.art).toBe('lamp');
    expect(lesson.transfer.toLowerCase()).toContain('paper');
    expect(lesson.steps).toHaveLength(3);
    expect(lesson.steps.map((s) => s.stage)).toEqual(['Watch', 'Try together', 'Try on your own']);
    expect(new Set(lesson.steps.map((s) => s.correct)).size).toBe(3);

    for (const step of lesson.steps) {
      expect(step.visual.kind).toBe('light');
      expect(new Set(step.choices).size).toBe(step.choices.length);
      const answer = step.choices[step.correct];
      expect(step.hint.trim().length).toBeGreaterThan(0);
      expect(step.hint).not.toContain(answer);
      for (const [choiceIdx, text] of Object.entries(step.retryHints ?? {})) {
        if (Number(choiceIdx) !== step.correct) {
          expect(text.trim().length).toBeGreaterThan(0);
          expect(text).not.toContain(answer);
        }
      }
    }
  }
});

test.describe('Science & Our World solo 320px light investigations', () => {
  test.use({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' });

  for (const lesson of LIGHT_LESSONS) {
    test(`Class ${lesson.grade} explores and completes ${lesson.title}`, async ({ page }) => {
      const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true });
      await page.goto('/?junior=1');
      await button('Science & Our World').click();
      await button(`Class ${lesson.grade}`).click();
      await page.getByRole('button', { name: lesson.title }).click();

      const board = page.getByRole('region', { name: 'Light investigation' });
      await expect(board).toBeVisible();

      for (const [stepIndex, step] of lesson.steps.entries()) {
        const visual = step.visual as LightVisual;
        if (visual.kind !== 'light') throw new Error('Expected light visual');

        await exerciseBoard(board, visual, stepIndex);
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

test.describe('Science & Our World 1280x720 classroom light projection', () => {
  test.use({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });

  for (const lesson of LIGHT_LESSONS) {
    test(`Class ${lesson.grade} keeps starting evidence without controls or spoilers before reveal in ${lesson.title}`, async ({
      page,
    }) => {
      await page.goto('/?junior=1');
      await page.getByRole('button', { name: 'Classroom', exact: true }).click();
      await page.getByRole('button', { name: 'Science & Our World', exact: true }).click();
      await page.getByRole('button', { name: lesson.title }).click();

      const view = page.getByRole('article', { name: 'Classroom projection' });
      const board = view.getByRole('region', { name: 'Light investigation' });

      for (const step of lesson.steps) {
        const prompt = view.getByRole('heading', { level: 1 });
        const choices = view.getByRole('group', { name: 'Answer choices' });
        const reveal = view.getByRole('button', { name: 'Reveal answer', exact: true });
        const feedback = view.getByRole('heading', { name: 'Let’s look at why.' });

        await expect(board.locator('button, output, [data-evidence]')).toHaveCount(0);
        await expect(board).not.toHaveAttribute('data-revealed', 'true');
        await expect(board.getByRole('img')).not.toHaveAccessibleName(
          /glows|makes its own light|stays dark|transparent|translucent|opaque|bounces|scatters|absorbs|hits|misses|reaches|stopped before/,
        );
        await expect(prompt).toBeInViewport({ ratio: 1 });
        await expect(choices).toBeInViewport({ ratio: 1 });
        await expect(reveal).toBeInViewport({ ratio: 1 });
        await expect(feedback).toHaveCount(0);
        await expect(view.locator('.jr-correct-label')).toHaveCount(0);

        await reveal.click();

        await expect(board).toHaveAttribute('data-revealed', 'true');
        await expect(board.locator('button, output')).toHaveCount(0);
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
