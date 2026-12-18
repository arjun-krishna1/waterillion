localStorage.setItem('waterlillion:seen-intro','1');
const P = window.SZ;
const { ctx } = await import('/js/main.js'); ctx.go('home'); await sleep(400);
await snap(P+'-home');
document.querySelector('.home-dock .btn-gold').click(); await sleep(600);
for (const g of ['banana phone','laurier','some longer wrong guess']) await typeG(g);
await snap(P+'-question');
const t = await import('/tools/ui-lib.js'); await t.answer(5); await sleep(1700); await snap(P+'-reveal');
await nextQ(); skew(26000); await sleep(1700); await snap(P+'-timeout'); await nextQ();
for (let i=2;i<7;i++){ await t.answer(2); await sleep(300); await nextQ(); }
await sleep(1500); await snap(P+'-results');
return 'ok';
