import {worldTitle} from '../src/junior/worlds.mts';
import {expect,test,type Page} from '@playwright/test';
import {LESSONS,STORAGE_KEY} from '../src/junior/learning.mts';

const activity=(id:string)=>LESSONS.find(l=>l.id===id)!;
const next=(page:Page)=>page.getByRole('button',{name:'Next activity',exact:true});
const progress=(page:Page)=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)??'{}'),STORAGE_KEY);

async function enter(page:Page,filtered=true){
  await page.goto('/?junior=1');
  await page.getByRole('button',{name:/Story World/}).click();
  if(filtered)await page.getByRole('button',{name:'Class 3',exact:true}).click();
  await page.getByRole('button',{name:/The thirsty garden/}).click();
}

test('solo switches directly within class, resumes a saved step and keeps the filter',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.addInitScript(key=>localStorage.setItem(key,JSON.stringify({'sentence-3':{version:1,next:1,complete:false}})),STORAGE_KEY);
  await enter(page);
  await expect(next(page)).toHaveAccessibleDescription('Time detectives');
  await next(page).press('Enter');
  const step=activity('sentence-3').steps[1];
  await expect(page.getByRole('heading',{name:step.prompt})).toBeFocused();
  expect((await progress(page))['thirsty-garden']).toBeUndefined();
  await page.getByRole('group',{name:'Answer choices'}).getByRole('button',{name:step.choices[step.correct],exact:true}).click();
  await next(page).click();
  expect((await progress(page))['sentence-3'].next).toBe(2);
  await expect(page.getByRole('heading',{name:activity('clues-3').steps[0].prompt})).toBeFocused();
  await page.getByRole('button',{name:/Story World/}).click();
  await expect(page.getByRole('button',{name:'Class 3',exact:true})).toHaveAttribute('aria-pressed','true');
});

for(const recap of [true,false])test('All keeps the same class and records completion via '+(recap?'finish card':'direct switch'),async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await enter(page,false);
  for(const [i,step] of activity('thirsty-garden').steps.entries()){
    await page.getByRole('group',{name:'Answer choices'}).getByRole('button',{name:step.choices[step.correct],exact:true}).click();
    if(i<2)await page.getByRole('button',{name:/Next step/}).click();
  }
  if(recap){
    await page.getByRole('button',{name:'Finish activity'}).click();
    await expect(next(page)).toContainText('Time detectives');
    await expect(page.getByRole('button',{name:'Play again'})).toBeVisible();
    await expect(page.getByRole('button',{name:'Choose another activity'})).toBeVisible();
  }
  await next(page).click();
  await expect(page.getByRole('heading',{name:activity('sentence-3').steps[0].prompt})).toBeFocused();
  expect((await progress(page))['thirsty-garden'].complete).toBe(true);
  expect(await page.getByTestId('junior-root').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
});

test('classroom next activity starts concealed and ignores solo progress',async({page})=>{
  await page.setViewportSize({width:1280,height:720});
  const saved={compare:{version:1,next:2,complete:false}};
  await page.addInitScript(({key,data})=>localStorage.setItem(key,JSON.stringify(data)),{key:STORAGE_KEY,data:saved});
  await page.goto('/?junior=1');
  await page.getByRole('button',{name:'Classroom',exact:true}).click();
  await page.getByRole('button',{name:/Maths World/}).click();
  await page.getByRole('button',{name:/Count with me/}).click();
  for(let i=0;i<3;i++){
    await expect(next(page)).toHaveCount(0);
    await page.getByRole('button',{name:'Reveal answer'}).click();
    await page.getByRole('button',{name:i===2?'Finish activity':/Next step/}).click();
  }
  await next(page).press('Enter');
  await expect(page.getByRole('heading',{name:activity('compare').steps[0].prompt})).toBeFocused();
  await expect(page.getByRole('button',{name:'Reveal answer'})).toBeVisible();
  await expect(page.locator('.jr-correct-label')).toHaveCount(0);
  expect(await progress(page)).toEqual(saved);
});

test('at the end, solo offers earlier unfinished work only and never the same lesson',async({page})=>{
  const lessons=LESSONS.filter(l=>l.world==='maths'&&l.grade===1);
  const last=lessons[lessons.length-1];
  await page.goto('/?junior=1');
  const enterLast=async()=>{
    await page.getByRole('button',{name:/Maths World/}).click();
    await page.getByRole('button',{name:last.title}).click();
  };
  await enterLast();
  await expect(next(page)).toHaveAccessibleDescription(lessons[0].title);
  const saved=Object.fromEntries(lessons.slice(0,-1).map(l=>[l.id,{version:l.version,next:2,complete:true}]));
  await page.evaluate(({key,data})=>localStorage.setItem(key,JSON.stringify(data)),{key:STORAGE_KEY,data:saved});
  await page.reload();
  await enterLast();
  await expect(page.getByRole('heading',{name:last.steps[0].prompt})).toBeVisible();
  await expect(next(page)).toHaveCount(0);
});

for(const links of [
  [['pegs','bus'],['dictionary','edits'],['cycles','rivers'],['signals','cranes'],['framing','dance']],
  [['bus','cookies'],['edits','kitten'],['rivers','moon'],['cranes','mazes'],['dance','bouquets']],
  [['cookies','dials'],['kitten','spelling'],['moon','seeds'],['mazes','bridges'],['bouquets','kites']],
  [['dials','pyramids'],['spelling','meaning'],['seeds','pond'],['bridges','wheels'],['kites','glass']],
])for(const [i,[from,to]] of links.entries()){
  const prior=activity(from+'-'+(i+1)),dest=activity(to+'-'+(i+1));
  test('Next activity opens '+dest.title+' without skipping progress',async({page})=>{
    await page.goto('/?junior=1');
    await page.getByRole('button',{name:worldTitle(prior.world),exact:true}).click();
    await page.getByRole('button',{name:prior.title}).click();
    await expect(next(page)).toHaveAccessibleDescription(dest.title);
    await next(page).click();
    await expect(page.locator('.jr-'+to)).toBeVisible();
    expect(await progress(page)).toEqual({});
  });
}
