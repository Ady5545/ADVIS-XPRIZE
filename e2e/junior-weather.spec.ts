import { expect,test } from '@playwright/test';
import { WEATHER_LESSONS } from '../src/junior/weather.mts';

test.use({viewport:{width:320,height:800},reducedMotion:'reduce'});

for(const lesson of WEATHER_LESSONS){
  test(lesson.title+' supports marking, correction and step changes',async({page})=>{
    await page.goto('/?junior=1');
    const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:true});
    await button('Science & Our World').click();
    await button('Class '+lesson.grade).click();
    await page.getByRole('button',{name:lesson.title}).click();
    const board=page.getByRole('region',{name:'Weather diary'});
    const days=board.locator('.jr-weather-days button');
    for(const [i,step] of lesson.steps.entries()){
      if(step.visual.kind!=='weather')throw Error('Expected diary');
      await expect(board.getByRole('status')).toHaveText('Tap a day to mark it.');
      await days.first().press('Enter');
      await expect(days.first()).toHaveAttribute('aria-pressed','true');
      await days.first().click();
      await expect(button('Clear')).toBeDisabled();
      for(const index of step.visual.highlight)await days.nth(index).click();
      if(lesson.grade===5){
        await button('Share equally').click();
        await expect(board.getByRole('status')).toHaveText(step.choices[step.correct]+' each');
        await button('Show original rain').click();
        await expect(days.first()).toContainText(String(step.visual.readings[0])+' mm');
      }
      expect(await page.getByTestId('junior-root').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
      await button('Clear').click();
      await page.getByRole('group',{name:'Answer choices'}).getByRole('button',{name:step.choices[step.correct],exact:true}).click();
      await expect(board.locator('[data-picked=true]')).toHaveCount(step.visual.highlight.length);
      await button(i===2?'Finish activity':/Next step/).click();
    }
    await expect(page.getByRole('heading',{name:'Look what you learned!'})).toBeVisible();
  });
}
test('classroom rain gauges show original readings until reveal',async({page})=>{
  await page.goto('/?junior=1');
  const click=(name:string|RegExp)=>page.getByRole('button',{name,exact:true}).click();
  await click('Classroom');
  await click('Science & Our World');
  await click(/Even out the rain/);
  const board=page.getByRole('region',{name:'Weather diary'});
  await expect(board.getByRole('button')).toHaveCount(0);
  await expect(board.locator('.jr-weather-days span')).toHaveText(['2 mm','8 mm']);
  await click('Reveal answer');
  await expect(board.locator('.jr-weather-days span')).toHaveText(['5 mm','5 mm']);
});
