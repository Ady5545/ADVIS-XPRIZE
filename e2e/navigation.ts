import { expect, type Locator, type Page } from '@playwright/test';

// Desktop and mobile share one header named 'Workspace navigation'. It exists only on the dashboard.
export const workspaceNav = (page: Page): Locator =>
  page.getByRole('navigation', { name: 'Workspace navigation', exact: true });

export const homeWorkspace = (page: Page): Locator =>
  page.getByRole('region', { name: 'ADVIS home workspace' });

// The 18 tool buttons only exist after 'All tools'; click it only when the target is not already shown.
export async function revealAllTools(page: Page, target?: Locator) {
  const nav = workspaceNav(page);
  await expect(nav).toBeVisible();
  if (target && await target.isVisible()) return;
  await nav.getByRole('button', { name: 'All tools', exact: true }).click();
}

export async function openWorkspaceTool(page: Page, name: string | RegExp) {
  const target = workspaceNav(page).getByRole('button', typeof name === 'string' ? { name, exact: true } : { name });
  await revealAllTools(page, target);
  await target.click();
}

// Quick starts are shown immediately after 'All tools', without a separate toggle.
export async function openQuickStart(page: Page, name: string) {
  const target = page.getByRole('button', { name, exact: true });
  await revealAllTools(page, target);
  await target.click();
}

// Module groups and the moons shown around the Core, named exactly as the old sidebar items.
export const homeGroups = {
  Explore: ['Molecules', 'Engineering', 'Compare', 'Demonstrations'],
  Learn: ['Lessons', 'Physics Explainers', 'Flow Explainer', 'Practice Index', 'Study to Visual'],
  Create: ['CAD Reference Lab', 'Innovation Lab', 'Pattern Studio'],
  Technology: ['Electronics Bench', 'Robot Templates'],
} as const;

export async function openHomeModule(page: Page, group: keyof typeof homeGroups, moon: string) {
  const home = homeWorkspace(page);
  await expect(home).toBeVisible();
  const pause = home.getByRole('button', { name: 'Pause orbits' });
  if (await pause.isVisible()) await pause.click();
  await home.getByRole('button', { name: group, exact: true }).click();
  await home.getByRole('button', { name: moon, exact: true }).click();
}
