import { expect, test, type Page } from '@playwright/test';
import { homeWorkspace, workspaceNav } from './navigation';

type EntranceEvent = { value: string | null; duration: string };

type EntranceWindow = Window & {
  __dashboardEntranceEvents?: EntranceEvent[];
};

async function observeEntrance(page: Page) {
  await page.addInitScript(() => {
    const events: EntranceEvent[] = [];
    (window as EntranceWindow).__dashboardEntranceEvents = events;
    // At document start even <html> may not exist yet.
    new MutationObserver(() => {
      const root = document.documentElement;
      events.push({
        value: root.getAttribute('data-dashboard-entrance'),
        duration: root.style.getPropertyValue('--dashboard-duration'),
      });
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-dashboard-entrance'] });
  });
}

async function waitForEntranceEvents(page: Page, count: number) {
  await page.waitForFunction(n => ((window as EntranceWindow).__dashboardEntranceEvents?.length ?? 0) >= n, count);
  return getEntranceEvents(page);
}

async function getEntranceEvents(page: Page): Promise<EntranceEvent[]> {
  return page.evaluate(() => [...((window as EntranceWindow).__dashboardEntranceEvents ?? [])]);
}

async function expectDashboardUsable(page: Page) {
  await expect(page.locator('#advis-intro')).toBeHidden();
  await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
  await expect(page.locator('html')).not.toHaveAttribute('data-dashboard-entrance');
  await expect(workspaceNav(page)).toBeVisible();
  const home = homeWorkspace(page);
  await expect(home).toBeVisible();
  await expect(home.locator('.orb-target[data-forming]')).toHaveCount(0);
  const pause = home.getByRole('button', { name: 'Pause orbits', exact: true });
  if (await pause.isVisible()) await pause.click();
  await home.getByRole('button', { name: 'Explore', exact: true }).click();
  await expect(home.getByRole('button', { name: 'Molecules', exact: true })).toBeVisible();
}

test('direct workstation entry applies full dashboard entrance on natural First Light exit and removes it on finish', async ({ page }) => {
  await observeEntrance(page);
  await page.goto('/?mode=workstation', { waitUntil: 'commit' });
  await expect(page.locator('#advis-intro')).toBeVisible();

  const events = await waitForEntranceEvents(page, 2);
  expect(events.map((event) => event.value)).toEqual(['full', null]);
  expect(events[0].duration).toBe('1500ms');

  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'workstation');
  await expectDashboardUsable(page);
  expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--dashboard-duration'))).toBe('');
});

test('pressing Escape after entrance start interrupts the full dashboard entrance and leaves the dashboard usable', async ({ page }) => {
  await observeEntrance(page);
  await page.goto('/?mode=workstation', { waitUntil: 'commit' });

  const started = await waitForEntranceEvents(page, 1);
  expect(started[0].value).toBe('full');

  await page.keyboard.press('Escape');
  expect(await page.locator('html').getAttribute('data-dashboard-entrance')).toBeNull();
  const finished = await waitForEntranceEvents(page, 2);
  expect(finished.map((event) => event.value)).toEqual(['full', null]);

  await expectDashboardUsable(page);
});

test('clicking Skip intro bypasses the full dashboard entrance and leaves the dashboard usable', async ({ page }) => {
  await observeEntrance(page);
  await page.goto('/?mode=workstation', { waitUntil: 'commit' });
  await expect(page.locator('#advis-intro')).toBeVisible();

  await page.getByRole('button', { name: 'Skip intro', exact: true }).click();
  await expectDashboardUsable(page);
  expect(await getEntranceEvents(page)).toEqual([]);
});

test('reduced motion bypasses the full dashboard entrance and leaves the dashboard usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await observeEntrance(page);
  await page.goto('/?mode=workstation', { waitUntil: 'commit' });

  await expectDashboardUsable(page);
  expect(await getEntranceEvents(page)).toEqual([]);
});

test('internal navigation uses the brief reveal without a second intro', async ({ page }) => {
  await observeEntrance(page);
  await page.goto('/?mode=workstation', { referer: new URL('/?mode=welcome', test.info().project.use.baseURL).href });
  const events = await waitForEntranceEvents(page, 2);
  expect(events[0]).toEqual({ value: 'route', duration: '800ms' });
  await expectDashboardUsable(page);
});

test('compact entry settles with all four planets and fourteen moons', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await observeEntrance(page);
  await page.goto('/?mode=workstation');
  const events = await waitForEntranceEvents(page, 2);
  expect(events[0]).toEqual({ value: 'compact', duration: '700ms' });
  await expect(homeWorkspace(page).locator('.orb-target:visible')).toHaveCount(18);
  await expectDashboardUsable(page);
});

test('the first click during formation opens the selected planet', async ({ page }) => {
  await page.goto('/?mode=workstation', { waitUntil: 'commit' });
  const explore = homeWorkspace(page).locator('[data-target="explore"]');
  await page.waitForFunction(() => {
    const button = document.querySelector<HTMLElement>('[data-target="explore"]');
    return document.documentElement.dataset.dashboardEntrance && button && button.offsetWidth >= 50 &&
      document.querySelector('.orb-moon[data-forming]');
  });
  const bounds = await explore.boundingBox();
  await page.mouse.click(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height / 2);
  await expect(explore).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('html')).not.toHaveAttribute('data-dashboard-entrance');
});
