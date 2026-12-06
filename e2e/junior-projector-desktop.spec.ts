import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });

for (const activity of [
  { world: 'Maths World', name: 'Which has more?' },
  { world: 'Story World', name: 'A seed grows' },
]) {
  test('short desktop projection keeps controls visible in ' + activity.name, async ({ page }) => {
    await page.goto('./?junior=1');
    await page.getByRole('button', { name: 'Classroom', exact: true }).click();
    await page.getByRole('button', { name: new RegExp(activity.world) }).click();
    await page.getByRole('button', { name: new RegExp(activity.name.replace('?', '\\?')) }).click();
    const view = page.getByRole('article', { name: 'Classroom projection' });
    for (let step = 0; step < 3; step++) {
      const prompt = view.getByRole('heading', { level: 1 });
      const reveal = view.getByRole('button', { name: 'Reveal answer' });
      const choices = view.getByRole('group', { name: 'Answer choices' });
      const feedback = view.getByRole('heading', { name: 'Let’s look at why.' });
      await expect(prompt).toBeFocused();
      await expect(prompt).toBeInViewport({ ratio: 1 });
      await expect(choices).toBeInViewport({ ratio: 1 });
      await expect(reveal).toBeInViewport({ ratio: 1 });
      await expect(feedback).toHaveCount(0);
      await expect(view.locator('.jr-correct-label')).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Teacher notes' })).toHaveCount(0);

      await page.keyboard.press('Tab');
      if (await view.getByRole('button', { name: 'Read aloud' }).count()) {
        await expect(view.getByRole('button', { name: 'Read aloud' })).toBeFocused();
        await page.keyboard.press('Tab');
      }
      await expect(reveal).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(feedback).toBeFocused();
      await expect(feedback).toBeInViewport({ ratio: 1 });
      await expect(view.locator('.jr-correct-label')).toHaveCount(1);
      const next = view.getByRole('button', { name: /Next step|Finish activity/ });
      // Check before tabbing: focus scrolling must not mask a clipped control.
      await expect(next).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Tab');
      await expect(next).toBeFocused();
      await page.keyboard.press('Enter');
    }
  });
}
