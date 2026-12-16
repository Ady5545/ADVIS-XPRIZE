import { expect, test } from '@playwright/test';
import { homeWorkspace, revealAllTools } from './navigation';

test('ice-blue adult workstation retains workspace navigation and readable palette', async ({ page }) => {
  await page.goto('/?mode=workstation');
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'workstation');
  await expect(page.locator('#advis-intro')).toBeHidden();
  const palette = await page.evaluate(() => {
    const css = getComputedStyle(document.documentElement);
    return ['canvas','surface','text','red'].map(key => css.getPropertyValue('--advis-' + key).trim());
  });
  expect(palette).toEqual(['#a9cce5','#f5fbff','#102436','#006e92']);
  await expect(page.getByRole('region', { name: 'ADVIS home workspace' })).toBeVisible();
  await revealAllTools(page);
  await expect(page.getByRole('button', { name: 'V12 Engine', exact: true })).toBeVisible();
});


test('rendered Core stays blue and has bright ice highlights', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?mode=workstation');
  await expect(page.locator('#advis-intro')).toBeHidden();
  await expect(page.getByRole('region', { name: 'ADVIS home workspace' })).toBeVisible();
  await expect(page.locator('canvas').last()).toBeVisible();
  // Sample the composited framebuffer after startup, not shader constants.
  const capture = await page.screenshot({ animations: 'disabled' });
  const pixels = await page.evaluate(async base64 => {
    const bitmap = await createImageBitmap(await (await fetch('data:image/png;base64,' + base64)).blob());
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width; canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(bitmap, 0, 0);
    const data = ctx.getImageData(Math.floor(canvas.width * 0.43), Math.floor(canvas.height * 0.38), Math.floor(canvas.width * 0.14), Math.floor(canvas.height * 0.24)).data;
    let blue = 0, green = 0, white = 0, count = 0;
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b] = [data[i], data[i+1], data[i+2]];
      if (b > g + 12 && b > r + 25) blue++;
      if (g > b + 12 && g > r + 20) green++;
      if (r > 155 && g > 200 && b > 220) white++;
      count++;
    }
    bitmap.close();
    return { blue: blue/count, green: green/count, white: white/count };
  }, capture.toString('base64'));
  expect(pixels.green).toBeLessThan(0.03);
  expect(pixels.blue).toBeGreaterThan(0.35);
  expect(pixels.white).toBeGreaterThan(0.005);
  // Retain detail rather than letting the center become a clipped white disk.
  expect(pixels.white).toBeLessThan(0.70);
});


test('snow-white workspace controls and dock use textured material with directional depth', async ({ page }) => {
  await page.goto('/?mode=workstation');
  await expect(page.locator('#advis-intro')).toBeHidden();
  const surfaces = [homeWorkspace(page).getByRole('button', { name: 'Explore', exact: true }).locator('.orb-caption'), page.locator('.advis-command-shell').first()];
  for (const surface of surfaces) {
    await expect(surface).toBeVisible();
    const material = await surface.evaluate(node => {
      const css = getComputedStyle(node);
      return { background: css.backgroundImage, shadow: css.boxShadow, edge: css.borderTopColor };
    });
    expect(material.background).toContain('data:image/svg+xml');
    expect(material.background).toContain('linear-gradient');
    expect(material.shadow).not.toBe('none');
    expect(material.edge).toBe('rgb(255, 255, 255)');
  }
});


test('frosted group orbs keep stronger texture and crisp readable labels', async ({ page }) => {
  await page.goto('/?mode=workstation');
  await expect(page.locator('#advis-intro')).toBeHidden();
  const card = homeWorkspace(page).getByRole('button', { name: 'Explore', exact: true });
  await expect(card).toBeVisible();
  await expect(card).toHaveCSS('font-weight', '700');
  await expect(card).toHaveAttribute('data-loaded', '');
  const material = await card.locator('.orb-caption').evaluate(node => getComputedStyle(node).backgroundImage);
  const decoded = decodeURIComponent(material);
  expect(decoded).toContain('feTurbulence');
  expect(decoded).toContain('baseFrequency=".065"');
  expect(decoded).toContain('opacity=".15"');
});
