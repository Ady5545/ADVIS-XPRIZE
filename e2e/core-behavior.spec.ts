import { expect, test, type Page } from '@playwright/test';
import { orbitLayout } from '../src/orbit/layout';
import { homeWorkspace } from './navigation';
import { drawsAcrossFrames, trackCanvasDraws } from './rendering';

const VIEWPORT = { width: 1440, height: 900 };
const SHADER_ERROR_RE = /THREE\.WebGLProgram|Shader Error|GLSL|INVALID_OPERATION|compileShader|linkProgram|Program Info Log/i;

// Frame strictly inside the Core silhouette so orbiting planets stay outside the crop.
function coreCropBox() {
  const layout = orbitLayout(VIEWPORT.width, VIEWPORT.height);
  const width = Math.round(layout.coreRadius * 1.6);
  const height = Math.round(layout.coreRadius * 1.5);
  return {
    x: Math.round(VIEWPORT.width / 2 - width / 2),
    y: Math.round(layout.centerY - height / 2),
    width,
    height,
  };
}

function trackErrors(page: Page) {
  const consoleErrors: string[] = [];
  const shaderErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', msg => {
    const text = msg.text();
    if (msg.type() === 'error') consoleErrors.push(text);
    if ((msg.type() === 'error' || msg.type() === 'warning') && SHADER_ERROR_RE.test(text)) {
      shaderErrors.push(text);
    }
  });
  page.on('pageerror', err => pageErrors.push(err.message));
  return { consoleErrors, shaderErrors, pageErrors };
}

async function openWorkstationCore(page: Page) {
  await page.setViewportSize(VIEWPORT);
  await page.goto('/?mode=workstation');
  await expect(page.locator('#advis-intro')).toBeHidden({ timeout: 30_000 });
  const home = homeWorkspace(page);
  await expect(home).toBeVisible();
  const canvas = page.locator('canvas[data-engine^="three.js"]').first();
  await expect(canvas).toBeVisible();
  await expect(home.locator('.orb-target:not(.orb-moon)[data-loaded]')).toHaveCount(4);
  return { home, canvas };
}

async function measureCoreCropDiff(page: Page, firstPng: Buffer, secondPng: Buffer) {
  return page.evaluate(async ([aBase64, bBase64]) => {
    const decode = async (b64: string) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(bitmap, 0, 0);
      bitmap.close();
      return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    };
    const [a, b] = await Promise.all([decode(aBase64), decode(bBase64)]);
    const total = a.length / 4;
    let darkCorePixels = 0;
    let brightCorePixels = 0;
    let changedPixels = 0;
    let sumChannelDiff = 0;
    for (let i = 0; i < a.length; i += 4) {
      const [r, g, blue] = [a[i], a[i + 1], a[i + 2]];
      // Distinguish rendered Core cobalt/navy shell and bright heart from the #a9cce5 canvas.
      if (blue > r + 20 && r < 120) darkCorePixels++;
      if (r > 215 && g > 235 && blue > 240) brightCorePixels++;
      const dr = Math.abs(r - b[i]);
      const dg = Math.abs(g - b[i + 1]);
      const db = Math.abs(blue - b[i + 2]);
      sumChannelDiff += (dr + dg + db) / 3;
      if (Math.max(dr, dg, db) > 6) changedPixels++;
    }
    return {
      darkCoreRatio: darkCorePixels / total,
      brightCoreRatio: brightCorePixels / total,
      changedRatio: changedPixels / total,
      meanDiff: sumChannelDiff / total,
    };
  }, [firstPng.toString('base64'), secondPng.toString('base64')] as const);
}

test('center Core animates visually in normal motion and stays still under reduced motion without shader errors', async ({ page }) => {
  await trackCanvasDraws(page);
  const errors = trackErrors(page);
  const clip = coreCropBox();

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const { canvas: normalCanvas } = await openWorkstationCore(page);
  await expect.poll(() => drawsAcrossFrames(normalCanvas, 3)).toBeGreaterThan(0);

  const normalBefore = await page.screenshot({ clip });
  await page.waitForTimeout(1000);
  const normalAfter = await page.screenshot({ clip });
  const normalMetrics = await measureCoreCropDiff(page, normalBefore, normalAfter);

  expect(normalMetrics.darkCoreRatio).toBeGreaterThan(0.25);
  expect(normalMetrics.brightCoreRatio).toBeGreaterThan(0.003);
  expect(normalMetrics.changedRatio).toBeGreaterThan(0.05);
  expect(normalMetrics.meanDiff).toBeGreaterThan(1.5);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  const { home: reducedHome, canvas: reducedCanvas } = await openWorkstationCore(page);
  await expect(reducedHome.locator('.orb-target[data-loaded]')).toHaveCount(18);
  await expect.poll(() => drawsAcrossFrames(reducedCanvas, 6)).toBe(0);

  const reducedBefore = await page.screenshot({ clip });
  await page.waitForTimeout(900);
  expect(await drawsAcrossFrames(reducedCanvas, 6)).toBe(0);
  const reducedAfter = await page.screenshot({ clip });
  const reducedMetrics = await measureCoreCropDiff(page, reducedBefore, reducedAfter);

  expect(reducedMetrics.darkCoreRatio).toBeGreaterThan(0.25);
  expect(reducedMetrics.brightCoreRatio).toBeGreaterThan(0.003);
  expect(reducedMetrics.changedRatio).toBeLessThan(0.005);
  expect(reducedMetrics.meanDiff).toBeLessThan(0.25);
  expect(normalMetrics.changedRatio).toBeGreaterThan(Math.max(0.05, reducedMetrics.changedRatio * 10));
  expect(normalMetrics.meanDiff).toBeGreaterThan(Math.max(1.5, reducedMetrics.meanDiff * 10));

  expect(errors.shaderErrors).toEqual([]);
  expect(errors.pageErrors).toEqual([]);
  expect(errors.consoleErrors).toEqual([]);
});
