await snap('f-02-after-reload');
const st=E().state();
const o={screen: document.querySelector('.screen')?.className, phase: st.phase, idx: st.index, guesses: st.guesses, chips: [...document.querySelectorAll('.gchip')].map(c=>c.textContent), rem: E().remainingMs()};
// leave mid ride via brand
document.querySelector('.brand').click(); await sleep(600);
o.dialog = document.querySelector('dialog[open]')?.textContent;
await snap('f-03-leave-confirm');
const yes=[...document.querySelectorAll('dialog[open] button')]; o.btns=yes.map(b=>b.textContent);
const leave=yes.find(b=>/leave|home|yes|get off/i.test(b.textContent)); leave && leave.click(); await sleep(600);
await snap('f-04-home-inprogress');
o.home=document.querySelector('.home-dock')?.innerText;
return o;
