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
// Ride 1 — Dec 17 — first visit, mostly obvious answers + traps
localStorage.removeItem('waterlillion:seen-intro');
const { ctx } = await import('/js/main.js'); ctx.go('home'); await sleep(600);
await snap('r1-00-intro');
log('intro phase', E.state().phase);
[...document.querySelectorAll('button')].find(b => /start the ride/.test(b.textContent)).click();
await sleep(700);
await snap('r1-01-q1');
log('prompt', txt('.q-prompt'));
await guess('free laundry'); await guess('laundry'); await revealSnaps('r1-02-q1-reveal'); await next();
await snap('r1-03-q2');
await guess('icon'); await revealSnaps('r1-04-q2-reveal'); await next();
await guess('laurier'); await guess('e7 4th floor'); await revealSnaps('r1-05-q3-reveal'); await next();
await guess('geese'); await guess('psych 101'); await sleep(1600); await next();
await guess('balsillie'); await guess('goose that tolerates me'); await sleep(1600); await snap('r1-06-q5'); await next();
await guess('laurier'); await guess('laurier'); await guess('the big one'); await guess('dorms'); await snap('r1-07-q6-chips');
// low time
shift += 21000; Date.now = () => realNow() + shift; await sleep(400); await snap('r1-08-lowtime');
await timeout(); log('timeout last', E.state().last); await sleep(150); await snap('r1-09-timeout-mid'); await sleep(1600); await snap('r1-10-timeout');
log('  fact: ' + txt('.sheet-fact') + ' || deeper: ' + txt('.deeper') + ' || track: ' + txt('.r-track'));
await next();
await guess('laurier'); await guess('lazeez'); await guess('rev'); await sleep(1600); await next();
await guess('laurier'); await guess('lazeez'); await sleep(1600); await snap('r1-10b-q7'); await next();

await sleep(1500);
await snap('r1-11-results'); await snap('r1-12-results-full', true);
const sum = E.summary(); log('score', sum.score, sum.title, sum.station.name, 'pct', sum.percentile, 'best', sum.bestFind, 'missed', sum.bestMissed);
log('SHARE\n' + sum.shareText);
log('results text: ' + txt('.screen-results').slice(0, 1500));
return LOG.length;
