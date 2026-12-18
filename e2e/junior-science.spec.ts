import { test, expect } from '@playwright/test';

for (const [title,control,caption] of [
  ['Torch & Shadows','Low left','Low left'],
  ['Seed to Sprout','Days later','A root grows down'],
  ['Make It Rain','Next change','Invisible vapour rises'],
  ['Earth Day & Night','Turn one quarter','Sunset'],
]) {
  test(title+' supports keyboard exploration without recording a guess',async ({page})=>{
    await page.setViewportSize({width:320,height:800});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/?junior=1');
    await page.getByRole('button',{name:'Science & Our World',exact:true}).click();
    await page.getByRole('button',{name:title}).click();
    const board=page.locator('.jr-science');
    await board.getByRole('button',{name:control}).press('Enter');
    await expect(board.getByRole('img')).toHaveAccessibleName(caption);
    await expect(page.getByRole('button',{name:/Next step/})).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    expect(await page.evaluate(()=>localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
    await page.getByRole('button',{name:'Show me',exact:true}).click();
    await page.getByRole('button',{name:/Next step/}).click();
    await page.reload();
    await page.getByRole('button',{name:'Continue '+title}).click();
    await expect(board.getByRole('button').first()).toBeVisible();
    await expect(page.getByText(/Try together · 2\/3/)).toBeVisible();
  });
}

test('projected torch changes only on teacher reveal',async ({page})=>{
  await page.setViewportSize({width:1280,height:720});
  await page.goto('/?junior=1');
  await page.getByRole('button',{name:'Classroom',exact:true}).click();
  await page.getByRole('button',{name:'Science & Our World',exact:true}).click();
  await page.getByRole('button',{name:/Torch & Shadows/}).click();
  const board=page.locator('.jr-science');
  await expect(board.getByRole('button')).toHaveCount(0);
  await expect(board.getByRole('img')).toHaveAccessibleName('High left');
  const reveal=page.getByRole('button',{name:'Reveal answer'});
  await expect(reveal).toBeInViewport({ratio:1});
  await reveal.click();
  await expect(board.getByRole('img')).toHaveAccessibleName('Low left');
  await page.getByRole('button',{name:/Next step/}).click();
  expect(await page.evaluate(()=>localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
});

test('Earth switches views without changing the lesson or losing the turn', async ({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?junior=1');
  const open = (name:RegExp) => page.getByRole('button',{name}).click();
  await open(/Science & Our World/);
  await open(/Earth Day & Night/);
  await expect(page.locator('canvas')).toHaveCount(0);
  await open(/Turn one quarter/);
  await open(/Explore in 3D/);
  await expect(page.locator('.jr-earth-canvas')).toBeVisible();
  await page.locator('.jr-earth-canvas').press('ArrowDown');
  await page.getByRole('button',{name:/Reset globe view/}).click();
  await expect(page.locator('.jr-science [role=status]')).toHaveText('Sunset');
  await open(/Turn one quarter/);
  await open(/Back to 2D/);
  await expect(page.locator('.jr-science svg')).toHaveAccessibleName('Night');
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.getByRole('button',{name:/Next step/})).toHaveCount(0);
  await open(/^Classroom$/);
  await open(/Science & Our World/);
  await open(/Earth Day & Night/);
  await expect(page.getByRole('button',{name:/Explore in 3D/})).toHaveCount(0);
});

test('a missing globe chunk leaves the same 2D task usable',async ({page})=>{
  await page.route('**/EarthGlobe.tsx*',route=>route.abort());
  await page.goto('/?junior=1');
  await page.getByRole('button',{name:'Science & Our World'}).click();
  await page.getByRole('button',{name:/Earth Day & Night/}).click();
  await page.getByRole('button',{name:'Explore in 3D'}).click();
  await expect(page.getByText('Using the 2D view on this device.')).toBeVisible();
  await page.getByRole('button',{name:/Turn one quarter/}).click();
  await expect(page.locator('.jr-science svg')).toHaveAccessibleName('Sunset');
});
