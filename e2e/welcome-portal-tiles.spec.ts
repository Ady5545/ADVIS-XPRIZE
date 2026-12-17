import { expect, test } from '@playwright/test';

for (const width of [320, 375, 1440]) {
  test(`Welcome destination art has its own lane at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : width === 375 ? 667 : 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?marker=keep');
    await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
    await expect(page.getByRole('img', { name: 'ADVIS', exact: true })).toBeVisible();
    const choices = page.getByRole('navigation', { name: 'Choose an ADVIS workspace' });
    const workstation = choices.getByRole('link', { name: 'Science Workstation', exact: true });
    const junior = choices.getByRole('link', { name: 'ADVIS Junior', exact: true });
    for (const link of [workstation, junior]) {
      const art = link.locator('.qw-portal-tile');
      await expect(art).toBeVisible();
      const [copyBox, artBox] = await Promise.all([link.locator('.qw-card-copy').boundingBox(), art.boundingBox()]);
      expect(copyBox!.x + copyBox!.width + 6).toBeLessThanOrEqual(artBox!.x);
      expect(artBox!.width).toBeGreaterThanOrEqual(60);
      await link.focus();
      await expect(link).toBeFocused();
    }
    await expect(workstation).toHaveAttribute('href', /marker=keep&mode=workstation$/);
    await expect(junior).toHaveAttribute('href', /marker=keep&junior=1$/);
    await expect(page.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('href', /marker=keep&mode=home$/);
    expect(await page.locator('.qw-shell').evaluate(el => el.scrollWidth)).toBe(width);
    if (width >= 375) expect((await junior.boundingBox())!.y + (await junior.boundingBox())!.height).toBeLessThanOrEqual(width === 375 ? 667 : 900);
    if (process.env.WELCOME_PROOF_DIR) await choices.screenshot({ path: `${process.env.WELCOME_PROOF_DIR}/tiles-${width}.png` });
    if (width === 320) {
      await page.keyboard.press('Enter');
      await expect(page.getByTestId('junior-root')).toBeVisible();
    }
  });
}

test('Welcome portal text stays in its lane when text is enlarged', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const cards = page.locator('.qw-path');
  for (const [width, height, size] of [[1024, 768, 150], [1024, 768, 200], [320, 480, 200]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/?mode=welcome&text-check=' + width + '-' + size);
    await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
    await expect(cards).toHaveCount(2);
    await page.locator('html').evaluate((el, size) => { el.style.fontSize = size + '%'; }, size);
    const overflows = await cards.evaluateAll(links => links.flatMap(link => {
      const copy = link.querySelector('.qw-card-copy')!;
      const art = link.querySelector('.qw-portal-tile')!;
      const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
      const lane = copy.getBoundingClientRect();
      const artBox = art.getBoundingClientRect();
      const failures: string[] = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!(node.textContent || '').trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) {
          if (rect.left < lane.left - 1 || rect.right > lane.right + 1 ||
              (artBox.width > 0 && rect.right > artBox.left + 1 &&
               rect.left < artBox.right - 1 && rect.bottom > artBox.top &&
               rect.top < artBox.bottom)) failures.push(node.textContent!);
        }
      }
      return failures;
    }));
    expect(overflows, width + 'px at ' + size + '% text').toEqual([]);
    await page.keyboard.press('Tab');
    await expect(cards.first()).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(cards.last()).toBeFocused();
  }
});
