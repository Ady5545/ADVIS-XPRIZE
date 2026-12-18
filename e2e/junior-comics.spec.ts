import { expect, test } from '@playwright/test';
import { COMIC_LESSONS, describeComic } from '../src/junior/comics.mts';

function titlePattern(title: string): RegExp {
  return new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
}

test.describe('Story World solo comic dialogue lessons', () => {
  test.use({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' });

  for (const lesson of COMIC_LESSONS) {
    test(`Class ${lesson.grade} swaps, resets, saves progress and completes ${lesson.title}`, async ({ page }) => {
      await page.goto('/?junior=1');
      const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true });

      await button('Story World').click();
      await button(`Class ${lesson.grade}`).click();
      await page.getByRole('button', { name: titlePattern(lesson.title) }).click();

      const board = page.getByRole('region', { name: 'Comic dialogue studio' });

      for (const [stepIndex, step] of lesson.steps.entries()) {
        if (step.visual.kind !== 'comics') throw new Error('Expected comics visual');
        const visual = step.visual;
        const options = board.locator('.jr-comic-options button');
        const reset = board.getByRole('button', { name: 'Reset', exact: true });
        const other = (step.correct + 1) % 3;

        await expect(board.getByRole('img')).toHaveAccessibleName(describeComic(visual, null, false));
        await expect(options).toHaveCount(3);
        await expect(reset).toBeDisabled();

        const boxes = await board.locator('button').evaluateAll((items) =>
          items.map((el) => {
            const rect = el.getBoundingClientRect();
            return { width: rect.width, height: rect.height };
          }),
        );
        expect(boxes.every((b) => b.width >= 48 && b.height >= 48)).toBe(true);

        await options.nth(other).press(stepIndex % 2 === 0 ? 'Enter' : 'Space');
        await expect(options.nth(other)).toHaveAttribute('aria-pressed', 'true');
        await expect(board.getByRole('img')).toHaveAccessibleName(describeComic(visual, other, false));
        await expect(board.getByRole('status')).toHaveText(visual.options[other].consequence);
        await expect(board.locator(`.jr-comic-bubble-${visual.options[other].speaker}`)).toContainText(
          visual.options[other].bubble,
        );
        await expect(reset).toBeEnabled();

        if (stepIndex === 0) {
          await reset.click();
          await expect(reset).toBeDisabled();
          await expect(board.getByRole('img')).toHaveAccessibleName(describeComic(visual, null, false));
        }

        await options.nth(step.correct).click();
        await expect(board.getByRole('img')).toHaveAccessibleName(describeComic(visual, step.correct, false));
        await expect(board.getByRole('status')).toHaveText(visual.options[step.correct].consequence);
        await expect(board.locator(`.jr-comic-bubble-${visual.options[step.correct].speaker}`)).toContainText(
          visual.options[step.correct].bubble,
        );

        expect(await page.getByTestId('junior-root').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);

        await page
          .getByRole('group', { name: 'Answer choices' })
          .getByRole('button', { name: step.choices[step.correct], exact: true })
          .click();
        await expect(board.locator('.jr-comic-controls')).toHaveCount(0);
        await expect(board.getByRole('img')).toHaveAccessibleName(describeComic(visual, null, true));

        await button(stepIndex === 2 ? 'Finish activity' : /Next step/).click();
      }

      await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
      await expect(page.getByText(lesson.transfer)).toBeVisible();

      const completed = await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'));
      expect(completed).not.toBeNull();
      expect(JSON.parse(completed!)[lesson.id]).toEqual({ version: 1, next: 2, complete: true });
    });
  }
});

test.describe('Story World 1280x720 classroom comic projection', () => {
  test.use({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });

  for (const lesson of COMIC_LESSONS) {
    test(`Class ${lesson.grade} shows initial context and hides controls and solution until reveal in ${lesson.title}`, async ({ page }) => {
      await page.goto('/?junior=1');
      await page.getByRole('button', { name: 'Classroom', exact: true }).click();
      await page.getByRole('button', { name: 'Story World', exact: true }).click();
      await page.getByRole('button', { name: titlePattern(lesson.title) }).click();

      const view = page.getByRole('article', { name: 'Classroom projection' });
      const board = view.getByRole('region', { name: 'Comic dialogue studio' });

      for (const step of lesson.steps) {
        if (step.visual.kind !== 'comics') throw new Error('Expected comics visual');
        const visual = step.visual;

        await expect(board.locator('button, output, [role="status"]')).toHaveCount(0);
        await expect(board.getByRole('img')).toHaveAccessibleName(describeComic(visual, null, false));

        if (visual.swapKind === 'speaker') {
          await expect(board.locator('.jr-comic-unassigned')).toContainText(visual.baseLine!);
          await expect(board.locator('.jr-comic-bubble[data-active="true"]')).toHaveCount(0);
        } else if (visual.swapKind === 'punctuation') {
          await expect(board).toContainText(visual.baseLine!);
          await expect(board.locator('.jr-comic-blank')).toBeVisible();
          await expect(board).not.toContainText(visual.options[visual.answer].bubble);
        } else {
          if (visual.left.bubble) await expect(board).toContainText(visual.left.bubble);
          if (visual.right.bubble) await expect(board).toContainText(visual.right.bubble);
          await expect(board.locator('.jr-comic-placeholder')).toHaveText('?');
          await expect(board).not.toContainText(visual.options[visual.answer].bubble);
        }

        const prompt = view.getByRole('heading', { level: 1 });
        const choices = view.getByRole('group', { name: 'Answer choices' });
        const reveal = view.getByRole('button', { name: 'Reveal answer' });
        await expect(prompt).toBeInViewport({ ratio: 1 });
        await expect(board).toBeInViewport({ ratio: 1 });
        await expect(choices).toBeInViewport({ ratio: 1 });
        await expect(reveal).toBeInViewport({ ratio: 1 });

        await reveal.click();
        await expect(board.locator('button, output')).toHaveCount(0);
        await expect(board.getByRole('img')).toHaveAccessibleName(describeComic(visual, null, true));
        await expect(board).toContainText(visual.options[visual.answer].bubble);

        const feedback = view.getByRole('heading', { name: 'Let’s look at why.' });
        const next = view.getByRole('button', { name: /Next step|Finish activity/ });
        await expect(feedback).toBeInViewport({ ratio: 1 });
        await expect(next).toBeInViewport({ ratio: 1 });
        await next.click();
      }

      await expect(page.getByRole('heading', { name: 'Independent classroom check' })).toBeVisible();
      expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
    });
  }
});
