import { expect, test } from '@playwright/test';
import { homeWorkspace, workspaceNav } from './navigation';

test.use({ reducedMotion: 'reduce' });

for (const fallback of [false, true]) {
  test(`keyboard inspection covers all fourteen moons with a single visible preview (${fallback ? 'narrow fallback' : 'desktop'})`, async ({ page }) => {
    if (fallback) {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.addInitScript(() => {
        Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
      });
    }
    await page.goto('/?mode=workstation');
    const home = homeWorkspace(page);
    await expect(page.locator('#advis-intro')).toBeHidden();
    await home.locator('[data-target="technology"]').focus();
    const moons = home.locator('.orb-moon');
    await expect(moons).toHaveCount(14);
    for (const moon of await moons.all()) {
      await page.keyboard.press('Tab');
      await expect(moon).toBeFocused();
      await expect(moon).toHaveAccessibleDescription(/.+/);
      await expect(home.locator('.moon-preview')).toHaveCount(1);
      // Fractional CSS widths can round a fully visible intersection ratio
      // down to 0.99999994. Check the actual four edges instead.
      await expect.poll(() => moon.locator('.moon-preview').evaluate(node => {
        const r = node.getBoundingClientRect();
        return Math.min(r.left, r.top, innerWidth - r.right, innerHeight - r.bottom);
      })).toBeGreaterThanOrEqual(0);
      await expect(moon.locator('.moon-preview strong')).toHaveText((await moon.getAttribute('aria-label'))!);
    }
  });
}

test('hover switches cleanly and Escape dismisses the preview before exiting the family', async ({ page }) => {
  await page.goto('/?mode=workstation');
  const home = homeWorkspace(page);
  await home.getByRole('button', { name: 'Learn', exact: true }).click();
  await home.locator('[data-target="study"]').hover();
  const lessons = home.locator('[data-target="lessons"]');
  await lessons.hover();
  await expect(home.locator('.moon-preview strong')).toHaveText('Lessons');
  await page.keyboard.press('Escape');
  await expect(home.locator('.moon-preview')).toHaveCount(0);
  await expect(home.locator('.orb-selected')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(home.locator('.orb-selected')).toHaveCount(0);
});

test('preview and focus survive rotation and a 200% equivalent viewport', async ({ page }) => {
  await page.goto('/?mode=workstation');
  const home = homeWorkspace(page);
  await home.locator('[data-target="learn"]').click();
  await home.locator('[data-target="lessons"]').focus();
  await page.keyboard.press('Tab');
  const moon = home.locator('[data-target="physics-explainers"]');
  for (const [width, height] of [[390, 844], [844, 390], [375, 667], [768, 512], [640, 360], [1280, 720]]) {
    await page.setViewportSize({ width, height });
    await expect(moon).toBeFocused();
    await expect(moon.locator('.moon-preview')).toBeInViewport({ ratio: 1 });
    await expect.poll(() => moon.locator('.moon-preview').evaluate(preview => {
      const box = preview.getBoundingClientRect();
      const controls = document.querySelectorAll(
        '.orb-target:enabled, .orb-target:enabled .orb-caption:not(.moon-preview), .advis-wh-bar, .advis-command-shell');
      return [...controls].filter(control => {
        const r = control.getBoundingClientRect();
        return Math.min(box.right, r.right) - Math.max(box.left, r.left) > 1 &&
          Math.min(box.bottom, r.bottom) - Math.max(box.top, r.top) > 1;
      }).map(control => control.getAttribute('aria-label') || control.textContent);
    }), String(width)).toEqual([]);
    await expect.poll(() => home.locator('.orb-target:enabled').evaluateAll(nodes =>
      nodes.filter(node => {
        const r = node.getBoundingClientRect();
        return !node.contains(document.elementFromPoint(r.left + r.width/2, r.top + r.height/2));
      }).map(node => node.getAttribute('aria-label')))).toEqual([]);
  }
});

test.describe('touch directory', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('shows focused descriptions first and keeps single-tap launch', async ({ page }) => {
    await page.goto('/?mode=workstation');
    const home = homeWorkspace(page);
    await home.locator('[data-target="learn"]').tap();
    const tools = workspaceNav(page).getByRole('button', { name: 'All tools' });
    await tools.tap();
    const directory = page.getByRole('region', { name: 'Tool directory' });
    await expect(directory.getByRole('heading').first()).toHaveText('Learn');
    await expect(directory.locator('small:visible')).toHaveCount(14);
    await tools.tap();
    const lessons = home.locator('[data-target="lessons"]');
    await lessons.tap();
    await expect(page.getByRole('dialog', { name: /interactive lessons/i })).toBeVisible();
    await page.getByRole('button', { name: 'Close module', exact: true }).tap();
    await expect(lessons).toBeFocused();
    await expect(home.locator('.moon-preview')).toHaveCount(0);
  });
});
