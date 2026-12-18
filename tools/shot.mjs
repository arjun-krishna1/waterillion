#!/usr/bin/env node
// Screenshot / smoke-test harness. Serves the project root on an ephemeral port,
// opens a page in headless Chrome, optionally runs JS, saves a PNG, prints console errors.
//
//   node tools/shot.mjs --page index.html --out shots/home.png --w 390 --h 844
//        [--dpr 2] [--wait 800] [--eval "await something()"] [--evalFile steps.js]
//        [--full] [--hash play] [--clock "2026-12-17T15:00:00-05:00"]
//
// --eval / --evalFile run inside the page (async body) AFTER load + wait; a second
// --wait2 ms pause follows before the screenshot. Return value of the eval is printed as JSON.
// --clock installs a fixed Date.now()/new Date() start before page scripts run (time still advances).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith('--')) {
    const k = a.slice(2);
    const n = process.argv[i + 1];
    if (n === undefined || n.startsWith('--')) args[k] = true; else { args[k] = n; i++; }
  }
}
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('404'); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({
  viewport: { width: +(args.w || 390), height: +(args.h || 844) },
  deviceScaleFactor: +(args.dpr || 1),
  reducedMotion: args.reduced ? 'reduce' : 'no-preference',
});
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push('console.error: ' + m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('requestfailed', r => { const u = r.url(); if (u.includes('127.0.0.1')) errors.push('requestfailed: ' + u); });
// Block external hosts (fonts etc.) so tests are fast and deterministic; local fallbacks must look fine.
await page.route(u => !u.hostname.includes('127.0.0.1'), r => r.abort());
if (args.clock) {
  const t0 = new Date(args.clock).getTime();
  await page.addInitScript(`(()=>{const RealDate=Date;const base=${t0};const start=RealDate.now();
    const now=()=>base+(RealDate.now()-start);
    class FakeDate extends RealDate{constructor(...a){if(a.length===0)super(now());else super(...a);} static now(){return now();}}
    window.Date=FakeDate;})();`);
}
const url = `http://127.0.0.1:${port}/${args.page || 'index.html'}${args.hash ? '#' + args.hash : ''}`;
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(+(args.wait || 600));
let code = args.eval || (args.evalFile ? fs.readFileSync(args.evalFile, 'utf8') : null);
if (code) {
  try {
    const out = await page.evaluate(`(async()=>{${code}})()`);
    if (out !== undefined) console.log('eval →', JSON.stringify(out));
  } catch (e) { errors.push('eval failed: ' + e.message); }
  await page.waitForTimeout(+(args.wait2 || 300));
}
if (args.out) {
  const out = path.resolve(process.cwd(), args.out);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.screenshot({ path: out, fullPage: !!args.full });
  console.log('saved', out);
}
if (errors.length) { console.log('ERRORS:\n' + errors.join('\n')); } else console.log('no page errors');
await browser.close(); server.close();
process.exit(errors.length && args.strict ? 1 : 0);
