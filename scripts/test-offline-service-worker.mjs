import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { resolve } from 'node:path';

const source = await readFile(resolve('public/advis-learning-sw.js'), 'utf8');
const listeners = new Map();

const scope = 'https://advis.test/';
const basicResponse = (body, init) => {
  const response = new Response(body, init);
  Object.defineProperty(response, 'type', { value: 'basic' });
  return response;
};

class MockCache {
  stored = new Map();
  async put(request, response) {
    const key = typeof request === 'string' ? request : request.url;
    this.stored.set(key, response.clone());
  }
  async match(request) {
    const key = typeof request === 'string' ? request : request.url;
    const response = this.stored.get(key);
    return response?.clone();
  }
  async keys() {
    return [...this.stored.keys()].map((url) => new Request(url));
  }
  async delete(request) {
    const key = typeof request === 'string' ? request : request.url;
    return this.stored.delete(key);
  }
}

const cacheInstances = new Map();
const cachesMock = {
  async open(name) {
    if (!cacheInstances.has(name)) cacheInstances.set(name, new MockCache());
    return cacheInstances.get(name);
  },
  async keys() {
    return [...cacheInstances.keys()];
  },
  async delete(name) {
    return cacheInstances.delete(name);
  },
};

let online = true, interrupted = true;
const calls = [];
const dashboardModels = ['/models/solar/technology-orb.glb', '/models/solar/moons/robot-templates.glb'];
async function fetchMock(input) {
  const url = new URL(typeof input === 'string' ? input : input.url, scope);
  calls.push(url.href);
  if (interrupted && url.pathname.endsWith('lesson.js')) throw Error('interrupted');
  if (!online) throw new Error('offline');
  if (url.href === scope) return basicResponse('APP SHELL');
  if (url.pathname.endsWith('/precache-manifest.json')) {
    return basicResponse(JSON.stringify(['/assets/app.js', '/ocr/eng.traineddata.gz', '/ocr/worker.min.js', ...dashboardModels]));
  }
  return basicResponse(`ASSET ${url.pathname}`);
}

const self = {
  location: { origin: new URL(scope).origin },
  registration: { scope },
  clients: { matchAll: async () => [], claim: async () => undefined },
  addEventListener(name, handler) { listeners.set(name, handler); },
  skipWaiting: async () => undefined,
};

const packs = {build:'test',junior:['/assets/app.js','/assets/lesson.js'],workstation:['/ocr/eng.traineddata.gz','/ocr/worker.min.js',...dashboardModels]};
vm.runInNewContext(source.replace('/* PACKS */ null',JSON.stringify(packs)), {
  self,
  caches: cachesMock,
  fetch: fetchMock,
  URL,
  Request,
  Response,
  Promise,
  console,
});

async function dispatchLifecycle(name) {
  const waits = [];
  listeners.get(name)({ waitUntil(promise) { waits.push(Promise.resolve(promise)); } });
  await Promise.all(waits);
}

await dispatchLifecycle('install');
await dispatchLifecycle('activate');

async function warm(mode) {
  let wait, result;
  listeners.get('message')({data:{type:'advis:warm',mode}, ports:[{postMessage(ok){result=ok;}}],
    waitUntil(task){wait=task;}});
  await wait;
  return result;
}
assert.equal(calls.length,0);
const old = await cachesMock.open('advis-pack:/:old:junior');
await old.put(scope,basicResponse('OLD'));
const other = await cachesMock.open('advis-pack:/ADVIS-NCSC/:old:junior');
await other.put('https://advis.test/ADVIS-NCSC/',basicResponse('OTHER'));
assert.equal(await warm('junior'),false);
assert.equal(await cacheInstances.get('advis-pack:/:test:junior').match(scope),undefined);
online=false;
let previous;
listeners.get('fetch')({request:{method:'GET',mode:'navigate',url:scope+'?junior=1'},
  respondWith(task){ previous=task; }});
assert.equal(await (await previous).text(),'OLD');
interrupted=false;
online=true;
assert.equal(await warm('junior'),true);
assert.ok(!calls.some(url=>url.includes('/ocr/')));
assert.deepEqual(await Promise.all([warm('workstation'),warm('junior'),warm('workstation')]),[true,true,true]);
assert.equal(calls.filter(url=>url.endsWith('app.js')).length,1);
assert.equal(calls.filter(url=>url.endsWith('worker.min.js')).length,1);
assert.ok(await other.match('https://advis.test/ADVIS-NCSC/'));
const shellCache = cacheInstances.get('advis-pack:/:test:workstation');
assert.ok(shellCache, 'new shell cache version should activate');
assert.ok(await shellCache.match(scope), 'application shell should be cached');
assert.ok(await shellCache.match(new URL('/ocr/eng.traineddata.gz', scope).href), 'English OCR model should be precached');
assert.ok(await shellCache.match(new URL('/ocr/worker.min.js', scope).href), 'OCR worker should be precached');

online = false;
let offlineResponse;
listeners.get('fetch')({
  request: new Request(new URL('/ocr/eng.traineddata.gz', scope)),
  respondWith(promise) { offlineResponse = Promise.resolve(promise); },
});
const modelResponse = await offlineResponse;
assert.equal(await modelResponse.text(), 'ASSET /ocr/eng.traineddata.gz', 'OCR language model should remain available offline');

for (const path of dashboardModels) {
  let response;
  listeners.get('fetch')({
    request: new Request(new URL(path, scope)),
    respondWith(promise) { response = Promise.resolve(promise); },
  });
  assert.equal(await (await response).text(), 'ASSET ' + path, 'Dashboard model should be available offline');
}

let apiIntercepted = false;
listeners.get('fetch')({
  request: new Request(new URL('/api/chemistry', scope), { method: 'POST' }),
  respondWith() { apiIntercepted = true; },
});
assert.equal(apiIntercepted, false, 'API requests must never be intercepted or cached');

let mediaIntercepted = false;
listeners.get('fetch')({
  request: new Request(new URL('/recording.webm', scope)),
  respondWith() { mediaIntercepted = true; },
});
assert.equal(mediaIntercepted, false, 'large media recordings must not enter the shell cache');

let navigationResponse;
listeners.get('fetch')({
  request: { method: 'GET', mode: 'navigate', url: scope },
  respondWith(promise) { navigationResponse = Promise.resolve(promise); },
});
const fallback = await navigationResponse;
assert.equal(fallback.status, 200, 'cached application shell should be served when offline');
assert.equal(await fallback.text(), 'APP SHELL');

console.log('Offline service-worker tests passed for the shell, dashboard models, OCR, API privacy and media exclusions.');
