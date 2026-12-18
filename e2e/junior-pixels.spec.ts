import {expect,test} from '@playwright/test';
import {PIXEL_LESSONS,pixelGoal} from '../src/junior/pixels.mts';

test.use({viewport:{width:320,height:800},reducedMotion:'reduce'});
for(const lesson of PIXEL_LESSONS){
  test(lesson.title+' lets children edit and check the art before answering',async({page})=>{
    const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:true});
    await page.goto('/?junior=1');
    await button('Creative World').click();
    await button('Class '+lesson.grade).click();
    await page.getByRole('button',{name:lesson.title}).click();
    const board=page.getByRole('region',{name:'Pixel studio'});
    const cells=board.locator('.jr-pixel-grid button');
    for(const [i,step] of lesson.steps.entries()){
      if(step.visual.kind!=='pixels')throw Error('Missing pixel board');
      const goal=pixelGoal(step.visual);
      await expect(cells).toHaveCount(goal.length**2);
      expect(await cells.evaluateAll(list=>list.every(el=>el.offsetWidth>=48&&el.offsetHeight>=48))).toBe(true);
      await cells.first().press('Enter');
      await expect(cells.first()).toHaveAttribute('aria-pressed','true');
      await button('Clear').click();
      await button('Check art').click();
      await expect(board.getByRole('status')).toContainText('Try again');
      for(const [j,bit] of [...goal.join('')].entries())if(bit==='1')await cells.nth(j).click();
      await button('Check art').click();
      await expect(board.getByRole('status')).toContainText('matches');
      if(!i)expect(await page.evaluate(()=>localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
      expect(await page.getByTestId('junior-root').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
      await page.getByRole('group',{name:'Answer choices'}).getByRole('button',{name:step.choices[step.correct],exact:true}).click();
      await expect(board.getByRole('img')).toHaveCount(2);
      await button(i===2?'Finish activity':/Next step/).click();
    }
    await expect(page.getByRole('heading',{name:'Look what you learned!'})).toBeVisible();
  });
}

test('teacher reveals a clockwise rotation',async({page})=>{
  await page.goto('/?junior=1');
  for(const name of [/^Classroom$/,/^Creative World$/,/Turn the tile art/])await page.getByRole('button',{name}).click();
  const board=page.getByRole('region',{name:'Pixel studio'});
  await expect(board.getByRole('img')).toHaveCount(1);
  await expect(board.locator('button,output')).toHaveCount(0);
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(board.getByRole('img').nth(1)).toHaveAccessibleName('Row 1 filled, filled, filled, filled. Row 2 filled, empty, empty, empty. Row 3 filled, empty, empty, empty. Row 4 empty, empty, empty, empty');
});
