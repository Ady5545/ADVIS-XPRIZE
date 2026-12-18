import { expect, test } from '@playwright/test';
import { SENTENCE_LESSONS } from '../src/junior/sentences.mts';

test.use({viewport:{width:320,height:800},reducedMotion:'reduce'});

for(const lesson of SENTENCE_LESSONS){
  test('puzzle tiles and feedback in '+lesson.title,async({page})=>{
    await page.goto('/?junior=1');
    const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:true});
    await button('Story World').click();
    await button('Class '+lesson.grade).click();
    await button(new RegExp(lesson.title.replace('?','\\?'))).click();
    const board=page.getByRole('region',{name:'Sentence puzzle'});
    const tiles=board.locator('.jr-tiles button');
    const answers=page.getByRole('group',{name:'Answer choices'});
    for(const [i,step] of lesson.steps.entries()){
      if(step.visual.kind!=='sentence')throw Error('Missing sentence');
      const {parts,order}=step.visual;
      await expect(tiles).toHaveText(order.map(id=>parts[id]));
      if(i===0){
        for(const tile of await tiles.all())await tile.press('Enter');
        await expect(board.getByRole('status')).toContainText('Try another order');
        await tiles.first().click();
        await expect(tiles.first()).toHaveAttribute('aria-pressed','false');
        await button('Clear sentence').click();
      }
      for(const id of parts.keys())await tiles.nth(order.indexOf(id)).click();
      await expect(board.getByRole('status')).toContainText('It fits!');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await answers.getByRole('button',{name:step.choices[step.correct],exact:true}).click();
      await expect(board).toHaveText(parts.join(' '));
      await button(i===2?'Finish activity':/Next step/).click();
    }
    await expect(page.getByRole('heading',{name:'Look what you learned!'})).toBeVisible();
  });
}
test('classroom keeps sentence tiles mixed until reveal',async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {
      text:string;
      constructor(text:string){this.text=text;}
    }});
    Object.defineProperty(window,'speechSynthesis',{value:Object.assign(new EventTarget(),{
      getVoices:()=>[{name:'Local',lang:'en-IN',localService:true}],cancel:()=>{},
      speak:({text}:SpeechSynthesisUtterance)=>{document.body.dataset.spoken=text;},
    })});
  });
  await page.goto('/?junior=1');
  await page.getByRole('button',{name:'Classroom',exact:true}).click();
  await page.getByRole('button',{name:'Story World',exact:true}).click();
  await page.getByRole('button',{name:/Who does what/}).click();
  const board=page.locator('.jr-sentence');
  await expect(board.locator('button')).toHaveCount(0);
  await expect(board.locator('.jr-tiles span')).toHaveText(['bird','flies.','A']);
  await page.getByRole('button',{name:'Read aloud'}).click();
  await expect(page.locator('body')).toHaveAttribute('data-spoken','Who flies? bird … flies. … A');
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(board).toHaveText('A bird flies.');
});
