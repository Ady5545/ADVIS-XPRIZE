import { expect, test, type Locator, type Page } from '@playwright/test';

async function openWelcome(page: Page) {
  await page.goto('/?mode=welcome&ref=stage#arrive');
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'welcome');
  await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
  await page.evaluate(() => document.fonts.ready.then(() => true));
}

// Read the rendered anchor transform, not a stylesheet variable that may be unused.
async function yaw(anchor: Locator) {
  return anchor.evaluate(el => {
    const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform === 'none'
      ? undefined : getComputedStyle(el).transform);
    return Math.atan2(-matrix.m13, matrix.m11) * 180 / Math.PI;
  });
}

test('desktop: an upright centered headline leads into Quark between two opposing 37° wings', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openWelcome(page);
  const title = page.locator('.qw-greeting h1');
  const left = page.locator('a.qw-workstation');
  const right = page.locator('a.qw-junior');
  const [frame, figure, west, east] = await Promise.all([
    page.locator('.qw-frame'), page.locator('.qw-character'), left, right,
  ].map(async locator => (await locator.boundingBox())!));
  const cx = (box: typeof frame) => box.x + box.width / 2;
  const cy = (box: typeof frame) => box.y + box.height / 2;

  // Measure the visible glyph lines, including marked-up words, not the block-wide h1.
  const text = await title.evaluate(el => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const rects: DOMRect[] = [];
    const styles: CSSStyleDeclaration[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!node.textContent?.trim() || !parent || parent.closest('.qw-sr,[aria-hidden="true"]')) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      rects.push(...Array.from(range.getClientRects()).filter(r => r.width && r.height));
      styles.push(getComputedStyle(parent));
    }
    return {
      count: rects.length, left: Math.min(...rects.map(r => r.left)), right: Math.max(...rects.map(r => r.right)),
      bottom: Math.max(...rects.map(r => r.bottom)),
      allUprightAndBold: styles.every(s => s.fontStyle === 'normal' && Number(s.fontWeight) >= 700),
    };
  });
  expect(text.count).toBeGreaterThan(0);
  expect(text.allUprightAndBold).toBe(true);
  expect(Math.abs((text.left + text.right) / 2 - cx(frame))).toBeLessThan(frame.width * 0.035);
  expect(text.bottom).toBeLessThan(Math.min(cy(figure), cy(west), cy(east)));
  expect(Math.abs(cx(figure) - cx(frame))).toBeLessThan(frame.width * 0.035);
  expect(cx(west)).toBeLessThan(figure.x);
  expect(cx(east)).toBeGreaterThan(figure.x + figure.width);
  expect(cy(west)).toBeGreaterThan(figure.y);
  expect(cy(west)).toBeLessThan(figure.y + figure.height);
  expect(cy(east)).toBeGreaterThan(figure.y);
  expect(cy(east)).toBeLessThan(figure.y + figure.height);

  const [a, b] = await Promise.all([yaw(left), yaw(right)]);
  expect(Math.abs(a)).toBeCloseTo(37, 0);
  expect(Math.abs(b)).toBeCloseTo(37, 0);
  expect(a * b).toBeLessThan(0);
});

for (const size of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) {
  test(`phone ${size.width}: flat, tappable choices and Home preserve their destinations`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    try {
      const page = await context.newPage();
      // Use the configured base URL, since this context was created for real touch capabilities.
      const origin = test.info().project.use.baseURL;
      const url = new URL('/?mode=welcome&ref=stage#arrive', origin!);
      await page.goto(url.href);
      await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'welcome');
      await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
      const choices = [
        ['Science Workstation', 'mode', 'workstation'],
        ['ADVIS Junior', 'junior', '1'],
        ['Home', 'mode', 'home'],
      ] as const;
      for (const [name, key, value] of choices) {
        const link = page.getByRole('link', { name, exact: true });
        await link.scrollIntoViewIfNeeded();
        await expect(link).toBeInViewport();
        const href = new URL((await link.getAttribute('href'))!, page.url());
        expect(href.searchParams.get(key)).toBe(value);
        expect(href.searchParams.get('ref')).toBe('stage');
        expect(href.hash).toBe('#arrive');
        if (name !== 'Home') expect(await yaw(link)).toBeCloseTo(0, 0);
        // Playwright performs native hit testing but never enters the other experiences.
        await link.tap({ trial: true });
      }
      expect(await page.locator('.qw-shell').evaluate(e => e.scrollWidth)).toBe(size.width);
    } finally { await context.close(); }
  });
}

test('headline relief stays in reduced motion while the dome sweep does not', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openWelcome(page);
  const heading = page.getByRole('heading', { name: /Where does curiosity lead/ });
  const dome = page.locator('.qw-character');
  await expect(heading).toHaveCount(1);
  const checkSweep = () => dome.evaluate(el => {
    const glass = getComputedStyle(el, '::after');
    return {
      name: glass.animationName,
      repeats: glass.animationIterationCount,
      pointer: glass.pointerEvents,
    };
  });
  expect(await checkSweep()).toEqual({ name: 'qw-lens-sweep', repeats: '1', pointer: 'none' });
  const shadow = await heading.evaluate(el => getComputedStyle(el).textShadow);
  expect(shadow).not.toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect((await checkSweep()).name).toBe('none');
  expect(await heading.evaluate(el => getComputedStyle(el).textShadow)).toBe(shadow);
  await page.emulateMedia({ forcedColors: 'active' });
  expect(await heading.evaluate(el => getComputedStyle(el).textShadow)).toBe('none');
});

for (const skip of [false, true]) {
  test(`Welcome effects start after First Light ${skip ? 'is skipped' : 'releases the screen'}`, async ({ page }) => {
    // Keep the opaque splash open long enough for Welcome to mount under it,
    // without replacing or manually toggling the real intro dismissal path.
    await page.addInitScript(() => {
      const setTimeout = window.setTimeout.bind(window);
      window.setTimeout = (handler: TimerHandler, delay?: number, ...args: unknown[]) =>
        setTimeout(handler, delay === 2000 && typeof handler === 'function' &&
          String(handler).includes('sequenceFinished') ? 4000 : delay, ...args);
    });
    await page.goto('/?mode=welcome');
    const intro = page.locator('#advis-intro');
    const dome = page.locator('.qw-character');
    await expect(intro).toBeVisible();
    await expect(dome).toBeAttached();
    const readEffects = () => dome.evaluate(el => ({
      lens: getComputedStyle(el, '::after').animationName,
      arrival: getComputedStyle(el).animationName,
    }));
    expect(await readEffects()).toEqual({ lens: 'none', arrival: 'none' });
    if (skip) await page.getByRole('button', { name: /Skip intro/ }).click();
    await expect(intro).toBeHidden();
    expect(await readEffects()).toEqual({ lens: 'qw-lens-sweep', arrival: 'qw-arrive' });
    await expect(page.getByRole('link', { name: 'Science Workstation', exact: true })).toBeInViewport();
  });
}

test('Pause settles Welcome immediately and Resume does not replay the entrance', async ({ page }) => {
  await page.goto('/?mode=welcome');
  await expect(page.locator('.qw-shell')).toBeAttached();
  await page.evaluate(() => {
    (document.getElementById('advis-intro-skip') as HTMLButtonElement).click();
    Array.from(document.querySelectorAll('.qw-pause'), button => (button as HTMLButtonElement).click());
  });
  const dome = page.locator('.qw-character');
  const greeting = page.locator('.qw-greeting');
  await expect(greeting).toHaveCSS('opacity', '1');
  expect(await dome.evaluate(el => getComputedStyle(el, '::after').animationName)).toBe('none');
  await page.getByRole('button', { name: 'Resume motion' }).click();
  await expect(greeting).toHaveCSS('animation-name', 'none');
  expect(await dome.evaluate(el => getComputedStyle(el, '::after').animationName)).toBe('none');
  await expect(page.locator('.qw-float')).toHaveCSS('animation-play-state', 'running');
});
