localStorage.setItem('waterlillion:seen-intro','1');
const { ctx } = await import('/js/main.js'); ctx.go('home'); await sleep(300);
document.querySelector('.home-dock .btn-gold').click(); await sleep(600);
const t = await import('/tools/ui-lib.js');
const o={};
await t.answer(3); await sleep(1600); await snap('r-t3'); o.t3=E().state().last; await nextQ();
skew(26000); await sleep(1700); await snap('r-timeout'); o.to=E().state().last; await nextQ();
await t.answer(4); await sleep(1600); await snap('r-t4'); await nextQ();
for (let i=3;i<7;i++){ await t.answer(5); await sleep(1400); if(i===6) await snap('r-t5-last'); await nextQ(); }
await sleep(1500); await snap('r-results-high'); await snap('r-results-high-full', true);
o.sum=E().summary(); delete o.sum.results;
// copy result
const cb=[...document.querySelectorAll('button')].find(b=>/Copy result/.test(b.textContent)); cb&&cb.click(); await sleep(400); await snap('r-copied');
o.copyBtn=cb&&cb.textContent;
return o;
