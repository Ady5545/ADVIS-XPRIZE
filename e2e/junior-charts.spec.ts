import { expect, test } from '@playwright/test';
import { CHART_LESSONS } from '../src/junior/charts.mts';

test.use({viewport:{width:320,height:800},reducedMotion:'reduce'});

for (const lesson of CHART_LESSONS) {
  test(lesson.title+' lets children measure the chart before answering',async({page})=>{
    const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:true});
    await page.goto('/?junior=1');
    await button('Maths World').click();
    await button('Class '+lesson.grade).click();
    await page.getByRole('button',{name:lesson.title}).click();
    const board=page.getByRole('region',{name:'Garden chart'});
    const status=board.getByRole('status');
    for(const [i,step] of lesson.steps.entries()){
      const {visual}=step;
      if(visual.kind!=='charts')throw Error('Expected a chart');
      const back=button('Move guide left'),next=button('Move guide right');
      await expect(back).toBeDisabled();
      expect(await next.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(48);
      await next.press('Enter');
      await expect(status).toHaveText(visual.unit===1?'Count 1':'1 × '+visual.unit+' = '+visual.unit);
      await back.press('Space');
      await expect(back).toBeDisabled();
      for(let tick=0;tick<Math.max(...visual.counts);tick++)await next.click();
      await expect(next).toBeDisabled();
      expect(await page.getByTestId('junior-root').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
      await expect(page.getByRole('button',{name:/Next step/})).toHaveCount(0);
      const answers=page.getByRole('group',{name:'Answer choices'});
      await answers.getByRole('button',{name:step.choices[step.correct],exact:true}).click();
      await expect(board.locator('button')).toHaveCount(0);
      await expect(board.locator('[data-evidence]')).toHaveCount(visual.evidence.length);
      await button(i===2?'Finish activity':/Next step/).click();
    }
    await expect(page.getByRole('heading',{name:'Look what you learned!'})).toBeVisible();
  });
}

test('classroom shows the original data and waits to mark the relevant rows',async({page})=>{
  await page.goto('/?junior=1');
  for(const name of [/^Classroom$/,/^Maths World$/, /Two harvests/])await page.getByRole('button',{name}).click();
  const board=page.getByRole('region',{name:'Garden chart'});
  await expect(board.locator('svg')).toBeVisible();
  await expect(board.locator('button,output,[data-evidence]')).toHaveCount(0);
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(board.locator('[data-evidence]')).toHaveCount(2);
  expect(await page.evaluate(()=>localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
});
