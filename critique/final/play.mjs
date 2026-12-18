#!/usr/bin/env node
// Critic's harness: like tools/shot.mjs but scripts can call `await snap('name')` to save
// critique/final/shots/name.png mid-session, and steps can include page reloads.
//   node critique/play.mjs --w 390 --h 844 --clock ISO [--reduced] step1.js [reload] step2.js ...
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/'); const { chromium } = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = { steps: [] };
for (let i = 2; i < process.argv.length; i++) { const a = process.argv[i];
  if (a.startsWith('--')) { const n = process.argv[i + 1]; if (n === undefined || n.startsWith('--')) args[a.slice(2)] = true; else { args[a.slice(2)] = n; i++; } }
  else args.steps.push(a); }
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('404'); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(res); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); const port = server.address().port;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: +(args.w || 390), height: +(args.h || 844) }, reducedMotion: args.reduced ? 'reduce' : 'no-preference' });
const page = await ctx.newPage(); const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console.error: ' + m.text()); if (m.type()==='log' && m.text().startsWith('LOG ')) console.log(m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.route(u => !u.hostname.includes('127.0.0.1'), r => r.abort());
await page.exposeFunction('snap', async (name, full) => { const out = path.join(root, 'critique/final/shots', name + '.png'); await page.screenshot({ path: out, fullPage: !!full }); return out; });
if (args.clock) { const t0 = new Date(args.clock).getTime();
  await page.addInitScript(`(()=>{if(window.__fakeDate)return;const RealDate=Date;const base=${t0};let start=Number(sessionStorage.getItem('__start')||0); if(!start){start=RealDate.now(); sessionStorage.setItem('__start',String(start));}
    const off=()=>Number(sessionStorage.getItem('__skew')||0);
    const now=()=>base+(RealDate.now()-start)+off();
    class FakeDate extends RealDate{constructor(...a){if(a.length===0)super(now());else super(...a);} static now(){return now();}}
    window.Date=FakeDate;window.__fakeDate=1;})();`); }
await page.goto(`http://127.0.0.1:${port}/index.html${args.hash ? '#' + args.hash : ''}`, { waitUntil: 'load' });
await page.waitForTimeout(1500);
for (const st of args.steps) {
  if (st === 'reload') { await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(1500); continue; }
  if (st.startsWith('key:')) { await page.keyboard.press(st.slice(4)); await page.waitForTimeout(250); continue; }
  if (st.startsWith('type:')) { await page.keyboard.type(st.slice(5)); continue; }
  if (st.startsWith('snap:')) { await page.screenshot({ path: path.join(root, 'critique/final/shots', st.slice(5) + '.png') }); continue; }
  const code = fs.readFileSync(st, 'utf8');
  try { const out = await page.evaluate(`(async()=>{${code}})()`); if (out !== undefined) console.log(JSON.stringify(out, null, 1)); }
  catch (e) { errors.push('eval failed: ' + e.message); }
}
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
await browser.close(); server.close();
