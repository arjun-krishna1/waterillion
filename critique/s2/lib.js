window.sleep = (ms) => new Promise(r => setTimeout(r, ms));
window.E = () => window.__wl.engine;
window.typeG = async (text) => { const i = document.querySelector('.answer-input'); i.value = text; i.form.requestSubmit(); await sleep(120);
  const st = E().state(); const b = document.querySelector('.bubble-text');
  return st.phase === 'reveal' ? { text, ok: true, ans: st.last.answer, tier: st.last.tier, pts: st.last.points, fact: st.last.fact, deeper: st.last.deeper && st.last.deeper.a + ' T' + st.last.deeper.t, rarity: st.last.rarity, newFind: st.last.isNewFind }
    : { text, ok: false, said: b && b.textContent }; };
window.nextQ = async () => { for (let k=0;k<3;k++){ const b = document.querySelector('.btn-next'); if (b && !b.closest('[hidden]')) b.click(); await sleep(450);} };
window.skew = (ms) => { sessionStorage.setItem('__skew', String(Number(sessionStorage.getItem('__skew')||0) + ms)); };
window.prompt_ = () => { const s = E().state(); return s.prompt && s.prompt.id; };
for (let i = 0; i < 80 && !window.__wl?.engine; i++) await sleep(100);
return 'lib ok';
