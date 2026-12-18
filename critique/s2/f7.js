localStorage.setItem('waterlillion:seen-intro','1');
const t = await import('/tools/ui-lib.js');
const r = await t.playDaily([2,1,3,1,0,2,1]);
const { ctx } = await import('/js/main.js'); ctx.go('home'); await sleep(500);
await snap('h-done');
const o={daily:{score:r.score,title:r.title,station:r.station,share:r.share}};
const rb=[...document.querySelectorAll('button')].find(b=>/See today/.test(b.textContent)); rb.click(); await sleep(800);
const rep=[...document.querySelectorAll('button')].find(b=>/Replay/.test(b.textContent)); rep.click(); await sleep(800);
o.afterReplayClick = document.querySelector('dialog[open]')?.innerText || E().state().mode+' '+E().state().phase;
await snap('rp-01');
const yes=[...document.querySelectorAll('dialog[open] button')].find(b=>/replay|ride|yes|board/i.test(b.textContent)); if (yes){ yes.click(); await sleep(700);} 
o.mode=E().state().mode; o.hdr=document.querySelector('.hdr-date').textContent;
for(let i=0;i<7;i++){ await t.answer(5); await sleep(300); await nextQ(); }
await sleep(1400); await snap('rp-02-results'); await snap('rp-02-results-full', true);
o.replaySum={score:E().summary().score, share:E().summary().shareText, title:E().summary().title};
o.stats=E().stats();
return o;
