import {test,expect} from '@playwright/test';

for(const width of [320,360,1280]){
  test('firefly scroll and pinned navigation at '+width,async({page})=>{
    await page.setViewportSize({width,height:720});
    await page.goto('/?junior=1');
    const root=page.getByTestId('junior-root');
    const top=()=>root.evaluate(el=>el.scrollTop);
    await page.getByRole('button',{name:'Maths World',exact:true}).click();
    const bar=page.getByRole('scrollbar',{name:'Page scroll'});
    await expect(bar).toBeVisible();
    await page.mouse.move(width/2,300);
    await page.mouse.wheel(0,400);
    await expect.poll(top).toBe(220);
    await expect(page.locator('.jr-header')).toBeInViewport({ratio:1});
    await bar.press('Home');
    await expect.poll(top).toBe(0);
    const box=(await bar.boundingBox())!;
    await page.mouse.move(box.x+box.width/2,box.y+24);
    await page.mouse.down();
    await page.mouse.move(box.x+box.width/2,box.y+box.height-24,{steps:5});
    await page.mouse.up();
    await expect(bar).toHaveAttribute('aria-valuenow','100');
    await expect(page.locator('.jr-header')).toBeInViewport({ratio:1});
    await expect(page.locator('.jr-lesson').last()).toBeInViewport();
    expect(await root.evaluate(el=>el.scrollWidth===el.clientWidth)).toBe(true);
    await page.locator('.jr-lesson').last().click();
    await expect.poll(top).toBe(0);
    await expect(page.locator('.jr-bench-head h1')).toBeInViewport({ratio:1});
    await page.getByRole('button',{name:'Junior home'}).click();
    await expect(page.getByRole('button',{name:'Story World',exact:true})).toBeVisible();
  });
}

test('sparkles are transient and respect motion and classroom settings',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/?junior=1');
  const stars=page.locator('.jr-sparks i');
  await page.getByRole('button',{name:'Story World',exact:true}).click();
  await expect(stars.first()).toBeAttached();
  await expect(stars).toHaveCount(0);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.getByRole('button',{name:'Junior home'}).click();
  await expect(stars).toHaveCount(0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.getByRole('button',{name:'Classroom',exact:true}).click();
  await page.getByRole('button',{name:'Maths World',exact:true}).click();
  await expect(stars).toHaveCount(0);
});
