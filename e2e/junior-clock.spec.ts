import { expect, test } from '@playwright/test';
import { TIME_LESSONS } from '../src/junior/time.mts';

test.use({viewport:{width:320,height:800}, reducedMotion:'reduce'});
for(const lesson of TIME_LESSONS) {
  test('Class '+lesson.grade+' moves the hands and finishes '+lesson.title,async({page})=>{
    await page.goto('/?junior=1');
    const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:true});
    await button('Maths World').click();
    await button('Class '+lesson.grade).click();
    await button(new RegExp(lesson.title)).click();
    const board=page.locator('.jr-clock');
    const forward=board.getByRole('button',{name:/Forward/});
    for(const step of lesson.steps){
      if(step.visual.kind!=='clock')throw Error('Missing dial');
      await expect(button('Reset')).toBeDisabled();
      await forward.press('Enter');
      await board.getByRole('button',{name:/Back/}).click();
      await expect(button('Reset')).toBeDisabled();
      await forward.click();
      await button('Reset').click();
      for(let t=0;t<step.visual.duration;t+=step.visual.tick) await forward.click();
      await expect(forward).toBeDisabled();
      const answer=step.choices[step.correct];
      await expect(board.getByRole('img')).toHaveAccessibleName('Clock at '+answer);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await button(answer).click();
      await button(step.stage==='Try on your own'?'Finish activity':/Next step/).click();
    }
    await expect(page.getByRole('heading',{name:'Look what you learned!'})).toBeVisible();
  });
}
test('projected clock stays at the start until reveal',async({page})=>{
  await page.goto('/?junior=1');
  await page.getByRole('button',{name:'Classroom',exact:true}).click();
  await page.getByRole('button',{name:'Maths World',exact:true}).click();
  await page.getByRole('button',{name:/Across the hour/}).click();
  const board=page.locator('.jr-clock');
  await expect(board.locator('button,output')).toHaveCount(0);
  await expect(board.getByRole('img')).toHaveAccessibleName('Clock at 11:40');
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(board.getByRole('img')).toHaveAccessibleName('Clock at 12:25');
});
