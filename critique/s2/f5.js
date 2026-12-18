localStorage.setItem('waterlillion:seen-intro','1');
const { ctx } = await import('/js/main.js'); ctx.go('home'); await sleep(300);
ctx.practice(); await sleep(700); await snap('x-01-practice-sheet');
const o={sheet: document.querySelector('dialog[open]')?.innerText};
const b=[...document.querySelectorAll('dialog[open] button')].find(b=>/Plaza/.test(b.textContent)); b && b.click(); await sleep(800);
await snap('x-02-practice-q1');
o.hdr=document.querySelector('.hdr-date')?.textContent; o.ids=[];
for(let i=0;i<7;i++){ o.ids.push(prompt_()); const t=await import('/tools/ui-lib.js'); await t.answer(5); await sleep(300); await nextQ(); }
await sleep(1200); await snap('x-03-practice-results'); o.share=E().summary().shareText;
ctx.go('rides'); await sleep(700); await snap('x-04-past-rides'); await snap('x-04b-past-rides-full', true);
location.hash='how'; await sleep(700); await snap('x-05-how'); o.how=document.querySelector('dialog[open]')?.innerText;
return o;
