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
$('.home-dock .btn-cta').click(); await sleep(600);
async function q(gs, name, to) { for (const g of gs) { const st = await guess(g); if (st.phase === 'reveal') { if (name) await revealSnaps(name); else await sleep(1500); await next(); return; } } if (name) await snap(name+'-pre'); await timeout(); log('  timeout →', E.state().last?.common?.a, E.state().last?.deeper?.a); await sleep(1600); if (name) await snap(name); await next(); }
await q(['lazeez', 'campus pizza', 'pizza'], 'r4-q1-to');
await q(['quest crashes', 'quest']);
await q(['chatime']);
await q(['ghost', 'the ghost']);
await q(['thank mr goose', 'pink tie']);
await q(['cafe', 'coffee shop', 'tims']);
await q(['king warrior guy', 'the big banana fan']);
await sleep(1500); await snap('r4-10-results');
const sum = E.summary(); log('score', sum.score, sum.title, sum.station.name, 'pct', sum.percentile, 'best', sum.bestFind?.answer, 'missed', sum.bestMissed?.a);
log('SHARE\n' + sum.shareText);
// Replay
document.querySelector('.btn-ticket').click(); await sleep(600);
log('replay state', E.state().mode, E.state().phase);
for (let k=0;k<7;k++){ const st=E.state(); const list=E.review(st.prompt.id); await type(list[0].a.replace(/\s*\(.*\)\s*$/,'')); await sleep(200); await next(); }
await sleep(1200); await snap('r4-11-replay-results');
const s2 = E.summary(); log('replay score', s2.score, 'newFinds', s2.newFinds, 'lore', E.lorebook().found); log('REPLAY SHARE\n' + s2.shareText);
log('replay results top: ' + txt('.screen-results').slice(0,400));
return 1;
