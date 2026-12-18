// Perf sanity: time to interactive home + rAF frame intervals (3 s) on home and on a question, per viewport.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/'); const { chromium } = require('playwright');
const root = '/home/claude/waterlillion';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); const port = server.address().port;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const measure = `(async()=>{const iv=[];let last=performance.now();const end=last+3000;await new Promise(r=>{function f(t){iv.push(t-last);last=t;if(t<end)requestAnimationFrame(f);else r();}requestAnimationFrame(f);});iv.shift();iv.sort((a,b)=>a-b);return {n:iv.length,median:+iv[iv.length>>1].toFixed(1),p95:+iv[Math.floor(iv.length*0.95)].toFixed(1),worst:+iv[iv.length-1].toFixed(1)};})()`;
for (const [w, h] of [[390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.route(u => !u.hostname.includes('127.0.0.1'), r => r.abort());
  await page.addInitScript(`localStorage.setItem('waterlillion:seen-intro','1');(function(){const t0=performance.now();const mo=new MutationObserver(()=>{const b=document.querySelector('.home-dock .btn-cta');if(b&&!b.disabled&&!window.__tti){window.__tti=performance.now();}});document.addEventListener('DOMContentLoaded',()=>mo.observe(document.body,{subtree:true,childList:true,attributes:true}));})();`);
  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'load' });
  await page.waitForFunction('window.__tti', null, { timeout: 15000 });
  const tti = await page.evaluate('({tti: Math.round(window.__tti), dcl: Math.round(performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd), load: Math.round(performance.getEntriesByType("navigation")[0].loadEventEnd)})');
  await page.waitForTimeout(1500);
  const home = await page.evaluate(measure);
  await page.evaluate(`document.querySelector('.home-dock .btn-cta').click()`);
  await page.waitForTimeout(1500);
  const q = await page.evaluate(measure);
  const bytes = await page.evaluate(`performance.getEntriesByType('resource').reduce((s,e)=>s+(e.transferSize||e.encodedBodySize||0),0)`);
  console.log(JSON.stringify({ size: `${w}x${h}`, tti, home, question: q, kb: Math.round(bytes / 1024) }));
  await ctx.close();
}
await browser.close(); server.close();
