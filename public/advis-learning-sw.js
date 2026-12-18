/* A.D.V.I.S. learning-shell cache: no telemetry, account data, or API responses are stored. */
'use strict';

// The production build embeds the exact dependency lists. No client-provided URLs.
const packs = /* PACKS */ null;
const scope = self.registration.scope;
const prefix = 'advis-pack:' + new URL(scope).pathname + ':';
const buildPrefix = prefix + (packs?.build || 'dev') + ':';
const CACHE_NAME = buildPrefix + 'runtime';
const ASSET_CACHE_NAME = buildPrefix + 'models';
const pending = new Map();
const MAX_CACHED_ASSETS = 300;
const MAX_3D_ASSETS = 40;
const NO_CACHE_PATHS = [
  /\/api\//i,
  /\/health\/?$/i,
  /\.(?:mp4|webm|mp3|wav|ogg)$/i,
];

function isShellAsset(url) {
  if (NO_CACHE_PATHS.some((pattern) => pattern.test(url.pathname))) return false;
  return /\.(?:js|mjs|css|html|json|svg|png|jpe?g|webp|ico|woff2?|ttf|wasm|data|binarypb|tflite|gz)$/i.test(url.pathname);
}

function isStaticModelAsset(url) {
  if (NO_CACHE_PATHS.some((pattern) => pattern.test(url.pathname))) return false;
  return /\.(?:glb|gltf|step|stp|brep|brp)$/i.test(url.pathname);
}

async function trimCache(cache, maxEntries = MAX_CACHED_ASSETS) {
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.length - maxEntries;
  await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)));
}

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

function warm(mode) {
  if (pending.has(mode)) return pending.get(mode);
  const task = (async () => {
    if (mode === 'workstation') await warm('junior');
    const cache = await caches.open(buildPrefix + mode);
    const urls = packs[mode];
    // Commit the navigation response last. Interrupted builds can resume on the next visit.
    for (let i = 0; i < urls.length; i += 4) {
      await Promise.all(urls.slice(i, i+4).map(async path => {
        const url = new URL(path, scope);
        if (!url.href.startsWith(scope) || !(isShellAsset(url) || isStaticModelAsset(url))) throw Error('Invalid pack asset');
        if (await cache.match(url.href)) return;
        const res = await fetch(url.href);
        if (!res.ok || res.type !== 'basic' || res.headers.get('content-type')?.includes('text/html')) throw Error('Missing asset');
        await cache.put(url.href, res);
      }));
    }
    if (!await cache.match(scope)) {
      const shell = mode === 'workstation'
        ? await (await caches.open(buildPrefix + 'junior')).match(scope)
        : await fetch(scope, {cache:'reload'});
      if (!shell?.ok) throw Error('Missing shell');
      await cache.put(scope, shell);
    }
    // Keep the preceding working generation and never evict a pack needed
    // by an older tab. A Workstation generation depends on its Junior assets.
    if ((await self.clients.matchAll()).length <= 1) {
      const names = (await caches.keys()).filter(name => name.startsWith(prefix));
      const keep = new Set([buildPrefix]);
      for (const pack of ['junior','workstation']) {
        for (const name of [...names].reverse()) {
          if (name.startsWith(buildPrefix) || !name.endsWith(':'+pack)) continue;
          if (await (await caches.open(name)).match(scope)) {
            keep.add(name.slice(0,-pack.length));
            break;
          }
        }
      }
      await Promise.all(names.filter(name=>![...keep].some(key=>name.startsWith(key))).map(name=>caches.delete(name)));
    }
  })().finally(() => pending.delete(mode));
  pending.set(mode, task);
  return task;
}

self.addEventListener('message', event => {
  const { type, mode } = event.data || {};
  if (!packs || type !== 'advis:warm' || !['junior','workstation'].includes(mode)) return;
  event.waitUntil(warm(mode).then(
    () => event.ports?.[0]?.postMessage(true),
    () => event.ports?.[0]?.postMessage(false)
  ));
});

// A previous tab may still request hashed chunks from an older build.
// Only look up exact URLs in our own scope or the two pre-split legacy caches.
async function saved(url, mode) {
  const names = (await caches.keys()).reverse();
  const current = buildPrefix + (mode || (packs?.junior.includes(new URL(url).pathname) ? 'junior' : 'workstation'));
  const candidates = [current, ...names.filter(name => name.startsWith(prefix)
    && (!mode || name.endsWith(':'+mode))), 'advis-learning-shell-v4', 'advis-static-assets-v1'];
  for (const name of new Set(candidates)) {
    if (!names.includes(name)) continue;
    const response = await (await caches.open(name)).match(url);
    if (response) return response;
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (NO_CACHE_PATHS.some((pattern) => pattern.test(url.pathname))) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch {
        return (await saved(scope, url.searchParams.get('junior') === '1' ? 'junior' : 'workstation')) ||
          new Response(
            '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>A.D.V.I.S. offline</title><main style="font:16px system-ui;max-width:40rem;margin:10vh auto;padding:1rem"><h1>A.D.V.I.S. is offline</h1><p>The cached application shell may still load. AI answers and uncached assets need a network connection. Reconnect and reload to restore all features.</p></main></html>',
            { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
          );
      }
    })());
    return;
  }

  if (isStaticModelAsset(url)) {
    event.respondWith((async () => {
      const cache = await caches.open(ASSET_CACHE_NAME);
      const cached = await saved(url.href) || await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok && response.type === 'basic') {
          try {
            await cache.put(request, response.clone());
            await trimCache(cache, MAX_3D_ASSETS);
          } catch {
            // Quota failures do not block returning the fetched model.
          }
        }
        return response;
      } catch {
        return new Response('3D model asset unavailable offline.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  if (!isShellAsset(url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    // The precache fetch has no Origin header. A module request may carry one,
    // so Vary: Origin can miss an already-cached, content-hashed build asset.
    const buildPath = new URL('assets/', self.registration.scope).pathname;
    const hashedBundle = url.pathname.startsWith(buildPath)
      && /-[a-zA-Z0-9_-]{8,}\.(?:js|css)$/.test(url.pathname);
    const cached = await cache.match(request) || await saved(url.href);
    if (cached && hashedBundle) return cached;
    const network = fetch(request).then(async (response) => {
      if (response.ok && response.type === 'basic') {
        try {
          await cache.put(request, response.clone());
          await trimCache(cache, MAX_CACHED_ASSETS);
        } catch {
          // Quota/storage failures do not prevent the network response.
        }
      }
      return response;
    }).catch(() => null);
    if (cached) {
      // Refresh in the background, but prefer the cached shell asset offline.
      void network;
      return cached;
    }
    const response = await network;
    return response || new Response('This learning asset is not cached. Reconnect and retry.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  })());
});
