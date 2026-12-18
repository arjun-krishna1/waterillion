localStorage.setItem('waterlillion:seen-intro','1');
const { ctx } = await import('/js/main.js'); ctx.go('home'); await sleep(300);
await snap('p4-00-home-fresh');
document.querySelector('.home-dock .btn-gold').click(); await sleep(500);
const log=[];
// Q1 grt routes: wrong guesses, nope probes, repeat
for (const g of ['the 201','laurier','202','Lazeez','202','Grand River Transit']) { const r=await typeG(g); log.push(r); if (r.ok) break; }
await snap('p4-q1-wrong'); await sleep(900); await snap('p4-q1-wrong-later');
skew(26000); await sleep(1800); await snap('p4-q1-timeout'); log.push({timeout: E().state().last.common, deeper: E().state().last.deeper});
await nextQ();
// Q2: let it run to 4s
skew(21000); await sleep(400); await snap('p4-q2-lowtime');
for (const g of ['watcard','wat card']) { const r=await typeG(g); log.push(r); if (r.ok) break; }
await sleep(1600); await nextQ();
// Q3-Q7 time out except Q5
for (let q=2;q<7;q++){ const id=prompt_(); if(q===4){ for (const g of ['free food events','free food','clubs day']) { const r=await typeG(g); log.push(r); if(r.ok)break;} } else { skew(26000); await sleep(400); log.push({id,timeout:E().state().last.common && E().state().last.common.a, deeper:E().state().last.deeper&&E().state().last.deeper.a}); } await sleep(300); await nextQ(); }
await sleep(1500); await snap('p4-results'); await snap('p4-results-full', true);
log.push(E().summary().shareText);
return log;
