import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });

for (const environment of ['browser', 'denied', 'unsupported']) {
  test('projector keeps the class on the question: ' + environment, async ({ page }) => {
    if (environment !== 'browser') await page.addInitScript(denied => {
      Object.defineProperty(Document.prototype, 'fullscreenEnabled', { get: () => denied });
      Object.defineProperty(Element.prototype, 'requestFullscreen', {
        value: denied ? () => Promise.reject(new Error('Fullscreen denied')) : undefined,
      });
    }, environment === 'denied');
    await page.goto('./?junior=1');
    await page.getByRole('button', { name: 'Classroom', exact: true }).click();
    await page.getByRole('button', { name: /Maths World/ }).click();
    await page.getByRole('button', { name: /Which has more/ }).click();
    const enter = page.getByRole('button', { name: 'Full screen', exact: true });
    const exit = page.getByRole('button', { name: /^Exit full (screen|window)$/ });
    const prep = page.getByRole('button', { name: 'Teacher preparation' });
    const view = page.getByRole('article', { name: 'Classroom projection' });
    await expect(enter).toBeVisible();
    await expect(prep).toBeVisible();
    await enter.click();
    await expect(exit).toBeVisible();
    if (environment !== 'browser') await expect(exit).toHaveText('Exit full window');
    const native = await page.evaluate(() => !!document.fullscreenElement);
    if (native) await expect(page.locator('.jr-activity:fullscreen')).toHaveCount(1);
    for (let step = 0; step < 3; step++) {
      await expect(prep).toBeHidden();
      await expect(page.getByRole('heading', { name: 'Teacher notes' })).toHaveCount(0);
      await expect(page.getByText(/Have the class predict/)).toHaveCount(0);
      await expect(view.locator('.jr-correct-label')).toHaveCount(0);
      await expect(exit).toBeInViewport({ ratio: 1 });
      const reveal = view.getByRole('button', { name: 'Reveal answer' });
      await expect(reveal).toBeInViewport({ ratio: 1 });
      await reveal.click();
      const next = view.getByRole('button', { name: /Next step|Finish activity/ });
      await expect(next).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Tab');
      await expect(next).toBeFocused();
      if (step === 1) {
        await page.keyboard.press('Escape');
        await expect(enter).toBeFocused();
        await expect(prep).toBeVisible();
        await expect(view.locator('.jr-correct-label')).toHaveCount(1);
        await enter.click();
        await expect(exit).toBeVisible();
        await exit.click();
        await expect(enter).toBeFocused();
        await enter.click();
        await expect(exit).toBeVisible();
      }
      await next.click();
    }
    await expect(page.getByRole('heading', { name: /Look what you learned/ })).toBeVisible();
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false);
    await expect(page.getByRole('button', { name: 'Junior home' })).toBeVisible();
  });
}
