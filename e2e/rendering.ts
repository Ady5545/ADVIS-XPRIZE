import type { Locator, Page } from '@playwright/test';

// Observe actual GPU submissions without exposing test controls in the app.
export async function trackCanvasDraws(page: Page) {
  await page.addInitScript(() => {
    const counts = new WeakMap<HTMLCanvasElement, number>();
    (window as any).__advisTestDraws = counts;
    for (const Context of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
      if (!Context) continue;
      for (const method of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
        const prototype = Context.prototype as any;
        const original = prototype[method];
        if (!original) continue;
        prototype[method] = function (...args: any[]) {
          counts.set(this.canvas, (counts.get(this.canvas) ?? 0) + 1);
          return original.apply(this, args);
        };
      }
    }
  });
}

export function readCanvasDraws(canvas: Locator): Promise<number> {
  return canvas.evaluate(element => (window as any).__advisTestDraws.get(element) ?? 0);
}

export function drawsAcrossFrames(canvas: Locator, frames = 3): Promise<number> {
  return canvas.evaluate(async (element, frameCount) => {
    const counts = (window as any).__advisTestDraws as WeakMap<Element, number>;
    const before = counts.get(element) ?? 0;
    for (let frame = 0; frame < frameCount; frame++) {
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    }
    return (counts.get(element) ?? 0) - before;
  }, frames);
}
