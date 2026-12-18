import {answer} from './junior-answer';
import { test, expect } from '@playwright/test';

const SOLO_CASES = [
  {
    id: 'plant-parts',
    gradeLabel: 'Class 2',
    title: 'Parts of a Plant',
    inspectControl: 'Roots',
    inspectStatus: /Roots — underground/,
    inspectImageLabel: /Roots selected/,
    step1RevealLabel: 'Roots',
    step2Wrong: 0,
    step2Hint: /flat green blades/,
    step2Right: 1,
    step3Right: 0,
    transfer: /real plant in a pot or garden/,
  },
  {
    id: 'body',
    gradeLabel: 'Class 3',
    title: 'Inside My Body',
    inspectControl: 'Lungs',
    inspectStatus: /Lungs — a pair inside the chest/,
    inspectImageLabel: /Lungs selected/,
    step1RevealLabel: 'Brain',
    step2Wrong: 0,
    step2Hint: /between the two breathing organs/,
    step2Right: 1,
    step3Right: 2,
    transfer: /chest rise as your lungs fill with air/,
  },
] as const;

for (const item of SOLO_CASES) {
  for (const width of [320, 390]) {
    test(`${item.title} (${item.gradeLabel}) supports keyboard and touch exploration at ${width}px and saves progress`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/?junior=1');

      const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true });
      await button('Science & Our World').click();
      await button(item.gradeLabel).click();
      await page.getByRole('button', { name: new RegExp(item.title) }).click();

      const board = page.locator('.jr-life');
      await expect(board).toBeVisible();
      await expect(board.locator('.jr-life-callout')).toHaveCount(0);

      const inspectButton = board.getByRole('button', { name: item.inspectControl, exact: true });
      await inspectButton.press('Enter');
      await expect(inspectButton).toHaveAttribute('aria-pressed', 'true');
      await expect(board.locator('.jr-life-status')).toContainText(item.inspectStatus);
      await expect(board.getByRole('img')).toHaveAccessibleName(item.inspectImageLabel);
      await expect(board.locator('.jr-life-callout')).toHaveText(item.inspectControl);
      await expect(page.getByRole('button', { name: /Next step/ })).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();

      // Direct touch/tap on another part on the board via Space key toggles selection cleanly.
      await inspectButton.press('Space');
      await expect(inspectButton).toHaveAttribute('aria-pressed', 'false');
      await expect(board.locator('.jr-life-callout')).toHaveCount(0);

      await button('Show me').click();
      await expect(board).toHaveAttribute('data-revealed', 'true');
      await expect(board.locator('.jr-life-callout')).toHaveText(item.step1RevealLabel);
      await button(/Next step/).click();

      await page.reload();
      await button(new RegExp(`^Continue ${item.title}`)).click();
      await expect(page.getByText(/Try together · 2\/3/)).toBeVisible();
      await expect(board.locator('.jr-life-callout')).toHaveCount(0);


      await answer(page,item.id,1,item.step2Wrong).click();
      await expect(page.getByText('Try another answer.')).toBeVisible();
      await expect(button(/Next step/)).toHaveCount(0);

      await button('I need a hint').click();
      await expect(page.getByText(item.step2Hint)).toBeVisible();

      await answer(page,item.id,1,item.step2Right).click();
      await expect(page.getByText('Great work!')).toBeVisible();
      await button(/Next step/).click();

      await answer(page,item.id,2,item.step3Right).click();
      await button('Finish activity').click();
      await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
      await expect(page.getByText(item.transfer)).toBeVisible();

      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('advis.junior.progress.v1') || '{}'));
      expect(saved).toEqual({ [item.id]: { version: 1, next: 2, complete: true } });
    });
  }
}

for (const item of [
  { title: 'Parts of a Plant', firstReveal: 'Roots', preRevealImg: /Flowering plant diagram/ },
  { title: 'Inside My Body', firstReveal: 'Brain', preRevealImg: /Human body cutaway diagram/ },
]) {
  test(`projected ${item.title} hides answer labels until teacher reveal and never saves`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/?junior=1');

    await page.getByRole('button', { name: 'Classroom', exact: true }).click();
    await page.getByRole('button', { name: 'Science & Our World', exact: true }).click();
    await page.getByRole('button', { name: new RegExp(item.title) }).click();

    const board = page.locator('.jr-life');
    await expect(board.getByRole('button')).toHaveCount(0);
    await expect(board.locator('.jr-life-callout')).toHaveCount(0);
    await expect(board.locator('.jr-life-status')).toBeHidden();
    await expect(board.getByRole('img')).toHaveAccessibleName(item.preRevealImg);

    const reveal = page.getByRole('button', { name: 'Reveal answer' });
    await expect(reveal).toBeInViewport({ ratio: 1 });
    await reveal.click();

    await expect(board).toHaveAttribute('data-revealed', 'true');
    await expect(board.locator('.jr-life-callout')).toHaveText(item.firstReveal);
    await expect(board.getByRole('img')).toHaveAccessibleName(new RegExp(`^${item.firstReveal} highlighted`));

    await page.getByRole('button', { name: /Next step/ }).click();
    await expect(board.locator('.jr-life-callout')).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
  });
}
