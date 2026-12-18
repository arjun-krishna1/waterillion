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
for (let k=0;k<7;k++){ for (let w=0; w<30 && E.state().phase!=='question'; w++) { $('.btn-next')?.click(); await sleep(150);} const st=E.state(); const list=E.review(st.prompt.id); await type(list[0].a.replace(/\s*\(.*\)\s*$/,'')); await sleep(1500); if (k===6) { await snap('d-arrive-reveal'); } $('.btn-next')?.click(); await sleep(300); }
await sleep(300); await snap('d-res-0'); await sleep(500); await snap('d-res-05'); await sleep(3000); await snap('d-res-35'); await sleep(4000); await snap('d-res-75');
log('scene state', JSON.stringify(Object.keys(window.__wl.scene||{})));
return 1;
