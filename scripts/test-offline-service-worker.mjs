import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { resolve } from 'node:path';

const source = await readFile(resolve('public/advis-learning-sw.js'), 'utf8');
const listeners = new Map();
const stored = new Map();
const scope = 'https://advis.test/';
const basicResponse = (body, init) => {
  const response = new Response(body, init);
  Object.defineProperty(response, 'type', { value: 'basic' });
  return response;
};

class MockCache {
  async put(request, response) {
    const key = typeof request === 'string' ? request : request.url;
    stored.set(key, response.clone());
  }
  async match(request) {
    const key = typeof request === 'string' ? request : request.url;
    const response = stored.get(key);
    return response?.clone();
  }
  async keys() {
    return [...stored.keys()].map((url) => new Request(url));
  }
  async delete(request) {
    const key = typeof request === 'string' ? request : request.url;
    return stored.delete(key);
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

let online = true;
const calls = [];
const dashboardModels = ['/models/solar/technology-orb.glb', '/models/solar/moons/robot-templates.glb'];
async function fetchMock(input) {
  const url = new URL(typeof input === 'string' ? input : input.url, scope);
  calls.push(url.href);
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
  clients: { claim: async () => undefined },
  addEventListener(name, handler) { listeners.set(name, handler); },
  skipWaiting: async () => undefined,
};

vm.runInNewContext(source, {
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

const shellCache = cacheInstances.get('advis-learning-shell-v5');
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
