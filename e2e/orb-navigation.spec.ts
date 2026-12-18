import { test, expect } from '@playwright/test';
import { homeGroups, homeWorkspace, workspaceNav } from './navigation';

test.use({ reducedMotion: 'reduce' });

test('unavailable model assets leave the orb and its tools usable', async ({ page }) => {
  await page.route('**/models/solar/**', route => route.abort());
  await page.goto('/?mode=workstation');
  const home = homeWorkspace(page);
  const learn = home.getByRole('button', { name: 'Learn', exact: true });
  await expect(learn.locator('.orb-placeholder')).toBeVisible();
  await learn.press('Enter');
  await home.getByRole('button', { name: 'Lessons', exact: true }).press('Enter');
  await expect(page.getByRole('dialog', { name: /interactive lessons/i })).toBeVisible();
  await page.getByRole('button', { name: 'Close module' }).click();
  await expect(home.getByRole('button', { name: 'Back to Core' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(learn).toBeFocused();
});

test('Quark, keyboard shortcuts and commands work with the directory closed', async ({ page }) => {
  await page.goto('/?mode=workstation');
  const nav = workspaceNav(page);
  await expect(nav).toBeVisible();
  await page.keyboard.press('Control+k');
  await expect(nav.getByRole('button', { name: 'Molecules' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(nav.getByRole('button', { name: 'All tools' })).toBeFocused();
  await page.getByRole('button', { name: 'Open Quark' }).click();
  const ask = page.getByRole('textbox', { name: 'Ask ADVIS' });
  await ask.fill('Open the Technology orb');
  await ask.press('Enter');
  await expect(homeWorkspace(page).getByRole('button', { name: 'Electronics Bench' })).toBeVisible();
  await nav.getByRole('button', { name: 'Dashboard' }).click();
  await expect(homeWorkspace(page).getByRole('button', { name: 'Technology', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Open molecular library' }).click();
  await expect(page.getByRole('dialog', { name: /molecular library/i })).toBeVisible();
  await expect(page.getByRole('dialog', { name: /molecular library/i }).getByRole('textbox', { name: 'Ask ADVIS' })).toBeVisible();
});

const titles = {
  Explore: [/molecular library/i, /engineering catalog/i, /scientific comparator/i, /scientific demonstrations/i],
  Learn: [/interactive lessons/i, /physics explainers/i, /flow explainer/i, /practice index/i, /study material to visual/i],
  Create: [/CAD Reference Lab/i, /innovation lab/i, /pattern studio/i],
  Technology: [/electronics bench/i, /robot templates/i],
};

for (const group of Object.keys(homeGroups) as (keyof typeof homeGroups)[]) {
  test(`${group} opens each destination without a WebGL context`, async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
    });
    await page.goto('/?mode=workstation');
    const home = homeWorkspace(page);
    await home.getByRole('button', { name: group, exact: true }).click();
    for (const [index, name] of homeGroups[group].entries()) {
      await home.getByRole('button', { name, exact: true }).click();
      await expect(home).toBeHidden();
      const dialog = page.getByRole('dialog', { name: titles[group][index] });
      await expect(dialog).toBeVisible();
      await dialog.getByRole('button', { name: /^Close( module| flow explainer| practice index)?$/i }).first().click();
      await expect(home.getByRole('button', { name: 'Back to Core' })).toBeVisible();
    }
  });
}

test('all four planets and their fourteen moons load the 3D models', async ({ page }) => {
  await page.goto('/?mode=workstation');
  const home = homeWorkspace(page);
  await expect(home.locator('.orb-target[data-loaded]')).toHaveCount(18);
  await expect(home.locator('.orb-moon[data-loaded]')).toHaveCount(14);
  for (const [group, tools] of Object.entries(homeGroups)) {
    await home.getByRole('button', { name: group, exact: true }).click();
    for (const name of tools) {
      const moon = home.getByRole('button', { name, exact: true });
      await expect(moon).toHaveAttribute('data-loaded', '');
      await expect(moon.locator('.orb-placeholder')).toBeHidden();
    }
    await page.keyboard.press('Escape');
  }
});
