import { expect, test, type Locator, type Page } from '@playwright/test';

// Tabbing (not programmatic focus) also verifies clipped controls scroll into reach.
async function tabTo(page: Page, target: Locator) {
  for (let i = 0; i < 16; i++) {
    if (await target.evaluate(el => el === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  await expect(target).toBeFocused();
}
async function expectReachable(link: Locator) {
  await expect(link).toBeInViewport();
  await expect.poll(() => link.evaluate(el => {
    const r = el.getBoundingClientRect();
    const x = (Math.max(0, r.left) + Math.min(innerWidth, r.right)) / 2;
    const y = (Math.max(0, r.top) + Math.min(innerHeight, r.bottom)) / 2;
    return el.contains(document.elementFromPoint(x, y));
  })).toBe(true);
}

for (const setup of [
  { width: 320, height: 480, reducedMotion: 'no-preference' },
  { width: 667, height: 375, reducedMotion: 'reduce' },
] as const) {
  test(`Welcome keyboard controls stay reachable in a short ${setup.width}×${setup.height} viewport`, async ({ page }) => {
    await page.setViewportSize({ width: setup.width, height: setup.height });
    await page.emulateMedia({ reducedMotion: setup.reducedMotion });
    await page.goto('/?mode=welcome&ref=class#start');
    await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'welcome');
    await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
    for (const [name, mode] of [['Science Workstation', 'workstation'], ['ADVIS Junior', 'junior']]) {
      const link = page.getByRole('link', { name, exact: true });
      await tabTo(page, link);
      await expectReachable(link);
      const url = new URL((await link.getAttribute('href'))!, page.url());
      expect(url.searchParams.get('ref')).toBe('class');
      expect(url.hash).toBe('#start');
      expect(mode === 'junior' ? url.searchParams.get('junior') : url.searchParams.get('mode')).toBe(mode === 'junior' ? '1' : 'workstation');
    }
    if (setup.reducedMotion === 'no-preference') {
      const toggle = page.getByRole('button', { name: 'Pause motion' });
      await tabTo(page, toggle);
      await expectReachable(toggle);
      await page.keyboard.press('Space');
      await expect(page.getByRole('button', { name: 'Resume motion' })).toBeFocused();
    } else {
      await expect.poll(() => page.getByRole('main').evaluate(el =>
        el.getAnimations({ subtree: true }).filter(a =>
          a.playState === 'running' && a.effect?.getTiming().iterations === Infinity).length
      )).toBe(0);
    }
    const home = page.getByRole('link', { name: 'Home', exact: true });
    await tabTo(page, home);
    await expectReachable(home);
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'home');
    expect(new URL(page.url()).searchParams.get('ref')).toBe('class');
    expect(new URL(page.url()).hash).toBe('#start');
  });
}
