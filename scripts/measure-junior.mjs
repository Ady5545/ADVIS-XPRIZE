import {preview} from 'vite';
import {chromium, expect} from '@playwright/test';
import fs from 'node:fs';

const base = process.argv[2] || '/';
const server = await preview({base, preview:{host:'127.0.0.1',port:0}});
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const urls = [];
  page.context().on('request', r => urls.push(new URL(r.url()).pathname));
  const all = JSON.parse(fs.readFileSync('dist/precache-manifest.json'));
  const pack = fs.existsSync('dist/junior-manifest.json') ? JSON.parse(fs.readFileSync('dist/junior-manifest.json')) : all;
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+base+'?junior=1');
  await page.evaluate(async()=>{await navigator.serviceWorker.ready});
  await expect.poll(()=>page.evaluate(async files => (await Promise.all(files.map(f=>caches.match(f)))).filter(Boolean).length,pack),
    {timeout:120000}).toBe(pack.length);
  const hits = urls.filter(u=>all.includes(u));
  console.log({requests:hits.length,unique:new Set(hits).size,fullPack:all.length,
    bytes:hits.reduce((n,u)=>n+fs.statSync('dist/'+u.slice(base.length)).size,0)});
  expect(hits.filter(u=>!pack.includes(u))).toEqual([]);
} finally {
  await browser.close();
  await server.close();
}
