import {expect,test} from '@playwright/test';
import {SHELF_LESSONS} from '../src/junior/shelf.mts';

test.use({viewport:{width:320,height:800},reducedMotion:'reduce'});
for(const lesson of SHELF_LESSONS){
  test(lesson.title+' lets children retrace the route before answering',async({page})=>{
    const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:true});
    await page.goto('/?junior=1');
    await button('Story World').click();
    await button('Class '+lesson.grade).click();
    await page.getByRole('button',{name:lesson.title}).click();
    const board=page.getByRole('region',{name:'Picture shelf'});
    for(const [i,step] of lesson.steps.entries()){
      if(step.visual.kind!=='shelf')throw Error('Expected a shelf');
      const {items,route}=step.visual;
      await expect(board.locator('.jr-shelf-clue')).toHaveCount(lesson.grade<=3?1:0);
      const tile=(n:number)=>board.getByRole('button',{name:items[n],exact:true});
      await tile(0).press('Enter');
      await expect(tile(4)).toBeDisabled();
      await button('Undo').click();
      await tile(4).press('Space');
      await button('Reset').click();
      for(const pos of route)await tile(pos).click();
      await expect(board.getByRole('status')).toHaveText(route.map(n=>items[n]).join(' → '));
      if(!i)expect(await page.evaluate(()=>localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
      expect(await page.getByTestId('junior-root').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
      await page.getByRole('group',{name:'Answer choices'}).getByRole('button',{name:step.choices[step.correct],exact:true}).click();
      await expect(board.locator('button')).toHaveCount(0);
      await expect(board.locator('b')).toHaveCount(route.length);
      await button(i===2?'Finish activity':/Next step/).click();
    }
    await expect(page.getByRole('heading',{name:'Look what you learned!'})).toBeVisible();
  });
}

test('teacher reveals the route without saving it',async({page})=>{
  await page.goto('/?junior=1');
  for(const name of [/^Classroom$/,/^Story World$/,/Read the route backwards/])await page.getByRole('button',{name}).click();
  const shelf=page.getByRole('region',{name:'Picture shelf'});
  await expect(shelf.locator('svg')).toHaveCount(9);
  await expect(shelf.locator('button,b,output')).toHaveCount(0);
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(shelf.locator('b')).toHaveCount(3);
  expect(await page.evaluate(()=>localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
});
