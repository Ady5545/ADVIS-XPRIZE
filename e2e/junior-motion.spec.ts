import {test,expect} from '@playwright/test';
import {LESSONS} from '../src/junior/learning.mts';

test('scenery can pause and stays out of reduced motion and projection',async({page})=>{
  await page.setViewportSize({width:1280,height:720});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/?junior=1');
  const plane=page.locator('.jr-plane g');
  await expect(plane).toBeVisible();
  await page.getByRole('button',{name:'Pause animations'}).click();
  await expect(plane).toHaveCSS('animation-play-state','paused');
  await page.getByRole('button',{name:'Play animations'}).click();
  await expect(plane).toHaveCSS('animation-play-state','running');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(plane).toBeHidden();
  await expect(page.locator('.jr-motion-switch')).toBeHidden();
  await page.getByRole('button',{name:'Classroom',exact:true}).click();
  await expect(page.locator('.jr-flight,.jr-plane')).toHaveCount(0);
});

test('answer order stays stable through retry and feedback',async({page})=>{
  const lesson=LESSONS.find(l=>l.title==='Share the mangoes')!;
  const step=lesson.steps[0];
  await page.goto('/?junior=1');
  await page.getByRole('button',{name:'Maths World',exact:true}).click();
  await page.getByRole('button',{name:'Class 2',exact:true}).click();
  await page.getByRole('list',{name:'Activities'}).getByRole('button').filter({hasText:lesson.title}).first().click();
  const choices=page.locator('.jr-answers button');
  await expect(choices).toHaveCount(step.choices.length);
  const initial=await choices.allTextContents();
  expect([...initial].sort()).toEqual([...step.choices].sort());
  const pick=(i:number)=>page.getByRole('group',{name:'Answer choices'}).getByRole('button',{name:step.choices[i],exact:true}).click();
  await pick((step.correct+1)%initial.length);
  await expect(choices).toHaveText(initial);
  await pick(step.correct);
  await expect(choices).toHaveText(initial);
  await expect(page.locator('.jr-answers .jr-correct')).toHaveText(step.choices[step.correct]);
});
