const o={};
document.querySelector('.home-dock .btn-gold').click(); await sleep(800);
await snap('f-05-resumed');
const st=E().state(); o.phase=st.phase; o.idx=st.index; o.guesses=st.guesses; o.chips=[...document.querySelectorAll('.gchip')].map(c=>c.textContent); o.rem=E().remainingMs();
// leave mid ride via header brand during question
document.querySelector('.brand').click(); await sleep(600);
o.dialog = document.querySelector('dialog[open]')?.innerText;
await snap('f-06-leave-confirm');
return o;
