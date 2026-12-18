import { expect, test, type Locator } from '@playwright/test';
import {
  PLACE_LESSONS,
  PLACE_META,
  formatPlaceCounts,
  type PlaceUnit,
  type PlaceVisual,
} from '../src/junior/place.mts';

async function selectPlace(board: Locator, unit: PlaceUnit) {
  await board.getByRole('button', { name: new RegExp('^' + PLACE_META[unit].name + ', ') }).click();
}

async function addPlace(board: Locator, unit: PlaceUnit, times: number, useKey = false) {
  const btn = board.getByRole('button', { name: 'Add 1 ' + PLACE_META[unit].singular, exact: true });
  for (let i = 0; i < times; i++) {
    if (useKey && i === 0) await btn.press('Enter');
    else await btn.click();
  }
}

async function removePlace(board: Locator, unit: PlaceUnit, times: number) {
  const btn = board.getByRole('button', { name: 'Remove 1 ' + PLACE_META[unit].singular, exact: true });
  for (let i = 0; i < times; i++) await btn.click();
}

async function manipulateToTarget(board: Locator, visual: PlaceVisual) {
  const { columns, start, target } = visual;
  const bundle = board.getByRole('button', { name: /^Bundle 10 / });
  const split = board.getByRole('button', { name: /^Split 1 / });

  for (let i = columns.length - 1; i >= 0; i--) {
    const unit = columns[i];
    const diff = (target[unit] ?? 0) - (start[unit] ?? 0);
    if (diff === 0) continue;

    if (i > 0 && (start[unit] ?? 0) >= 10 && diff === -10) {
      await selectPlace(board, unit);
      await bundle.press('Space');
      return;
    }
    const highDiff = i > 0 ? (target[columns[i - 1]] ?? 0) - (start[columns[i - 1]] ?? 0) : 0;
    const addedBeforeBundle = (target[unit] ?? 0) + 10 - (start[unit] ?? 0);
    if (i > 0 && diff < 0 && highDiff === 1 && addedBeforeBundle > 0) {
      await selectPlace(board, unit);
      await addPlace(board, unit, addedBeforeBundle, true);
      await bundle.click();
      return;
    }
  }

  for (let i = 0; i < columns.length - 1; i++) {
    const high = columns[i];
    const low = columns[i + 1];
    const highDiff = (target[high] ?? 0) - (start[high] ?? 0);
    const lowDiff = (target[low] ?? 0) - (start[low] ?? 0);
    if (highDiff === -1 && lowDiff > 0) {
      await selectPlace(board, high);
      await split.press('Enter');
      const removeCount = 10 - lowDiff;
      if (removeCount > 0) {
        await selectPlace(board, low);
        await removePlace(board, low, removeCount);
      }
      return;
    }
  }

  for (const unit of columns) {
    const diff = (target[unit] ?? 0) - (start[unit] ?? 0);
    if (diff > 0) {
      await selectPlace(board, unit);
      await addPlace(board, unit, diff, true);
    } else if (diff < 0) {
      await selectPlace(board, unit);
      await removePlace(board, unit, -diff);
    }
  }
}

for (const lesson of PLACE_LESSONS) {
  test(`Class ${lesson.grade} completes ${lesson.title} with keyboard and touch at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?junior=1');

    const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true });
    await button('Maths World').click();
    await button(`Class ${lesson.grade}`).click();
    await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

    const board = page.locator('.jr-place');
    await expect(board).toBeVisible();

    for (const [stepIndex, step] of lesson.steps.entries()) {
      const visual = step.visual as unknown as PlaceVisual;
      if (visual.kind !== 'place') throw new Error('Expected place visual');

      const controls = board.locator('button');
      const count = await controls.count();
      expect(count).toBeGreaterThanOrEqual(6);
      for (let i = 0; i < count; i++) {
        const box = await controls.nth(i).boundingBox();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);
        expect(box?.width ?? 0).toBeGreaterThanOrEqual(48);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

      const readout = board.locator('output');
      const reset = board.getByRole('button', { name: 'Reset', exact: true });
      await expect(reset).toBeDisabled();
      await expect(readout).toHaveText(formatPlaceCounts(visual.columns, visual.start));

      if (stepIndex === 0) {
        const activeAdd = board.getByRole('button', { name: 'Add 1 ' + PLACE_META[visual.focus].singular, exact: true });
        await activeAdd.press('Enter');
        await expect(reset).toBeEnabled();
        await reset.click();
        await expect(reset).toBeDisabled();
        await expect(readout).toHaveText(formatPlaceCounts(visual.columns, visual.start));
      }

      await manipulateToTarget(board, visual);
      await expect(readout).toHaveText(formatPlaceCounts(visual.columns, visual.target));

      if (stepIndex === 1) {
        const wrongIndex = (step.correct + 1) % step.choices.length;
        await page.getByRole('group', { name: 'Answer choices' }).getByRole('button', { name: step.choices[wrongIndex], exact: true }).click();
        await expect(page.getByText('Try another answer.')).toBeVisible();
        await button('I need a hint').click();
        await expect(page.getByText(step.hint)).toBeVisible();
        await expect(button(/Next step/)).toHaveCount(0);
      }

      await page.getByRole('group', { name: 'Answer choices' }).getByRole('button', { name: step.choices[step.correct], exact: true }).click();
      await expect(board).toHaveAttribute('data-revealed', 'true');
      await expect(readout).toHaveText(visual.equation);
      await expect(page.getByText('Great work!')).toBeVisible();
      await button(step.stage === 'Try on your own' ? 'Finish activity' : /Next step/).click();
    }

    await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
    await expect(page.getByText(lesson.transfer)).toBeVisible();

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('advis.junior.progress.v1') || '{}'));
    expect(saved).toEqual({ [lesson.id]: { version: 1, next: 2, complete: true } });
  });
}

test('Classroom 1280x720 shows task evidence with no controls or solution before reveal', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?junior=1');

  await page.getByRole('button', { name: 'Classroom', exact: true }).click();
  await page.getByRole('button', { name: 'Maths World', exact: true }).click();

  for (const lesson of PLACE_LESSONS) {
    await page.getByRole('button', { name: new RegExp(lesson.title) }).click();
    const visual = lesson.steps[0].visual as unknown as PlaceVisual;
    const board = page.locator('.jr-place');
    await expect(board).toBeVisible();
    await expect(board.locator('button, output')).toHaveCount(0);
    await expect(board).not.toHaveAttribute('data-revealed', 'true');
    await expect(board.getByRole('img')).toHaveAccessibleName(
      'Place value mat with ' + formatPlaceCounts(visual.columns, visual.start),
    );

    const choices = page.getByRole('group', { name: 'Answer choices' });
    const reveal = page.getByRole('button', { name: 'Reveal answer', exact: true });
    await expect(choices).toBeInViewport({ ratio: 1 });
    await expect(reveal).toBeInViewport({ ratio: 1 });
    await reveal.click();

    await expect(board).toHaveAttribute('data-revealed', 'true');
    await expect(board.locator('output')).toHaveText(visual.equation);
    await expect(board.getByRole('img')).toHaveAccessibleName(
      'Place value mat showing ' + formatPlaceCounts(visual.columns, visual.target),
    );
    await expect(page.getByRole('button', { name: /Next step/ })).toBeInViewport({ ratio: 1 });

    await page.getByRole('button', { name: '← Maths World', exact: true }).click();
  }

  expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
});
