import { expect, test, type Locator } from '@playwright/test';
import { MAGNET_LESSONS, type MagnetVisual } from '../src/junior/magnets.mts';

async function expectTouchTarget(button: Locator) {
  const box = await button.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(48);
  expect(box!.width).toBeGreaterThanOrEqual(48);
}

async function exerciseBoard(board: Locator, visual: MagnetVisual, stepIndex: number) {
  const buttons = await board.locator('button').all();
  for (const btn of buttons) {
    await expectTouchTarget(btn);
  }

  const status = board.locator('output');
  const img = board.getByRole('img');
  const reset = board.getByRole('button', { name: 'Reset', exact: true });

  if (visual.mode === 'sort') {
    await expect(reset).toBeDisabled();
    const nonMag = visual.items.find((item) => !item.magnetic)!;
    const mag = visual.items.find((item) => item.magnetic)!;
    await board.getByRole('button', { name: nonMag.label, exact: true }).press('Enter');
    await expect(status).toContainText('stays on the mat');
    await expect(img).toHaveAccessibleName(new RegExp(nonMag.label));
    await expect(reset).toBeEnabled();

    await board.getByRole('button', { name: mag.label, exact: true }).press('Space');
    await expect(status).toContainText('sticks to the magnet');
    await expect(img).toHaveAccessibleName(/sticks to the magnet/);

    if (stepIndex === 0) {
      await reset.click();
      await expect(reset).toBeDisabled();
      await expect(status).toContainText('Tap an object');
    }
    return;
  }

  if (visual.mode === 'poles') {
    await expect(reset).toBeDisabled();
    const closer = board.getByRole('button', { name: 'Bring closer', exact: true });
    const flip = board.getByRole('button', { name: 'Flip Magnet B', exact: true });
    await closer.press('Enter');
    await expect(status).toContainText(/attract|repel/);
    await flip.press('Space');
    await expect(status).toContainText('Tap Bring closer to test');
    await closer.click();
    await expect(img).toHaveAccessibleName(/pull together|push apart/);
    if (stepIndex === 0) {
      await reset.click();
      await expect(reset).toBeDisabled();
    }
    return;
  }

  if (visual.mode === 'distance') {
    await expect(reset).toBeDisabled();
    const labels = { close: 'Close', medium: 'Medium', far: 'Far' } as const;
    const counts = { close: 5, medium: 2, far: 0 } as const;
    const sequence =
      visual.start === 'far'
        ? (['far', 'medium', 'close'] as const)
        : visual.start === 'close'
          ? (['close', 'medium', 'far'] as const)
          : (['medium', 'far', 'close'] as const);
    for (const mark of sequence.slice(1)) {
      const btn = board.getByRole('button', { name: labels[mark], exact: true });
      await btn.press(mark === 'close' ? 'Enter' : 'Space');
      await expect(status).toHaveText(`${labels[mark]} mark: ${counts[mark]} of 5 steel clips pulled.`);
    }
    await expect(img).toHaveAccessibleName(new RegExp(`${counts[sequence[2]]} of 5 steel clips pulled`));
    if (stepIndex === 0) {
      await expect(reset).toBeEnabled();
      await reset.click();
      await expect(reset).toBeDisabled();
    }
    return;
  }

  if (visual.mode === 'fair') {
    await expect(reset).toBeDisabled();
    const distBtn = board.getByRole('button', { name: /^Distance:/ });
    const testBoth = board.getByRole('button', { name: 'Test both', exact: true });
    await distBtn.press('Enter');
    await testBoth.press('Space');
    await expect(status).toContainText('Test A pulled');
    await expect(status).toContainText('Test B pulled');
    await expect(reset).toBeEnabled();
    if (stepIndex === 0) {
      await reset.click();
      await expect(reset).toBeDisabled();
    }
  }
}

test('magnet lessons satisfy grade coverage, varied correct indices, paper transfers and non-spoiling hints', () => {
  expect(MAGNET_LESSONS).toHaveLength(5);
  expect(new Set(MAGNET_LESSONS.map((l) => l.transfer)).size).toBe(5);

  for (const [idx, lesson] of MAGNET_LESSONS.entries()) {
    expect(lesson.id).toBe(`magnets-${idx + 1}`);
    expect(lesson.grade).toBe(idx + 1);
    expect(lesson.world).toBe('science');
    expect(lesson.art).toBe('magnet');
    expect(lesson.transfer.toLowerCase()).toContain('paper');
    expect(lesson.steps).toHaveLength(3);
    expect(lesson.steps.map((s) => s.stage)).toEqual(['Watch', 'Try together', 'Try on your own']);
    expect(new Set(lesson.steps.map((s) => s.correct)).size).toBe(3);

    for (const step of lesson.steps) {
      expect(step.visual.kind).toBe('magnets');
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

  const class2 = MAGNET_LESSONS[1];
  const class2Materials = class2.steps.flatMap((s) =>
    s.visual.kind === 'magnets' && s.visual.mode === 'sort'
      ? s.visual.items.filter((item) => !item.magnetic).map((item) => item.material)
      : [],
  );
  expect(class2Materials).toEqual(expect.arrayContaining(['aluminium', 'copper', 'brass']));
});

test.describe('Science & Our World solo 320px magnet investigations', () => {
  test.use({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' });

  for (const lesson of MAGNET_LESSONS) {
    test(`Class ${lesson.grade} explores, tests and completes ${lesson.title}`, async ({ page }) => {
      const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true });
      await page.goto('/?junior=1');
      await button('Science & Our World').click();
      await button(`Class ${lesson.grade}`).click();
      await page.getByRole('button', { name: lesson.title }).click();

      const board = page.getByRole('region', { name: 'Magnet investigation' });
      await expect(board).toBeVisible();

      for (const [stepIndex, step] of lesson.steps.entries()) {
        const visual = step.visual as MagnetVisual;
        if (visual.kind !== 'magnets') throw new Error('Expected magnets visual');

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

test.describe('Science & Our World 1280x720 classroom magnet projection', () => {
  test.use({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });

  for (const lesson of MAGNET_LESSONS) {
    test(`Class ${lesson.grade} shows initial evidence without controls or spoilers before reveal in ${lesson.title}`, async ({
      page,
    }) => {
      await page.goto('/?junior=1');
      await page.getByRole('button', { name: 'Classroom', exact: true }).click();
      await page.getByRole('button', { name: 'Science & Our World', exact: true }).click();
      await page.getByRole('button', { name: lesson.title }).click();

      const view = page.getByRole('article', { name: 'Classroom projection' });
      const board = view.getByRole('region', { name: 'Magnet investigation' });

      for (const step of lesson.steps) {
        const prompt = view.getByRole('heading', { level: 1 });
        const choices = view.getByRole('group', { name: 'Answer choices' });
        const reveal = view.getByRole('button', { name: 'Reveal answer', exact: true });
        const feedback = view.getByRole('heading', { name: 'Let’s look at why.' });

        await expect(board.locator('button, output, [data-evidence]')).toHaveCount(0);
        await expect(board).not.toHaveAttribute('data-revealed', 'true');
        await expect(board.getByRole('img')).not.toHaveAccessibleName(
          /sticks to|does not stick|attract|repel|pull together|push apart|clips pulled|Fair test|pulled/,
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
