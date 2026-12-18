import { expect, test, type Locator, type Page } from '@playwright/test';
import { homeGroups, homeWorkspace, revealAllTools, workspaceNav } from './navigation';
import { orbitLayout, orbitPoint } from '../src/orbit/layout';
import { drawsAcrossFrames, trackCanvasDraws } from './rendering';

test('orbit depth changes apparent size and keeps the full path clear of the header and dock', () => {
  const orb = { id: 'learn', parent: 'learn', index: 0, moon: false, count: 4 } as const;
  for (const [width, height] of [[960, 600], [1280, 720], [1366, 768], [1440, 900]]) {
    const layout = orbitLayout(width, height);
    const points = Array.from({ length: 360 }, (_, degree) =>
      orbitPoint(layout, orb, degree * Math.PI / 180, null, 0));
    const near = points.reduce((a,b) => a.z > b.z ? a : b);
    const far = points.reduce((a,b) => a.z < b.z ? a : b);
    expect(near.size).toBeGreaterThan(far.size * 1.5);
    expect(Math.min(...points.map(p => height/2 + p.y - p.size/2))).toBeGreaterThan(64);
    expect(Math.max(...points.map(p => height/2 + p.y + p.size/2 + 40))).toBeLessThan(height-134);
  }
});

const viewports = [[1440, 900], [1366, 768], [1280, 720], [390, 844], [375, 667]] as const;
const groups = Object.keys(homeGroups) as (keyof typeof homeGroups)[];
// The original sidebar items, now revealed by 'All tools'.
const allTools = Object.values(homeGroups).flat();
const systemUtilities = ['Gesture Control', 'Telemetry', 'Settings', 'About ADVIS'];
const quickStarts = ['V8 Engine', 'V12 Engine', 'Water · H₂O', 'Carbon dioxide · CO₂', 'Methane · CH₄'];

type Box = { name: string; x: number; y: number; right: number; bottom: number };

async function boxes(items: Locator[], names: string[]): Promise<Box[]> {
  const result: Box[] = [];
  for (const [index, item] of items.entries()) {
    const box = await item.boundingBox();
    expect(box, `${names[index]} should be laid out`).not.toBeNull();
    result.push({ name: names[index], x: box!.x, y: box!.y, right: box!.x + box!.width, bottom: box!.y + box!.height });
  }
  return result;
}

// Every control must sit fully inside the viewport and never cover another control.
async function expectFitsWithoutOverlap(page: Page, items: Locator[], names: string[]) {
  const viewport = page.viewportSize()!;
  const rects = await boxes(items, names);
  for (const rect of rects) {
    expect(rect.x, `${rect.name} left edge`).toBeGreaterThanOrEqual(-1);
    expect(rect.y, `${rect.name} top edge`).toBeGreaterThanOrEqual(-1);
    expect(rect.right, `${rect.name} right edge`).toBeLessThanOrEqual(viewport.width + 1);
    expect(rect.bottom, `${rect.name} bottom edge`).toBeLessThanOrEqual(viewport.height + 1);
  }
  for (let a = 0; a < rects.length; a++) {
    for (let b = a + 1; b < rects.length; b++) {
      const overlapX = Math.min(rects[a].right, rects[b].right) - Math.max(rects[a].x, rects[b].x);
      const overlapY = Math.min(rects[a].bottom, rects[b].bottom) - Math.max(rects[a].y, rects[b].y);
      expect(overlapX > 1 && overlapY > 1, `${rects[a].name} overlaps ${rects[b].name}`).toBe(false);
    }
  }
}

for (const [width, height] of viewports) {
  test(`home workspace orbs, navigation and command dock fit at ${width}x${height}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?mode=workstation');
    const home = homeWorkspace(page);
    await expect(home).toBeVisible();

    const navigation = workspaceNav(page);
    await expect(navigation).toBeVisible();
    await expect(navigation.getByRole('link', { name: 'ADVIS Home' })).toBeVisible();
    if (width >= 640) await expect(navigation.getByRole('link', { name: 'Home', exact: true })).toBeVisible();
    for (const name of ['Dashboard', 'ADVIS Junior', 'All tools', 'System']) {
      await expect(navigation.getByRole('button', { name, exact: true })).toBeVisible();
    }

    const orbs = groups.map(group => home.getByRole('button', { name: group, exact: true }));
    for (const orb of orbs) {
      await expect(orb).toBeVisible();
      await expect(orb).toHaveAttribute('data-loaded', '');
    }
    await expectFitsWithoutOverlap(page, [navigation, ...orbs], ['Workspace navigation', ...groups]);

    // Orbit motion is optional: it is hidden on reduced motion and on phones.
    for (const name of ['Pause orbits', 'Resume orbits']) {
      await expect(home.getByRole('button', { name, exact: true })).toBeHidden();
    }

    await expect(page.locator('button[aria-label$="wake word microphone"]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Open Quark' }).click();
    await expect(page.getByRole('button', { name: 'Turn on ADVIS wake word', exact: true })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: testInfo.outputPath(`audit-launchpad-${width}x${height}.png`) });
    await page.getByRole('button', { name: 'Collapse Quark' }).click();

    // 'All tools' reveals every tool and the quick starts in the same header, with no separate toggle.
    await revealAllTools(page);
    for (const name of allTools) await expect(navigation.getByRole('button', { name, exact: true })).toBeVisible();
    for (const name of quickStarts) await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: testInfo.outputPath(`audit-all-tools-${width}x${height}.png`) });
  });

  test(`focused group moons fit and Escape returns to the Core at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?mode=workstation');
    const home = homeWorkspace(page);
    const back = home.getByRole('button', { name: 'Back to Core', exact: true });
    await expect(back).toBeHidden();

    for (const group of groups) {
      await home.getByRole('button', { name: group, exact: true }).click();
      await expect(back).toBeVisible();
      const moons = homeGroups[group].map(name => home.getByRole('button', { name, exact: true }));
      for (const moon of moons) {
        await expect(moon).toBeVisible();
        await expect(moon).toHaveAttribute('data-loaded', '');
      }
      await expectFitsWithoutOverlap(page, [back, ...moons], ['Back to Core', ...homeGroups[group]]);
      // Moons of the other groups stay hidden while one group is focused.
      for (const other of groups.filter(item => item !== group)) {
        for (const name of homeGroups[other]) await expect(home.getByRole('button', { name, exact: true })).toBeHidden();
      }
      await page.keyboard.press('Escape');
      await expect(back).toBeHidden();
      await expect(home.getByRole('button', { name: group, exact: true })).toBeVisible();
    }

    await home.getByRole('button', { name: 'Explore', exact: true }).click();
    await back.click();
    await expect(back).toBeHidden();
    await expect(home.getByRole('button', { name: 'Explore', exact: true })).toBeVisible();
  });
}

test('System shows only the four utilities and All tools shows the tools', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/?mode=workstation');
  const navigation = workspaceNav(page);
  await navigation.getByRole('button', { name: 'System', exact: true }).click();
  for (const name of systemUtilities) await expect(navigation.getByRole('button', { name, exact: true })).toBeVisible();
  for (const name of allTools) await expect(navigation.getByRole('button', { name, exact: true })).toBeHidden();
  for (const name of quickStarts) await expect(page.getByRole('button', { name, exact: true })).toBeHidden();

  await navigation.getByRole('button', { name: 'All tools', exact: true }).click();
  for (const name of allTools) await expect(navigation.getByRole('button', { name, exact: true })).toBeVisible();
  for (const name of quickStarts) await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
});

test('settled moons stop drawing and reuse models when reopened', async ({ page }) => {
  await trackCanvasDraws(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  let requests = 0;
  page.on('request', request => {
    if (request.url().endsWith('/moons/lessons.glb')) requests++;
  });
  await page.goto('/?mode=workstation');
  const home = homeWorkspace(page);
  const canvas = page.locator('canvas[data-engine^="three.js"]').first();
  await home.getByRole('button', { name: 'Pause orbits' }).click();
  await expect.poll(() => drawsAcrossFrames(canvas)).toBeGreaterThan(0);
  for (let visit = 0; visit < 2; visit++) {
    await home.getByRole('button', { name: 'Learn', exact: true }).click();
    await expect(home.locator('.orb-moon[data-loaded]:not([data-entering])')).toHaveCount(5);
    await expect.poll(() => drawsAcrossFrames(canvas, 6)).toBe(0);
    await page.keyboard.press('Escape');
    await expect(home.locator('.orb-target[data-loaded]:not([data-entering])')).toHaveCount(18);
    await expect.poll(() => drawsAcrossFrames(canvas)).toBeGreaterThan(0);
  }
  expect(requests).toBe(1);
});

test('a resting moon replays on hover and keyboard focus, then stops rendering', async ({ page }) => {
  await trackCanvasDraws(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/?mode=workstation');
  const home = homeWorkspace(page);
  const canvas = page.locator('canvas[data-engine^="three.js"]').first();
  await home.getByRole('button', { name: 'Pause orbits' }).click();
  await home.getByRole('button', { name: 'Learn', exact: true }).click();
  const physics = home.getByRole('button', { name: 'Physics Explainers' });
  await expect(physics).toHaveAttribute('data-loaded', '');
  const resting = () => expect.poll(() => drawsAcrossFrames(canvas, 6)).toBe(0);
  const moving = () => expect.poll(() => drawsAcrossFrames(canvas, 6)).toBeGreaterThan(0);
  await resting();
  await physics.hover();
  await moving();
  await resting();
  await page.mouse.move(0, 0);
  await home.getByRole('button', { name: 'Lessons', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(physics).toBeFocused();
  await moving();
  await resting();
});

test('desktop orbit motion can be paused and resumed without moving the controls', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/?mode=workstation');
  const home = homeWorkspace(page);
  const pause = home.getByRole('button', { name: 'Pause orbits', exact: true });
  await expect(pause).toBeVisible();
  await pause.click();
  const resume = home.getByRole('button', { name: 'Resume orbits', exact: true });
  await expect(resume).toBeVisible();
  await expect(pause).toBeHidden();

  const orb = home.getByRole('button', { name: 'Learn', exact: true });
  const before = await orb.boundingBox();
  await page.waitForTimeout(400);
  const after = await orb.boundingBox();
  expect(after).toEqual(before);

  await resume.click();
  await expect(pause).toBeVisible();
  await expect(resume).toBeHidden();
});

test('phones never offer orbit motion controls even without reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/?mode=workstation');
  await expect(homeWorkspace(page).getByRole('button', { name: 'Explore', exact: true })).toBeVisible();
  for (const name of ['Pause orbits', 'Resume orbits']) {
    await expect(page.getByRole('button', { name, exact: true })).toBeHidden();
  }
});

for (const [width, height] of [[1366, 768], [390, 844]] as const) {
  for (const [group, moon] of [['Learn', 'Lessons'], ['Explore', 'Compare']] as const) {
    test(`opening ${moon} hides the header and orbs at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/?mode=workstation');
      const home = homeWorkspace(page);
      await home.getByRole('button', { name: group, exact: true }).click();
      await home.getByRole('button', { name: moon, exact: true }).click();
      await expect(workspaceNav(page)).toBeHidden();
      await expect(home.getByRole('button', { name: group, exact: true })).toBeHidden();
    });
  }
}
