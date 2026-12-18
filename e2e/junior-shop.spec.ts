import {answer} from './junior-answer';
import { test, expect } from '@playwright/test';

for (const width of [320, 360, 390]) {
  test(`Class 3 Market Shop works silently at ${width}px and saves progress`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?junior=1');

    const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true });
    await button('Maths World').click();
    await button('Class 3').click();

    const shopCard = page.getByRole('button', { name: /Market Shop/ });
    await expect(shopCard).toBeVisible();
    await shopCard.click();

    await expect(page.getByText('Price ₹7')).toBeVisible();
    await expect(page.locator('.jr-shop-tray-head strong')).toHaveText('₹0');
    await expect(button('Undo')).toBeDisabled();

    await button('Add ₹2 coin').press('Enter');
    await button('Add ₹1 coin').press('Space');
    await expect(page.locator('.jr-shop-tray-head strong')).toHaveText('₹3');
    await expect(page.locator('.jr-shop-status')).toContainText('Your change tray has ₹3');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    await button('Undo').click();
    await expect(page.locator('.jr-shop-tray-head strong')).toHaveText('₹2');
    await button('Clear').click();
    await expect(page.locator('.jr-shop-tray-head strong')).toHaveText('₹0');
    await expect(button('Undo')).toBeDisabled();

    await button('Show me').click();
    await expect(page.locator('.jr-shop-equation')).toHaveText('₹10 − ₹7 = ₹3');
    await button(/Next step/).click();

    await page.reload();
    await button(/^Continue Market Shop/).click();
    await expect(page.getByText(/Try together · 2\/3/)).toBeVisible();
    await expect(page.locator('.jr-shop-tray-head strong')).toHaveText('₹0');
    await expect(button('Undo')).toBeDisabled();


    await answer(page,'shop',1,0).click();
    await expect(page.getByText('Try another answer.')).toBeVisible();
    await expect(button(/Next step/)).toHaveCount(0);

    await button('I need a hint').click();
    await expect(page.getByText(/₹10 \+ ₹10 = ₹20/)).toBeVisible();

    await button('Add ₹5 coin').click();
    await button('Add ₹1 coin').click();
    await expect(page.locator('.jr-shop-tray-head strong')).toHaveText('₹6');

    await answer(page,'shop',1,2).click();
    await expect(page.getByText('Great work!')).toBeVisible();
    await button(/Next step/).click();

    if (width === 320) {
      for (let i = 0; i < 12; i++) await button('Add ₹1 coin').click();
      await expect(page.locator('.jr-shop-tray-head strong')).toHaveText('₹12');
    }
    await answer(page,'shop',2,0).click();
    if (width === 320) await expect(page.locator('.jr-shop-tray-coins svg')).toHaveCount(12);
    await expect(page.locator('.jr-shop-equation')).toHaveText('₹30 − ₹18 = ₹12');
    await button('Finish activity').click();
    await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('advis.junior.progress.v1') || '{}'));
    expect(saved).toEqual({ shop: { version: 1, next: 2, complete: true } });
  });
}

test('Classroom Market Shop conceals change before teacher reveal and never saves', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/?junior=1');

  await page.getByRole('button', { name: 'Classroom', exact: true }).click();
  await page.getByRole('button', { name: 'Maths World' }).click();
  await page.getByRole('button', { name: /Market Shop/ }).click();

  await expect(page.locator('.jr-shop button')).toHaveCount(0);
  await expect(page.locator('.jr-shop-tray-head strong')).toHaveText('?');
  await expect(page.locator('.jr-shop-equation')).toHaveCount(0);
  await expect(page.locator('.jr-shop-tray-coins')).toHaveCount(0);

  await page.getByRole('button', { name: 'Reveal answer' }).click();
  await expect(page.locator('.jr-shop-tray-head strong')).toHaveText('₹3');
  await expect(page.locator('.jr-shop-equation')).toHaveText('₹10 − ₹7 = ₹3');
  await expect(page.locator('.jr-shop-tray-coins .jr-shop-coin')).toHaveCount(2);

  await page.getByRole('button', { name: /Next step/ }).click();
  await expect(page.locator('.jr-shop-tray-head strong')).toHaveText('?');
  await expect(page.locator('.jr-shop-equation')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
});
