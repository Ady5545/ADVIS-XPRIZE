import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

test('Welcome offers direct access to Home without removing its two portals', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Science Workstation' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'ADVIS Junior' })).toBeVisible();
  const home = page.getByRole('link', { name: 'Home', exact: true });
  await expect(home).toBeVisible();
  await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
  await home.focus();
  await expect(home).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/mode=home/);
  await expect(page.getByRole('heading', { name: 'From a question to understanding.' })).toBeVisible();
});

test('Welcome Home stays clickable beside Quark at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await page.getByRole('link', { name: 'Home', exact: true }).click();
  await expect(page).toHaveURL(/mode=home/);
});

for (const width of [1440, 360]) {
  test(`Workstation links to the public Home at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/?mode=workstation');
    // Reduced motion can dismiss the intro before a cold Workstation finishes loading.
    await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'workstation', { timeout: 45_000 });
    await expect(page.locator('#advis-intro')).toBeHidden();
    const nav = width === 1440 ? page.locator('aside').filter({ has: page.getByRole('navigation', { name: 'Workspace navigation' }) }) : page.getByRole('navigation', { name: 'Mobile primary navigation' });
    const home = nav.getByRole('link', { name: 'ADVIS Home' });
    await expect(home).toBeVisible();
    await expect(home.locator('svg[aria-label="ADVIS"] path')).toHaveCount(2);

    if (width === 360) await nav.getByRole('button', { name: 'More destinations' }).click();
    await expect(nav.getByRole('button', { name: 'Dashboard', exact: true })).toBeVisible();

    await home.click();
    await expect(page).toHaveURL(/mode=home/);
    await expect(page.getByRole('heading', { name: 'From a question to understanding.' })).toBeVisible();
  });
}

for (const mode of ['home','learn']) {
  test(mode + ' keeps Junior clear of the Quark launcher', async ({page}) => {
    await page.goto('/?mode='+mode);
    const link=page.getByRole('navigation',{name:'ADVIS destinations'}).getByRole('link',{name:'Junior',exact:true});
    for (const width of [320,360,768,1024,1280]) {
      await page.setViewportSize({width,height:800});
      await link.click({trial:true,timeout:6000});
      const a=await link.boundingBox();
      const b=await page.locator('.quark-launcher').boundingBox();
      expect(a && b && (a.x+a.width<=b.x || a.y>=b.y+b.height)).toBeTruthy();
    }
    await link.click();
    await expect(page.getByRole('button',{name:'Science & Our World'})).toBeVisible();
  });
}
