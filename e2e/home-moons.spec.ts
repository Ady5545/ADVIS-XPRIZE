import { expect, test, type Locator } from '@playwright/test';
import { homeGroups, homeWorkspace } from './navigation';
import { orbitLayout, orbitPoses, type Target } from '../src/orbit/layout';

const tools = Object.values(homeGroups).flat();
test('moons stay separated over a full orbit of the Core', () => {
  const ids = ['explore', 'learn', 'create', 'technology'] as const;
  const targets: Target[] = ids.flatMap((parent, index) => {
    const names = Object.values(homeGroups)[index];
    return [
      { parent, id: parent, moon: false, index, count: ids.length },
      ...names.map((id, i) => ({ parent, id, moon: true, index: i, count: names.length })),
    ];
  });
  const moons = targets.filter(t => t.moon);
  const clock = (t: number) => ({ explore: t, learn: t, create: t, technology: t });
  for (const layout of [orbitLayout(1440, 900), orbitLayout(1280, 720), orbitLayout(1024, 768), orbitLayout(960, 600)]) {
    let clearance = Infinity;
    let labelClearance = Infinity;
    for (let t = 0; t < 180; t += .5) {
      const poses = orbitPoses(layout, targets, t * Math.PI / 90, null, 0,
        { still: false, hot: {}, open: clock(0), time: clock(t) });
      for (const id of ids) {
        const p = poses.get(id)!;
        const wide = layout.width >= 1000 && layout.height >= 700;
        const x = p.x + p.captionShift!;
        const y = p.y + p.size/2 + p.captionGap!;
        const half = wide ? 72 : 58;
        const height = wide ? 46 : 28;
        const distance = (cx: number, cy: number) => Math.hypot(
          Math.max(0, Math.abs(cx - x) - half), Math.max(0, y - cy, cy - y - height));
        labelClearance = Math.min(labelClearance, layout.width/2 - Math.abs(x) - half,
          y + layout.height/2 - 70, layout.height/2 - y - height - 134,
          distance(0, layout.centerY - layout.height/2) - layout.coreRadius);
        for (const moon of moons) {
          const q = poses.get(moon.id)!;
          labelClearance = Math.min(labelClearance, distance(q.x, q.y) - q.size/2);
        }
      }
      for (const a of moons) for (const b of moons) {
        if (a.parent !== b.parent || a.index <= b.index) continue;
        const p = poses.get(a.id)!, q = poses.get(b.id)!;
        clearance = Math.min(clearance, Math.hypot(p.x - q.x, p.y - q.y) - (p.size + q.size) / 2);
      }
    }
    expect(clearance, String(layout.width)).toBeGreaterThanOrEqual(0);
    expect(labelClearance, String(layout.width)).toBeGreaterThanOrEqual(0);
  }
});
const centers = (items: Locator) => items.evaluateAll(nodes => nodes.map(node => {
  const { x, y, width, height } = node.getBoundingClientRect();
  return [x + width / 2, y + height / 2];
}));

test('each home moon uses fewer triangles and can restore its detailed model', async ({ page }) => {
  // Exercise the live loader against the exported meshes, independent of camera placement.
  await page.goto('/assets/sculta/orbs.html');
  const results = await page.evaluate(async () => {
    const modulePath = '/src/orbit/orbModel.ts';
    const navigationPath = '/src/navigation.ts';
    const { loadOrb, disposeOrb } = await import(modulePath);
    const { menuItems } = await import(navigationPath);
    const rows = [];
    for (const item of menuItems) {
      if (!item.orb) continue;
      const model = await loadOrb(item.orb, item.id);
      const measure = () => {
        let triangles = 0;
        model.traverseVisible((node: import('three').Object3D) => {
          if ('isMesh' in node) {
            const geometry = (node as import('three').Mesh).geometry;
            triangles += (geometry.index?.count ?? geometry.attributes.position.count) / 3;
          }
        });
        return triangles;
      };
      try {
        const detailed = measure();
        model.userData.setOverview(true);
        const small = measure();
        model.userData.setOverview(false);
        rows.push({ id: item.id, detailed, small, restored: measure() });
      } finally {
        disposeOrb(model);
      }
    }
    return rows;
  });
  expect(results).toHaveLength(tools.length);
  for (const row of results) {
    expect(row.small, row.id).toBeGreaterThan(0);
    expect(row.small, row.id).toBeLessThan(row.detailed);
    expect(row.restored, row.id).toEqual(row.detailed);
  }
});

for (const [width, height] of [[1440, 900], [1280, 720], [390, 844], [375, 667], [844, 390]]) {
  test(`stationary home moons can be reached individually at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?mode=workstation');
    const home = homeWorkspace(page);
    const moons = home.locator('.orb-moon[data-loaded]');
    await expect(moons).toHaveCount(tools.length);
    const before = await centers(moons);
    const misplaced = await moons.evaluateAll(nodes => nodes.flatMap(node => {
      const rect = node.getBoundingClientRect();
      const parent = document.querySelector('.orb-target:not(.orb-moon)[data-orb="' +
        node.getAttribute('data-orb') + '"]')!.getBoundingClientRect();
      const dx = rect.x + rect.width / 2 - parent.x - parent.width / 2;
      const dy = rect.y + rect.height / 2 - parent.y - parent.height / 2;
      const outside = rect.left < 0 || rect.right > innerWidth || rect.top < 0 || rect.bottom > innerHeight;
      const detached = innerHeight >= 510 && Math.hypot(dx, dy) > parent.width * 1.8;
      return outside || detached ? [node.getAttribute('aria-label')] : [];
    }));
    expect(misplaced).toEqual([]);
    // A visible button can still be behind a larger hit area, label or dock.
    const blocked = await home.locator('.orb-target').evaluateAll(nodes => nodes.flatMap(node => {
      const rect = node.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      return node.contains(hit) ? [] : [node.getAttribute('aria-label')];
    }));
    expect(blocked).toEqual([]);
    for (const name of tools) {
      await expect(home.getByRole('button', { name, exact: true })).toBeVisible();
    }
    expect(await centers(moons)).toEqual(before);
  });
}

test('a home moon opens its module directly and restores focus on close', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?mode=workstation');
  const home = homeWorkspace(page);
  const moon = home.getByRole('button', { name: 'Lessons', exact: true });
  await expect(moon).toHaveAttribute('data-loaded', '');
  await moon.hover();
  await expect(moon.locator('.orb-caption')).toBeVisible();
  await moon.click();
  await expect(page.getByRole('dialog', { name: /interactive lessons/i })).toBeVisible();
  await page.getByRole('button', { name: 'Close module', exact: true }).click();
  await expect(moon).toBeFocused();
  await expect(home.getByRole('button', { name: 'Back to Core' })).toBeHidden();
  await expect(home.locator('.orb-moon')).toHaveCount(14);
});

test('home moons move relative to their planet and respect pause and resume', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/?mode=workstation');
  const home = homeWorkspace(page);
  await expect(home.locator('.orb-moon[data-loaded]')).toHaveCount(14);
  const family = home.locator('[data-orb="learn"].orb-target');
  const offsets = async () => {
    const [parent, ...moons] = await centers(family);
    return moons.map(([x, y]) => [Math.round(x - parent[0]), Math.round(y - parent[1])]);
  };
  const initial = await offsets();
  await expect.poll(offsets).not.toEqual(initial);
  // Pause while the track is expanded, then outlast its hover grace period.
  const [[x, y]] = await centers(family);
  await page.mouse.move(x, y);
  expect(await family.first().evaluate(node => node.matches(':hover'))).toBe(true);
  await page.waitForTimeout(500);
  await home.getByRole('button', { name: 'Pause orbits' }).click();
  await expect(home.getByRole('button', { name: 'Resume orbits' })).toBeVisible();
  const paused = await centers(family);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(home.getByRole('button', { name: 'Resume orbits' })).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(home.getByRole('button', { name: 'Resume orbits' })).toBeVisible();
  await expect.poll(() => centers(family)).toEqual(paused);
  await page.waitForTimeout(900);
  expect(await centers(family)).toEqual(paused);
  const stopped = await offsets();
  await home.getByRole('button', { name: 'Resume orbits' }).click();
  await expect.poll(offsets).not.toEqual(stopped);
});
