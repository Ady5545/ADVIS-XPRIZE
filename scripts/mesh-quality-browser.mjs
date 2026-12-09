// Production-build browser admission evidence, not a benchmark of a Rust port.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import path from 'node:path';
import { chromium, expect } from '@playwright/test';
import { TraceMap, originalPositionFor } from '@jridgewell/trace-mapping';
import { preview } from 'vite';
import { fixtures } from './mesh-quality-fixtures.mjs';

const base = process.argv[2];
assert.ok(base === '/' || base === '/ADVIS-NCSC/', 'Pass an actual production build base');
const server = await preview({ base, preview: { host: '127.0.0.1', port: 0 } });
let browser;
try {
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
  const url = origin + base;
  const maps = new Map();
  const original = frame => {
    // Source maps are only for this local diagnostic build. Do not publish them.
    if (!frame.url.startsWith(origin + base + 'assets/')) return null;
    const filename = path.basename(new URL(frame.url).pathname);
    if (!filename.endsWith('.js')) return null;
    if (!maps.has(filename)) {
      maps.set(filename, new TraceMap(JSON.parse(readFileSync(path.join('dist', 'assets', filename + '.map'), 'utf8'))));
    }
    const result = originalPositionFor(maps.get(filename), {
      line: frame.lineNumber + 1, column: Math.max(0, frame.columnNumber),
    });
    return result.source?.replaceAll('\\', '/') ?? null;
  };

  function summarize(profile) {
    const nodes = new Map(profile.nodes.map(node => [node.id, node]));
    const parents = new Map();
    for (const node of profile.nodes) for (const child of node.children ?? []) parents.set(child, node.id);
    const samples = profile.samples ?? [];
    const deltas = profile.timeDeltas ?? [];
    assert.ok(samples.length && samples.length === deltas.length, 'Missing timed CDP samples');
    const classify = new Map();
    for (const node of profile.nodes) {
      const source = original(node.callFrame);
      classify.set(node.id, {
        mesh: Boolean(source?.endsWith('/AutonomousModelEngine/MeshQuality.ts')),
        assembly: Boolean(source?.endsWith('/AutonomousModelEngine/LocalAssemblySpec.ts')),
        mapped: Boolean(source),
      });
    }
    let sampledUs = 0, activeUs = 0, meshUs = 0, assemblyUs = 0, mappedUs = 0;
    let gcUs = 0, idleUs = 0, meshSamples = 0;
    for (let i = 0; i < samples.length; i++) {
      // Chrome's sampler occasionally reports small negative deltas (out-of-order timestamps); count them as zero.
      assert.ok(Number.isFinite(deltas[i]), 'Invalid CDP sample delta');
      const elapsed = Math.max(0, deltas[i]);
      sampledUs += elapsed;
      const leaf = nodes.get(samples[i])?.callFrame.functionName;
      if (leaf === '(idle)') { idleUs += elapsed; continue; }
      activeUs += elapsed;
      if (leaf === '(garbage collector)') gcUs += elapsed;
      let mesh = false, assembly = false, mapped = false;
      for (let id = samples[i]; id !== undefined; id = parents.get(id)) {
        const kind = classify.get(id);
        mesh ||= Boolean(kind?.mesh);
        assembly ||= Boolean(kind?.assembly);
        mapped ||= Boolean(kind?.mapped);
      }
      // Count the inspection stack as part of assembly even when minified/inlined caller
      // mapping loses the LocalAssemblySpec frame. Other assembly samples are source-mapped.
      if (mesh) { meshSamples++; meshUs += elapsed; }
      if (mesh || assembly) assemblyUs += elapsed;
      if (mapped) mappedUs += elapsed;
    }
    return {
      sampleCount: samples.length, meshSamples, sampledMs: sampledUs / 1000, activeMs: activeUs / 1000,
      idleMs: idleUs / 1000, gcMs: gcUs / 1000, mappedMs: mappedUs / 1000,
      meshInclusiveMs: meshUs / 1000, assemblyInclusiveMs: assemblyUs / 1000,
      meshShareOfActive: activeUs ? meshUs / activeUs : null,
      meshShareOfMappedAssembly: assemblyUs ? meshUs / assemblyUs : null,
    };
  }

  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  console.log(JSON.stringify({ browser: browser.version(), base, environment: 'hosted headless Chromium, source-mapped minified production build', cachePolicy: 'fresh context followed by same-document warm command; routes disable HTTP cache; service worker blocked', repeats: 3 }));
  for (const fixture of fixtures) {
    for (let repeat = 1; repeat <= 3; repeat++) {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 }, serviceWorkers: 'block', reducedMotion: 'reduce',
      });
      try {
        let remoteGeneration = 0;
        let externalRequestsBlocked = 0;
        await context.route('**/*', route => {
          const target = new URL(route.request().url());
          if (target.protocol !== 'http:' && target.protocol !== 'https:') return route.continue();
          if (target.origin !== origin) { externalRequestsBlocked++; return route.abort(); }
          if (/\/api\/(?:advis|chemistry|generate-structure)(?:\/|$)/.test(target.pathname)) {
            remoteGeneration++;
            return route.abort();
          }
          return route.continue();
        });
        const page = await context.newPage();
        page.setDefaultTimeout(30_000);
        const pageErrors = [];
        page.on('pageerror', error => pageErrors.push(error.message));
        const startupStart = performance.now();
        const response = await page.goto(url);
        assert.ok(response?.ok(), 'Production Workstation route must respond');
        const command = page.getByRole('textbox', { name: 'Ask ADVIS' });
        const send = page.getByRole('button', { name: 'Send command', exact: true });
        await expect(command).toBeVisible({ timeout: 60_000 });
        const startupToCommandMs = performance.now() - startupStart;
        const cdp = await context.newCDPSession(page);
        try {
          await cdp.send('Profiler.enable');
          await cdp.send('Profiler.setSamplingInterval', { interval: 100 });
          for (const phase of ['fresh-document', 'warm-document']) {
            const name = 'Mesh audit ' + fixture.name + ' ' + repeat + ' ' + phase;
            await command.fill('build assembly ' + JSON.stringify({ ...fixture, name }));
            await expect(send).toBeEnabled();
            const title = page.getByText(name, { exact: true }).first();
            await expect(title).toHaveCount(0);
            await cdp.send('Profiler.start');
            const start = performance.now();
            let wallMs, profile;
            try {
              await send.click();
              await expect(title).toBeVisible({ timeout: 60_000 });
              wallMs = performance.now() - start;
            } finally {
              ({ profile } = await cdp.send('Profiler.stop'));
            }
            const cpu = summarize(profile);
            const metrics = await page.evaluate(() => {
              const r = performance.getEntriesByType('resource');
              return {
                resources: r.length, transferBytes: r.reduce((n, e) => n + e.transferSize, 0),
                heapBytes: performance.memory?.usedJSHeapSize ?? null,
                webglCanvasCount: document.querySelectorAll('canvas').length,
              };
            });
            console.log(JSON.stringify({ base, fixture: fixture.name, parts: fixture.parts.length, repeat, phase,
              startupToCommandMs, clickToVisibleTitleMs: wallMs, ...cpu, ...metrics,
              blockedExternalRequests: externalRequestsBlocked, remoteGenerationRequests: remoteGeneration }));
            assert.equal(remoteGeneration, 0, 'Assembly generation must remain local');
            assert.deepEqual(pageErrors, [], 'Unexpected unhandled browser errors');
            // No inference that a title proves all rendering/GPU work completed.
          }
        } finally { await cdp.detach(); }
      } finally { await context.close(); }
    }
  }
} finally {
  try { await browser?.close(); } finally { await server.close(); }
}
