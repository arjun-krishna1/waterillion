localStorage.setItem('waterlillion:seen-intro','1');
const { ctx } = await import('/js/main.js'); ctx.go('home'); await sleep(300);
location.hash='lore'; await sleep(800); await snap('l-01-lore-empty');
location.hash=''; await sleep(400);
const t = await import('/tools/ui-lib.js'); const r = await t.seedLore(4);
ctx.go('home'); await sleep(300);
location.hash='lore'; await sleep(800); await snap('l-02-lore-some'); 
const o={seed:r, text: document.querySelector('dialog[open]')?.innerText.slice(0,1500)};
// click a filter
const f=[...document.querySelectorAll('dialog[open] button')].map(b=>b.textContent); o.buttons=f;
const found=[...document.querySelectorAll('dialog[open] button')].find(b=>/^Found/.test(b.textContent.trim())); found&&found.click(); await sleep(400); await snap('l-03-lore-found');
const cat=[...document.querySelectorAll('dialog[open] button')].find(b=>/Lore/.test(b.textContent)); cat&&cat.click(); await sleep(400); await snap('l-04-lore-cat');
return o;
