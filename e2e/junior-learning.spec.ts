import { test, expect } from '@playwright/test';

test('Junior direct entry has no adult sensors, preserves light theme and works at narrow width',async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.addInitScript(()=>{
    (window as any).__juniorMediaCalls=0;
    localStorage.setItem('advis_wake_word_enabled','true');
    if(navigator.mediaDevices) Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:()=>{(window as any).__juniorMediaCalls++;return Promise.reject(new Error('Unexpected media request'));}});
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
});
test('count activity gives feedback, saves and resumes without claiming mastery',async({page})=>{
  await page.goto('/?junior=1');
  await page.getByRole('button',{name:/Maths World/}).click();
  await page.getByRole('button',{name:/Count with me/}).click();
  await page.getByRole('button',{name:'2',exact:true}).click();
  await expect(page.getByText('Try another answer.')).toBeVisible();
  await page.getByRole('button',{name:'3',exact:true}).click();
  await expect(page.getByText('Great work!')).toBeVisible();
  await page.getByRole('button',{name:/Next step/}).click();
  await page.reload();
  await page.getByRole('button',{name:/Maths World/}).click();
  await page.getByRole('button',{name:/Count with me/}).click();
  await expect(page.getByText('Try together · 2/3')).toBeVisible();
  await page.getByRole('button',{name:'5',exact:true}).click();
  await page.getByRole('button',{name:/Next step/}).click();
  await page.getByRole('button',{name:'7',exact:true}).click();
  await page.getByRole('button',{name:'Finish activity'}).click();
  await expect(page.getByRole('heading',{name:'Look what you learned!'})).toBeVisible();
  await page.getByRole('button',{name:'Junior home'}).click();
  await expect(page.getByText('1 of 10 activities practised')).toBeVisible();
  page.once('dialog',dialog=>dialog.accept());
  await page.getByRole('button',{name:'Clear local progress'}).click();
  await expect(page.getByText('0 of 10 activities practised')).toBeVisible();
});
test('teacher-led comparison reveals pairs and does not save child records',async({page})=>{
  await page.goto('/?junior=1');
  await page.getByRole('button',{name:'Classroom',exact:true}).click();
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
  expect(await page.evaluate(()=>localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
});
test('adult navigation enters Junior and exits to existing ADVIS',async({page})=>{
  await page.setViewportSize({width:1366,height:768});
  await page.goto('/');
  page.once('dialog',dialog=>dialog.accept());
  await page.getByRole('navigation',{name:'Workspace navigation'}).getByRole('button',{name:'ADVIS Junior'}).click();
  await expect(page.getByRole('heading',{name:/little discoveries/i})).toBeVisible();
  await page.getByRole('button',{name:/Exit to ADVIS/}).click();
  await expect(page.getByRole('textbox',{name:'Ask ADVIS'})).toBeVisible();
});
test('mobile More menu exposes Junior',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await page.getByRole('button',{name:'More destinations'}).click();
  page.once('dialog',dialog=>dialog.accept());
  await page.getByRole('button',{name:'ADVIS Junior'}).click();
  await expect(page.getByRole('heading',{name:/little discoveries/i})).toBeVisible();
});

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
