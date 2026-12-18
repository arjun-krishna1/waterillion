// shared helpers (prepended to each session)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 80 && !window.__wl?.engine; i++) await sleep(100);
const E = window.__wl.engine;
const LOG = [];
const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); LOG.push(s); console.log('LOG ' + s); };
const $ = (s) => document.querySelector(s);
const txt = (s) => ($(s)?.innerText || '').replace(/\s+/g, ' ').trim();
async function type(text) { const input = $('.answer-input'); input.focus(); input.value = text; input.dispatchEvent(new Event('input', {bubbles:true})); input.form.requestSubmit(); await sleep(80); }
let realNow = Date.now.bind(Date); let shift = 0;
async function timeout() { shift += 50000; Date.now = () => realNow() + shift; await sleep(300); }
async function guess(g, name) {
  const before = E.state();
  await type(g);
  await sleep(250);
  const st = E.state();
  if (st.phase === 'reveal') {
    const l = st.last;
    log(`Q${st.index+1} ${st.prompt.id} "${g}" → ${l.outcome} ${l.answer||''} T${l.tier||0} +${l.points||0} | said:${txt('.r-said')} | rarity:${txt('.r-rarity')} | deeper:${l.deeper?.a||''}(T${l.deeper?.t||''})`);
  } else {
    log(`Q${st.index+1} ${st.prompt.id} "${g}" → bubble: ${txt('.bubble-text')} | chips: ${[...document.querySelectorAll('.guess-chips li')].map(x=>x.textContent).join(',')}`);
  }
  return st;
}
async function next() { $('.btn-next')?.click(); await sleep(100); $('.btn-next')?.click(); await sleep(400); }
async function revealSnaps(name) { await sleep(150); await snap(name + '-mid'); await sleep(1600); await snap(name); 
  log('  fact: ' + txt('.sheet-fact') + ' || deeper: ' + txt('.deeper') + ' || track: ' + txt('.r-track')); }
localStorage.setItem('waterlillion:seen-intro','1');
const { ctx } = await import('/js/main.js'); ctx.go('home'); await sleep(400);
async function playAll(pick = 0) { for (let k=0;k<7;k++){ for (let w=0; w<30 && E.state().phase!=='question'; w++) { if (E.state().phase==='done') break; $('.btn-next')?.click(); await sleep(150);} if (E.state().phase!=='question') break; const st=E.state(); const list=E.review(st.prompt.id); const x = list[Math.min(pick, list.length-1)]; await type(x.a.replace(/\s*\(.*\)\s*$/,'')); await sleep(250); $('.btn-next')?.click(); await sleep(150); $('.btn-next')?.click(); await sleep(400);} await sleep(1200); }
// how-to with relaxed switch
location.hash = 'how'; await sleep(500); await snap('s-01-how'); const dp = $('.dlg-panel'); if (dp) { dp.scrollTop = 9999; await sleep(200); await snap('s-02-how-bottom'); }
log('how text: ' + txt('dialog').slice(0, 1500));
const sw = [...document.querySelectorAll('dialog input[type=checkbox], dialog [role=switch]')][0]; log('switch', !!sw, sw?.outerHTML?.slice(0,200)); sw?.click(); await sleep(200); log('relaxed now', E.state().relaxed, JSON.stringify(E.stats()));
document.querySelector('dialog')?.dispatchEvent(new Event('cancel', {cancelable:true})); await sleep(300); location.hash=''; await sleep(200);
// practice picker
ctx.practice(); await sleep(500); await snap('s-03-practice');
log('practice text: ' + txt('dialog'));
[...document.querySelectorAll('.pick')].find(b=>/Lore/.test(b.textContent))?.click(); await sleep(700);
await snap('s-04-practice-q1'); log('practice q1 head', txt('.qcard'), 'remaining', E.remainingMs());
// leave mid-ride
await type('the tool'); await sleep(1700); await snap('s-05-practice-reveal');
ctx.go('home'); await sleep(500); await snap('s-06-home-with-practice-ip'); log('home ip: ' + txt('.home-dock'));
// continue
[...document.querySelectorAll('button')].find(b=>/Continue your/.test(b.textContent))?.click(); await sleep(600); log('after continue', E.state().mode, E.state().phase, E.state().index);
await playAll(0);
await snap('s-07-practice-results'); const ps = E.summary(); log('PRACTICE SHARE\n' + ps?.shareText);
log('practice results: ' + txt('.screen-results').slice(0, 400));
// Archive ride
location.hash = 'rides'; await sleep(600); await snap('s-08-rides'); await snap('s-08b-rides-full', true); log('rides head: ' + txt('.rides-head'));
[...document.querySelectorAll('.tile')].find(b=>/#5\b/.test(b.textContent))?.click(); await sleep(700);
log('archive mode', E.state().mode, E.state().dateKey);
await playAll(2); await snap('s-09-archive-results'); const as = E.summary(); log('ARCHIVE SHARE\n' + as?.shareText);
// lore book
location.hash = 'lore'; await sleep(600); await snap('s-10-lore'); log('lore: ' + txt('dialog').slice(0, 800));
const chap = $('.chap'); chap?.click(); await sleep(300); await snap('s-11-lore-chapter');
document.querySelector('dialog')?.dispatchEvent(new Event('cancel', {cancelable:true})); await sleep(300);
// daily (relaxed), then replay
ctx.go('home'); await sleep(400); $('.home-dock .btn-cta').click(); await sleep(600); log('daily relaxed remaining', E.remainingMs());
await playAll(1); await snap('s-12-daily-relaxed-results'); const ds = E.summary(); log('DAILY RELAXED SHARE\n' + ds?.shareText);
document.querySelector('.btn-ticket').click(); await sleep(700); log('replay', E.state().mode);
await playAll(0); await snap('s-13-replay-results'); const rs = E.summary(); log('REPLAY SHARE\n' + rs?.shareText, 'newFinds', rs?.newFinds);
location.hash = 'rides'; await sleep(600); await snap('s-14-rides-played');
return 1;
