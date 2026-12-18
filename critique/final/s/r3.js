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
async function q(gs, name) { for (const g of gs) { const st = await guess(g); if (st.phase === 'reveal') { if (name) await revealSnaps(name); else await sleep(1500); await next(); return; } } await timeout(); log('  timeout →', E.state().last?.common?.a, E.state().last?.deeper?.a); await sleep(1500); await next(); }
await q(['east side marios']);
await q(['insurance']);
await q(['ragde']);
await q(['formula nano', 'midnight sun']);
await q(['pin day']);
await q(["mackenzie king's birthplace", 'mackenzie king']);
await guess('frosh 15'); await guess('writing on the back of the page');
await sleep(120); await snap('r3-q7-arrive-a'); await sleep(450); await snap('r3-q7-arrive-b'); await sleep(1500); await snap('r3-q7-arrive');
log('  track: ' + txt('.r-track') + ' || ' + txt('.deeper'));
await next(); await sleep(1500);
await snap('r3-10-results'); await snap('r3-11-results-full', true);
const sum = E.summary(); log('score', sum.score, sum.title, sum.station.name, 'pct', sum.percentile, 'best', sum.bestFind?.answer, 'newFinds', sum.newFinds);
log('SHARE\n' + sum.shareText);
log('results top: ' + txt('.screen-results').slice(0, 600));
return 1;
