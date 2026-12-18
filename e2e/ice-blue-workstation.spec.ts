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


test('dashboard environment follows planets through focus without intercepting input', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?mode=workstation');
  await expect(page.locator('#advis-intro')).toBeHidden();
  const environment = page.locator('.orb-environment[aria-hidden="true"]');
  await expect(environment).toHaveCSS('pointer-events', 'none');
  await expect(environment.locator('.orb-shadow')).toHaveCount(18);
  await expect(page.locator('.orb-path')).not.toHaveCSS('mask-image', 'none');
  const light = environment.locator('.orb-core-light');
  const learn = page.locator('[data-target="learn"][data-loaded]');
  const shadow = environment.locator('[data-shadow="learn"]');
  async function checkProjection() {
    const body = (await learn.boundingBox())!;
    const footprint = (await shadow.boundingBox())!;
    const dx = footprint.x + footprint.width / 2 - body.x - body.width / 2;
    const dy = footprint.y + footprint.height / 2 - body.y - body.height / 2;
    expect(dx).toBeGreaterThan(0);
    expect(dx).toBeLessThan(body.width * .25);
    expect(dy).toBeGreaterThan(body.height * .3);
    expect(dy).toBeLessThan(body.height * .55);
  }
  await expect(light).toHaveCSS('opacity', '1');
  await checkProjection();
  await learn.click();
  await expect(light).toHaveCSS('opacity', '0');
  await checkProjection();
  await page.keyboard.press('Escape');
  await expect(light).toHaveCSS('opacity', '1');
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(environment).toBeHidden();
});

test('planet terrain retains distinct family colors in the rendered dashboard', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?mode=workstation');
  const planets = homeWorkspace(page).locator('.orb-target:not(.orb-moon)[data-loaded]');
  await expect(planets).toHaveCount(4);
  const captures = await page.screenshot();
  const colors = await planets.evaluateAll(async (nodes, base64) => {
    const bitmap = await createImageBitmap(await (await fetch('data:image/png;base64,' + base64)).blob());
    const canvas = document.createElement('canvas');
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(bitmap, 0, 0, innerWidth, innerHeight);
    bitmap.close();
    return Object.fromEntries(nodes.map(node => {
      // Sample below the landmark, inside the planet's silhouette.
      const { x, y, width: d } = node.getBoundingClientRect();
      const pixels = ctx.getImageData(x + d * .3, y + d * .56, d * .4, d * .22).data;
      const rgb = [0, 0, 0];
      for (let i = 0; i < pixels.length; i += 4) {
        for (let c = 0; c < 3; c++) rgb[c] += pixels[i + c] / (pixels.length / 4);
      }
      return [node.getAttribute('data-orb'), rgb];
    }));
  }, captures.toString('base64'));
  expect(colors.explore[2]).toBeGreaterThan(colors.explore[0] + 25);
  expect(colors.learn[1]).toBeGreaterThan(colors.learn[2] + 5);
  expect(colors.create[0]).toBeGreaterThan(colors.create[2] + 25);
  expect(colors.technology[2]).toBeGreaterThan(colors.technology[1] + 10);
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


test('snow-white dock surfaces use textured material with directional depth', async ({ page }) => {
  await page.goto('/?mode=workstation');
  await expect(page.locator('#advis-intro')).toBeHidden();
  await page.getByRole('button', { name: 'Open Quark' }).click();
  const surfaces = [page.locator('.advis-command-shell').first(), page.locator('.advis-dock-settings').first()];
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
    const svgData = material.background.match(/data:image\/svg\+xml,[^"]+/)?.[0] ?? '';
    const decoded = decodeURIComponent(svgData);
    expect(decoded).toContain('feTurbulence');
    expect(decoded).toContain('baseFrequency=".065"');
    expect(decoded).toContain('opacity=".15"');
  }
});


test('orbiting worlds use a single faint track and unboxed focusable labels', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?mode=workstation');
  await expect(page.locator('#advis-intro')).toBeHidden();
  const home = homeWorkspace(page);
  const pause = home.getByRole('button', { name: 'Pause orbits', exact: true });
  if (await pause.isVisible()) await pause.click();

  const orbitPath = page.locator('svg.orb-path');
  await expect(orbitPath).toHaveCount(1);
  await expect(orbitPath).toBeVisible();
  await expect(orbitPath.locator('ellipse')).toHaveCount(1);
  const track = await orbitPath.evaluate(node => {
    const css = getComputedStyle(node);
    const ellipse = node.querySelector('ellipse');
    const alpha = Number(css.color.match(/[\d.]+\)$/)?.[0]?.slice(0, -1) ?? 1);
    return {
      alpha,
      fill: ellipse?.getAttribute('fill'),
      stroke: ellipse?.getAttribute('stroke'),
    };
  });
  expect(track.alpha).toBeLessThan(0.5);
  expect(track.fill).toBe('none');
  expect(track.stroke).toBe('currentColor');

  const orb = home.getByRole('button', { name: 'Explore', exact: true });
  await expect(orb).toBeVisible();
  await expect(orb).toHaveCSS('font-weight', '550');
  await expect(orb).toHaveAttribute('data-loaded', '');

  const caption = orb.locator('.orb-caption');
  const subject = caption.locator('.orb-subject');
  await expect(caption).toBeVisible();
  await expect(caption).toHaveText(/^Explore\s*Molecules & engineering$/);
  await expect(subject).toBeVisible();
  await expect(subject).toHaveText('Molecules & engineering');
  const restStyle = await caption.evaluate(node => {
    const css = getComputedStyle(node);
    return {
      backgroundImage: css.backgroundImage,
      backgroundColor: css.backgroundColor,
      borderWidth: css.borderTopWidth,
      boxShadow: css.boxShadow,
      color: css.color,
      textShadow: css.textShadow,
      textDecorationLine: css.textDecorationLine,
      fontSize: parseFloat(css.fontSize),
    };
  });
  expect(restStyle.backgroundImage).toBe('none');
  expect(restStyle.backgroundColor).toBe('rgba(0, 0, 0, 0)');
  expect(restStyle.borderWidth).toBe('0px');
  expect(restStyle.boxShadow).toBe('none');
  expect(restStyle.color).toBe('rgb(9, 44, 70)');
  expect(restStyle.textShadow).not.toBe('none');
  expect(restStyle.textDecorationLine).toBe('none');
  expect(restStyle.fontSize).toBeGreaterThanOrEqual(13);

  await orb.hover();
  await expect(caption).toHaveCSS('text-decoration-line', 'underline');
  await expect(caption).toHaveCSS('color', 'rgb(0, 27, 52)');

  await page.mouse.move(0, 0);
  await expect(caption).toHaveCSS('text-decoration-line', 'none');

  await home.getByRole('button', { name: 'Learn', exact: true }).focus();
  await page.keyboard.press('Shift+Tab');
  await expect(orb).toBeFocused();
  expect(await orb.evaluate(node => node.matches(':focus-visible'))).toBe(true);
  await expect(orb).toHaveCSS('outline-style', 'solid');
  await expect(orb).toHaveCSS('outline-width', '2px');
  await expect(orb).toHaveCSS('outline-color', 'rgb(18, 81, 125)');
  await expect(caption).toHaveCSS('text-decoration-line', 'underline');
  await expect(caption).toHaveCSS('color', 'rgb(0, 27, 52)');

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(caption).toBeVisible();
  await expect(subject).toBeHidden();
});
