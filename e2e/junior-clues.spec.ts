import { expect, test } from '@playwright/test';
import { CLUE_LESSONS } from '../src/junior/clues.mts';

test.use({viewport:{width:320,height:800},reducedMotion:'reduce'});
for(const lesson of CLUE_LESSONS){
  test(lesson.title+' supports pinning and revising evidence',async({page})=>{
    const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:true});
    await page.goto('/?junior=1');
    await button('Story World').click();
    await button('Class '+lesson.grade).click();
    await page.getByRole('button',{name:lesson.title}).click();
    const board=page.getByRole('region',{name:'Picture clues'});
    const pins=board.locator('.jr-clue-cards button');
    const check=button('Check clues');
    for(const [index,step] of lesson.steps.entries()){
      if(step.visual.kind!=='clues')throw Error('Missing picture clues');
      const {evidence,cards}=step.visual;
      await expect(check).toBeDisabled();
      const wrong=cards.findIndex((_,i)=>!evidence.includes(i));
      if(wrong!==-1){
        await pins.nth(wrong).press('Enter');
        await check.click();
        await expect(board.getByRole('status')).toContainText('does not fit');
        await pins.nth(wrong).click();
      }
      for(const i of evidence)await pins.nth(i).click();
      await check.click();
      await expect(board.getByRole('status')).toHaveText('You found the clues!');
      expect(await page.getByTestId('junior-root').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
      await page.getByRole('group',{name:'Answer choices'}).getByRole('button',{name:step.choices[step.correct],exact:true}).click();
      await expect(board.locator('[data-pinned=true]')).toHaveCount(evidence.length);
      await button(index===2?'Finish activity':/Next step/).click();
    }
    await expect(page.getByRole('heading',{name:'Look what you learned!'})).toBeVisible();
  });
}

test('classroom shows pictures but hides evidence until reveal',async({page})=>{
  await page.goto('/?junior=1');
  for(const name of [/^Classroom$/,/^Story World$/,/Check the headline/])await page.getByRole('button',{name}).click();
  const board=page.getByRole('region',{name:'Picture clues'});
  await expect(board.locator('button,[data-pinned=true]')).toHaveCount(0);
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(board.locator('[data-pinned=true]')).toHaveCount(2);
});
