import { access, readFile } from 'node:fs/promises';
import { worldTitle } from '../src/junior/worlds.mts';
import { LESSONS } from '../src/junior/learning.mts';
import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';

const base = process.argv[2];
assert.ok(base === '/' || base === '/ADVIS-NCSC/');
// A missing entry prevents the worker from committing the entire Junior pack.
const manifest = JSON.parse(await readFile('dist/junior-manifest.json', 'utf8'));
for (const url of manifest) {
  assert.ok(url.startsWith(base), 'Unexpected Junior asset base: '+url);
  await access('dist/'+url.slice(base.length));
}
const server = await preview({ base, preview: { host: '127.0.0.1', port: 0 } });
let browser;
try {
  const { port } = server.httpServer.address();
  const url = new URL(base + '?junior=1', 'http://127.0.0.1:' + port);
  browser = await chromium.launch();
  const context = await browser.newContext();
  context.setDefaultTimeout(30_000);
  const page = await context.newPage();
  const requests = [];
  context.on('request', request => requests.push(new URL(request.url()).pathname));
  await page.goto(url.href);
  await expect(page.getByRole('heading', {name:/Little discoveries/i})).toBeVisible();
  await expect.poll(() => page.evaluate(async () => {
    if (navigator.serviceWorker.controller?.state !== 'activated') return false;
    const urls = performance.getEntriesByType('resource').map(entry => entry.name)
      .filter(name => /\.(js|css)$/.test(new URL(name).pathname));
    return urls.length > 0 && (await Promise.all(urls.map(url => caches.match(url)))).every(Boolean);
  }), {timeout:120_000}).toBe(true);
  const ready = await page.evaluate(async () => {
    const {port1,port2} = new MessageChannel();
    const result = new Promise(resolve => { port1.onmessage = event => resolve(event.data); });
    navigator.serviceWorker.controller.postMessage({type:'advis:warm',mode:'junior'}, [port2]);
    return result;
  });
  assert.equal(ready,true);
  assert.deepEqual(requests.filter(path=>/\/(?:ocr|models|mediapipe)\/|\.wasm$|(?:AdultAppEntry|three-vendor|occt-wasm)-/i.test(path)),[]);
  const registration = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  assert.equal(registration, url.origin + base);
  await context.setOffline(true);
  await page.reload();
  const openCount = async () => {
    await page.getByRole('button',{name:/Maths World/}).click();
    await page.getByRole('button',{name:/Count with me/}).click();
  };
  await openCount();
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'Count next star'}).click();
  await page.getByRole('button',{name:'Next step'}).click();
  await page.reload();
  await openCount();
  await expect(page.getByText('Try together · 2/3')).toBeVisible();
  await page.getByRole('button',{name:'5',exact:true}).click();
  await page.getByRole('button',{name:'Next step'}).click();
  await page.getByRole('button',{name:'7',exact:true}).click();
  await page.getByRole('button',{name:'Finish activity'}).click();
  await expect(page.getByRole('heading',{name:'Look what you learned!'})).toBeVisible();
  await page.getByRole('button',{name:'Next activity',exact:true}).click();
  await expect(page.getByRole('heading',{name:LESSONS.find(l=>l.id==='compare').steps[0].prompt})).toBeVisible();
  await page.getByRole('button',{name:'Junior home'}).click();
  await page.getByRole('button',{name:'Maths World',exact:true}).click();
  await page.getByRole('button',{name:/Pizza party/}).click();
  await page.getByRole('button',{name:'Give 1 to friend 1'}).click();
  await expect(page.getByRole('button',{name:'Undo',exact:true})).toBeEnabled();
  await page.getByRole('button',{name:'Show me',exact:true}).click();
  await page.getByRole('button',{name:/Next step/}).click();
  await page.reload();
  await page.getByRole('button',{name:/Continue Pizza party/}).click();
  await expect(page.getByText(/Try together · 2\/3/)).toBeVisible();
  await page.getByRole('button',{name:'Junior home'}).click();
  await page.getByRole('button',{name:'Science & Our World'}).click();
  await page.getByRole('button',{name:/Torch & Shadows/}).click();
  await page.getByRole('button',{name:'Right',exact:true}).click();
  await page.getByRole('button',{name:/Next step/}).click();
  await page.reload();
  await page.getByText('More activities to continue').click();
  await page.getByRole('button',{name:/Continue Torch & Shadows/}).click();
  await expect(page.getByText(/Try together · 2\/3/)).toBeVisible();
  await page.getByRole('button',{name:'Junior home'}).click();
  await page.getByRole('button',{name:'Science & Our World'}).click();
  await page.getByRole('button',{name:/Earth Day & Night/}).click();
  await page.getByRole('button',{name:'Explore in 3D'}).click();
  await expect(page.locator('.jr-earth-canvas')).toBeVisible();
  await page.getByRole('button',{name:/Turn one quarter/}).click();
  await page.getByRole('button',{name:'Back to 2D'}).click();
  await expect(page.locator('.jr-science svg')).toHaveAccessibleName('Sunset');
  for (const id of ['plant-parts','body','land-water','machines','sentence-1','measure-3','habitat-5','invent-2','creative-4','weather-5','robot-3','rhythm-2','clues-5','blocks-2','flipbook-4','word-1','place-3','maps-4','charts-3','pipes-5','scenes-2','hops-4','magnets-5','comics-1','shelf-5','balance-4','weave-3','light-4','trains-5','pixels-1','melody-3','calendar-5','float-4','endings-2','plots-4','picnic-1','ramps-3','tiles-2','tracks-5','juice-5','poems-2','states-4','puppets-3','lifts-1','chance-5','mail-2','sorter-4','pots-1','wind-3','tickets-5','posters-4','sound-1','locks-2','prints-3','marbles-4','acting-1','materials-5','belts-2','folds-3','pegs-5','dictionary-2','cycles-1','signals-4','framing-3','bus-4','edits-1','rivers-5','cranes-3','dance-2','cookies-5','kitten-2','moon-4','mazes-3','bouquets-1','dials-5','spelling-1','seeds-3','bridges-4','kites-2','pyramids-1','meaning-5','pond-2','wheels-3','glass-4']) {
    const lesson = LESSONS.find(l => l.id === id);
    await page.getByRole('button',{name:'Junior home'}).click();
    const world=worldTitle(lesson.world);
    await page.getByRole('button',{name:world,exact:true}).click();
    await page.locator('.jr-lesson').filter({has:page.getByText(lesson.title,{exact:true})}).click();
    await expect(page.getByRole('heading',{name:lesson.steps[0].prompt})).toBeVisible();
    if(['charts','pipes','scenes','maps','hops','magnets','comics','shelf','balance','weave','light','trains','pixels','melody','calendar','float','endings','plots','picnic','ramps','tiles','tracks','juice','poems','puppets','lifts','states','chance','mail','sorter','pots','wind','tickets','posters','sound','locks','prints','marbles','acting','materials','belts','folds','pegs','dictionary','cycles','signals','framing','bus','edits','rivers','cranes','dance','cookies','kitten','moon','mazes','bouquets','dials','spelling','seeds','bridges','kites','pyramids','meaning','pond','wheels','glass'].includes(lesson.steps[0].visual.kind)){
      const board=lesson.steps[0].visual.kind==='comics'?'comic':lesson.steps[0].visual.kind;
      const control=page.locator('.jr-'+board+' button').first();
      await expect(control).toBeVisible();
      if(['calendar','endings','float','melody','plots','picnic','ramps','tiles','tracks','juice','poems','puppets','lifts','states','chance','mail','sorter','pots','wind','tickets','posters','sound','locks','prints','marbles','acting','materials','belts','folds','pegs','dictionary','cycles','signals','framing','bus','edits','rivers','cranes','dance','cookies','kitten','moon','mazes','bouquets','dials','spelling','seeds','bridges','kites','pyramids','meaning','pond','wheels','glass'].includes(board)){
        assert.ok(await control.evaluate(el=>el.offsetHeight>=48),board+' needs its offline styles');
      }
    }
    await page.getByRole('button',{name:'Show me',exact:true}).click();
    await expect(page.getByText(lesson.steps[0].explanation,{exact:true})).toBeVisible();
  }
  console.log('Passed warmed-cache offline reload, resume and completion at ' + base);
} finally {
  try { await browser?.close(); } finally { await server.close(); }
}
