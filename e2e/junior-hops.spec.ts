import { expect, test } from '@playwright/test';
import { HOP_LESSONS } from '../src/junior/hops.mts';

test.use({viewport:{width:320,height:800},reducedMotion:'reduce'});

for(const lesson of HOP_LESSONS){
  test(lesson.title+' supports exploring both directions and resetting before answering',async({page})=>{
    const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:true});
    await page.goto('/?junior=1');
    await button('Maths World').click();
    await button('Class '+lesson.grade).click();
    await page.getByRole('button',{name:lesson.title}).click();
    const board=page.getByRole('region',{name:'Frog number line'});
    const left=button('Hop left'), right=button('Hop right'), reset=button('Reset');
    for(const [i,step] of lesson.steps.entries()){
      const v=step.visual;
      if(v.kind!=='hops')throw Error('Expected frog number line');
      const status=board.getByRole('status');
      await expect(status).toHaveText('On '+v.labels[v.start]);
      await expect(reset).toBeDisabled();
      const move=v.hops>0?right:left;
      await move.press('Enter');
      await expect(status).toHaveText('On '+v.labels[v.start+Math.sign(v.hops)]);
      await reset.press('Space');
      await expect(status).toHaveText('On '+v.labels[v.start]);
      for(let j=0;j<v.start;j++)await left.click();
      await expect(left).toBeDisabled();
      for(let j=1;j<v.labels.length;j++)await right.click();
      await expect(right).toBeDisabled();
      if(v.start===v.labels.length-1)await expect(reset).toBeDisabled();
      else await reset.click();
      for(let j=0;j<Math.abs(v.hops);j++)await move.click();
      await expect(status).toHaveText('On '+step.choices[step.correct]);
      expect(await board.locator('button').evaluateAll(items=>items.every(el=>el.offsetHeight>=48&&el.offsetWidth>=48))).toBe(true);
      expect(await page.getByTestId('junior-root').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
      if(!i)expect(await page.evaluate(()=>localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
      await page.getByRole('group',{name:'Answer choices'}).getByRole('button',{name:step.choices[step.correct],exact:true}).click();
      await expect(board.locator('button')).toHaveCount(0);
      await button(i===2?'Finish activity':/Next step/).click();
    }
    await expect(page.getByRole('heading',{name:'Look what you learned!'})).toBeVisible();
  });
}

test('classroom keeps the frog at the start until reveal',async({page})=>{
  await page.goto('/?junior=1');
  for(const name of [/^Classroom$/,/^Maths World$/,/Tenths across one/])await page.getByRole('button',{name}).click();
  const board=page.getByRole('region',{name:'Frog number line'});
  await expect(board.getByRole('img')).toHaveAccessibleName(/^Frog on 0\.8\./);
  await expect(board.locator('button,output,.jr-hop-arc')).toHaveCount(0);
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(board.getByRole('img')).toHaveAccessibleName(/^Frog on 1\.1\./);
  await expect(board.locator('.jr-hop-arc')).toHaveCount(3);
});
