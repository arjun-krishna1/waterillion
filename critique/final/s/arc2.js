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
await sleep(800);
log('after reload: hash', location.hash, 'ip', JSON.stringify(E.inProgress()), 'phase', E.state().phase);
await snap('a-02-after-reload');
log('home: ' + txt('.home-dock'));
const b=[...document.querySelectorAll('button')].find(b=>/Continue your|Back on board/.test(b.textContent)); log('continue btn', b?.textContent);
b?.click(); await sleep(700); log('resumed', E.state().mode, E.state().index, E.state().phase, 'rem', E.remainingMs(), 'chips', [...document.querySelectorAll('.guess-chips li')].map(x=>x.textContent).join(','));
await snap('a-03-resumed');
async function playAll(pick = 0) { for (let k=0;k<7;k++){ for (let w=0; w<30 && E.state().phase!=='question'; w++) { if (E.state().phase==='done') break; $('.btn-next')?.click(); await sleep(150);} if (E.state().phase!=='question') break; const st=E.state(); const list=E.review(st.prompt.id); const x = list[Math.min(pick, list.length-1)]; await type(x.a.replace(/\s*\(.*\)\s*$/,'')); await sleep(250); $('.btn-next')?.click(); await sleep(150); $('.btn-next')?.click(); await sleep(400);} await sleep(1200); }
await playAll(3); log('ARCHIVE SHARE\n' + E.summary()?.shareText); await snap('a-04-archive-results');
return 1;
