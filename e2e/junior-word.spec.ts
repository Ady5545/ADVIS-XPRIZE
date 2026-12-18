import { expect, test } from '@playwright/test';
import { WORD_LESSONS } from '../src/junior/wordLab.mts';

test.use({viewport:{width:320,height:800},reducedMotion:'reduce'});

for(const lesson of WORD_LESSONS){
  test(lesson.title+' lets children swap and clear word parts',async({page})=>{
    const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:true});
    await page.goto('/?junior=1');
    await button('Story World').click();
    await button('Class '+lesson.grade).click();
    await page.getByRole('button',{name:lesson.title}).click();
    const board=page.getByRole('region',{name:'Word builder'});
    const tiles=board.locator('.jr-word-tiles button');
    const word=board.locator('strong');
    for(const [index,step] of lesson.steps.entries()){
      if(step.visual.kind!=='word')throw Error('Missing word tiles');
      const {left,right,tiles:parts}=step.visual;
      const other=(step.correct+1)%3;
      await expect(word).toHaveText(left+'?'+right);
      await expect(tiles).toHaveCount(3);
      expect(await tiles.evaluateAll(items=>items.every(el=>el.getBoundingClientRect().height>=48 && el.getBoundingClientRect().width>=48))).toBe(true);
      await tiles.nth(other).press('Enter');
      await expect(word).toHaveText(step.choices[other]);
      await expect(board.getByRole('status')).toContainText(parts[other][1]);
      await tiles.nth(other).press('Space');
      await expect(word).toHaveText(left+'?'+right);
      await tiles.nth(other).click();
      await tiles.nth(step.correct).click();
      await expect(word).toHaveText(step.choices[step.correct]);
      await expect(board.getByRole('status')).toContainText(parts[step.correct][1]);
      expect(await page.getByTestId('junior-root').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
      await page.getByRole('group',{name:'Answer choices'}).getByRole('button',{name:step.choices[step.correct],exact:true}).click();
      await expect(tiles).toHaveCount(0);
      await button(index===2?'Finish activity':/Next step/).click();
    }
    await expect(page.getByRole('heading',{name:'Look what you learned!'})).toBeVisible();
  });
}

test('hearing a word requires a local voice and a deliberate tap',async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(window,'speechSynthesis',{value:Object.assign(new EventTarget(),{
      getVoices:()=>[{name:'Local',lang:'en-IN',localService:true}],cancel:()=>{},
      speak:({text}:SpeechSynthesisUtterance)=>{document.body.dataset.spoken=text;},
    })});
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {constructor(public text:string){}}});
  });
  await page.goto('/?junior=1');
  for(const name of [/^Story World$/, /First letter magic/]) await page.getByRole('button',{name}).click();
  const board=page.getByRole('region',{name:'Word builder'});
  await board.getByRole('button',{name:'b',exact:true}).click();
  await expect(page.locator('body')).not.toHaveAttribute('data-spoken');
  await board.getByRole('button',{name:'Hear word'}).click();
  await expect(page.locator('body')).toHaveAttribute('data-spoken','bun');
});

test('classroom hides the complete word and definition until reveal',async({page})=>{
  await page.goto('/?junior=1');
  for(const name of [/^Classroom$/,/^Story World$/,/First letter magic/])await page.getByRole('button',{name}).click();
  const board=page.getByRole('region',{name:'Word builder'});
  await expect(board.locator('button,span')).toHaveCount(0);
  await expect(board.locator('strong')).toHaveText('?un');
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(board.locator('strong')).toHaveText('sun');
  await expect(board.getByRole('status')).toContainText('It shines in the sky.');
});
