import { worldTitle } from '../src/junior/worlds.mts';
import { expect, test } from '@playwright/test';
import { GARDEN_LESSONS } from '../src/junior/garden.mts';

test.use({ viewport: {width:320,height:800}, reducedMotion:'reduce' });
for(const lesson of GARDEN_LESSONS) {
  test('garden strip on a small phone – '+lesson.title,async({page})=>{
    await page.goto('/?junior=1');
    const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:typeof name==='string'});
    await button(worldTitle(lesson.world)).click();
    const filters=page.getByRole('group',{name:'Choose a class'}).getByRole('button');
    await expect(filters).toHaveText(['All','Class 1','Class 2','Class 3','Class 4','Class 5']);
    await button('Class '+lesson.grade).click();
    await button(new RegExp(lesson.title)).click();
    for(const step of lesson.steps){
      await expect(page.locator('.jr-story li')).toHaveCount(3);
      await expect(page.getByRole('heading',{name:step.prompt})).toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await button(step.choices[step.correct]).click();
      await button(step.stage==='Try on your own'?'Finish activity':/Next step/).click();
    }
    await expect(page.getByRole('heading',{name:'Look what you learned!'})).toBeVisible();
  });
}
