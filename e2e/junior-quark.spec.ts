import { test, expect } from '@playwright/test';

test('one inline Quark offers only the current solo step’s actions', async ({page}) => {
  await page.setViewportSize({width: 360, height: 800});
  await page.goto('/?junior=1');
  await expect(page.locator('.quark-launcher')).toHaveCount(0);
  await page.getByRole('button',{name:'Maths World',exact:true}).click();
  await page.getByRole('button',{name:/Share the mangoes/}).click();
  const guide = page.getByRole('region',{name:'Quark help'});
  await expect(page.locator('main [data-mascot=quark]')).toHaveCount(1);
  await guide.getByRole('button',{name:'I need a hint'}).click();
  await expect(guide.getByText(/Give one to each friend/)).toBeVisible();
  await expect(guide.getByText(/2 friends get 2 each/)).toHaveCount(0);
  await guide.getByRole('button',{name:'Show me'}).click();
  await expect(guide.getByText(/2 friends get 2 each/)).toBeVisible();
  await expect(guide.getByRole('button',{name:/hint/i})).toHaveCount(0);
  await guide.getByRole('button',{name:/Next step/}).click();
  await expect(guide.getByRole('button',{name:'Show me'})).toHaveCount(0);
  await expect(guide.getByText(/2 friends get 2 each/)).toHaveCount(0);
  await page.getByRole('button',{name:'Classroom',exact:true}).click();
  await expect(guide).toHaveCount(0);
});
