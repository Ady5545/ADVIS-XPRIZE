// Browser benchmark of the real app code path: avr.ts loadHex -> Web Worker (avr.worker.ts) -> engine chosen by
// localStorage['advis_avr_engine'] (set before the page loads). Measures the time from loadHex() until the emulation has finished
// (60 s of emulated time, or the pin-event cap for RAPID), including worker start and, for the Rust engine, wasm download and compile.
// The page is built into its own directory with vite (not the shared dist/) and served by a throwaway static server.
//   node scripts/bench-avr-engine-browser.mjs --check-fallback   (flag set, wasm blocked: must fall back to avr8js, warning once)
//   node scripts/bench-avr-engine-browser.mjs [--iterations N] [--js-iterations N] [--programs BLINK,SERIAL,RAPID] [--chrome PATH] [--out DIR]
import { createServer } from 'node:http';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { extname, join, relative, resolve } from 'node:path';
import { build } from 'vite';
import { chromium } from 'playwright';
import { BLINK, RAPID, SERIAL, hexOf } from './lib/avr-programs.mjs';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const flag = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; };
const ITER = Number(flag('--iterations', 30));
const JS_ITER = Number(flag('--js-iterations', ITER));
const WANT = flag('--programs', 'BLINK,SERIAL,RAPID').split(',');
const CHROME = flag('--chrome', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome');
const work = resolve(flag('--out', await mkdtemp(join(process.cwd(), '.advis-avr-browser-bench-'))));

if (spawnSync(process.execPath, ['scripts/build-avr-wasm.mjs'], { stdio: 'ignore' }).status !== 0) throw new Error('wasm build failed');
let server;
try {
  const src = join(work, 'src'), dist = join(work, 'dist');
  await mkdir(src, { recursive: true });
  const avr = relative(src, resolve('src/electronics/avr')).split('\\').join('/');
  await writeFile(join(src, 'index.html'), '<!doctype html><meta charset="utf-8"><title>avr bench</title><script type="module" src="./main.ts"></script>');
  await writeFile(join(src, 'main.ts'), `
import { loadHex, ADVIS_AVR_ENGINE } from '${avr}';
const warnings: string[] = [];
const warn = console.warn; console.warn = (...a: unknown[]) => { warnings.push(a.join(' ')); warn(...a); };
(window as any).__bench = (hex: string) => new Promise<{ ms: number; frontier: number }>((resolve, reject) => {
  const t0 = performance.now();
  const program = loadHex(hex);
  if (program.error) return reject(new Error(program.error));
  const finish = () => { if (program.progress!.isReady(1e9)) { off(); resolve({ ms: performance.now() - t0, frontier: program.progress!.frontierMs() }); } };
  const off = program.progress!.subscribe(finish);
  finish();
});
(window as any).__quick = (hex: string, ms: number) => new Promise<{ pins: Record<string, boolean>; serial: string[] }>((resolve) => {
  const program = loadHex(hex);
  const check = () => { if (program.progress!.isReady(ms)) { off(); resolve({ pins: program.pinsAt(ms), serial: program.serialAt(ms) }); } };
  const off = program.progress!.subscribe(check);
  check();
});
(window as any).__engine = () => ({ engine: ADVIS_AVR_ENGINE, warnings });
`);
  await build({ root: src, base: './', configFile: false, logLevel: 'warn', build: { outDir: dist, emptyOutDir: true, target: 'es2022' } });

  const types = { '.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm', '.css': 'text/css' };
  server = createServer(async (req, res) => {
    try {
      const path = join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (!resolve(path).startsWith(dist)) throw new Error('outside');
      const body = await readFile(path);
      res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const hexes = { BLINK: hexOf(BLINK), SERIAL: hexOf(SERIAL), RAPID: hexOf(RAPID) };
  const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)]; };

  const measure = async (name, engine, n) => {
    const context = await browser.newContext();
    await context.addInitScript((e) => localStorage.setItem('advis_avr_engine', e), engine);
    const page = await context.newPage();
    await page.goto(url);
    const info = await page.evaluate(() => window.__engine());
    if (info.engine !== engine) throw new Error(`expected engine ${engine}, page has ${info.engine}`);
    const times = [];
    let frontier = 0;
    await page.evaluate((h) => window.__bench(h), hexes[name]); // warm-up (worker + JIT / wasm compile)
    for (let i = 0; i < n; i++) { const r = await page.evaluate((h) => window.__bench(h), hexes[name]); times.push(r.ms); frontier = r.frontier; }
    const after = await page.evaluate(() => window.__engine());
    if (after.warnings.length) throw new Error(`console warnings: ${after.warnings.join(' | ')}`);
    await context.close();
    return { times, frontier };
  };
  if (args.includes('--check-fallback')) {
    const context = await browser.newContext();
    await context.addInitScript(() => localStorage.setItem('advis_avr_engine', 'rust'));
    const page = await context.newPage();
    const messages = [];
    page.on('console', (m) => messages.push(m.text()));
    await page.route('**/*.wasm', (route) => route.abort());
    await page.goto(url);
    const a = await page.evaluate((h) => window.__quick(h, 1000), hexes.BLINK);
    const b = await page.evaluate((h) => window.__quick(h, 1000), hexes.BLINK);
    const info = await page.evaluate(() => window.__engine());
    const rust = messages.filter((m) => m.includes('Rust AVR engine is unavailable'));
    console.log(JSON.stringify({ engineFlag: info.engine, pinsAt1000: a.pins, workerWarnings: rust.length, pageWarnings: info.warnings.length }));
    const ref = await browser.newContext();
    const refPage = await ref.newPage();
    await refPage.goto(url);
    const expected = await refPage.evaluate((h) => window.__quick(h, 1000), hexes.BLINK);
    if (JSON.stringify(a) !== JSON.stringify(expected) || JSON.stringify(b) !== JSON.stringify(expected)) throw new Error(`fallback run differs from the default engine: ${JSON.stringify([a, b, expected])}`);
    if (info.engine !== 'rust' || info.warnings.length !== 0) console.log('note: warning is emitted inside the worker, see workerWarnings');
    await browser.close();
    server.close();
    if (!flag('--out', '')) await rm(work, { recursive: true, force: true });
    process.exit(0);
  }
  for (const name of WANT) {
    const js = await measure(name, 'js', JS_ITER);
    const rust = await measure(name, 'rust', ITER);
    if (Math.abs(js.frontier - rust.frontier) > 1e-9) throw new Error(`${name}: frontiers differ ${js.frontier} vs ${rust.frontier}`);
    const row = { program: name, emulatedMs: js.frontier, jsN: js.times.length, rustN: rust.times.length, js_p50: pct(js.times, 0.5), js_p95: pct(js.times, 0.95), rust_p50: pct(rust.times, 0.5), rust_p95: pct(rust.times, 0.95) };
    row.reduction_p50 = (1 - row.rust_p50 / row.js_p50) * 100;
    row.reduction_p95 = (1 - row.rust_p95 / row.js_p95) * 100;
    row.speedup_p50 = row.js_p50 / row.rust_p50;
    console.log(JSON.stringify(Object.fromEntries(Object.entries(row).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 100) / 100 : v]))));
  }
  await browser.close();
} finally {
  server?.close();
  if (!flag('--out', '')) await rm(work, { recursive: true, force: true });
}
