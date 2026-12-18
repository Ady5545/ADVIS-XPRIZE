import { expect, test } from '@playwright/test';
import { INVENT_LESSONS, type InventWorkshop } from '../src/junior/invent.mts';

const STEP_ACTIONS: Record<InventWorkshop, readonly { action: string; test?: string; caption: RegExp }[]> = {
  tower: [
    { action: 'Wide base', test: 'Test tower', caption: /Wide base tested: stands steady/ },
    { action: 'Centre', test: 'Test tower', caption: /Centre tested: the top block balances steady/ },
    { action: 'Big, Medium, Small', test: 'Test tower', caption: /Big, Medium, Small tested: rock-steady/ },
  ],
  bridge: [
    { action: 'Add middle post', test: 'Send cart', caption: /Middle post tested:.*crosses safely/ },
    { action: 'Curved arch', test: 'Send cart', caption: /Curved arch tested:.*crosses/ },
    { action: 'Middle of river', test: 'Send cart', caption: /Middle post tested:.*crosses/ },
  ],
  brace: [
    { action: 'Triangle frame', test: 'Push side', caption: /Triangle frame tested: holds firm/ },
    { action: 'Diagonal brace', test: 'Push side', caption: /Diagonal brace tested: two triangles/ },
    { action: 'Corner-to-corner brace', test: 'Push side', caption: /Corner-to-corner brace tested: triangles hold/ },
  ],
  gears: [
    { action: 'Turn A ↻', caption: /Gear A turns clockwise and Gear B turns anti-clockwise/ },
    { action: 'Turn A ↻', caption: /A clockwise, B anti-clockwise, C clockwise/ },
    { action: 'Turn 1 full turn ↻', caption: /1 turn of 6-tooth gear moves 12-tooth gear half a turn/ },
  ],
  circuit: [
    { action: 'Connect wire', caption: /Return wire connected: closed loop lights the bulb/ },
    { action: 'Close switch', caption: /lights the bulb/ },
    { action: 'Copper strip', caption: /Copper strip placed in gap: bulb lights up/ },
  ],
};

const REVEALED_STEP_0: Record<InventWorkshop, RegExp> = {
  tower: /Wide bottom/,
  bridge: /Middle post added/,
  brace: /Triangle frame: holds upright/,
  gears: /Gear A turns clockwise and pushes Gear B anti-clockwise/,
  circuit: /Closed wire loop lights the bulb/,
};

for (const lesson of INVENT_LESSONS) {
  test(`Class ${lesson.grade} builds, tests, and finishes ${lesson.title}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?junior=1');

    await page.getByRole('button', { name: 'Build & Invent', exact: true }).click();
    await page.getByRole('button', { name: `Class ${lesson.grade}`, exact: true }).click();
    await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

    const board = page.locator('.jr-invent');
    await expect(board).toBeVisible();

    for (let i = 0; i < lesson.steps.length; i++) {
      const step = lesson.steps[i];
      const {visual}=step;
      if(visual.kind!=='invent')throw Error('Expected engineering activity');
      const spec = STEP_ACTIONS[visual.workshop][i];

      const control = board.getByRole('button', { name: spec.action, exact: true });
      const box = await control.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);

      await control.press('Enter');
      if (spec.test) {
        const testBtn = board.getByRole('button', { name: spec.test, exact: true });
        expect((await testBtn.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(48);
        await testBtn.press('Enter');
      }

      await expect(board.getByRole('img')).toHaveAccessibleName(spec.caption);
      await expect(board.locator('output')).toHaveText(spec.caption);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

      if (i === 0) {
        await expect(page.getByRole('button', { name: /Next step/ })).toHaveCount(0);
        expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
      }

      const answers = page.getByRole('group', { name: 'Answer choices' });
      if (i === 1) {
        const wrongIndex = (step.correct + 1) % step.choices.length;
        await answers.getByRole('button',{name:step.choices[wrongIndex],exact:true}).click();
        await expect(page.getByText('Try another answer.')).toBeVisible();
        await expect(page.getByRole('button', { name: /Next step/ })).toHaveCount(0);
      }

      await answers.getByRole('button',{name:step.choices[step.correct],exact:true}).click();
      await expect(board).toHaveAttribute('data-revealed', 'true');
      await page.getByRole('button', { name: step.stage === 'Try on your own' ? 'Finish activity' : /Next step/ }).click();
    }

    await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('advis.junior.progress.v1') || '{}'));
    expect(saved[lesson.id]).toEqual({ version: 1, next: 2, complete: true });
  });
}

test('classroom compact projection hides Build & Invent controls and solutions until reveal', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });

  for (const lesson of INVENT_LESSONS) {
    await page.goto('/?junior=1');
    await page.getByRole('button', { name: 'Classroom', exact: true }).click();
    await page.getByRole('button', { name: 'Build & Invent', exact: true }).click();
    await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

    const view = page.getByRole('article', { name: 'Classroom projection' });
    const board = view.locator('.jr-invent');
    const {visual}=lesson.steps[0];
    if(visual.kind!=='invent')throw Error('Expected engineering activity');
    const {workshop}=visual;

    for (let i = 0; i < lesson.steps.length; i++) {
      const prompt = view.getByRole('heading', { level: 1 });
      const choices = view.getByRole('group', { name: 'Answer choices' });
      const reveal = view.getByRole('button', { name: 'Reveal answer', exact: true });
      const feedback = view.getByRole('heading', { name: 'Let’s look at why.' });

      await expect(board.locator('button,output')).toHaveCount(0);
      await expect(board).not.toHaveAttribute('data-revealed', 'true');
      await expect(prompt).toBeInViewport({ ratio: 1 });
      await expect(choices).toBeInViewport({ ratio: 1 });
      await expect(reveal).toBeInViewport({ ratio: 1 });
      await expect(feedback).toHaveCount(0);
      await expect(view.locator('.jr-correct-label')).toHaveCount(0);

      await reveal.click();

      await expect(board).toHaveAttribute('data-revealed', 'true');
      if (i === 0) await expect(board.getByRole('img')).toHaveAccessibleName(REVEALED_STEP_0[workshop]);
      await expect(feedback).toBeInViewport({ ratio: 1 });
      await expect(view.locator('.jr-correct-label')).toHaveCount(1);

      const next = view.getByRole('button', { name: /Next step|Finish activity/ });
      await expect(next).toBeInViewport({ ratio: 1 });
      await next.click();
    }

    expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
  }
});
