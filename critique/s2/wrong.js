localStorage.setItem('waterlillion:seen-intro','1');
const { ctx } = await import('/js/main.js'); ctx.go('home'); await sleep(300);
document.querySelector('.home-dock .btn-gold').click(); await sleep(600);
const out=[];
for (const g of ['the big banana fan','banana phone','laurier','King Warrior guy']) { out.push(await typeG(g)); await sleep(150); }
await snap('w-01-nope-laurier-chips');
out.push(await typeG('banana phone')); await sleep(100); await snap('w-02-repeat');
out.push(await typeG('idk')); await sleep(200); await snap('w-03-idk');
await sleep(4500); await snap('w-04-bubble-gone');
return out;
