import { LESSONS } from '../src/junior/learning.mts';
import { test, expect } from '@playwright/test';

test('Junior direct entry has no adult sensors, preserves light theme and works at narrow width',async({page})=>{
  await page.setViewportSize({width:360,height:800});
  const apiRequests: string[] = [];
  page.on('request', request => {
    if (/\/api\//.test(new URL(request.url()).pathname)) apiRequests.push(request.url());
  });
  await page.addInitScript(()=>{
    (window as any).__juniorMediaCalls=0;
    localStorage.setItem('advis_wake_word_enabled','true');
    if(navigator.mediaDevices) Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:()=>{(window as any).__juniorMediaCalls++;return Promise.reject(new Error('Unexpected media request'));}});
    for (const method of ['getCurrentPosition', 'watchPosition']) {
      Object.defineProperty(navigator.geolocation, method, {value: () => { (window as any).__juniorMediaCalls++; }});
    }
    const recognition=function(){(window as any).__juniorMediaCalls++;};
    Object.defineProperty(window,'SpeechRecognition',{value:recognition,configurable:true});
    Object.defineProperty(window,'webkitSpeechRecognition',{value:recognition,configurable:true});
  });
  await page.goto('/?junior=1');
  await expect(page.getByRole('heading',{name:/little discoveries/i})).toBeVisible();
  await expect(page.getByRole('textbox',{name:'Ask ADVIS'})).toHaveCount(0);
  await expect(page.locator('canvas')).toHaveCount(0);
  expect(await page.evaluate(()=>(window as any).__juniorMediaCalls)).toBe(0);
  expect(await page.evaluate(()=>localStorage.getItem('advis_wake_word_enabled'))).toBe('false');
  const root=page.getByTestId('junior-root');
  expect(await root.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(255, 248, 233)');
  expect(await root.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  await page.getByRole('button',{name:/Story World/}).click();
  expect(await page.evaluate(()=>(window as any).__juniorMediaCalls)).toBe(0);
  expect(apiRequests).toEqual([]);
});
test('count activity gives feedback, saves and resumes without claiming mastery',async({page})=>{
  await page.goto('/?junior=1');
  await page.getByRole('button',{name:/Maths World/}).click();
  await page.getByRole('button',{name:/Count with me/}).click();
  await page.getByRole('button',{name:'Show total'}).click();
  await expect(page.getByRole('status').filter({hasText:'3 counted'})).toBeVisible();
  await page.getByRole('button',{name:/Next step/}).click();
  await page.reload();
  await page.getByRole('button',{name:/Maths World/}).click();
  await page.getByRole('button',{name:/Count with me/}).click();
  await expect(page.getByText('Try together · 2/3')).toBeVisible();
  await page.getByRole('button',{name:'4',exact:true}).click();
  await expect(page.getByText('Try another answer.')).toBeVisible();
  await expect(page.getByText(/Check for one you missed/)).toBeVisible();
  await page.getByRole('button',{name:'6',exact:true}).click();
  await expect(page.getByText(/Try moving your finger/)).toBeVisible();
  await page.getByRole('button',{name:'I need a hint'}).click();
  await expect(page.getByText(/Point to each object once/)).toBeVisible();
  await page.getByRole('button',{name:'Hide hint'}).click();
  await expect(page.getByText(/Point to each object once/)).toHaveCount(0);
  await page.getByRole('button',{name:'5',exact:true}).click();
  await expect(page.getByText('Great work!')).toBeVisible();
  await page.getByRole('button',{name:/Next step/}).click();
  await page.getByRole('button',{name:'7',exact:true}).click();
  await page.getByRole('button',{name:'Finish activity'}).click();
  await expect(page.getByRole('heading',{name:'Look what you learned!'})).toBeVisible();
  await expect(page.getByText(/Count the buttons on a shirt/)).toBeVisible();
  await page.getByRole('button',{name:'Junior home'}).click();
  await expect(page.getByText(1+' of '+LESSONS.length+' activities practised')).toBeVisible();
  page.once('dialog',dialog=>dialog.accept());
  await page.getByRole('button',{name:'Clear local progress'}).click();
  await expect(page.getByText(0+' of '+LESSONS.length+' activities practised')).toBeVisible();
});
test('teacher-led comparison reveals pairs and does not save child records',async({page})=>{
  await page.goto('/?junior=1');
  const saved = JSON.stringify({count:{version:1,next:1,complete:false}});
  await page.evaluate(value=>localStorage.setItem('advis.junior.progress.v1',value),saved);
  await page.reload();
  await page.getByRole('button',{name:'Classroom',exact:true}).click();
  const clearSolo = page.getByRole('button',{name:'Clear local progress'});
  await expect(clearSolo).toHaveCount(0);
  await page.getByRole('button',{name:/Maths World/}).click();
  await page.getByRole('button',{name:/Which has more/}).click();
  await expect(page.getByRole('button',{name:'Group A',exact:true})).toBeDisabled();
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(page.getByLabel('One-to-one matching')).toBeVisible();
  await page.getByRole('button',{name:/Next step/}).click();
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(page.getByText('Each object has a partner. Both groups have the same number.')).toBeVisible();
  await page.getByRole('button',{name:/Next step/}).click();
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await page.getByRole('button',{name:'Finish activity'}).click();
  await expect(page.getByRole('heading',{name:'Independent classroom check'})).toBeVisible();
  await page.getByRole('button',{name:'Junior home'}).click();
  await expect(clearSolo).toHaveCount(0);
  await page.getByRole('button',{name:'My learning',exact:true}).click();
  await expect(clearSolo).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem('advis.junior.progress.v1'))).toBe(saved);
});
test('adult navigation returns to a saved workstation lesson',async({page})=>{
  test.setTimeout(120_000);
  await page.setViewportSize({width:1366,height:768});
  await page.goto('/?mode=workstation');
  const key = 'advis-ncsc.lesson-progress.v1';
  const id = 'hydrogen-atom-probability-cloud';
  const saved = JSON.stringify({[id+'@1']:{
    lessonId:id,lessonVersion:1,currentStepIndex:1,completedStepIds:['look-at-model'],
    answersByQuestionId:{},updatedAt:'2026-12-01T00:00:00Z',
  }});
  await page.evaluate(([key,value])=>localStorage.setItem(key,value),[key,saved]);
  await page.getByRole('navigation',{name:'Workspace navigation'}).getByRole('button',{name:'ADVIS Junior'}).click();
  await page.getByRole('dialog',{name:'Enter ADVIS Junior?'}).getByRole('button',{name:'Open Junior'}).click();
  await expect(page.getByRole('heading',{name:/little discoveries/i})).toBeVisible();
  await page.getByRole('button',{name:/Exit to ADVIS/}).click();
  await expect(page.getByRole('button',{name:'Open Quark'})).toBeVisible();
  expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(saved);
  await page.getByRole('navigation',{name:'Workspace navigation'}).getByRole('button',{name:'Lessons',exact:true}).click();
  await page.getByRole('searchbox',{name:'Search lessons'}).fill('hydrogen');
  await page.getByRole('button',{name:'Continue Understanding the Hydrogen Atom'}).click();
  await expect(page.getByRole('dialog',{name:'Guided learning lesson'}).getByRole('heading',{name:'What does the cloud mean?'})).toBeVisible();
});
for (const width of [360, 390]) {
  test(`mobile Junior navigation preserves a cancelled draft at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height:844});
    await page.goto('/?mode=workstation');
    await page.getByRole('button',{name:'Open Quark'}).click();
    const draft = page.getByRole('textbox',{name:'Ask ADVIS'});
    await draft.fill('Unsent workstation question');
    await draft.press('Escape');
    const nav = page.getByRole('navigation',{name:'Mobile primary navigation'});
    await nav.getByRole('button',{name:'More destinations'}).click();
    const enter = nav.getByRole('button',{name:'ADVIS Junior'});
    const switchDialog = page.getByRole('dialog',{name:'Enter ADVIS Junior?'});
    await enter.click();
    await expect(switchDialog.getByRole('button',{name:'Stay here'})).toBeFocused();
    if (width === 360) await page.keyboard.press('Escape');
    else await switchDialog.getByRole('button',{name:'Stay here'}).click();
    await expect(switchDialog).toBeHidden();
    await expect(page.locator('.wq-panel input[type=text]')).toHaveValue('Unsent workstation question');
    await enter.click();
    await switchDialog.getByRole('button',{name:'Open Junior'}).click();
    await page.getByRole('button',{name:/Maths World/}).click();
    await expect(page.getByRole('heading',{name:'Maths World'})).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByRole('button',{name:/Exit to ADVIS/}).click();
    await expect(nav.getByRole('button',{name:'More destinations'})).toBeVisible();
  });
}

test('Junior offers a demonstration and visual subtraction',async({page})=>{
  await page.goto('/?junior=1');
  await page.getByRole('button',{name:/Maths World/}).click();
  await page.getByRole('button',{name:/Take some away/}).click();
  const mark=page.getByRole('button',{name:'Mark leaf 1',exact:true});
  await mark.click();await expect(mark).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'Show me'}).click();
  await expect(page.getByLabel('Taken away')).toHaveCount(2);
  await page.getByRole('button',{name:/Next step/}).click();
  await expect(page.getByRole('button',{name:'Mark star 1',exact:true})).toHaveAttribute('aria-pressed','false');
});

for (const hasLocalVoice of [false, true]) {
  test(`narration only offers an on-device English voice (available: ${hasLocalVoice})`, async ({page}) => {
    await page.addInitScript((local) => {
      const voices = [{name:'Remote English', lang:'en-US', localService:false}];
      if (local) voices.push({name:'Device English', lang:'en-IN', localService:true});
      const spoken: string[] = [];
      Object.assign(window, { spoken });
      Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {}});
      Object.defineProperty(window,'speechSynthesis',{value:Object.assign(new EventTarget(),{
        getVoices:()=>voices, cancel:()=>{}, speak:(utterance: SpeechSynthesisUtterance)=>spoken.push(utterance.voice!.name),
      })});
    }, hasLocalVoice);
    await page.goto('/?junior=1');
    await page.getByRole('button',{name:/Maths World/}).click();
    await page.getByRole('button',{name:/Count with me/}).click();
    const read = page.getByRole('button',{name:'Read aloud'});
    if (hasLocalVoice) await read.click();
    else await expect(read).toHaveCount(0);
    expect(await page.evaluate(()=>(window as Window & {spoken?:string[]}).spoken))
      .toEqual(hasLocalVoice ? ['Device English'] : []);
  });
}

test('Count with me Watch recreates the one-star reference and counts only on demand', async ({page},testInfo)=>{
  await page.setViewportSize({width:1586,height:992});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?junior=1');
  await page.getByRole('button',{name:/Maths World/}).click();
  await page.getByRole('button',{name:/Count with me/}).click();
  const stars = page.getByRole('group',{name:'Stars to count'});
  const status = page.getByRole('status').filter({hasText:/counted/});
  const count = page.getByRole('button',{name:'Count next star'});
  await expect(status).toHaveText('0 counted');
  await expect(stars.getByRole('img',{name:'Uncounted star',exact:true})).toHaveCount(3);
  await expect(stars.getByRole('img',{name:/\d/})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'3',exact:true})).toHaveCount(0);
  await count.focus();
  await count.press('Enter');
  await expect(status).toHaveText('1 counted');
  await expect(stars.getByRole('img',{name:'Star 1, counted',exact:true})).toHaveText('1');
  await expect(stars.getByRole('img',{name:'Uncounted star',exact:true})).toHaveCount(2);
  await testInfo.attach('count-watch-desktop-reference-state',{body:await page.screenshot(),contentType:'image/png'});
  for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    await expect(count).toBeVisible();
    expect(await page.getByTestId('junior-root').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBeTruthy();
  }
  await count.click();
  await expect(status).toHaveText('2 counted');
  await expect(stars.getByRole('img',{name:'Star 1, counted',exact:true})).toHaveText('1');
  await count.click();
  await expect(status).toContainText('3 counted');
  await expect(page.getByRole('button',{name:/Next step/})).toBeFocused();
  await page.getByRole('button',{name:/Next step/}).click();
  await expect(page.getByText('Try together · 2/3')).toBeVisible();
  await expect(page.getByRole('button',{name:'Mark mango 5',exact:true})).toBeVisible();
});
