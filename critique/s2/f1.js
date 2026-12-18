localStorage.setItem('waterlillion:seen-intro','1');
const { ctx } = await import('/js/main.js'); ctx.go('home'); await sleep(400);
await snap('f-01-home-fresh');
document.querySelector('.home-dock .btn-gold').click(); await sleep(600);
const t = await import('/tools/ui-lib.js'); await t.answer(4); await sleep(1500); await nextQ();
await typeG('wrongthing'); await typeG('laurier'); await sleep(200);
return {q: E().state().index, guesses: E().state().guesses, rem: E().remainingMs()};
