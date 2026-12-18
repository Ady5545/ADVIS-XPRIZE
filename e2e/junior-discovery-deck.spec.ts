import { LESSONS } from '../src/junior/learning.mts';
import { worlds } from '../src/junior/worlds.mts';
import { test, expect } from '@playwright/test';

test('the Junior atlas shows all five worlds before scrolling on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?junior=1');
  await expect(page.locator('#root')).toHaveJSProperty('inert', false);
  const maths = page.getByRole('button', { name: 'Maths World', exact: true });
  const story = page.getByRole('button', { name: 'Story World', exact: true });
  await expect(maths).toBeInViewport({ ratio: 1 });
  await expect(story).toBeInViewport({ ratio: 1 });
  for (const name of ['Science & Our World','Build & Invent','Creative World']) {
    await expect(page.getByRole('button',{name,exact:true})).toBeInViewport({ratio:1});
  }
  expect(await page.locator('.jr-deck').evaluate(node => getComputedStyle(node).animationName)).toBe('none');
  await maths.focus();
  await expect(maths).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Maths World' })).toBeFocused();
  await expect(page.getByRole('list', { name: 'Activities' }).getByRole('listitem')).toHaveCount(LESSONS.filter(l=>l.world==='maths').length);
  await page.getByRole('button', { name: /All worlds/ }).click();
  await story.click();
  await expect(page.getByRole('heading', { name: 'Story World' })).toBeFocused();
  await expect(page.getByRole('list', { name: 'Activities' }).getByRole('listitem')).toHaveCount(LESSONS.filter(l=>l.world==='story').length);
});

test('practice stage and classroom preparation have separate learning surfaces', async ({ page }) => {
  await page.goto('/?junior=1');
  await page.getByRole('button', { name: 'Maths World', exact: true }).click();
  await page.getByRole('button', { name: /Which has more/ }).click();
  await expect(page.getByRole('list', { name: 'Learning stages' }).locator('[aria-current=step]')).toContainText('Watch');
  await expect(page.getByText('Learning guide', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Classroom', exact: true }).click();
  await expect(page.getByText(/activities practised/i)).toHaveCount(0);
  await page.getByRole('button', { name: 'Maths World', exact: true }).click();
  await page.getByRole('button', { name: /Which has more/ }).click();
  await expect(page.getByRole('article', { name: 'Classroom projection' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Off-screen practice' })).toHaveCount(0);
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Teacher preparation' }).click();
  await expect(page.getByRole('heading', { name: 'Off-screen practice' })).toBeVisible();
  await expect(page.getByRole('article', { name: 'Classroom projection' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Show projection' }).click();
  await expect(page.getByRole('button', { name: 'Reveal answer' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Off-screen practice' })).toHaveCount(0);
});

test('Junior uses Quark and the original ADVIS mark through a completed activity', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?junior=1');
  await expect(page.getByRole('button', { name: 'Junior home' }).locator('svg[aria-label="ADVIS"]')).toBeVisible();
  await expect(page.getByRole('button', { name: /Exit to ADVIS/ })).toBeInViewport();
  const brand = await page.getByRole('button', { name: 'Junior home' }).boundingBox();
  const exit = await page.getByRole('button', { name: /Exit to ADVIS/ }).boundingBox();
  expect(Math.abs(brand!.y - exit!.y)).toBeLessThan(6);
  await expect(page.locator('.jr-deck-guide [data-mascot=quark][data-mood=welcome]')).toBeVisible();
  expect(await page.getByTestId('junior-root').evaluate(el => el.scrollWidth === el.clientWidth)).toBe(true);
  await page.getByRole('button', { name: 'Maths World', exact: true }).click();
  await page.getByRole('button', { name: /Count with me/ }).click();
  await page.getByRole('button', { name: 'Show total' }).click();
  await page.getByRole('button', { name: /Next step/ }).click();
  await page.getByRole('button', { name: '5', exact: true }).click();
  await page.getByRole('button', { name: /Next step/ }).click();
  await page.getByRole('button', { name: '7', exact: true }).click();
  await page.getByRole('button', { name: 'Finish activity' }).click();
  await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
  await expect(page.locator('.jr-finish [data-mascot=quark][data-mood=finish]')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Try it away from the screen' })).toBeVisible();
});

test('Young Quark guides a child through a world and gives a clue without grading', async ({page},info) => {
  await page.setViewportSize({width:360,height:800});
  await page.goto('/?junior=1');
  const ask = page.getByRole('button',{name:'Ask Quark'});
  const dialog = page.getByRole('dialog',{name:'Quark'});
  await expect(ask).toHaveCount(1);
  await ask.click();
  await dialog.screenshot({path:info.outputPath('young-quark.png'),animations:'disabled'});
  await dialog.getByText('Go to Maths World').click();
  await ask.click();
  await page.keyboard.press('Escape');
  await expect(ask).toBeFocused();
  await page.getByRole('button',{name:/Which has more/}).click();
  await ask.click();
  await dialog.getByText('Talk to Quark', {exact:true}).click();
  await dialog.getByRole('textbox', {name:'Ask about this activity'}).fill('Can I have a clue?');
  await dialog.getByRole('button', {name:'Ask', exact:true}).click();
  await expect(dialog.getByRole('status')).not.toBeEmpty();
  await expect(page.locator('.jr-correct')).toHaveCount(0);
  await dialog.getByText('Show me a hint').click();
  await expect(page.locator('.jr-bench-guide [data-mood=hint]')).toBeVisible();
  await expect(page.locator('.jr-correct')).toHaveCount(0);
  await page.getByRole('button',{name:'Classroom'}).click();
  await expect(ask).toHaveCount(0);
});

test('Ask Quark uses every world and respects the class filter', async ({page}) => {
  await page.setViewportSize({width:320,height:800});
  await page.goto('/?junior=1');
  const ask = page.getByRole('button',{name:'Ask Quark',exact:true});
  const dialog = page.getByRole('dialog',{name:'Quark'});
  await ask.click();
  for (const world of worlds) {
    await expect(dialog.getByRole('button',{name:'Go to '+world.title,exact:true})).toBeVisible();
  }
  await dialog.getByRole('button',{name:'Go to Creative World'}).click();
  await page.getByRole('button',{name:'Class 5',exact:true}).click();
  const first = LESSONS.find(l=>l.world==='creative' && l.grade===5)!;
  await ask.click();
  await dialog.getByRole('button',{name:first.title,exact:true}).click();
  await expect(page.getByRole('heading',{name:first.steps[0].prompt,exact:true})).toBeVisible();
  await expect(ask).toHaveCount(1);
  await expect(page.locator('.jr-correct')).toHaveCount(0);
});

test('all five worlds fit across phone and tablet sizes',async({page})=>{
  await page.goto('/?junior=1');
  const cards=page.locator('.jr-destination');
  await expect(cards).toHaveCount(5);
  for(const width of [320,390,540,768,1024]){
    await page.setViewportSize({width,height:800});
    await expect(cards.last()).toBeInViewport({ratio:1});
    expect(await page.getByTestId('junior-root').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  }
});

for(const world of worlds){
  test(world.title+' filters by class and resets on re-entry',async({page})=>{
    await page.setViewportSize({width:360,height:800});
    await page.goto('/?junior=1');
    const button=(name:string)=>page.getByRole('button',{name,exact:true});
    const lessons=LESSONS.filter(l=>l.world===world.id);
    const titles=page.getByRole('list',{name:'Activities'}).locator('h2');
    const all=lessons.map(l=>l.title);
    await button(world.title).click();
    await expect(titles).toHaveText(all);
    await expect(page.getByRole('group',{name:'Choose a class'}).getByRole('button'))
      .toHaveText(['All','Class 1','Class 2','Class 3','Class 4','Class 5']);
    for(const grade of [1,2,3,4,5]){
      await button('Class '+grade).click();
      await expect(titles).toHaveText(lessons.filter(l=>l.grade===grade).map(l=>l.title));
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    }
    await button('All').click();
    await expect(titles).toHaveText(all);
    await button('Class 3').click();
    await page.getByRole('button',{name:/All worlds/}).click();
    await button(world.title).click();
    await expect(titles).toHaveText(all);
  });
}
