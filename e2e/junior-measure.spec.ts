import { expect, test } from '@playwright/test';
import { MEASURE_LESSONS, type MeasureVisual } from '../src/junior/measure.mts';

for (const lesson of MEASURE_LESSONS) {
  test(`Class ${lesson.grade} completes ${lesson.title} with keyboard and touch at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?junior=1');

    const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true });
    await button('Maths World').click();
    await button(`Class ${lesson.grade}`).click();
    await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

    const board = page.locator('.jr-measure');
    await expect(board).toBeVisible();

    for (const [stepIndex, step] of lesson.steps.entries()) {
      const visual = step.visual as MeasureVisual;
      if (visual.kind !== 'measure') throw new Error('Expected measure visual');

      // Ensure interactive controls meet 48px touch target height and fit within 320px.
      const controls = board.locator('button');
      const count = await controls.count();
      expect(count).toBeGreaterThanOrEqual(3);
      for (let i = 0; i < count; i++) {
        const box = await controls.nth(i).boundingBox();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

      const readout = board.locator('output');
      if (visual.mode === 'compare') {
        const reset = board.getByRole('button', { name: 'Reset', exact: true });
        const back = board.getByRole('button', { name: 'Move guide left', exact: true });
        const forward = board.getByRole('button', { name: 'Move guide right', exact: true });
        await expect(reset).toBeDisabled();
        await forward.press('Enter');
        await expect(readout).toContainText('Guide at step 1');
        await back.click();
        await expect(reset).toBeDisabled();
        const target = Math.min(visual.top.length, visual.bottom.length);
        for (let k = 0; k < target; k++) await forward.click();
        await expect(readout).toContainText(`Guide at step ${target}`);
      } else if (visual.mode === 'blocks') {
        const clear = board.getByRole('button', { name: 'Clear', exact: true });
        const remove = board.getByRole('button', { name: 'Remove 1 block', exact: true });
        const add = board.getByRole('button', { name: 'Add 1 block', exact: true });
        await expect(clear).toBeDisabled();
        await add.press('Space');
        await expect(readout).toHaveText('1 block placed.');
        await remove.click();
        await expect(clear).toBeDisabled();
        for (let k = 0; k < visual.object.length; k++) await add.click();
        await expect(readout).toHaveText(`${visual.object.length} blocks placed.`);
      } else if (visual.mode === 'cm') {
        const reset = board.getByRole('button', { name: 'Reset', exact: true });
        const back = board.getByRole('button', { name: 'Move marker back 1 cm', exact: true });
        const forward = board.getByRole('button', { name: 'Move marker forward 1 cm', exact: true });
        await expect(reset).toBeDisabled();
        await forward.press('Enter');
        await expect(readout).toHaveText('Marker at 1 cm.');
        await back.click();
        await expect(reset).toBeDisabled();
        for (let k = 0; k < visual.object.length; k++) await forward.click();
        await expect(readout).toHaveText(`Marker at ${visual.object.length} cm.`);
      } else if (visual.mode === 'offset') {
        const reset = board.getByRole('button', { name: 'Reset', exact: true });
        const remove = board.getByRole('button', { name: 'Remove 1 cm hop', exact: true });
        const add = board.getByRole('button', { name: 'Add 1 cm hop', exact: true });
        await expect(reset).toBeDisabled();
        await add.press('Enter');
        await expect(readout).toContainText('1 cm counted');
        await remove.click();
        await expect(reset).toBeDisabled();
        for (let k = 0; k < visual.object.length; k++) await add.click();
        await expect(readout).toContainText(`${visual.object.length} cm counted`);
      } else {
        const undo = board.getByRole('button', { name: 'Undo', exact: true });
        const clear = board.getByRole('button', { name: 'Clear', exact: true });
        await expect(undo).toBeDisabled();
        if (visual.scale === 'm-cm') {
          const add100 = board.getByRole('button', { name: 'Add 1 m or 100 cm', exact: true });
          const add10 = board.getByRole('button', { name: 'Add 10 cm', exact: true });
          const add5 = board.getByRole('button', { name: 'Add 5 cm', exact: true });
          await add100.press('Enter');
          await undo.click();
          await expect(clear).toBeDisabled();
          const hundreds = Math.floor(visual.object.length / 100);
          const rem = visual.object.length % 100;
          for (let h = 0; h < hundreds; h++) await add100.click();
          for (let t = 0; t < Math.floor(rem / 10); t++) await add10.click();
          if (rem % 10 >= 5) await add5.click();
          await expect(readout).toContainText(
            visual.targetUnit === 'cm'
              ? `Built ${visual.object.length} cm.`
              : `Built ${Math.floor(visual.object.length / 100)} m ${visual.object.length % 100} cm.`,
          );
        } else {
          const add10 = board.getByRole('button', { name: 'Add 1 cm or 10 mm', exact: true });
          const add5 = board.getByRole('button', { name: 'Add 5 mm', exact: true });
          for (let t = 0; t < Math.floor(visual.object.length / 10); t++) await add10.press('Enter');
          if (visual.object.length % 10 === 5) await add5.click();
          await expect(readout).toHaveText(`Built ${visual.object.length} mm.`);
        }
      }

      // Check wrong answer retry feedback and hint without spoilers on Try together.
      if (stepIndex === 1) {
        const wrongIndex = (step.correct + 1) % step.choices.length;
        await button(step.choices[wrongIndex]).click();
        await expect(page.getByText('Try another answer.')).toBeVisible();
        await button('I need a hint').click();
        await expect(page.getByText(step.hint)).toBeVisible();
        await expect(button(/Next step/)).toHaveCount(0);
      }

      await button(step.choices[step.correct]).click();
      await expect(board).toHaveAttribute('data-revealed', 'true');
      await expect(page.getByText('Great work!')).toBeVisible();
      await button(step.stage === 'Try on your own' ? 'Finish activity' : /Next step/).click();
    }

    await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
    await expect(page.getByText(lesson.transfer)).toBeVisible();

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('advis.junior.progress.v1') || '{}'));
    expect(saved).toEqual({ [lesson.id]: { version: 1, next: 2, complete: true } });
  });
}

test('Classroom 1280x720 hides controls and solution before reveal and never saves', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/?junior=1');

  await page.getByRole('button', { name: 'Classroom', exact: true }).click();
  await page.getByRole('button', { name: 'Maths World', exact: true }).click();

  for (const lesson of MEASURE_LESSONS) {
    await page.getByRole('button', { name: new RegExp(lesson.title) }).click();
    const board = page.locator('.jr-measure');
    await expect(board).toBeVisible();
    await expect(board.locator('button, output, .jr-measure-equation')).toHaveCount(0);
    await expect(board).not.toHaveAttribute('data-revealed', 'true');

    const reveal = page.getByRole('button', { name: 'Reveal answer', exact: true });
    await expect(reveal).toBeInViewport({ ratio: 1 });
    await reveal.click();

    await expect(board).toHaveAttribute('data-revealed', 'true');
    await expect(board.locator('output')).toBeVisible();
    await expect(page.getByRole('button', { name: /Next step/ })).toBeInViewport({ ratio: 1 });

    await page.getByRole('button', { name: '← Maths World', exact: true }).click();
  }

  expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
});
