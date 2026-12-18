// expects window.PLAN = [[guesses...], ...], window.TAG = 'p1', window.SNAPQ = {qIndex: true}
const log = [];
for (let q = 0; q < 7; q++) {
  const st = E().state();
  if (st.phase !== 'question') { log.push({ q, err: 'phase ' + st.phase }); break; }
  const rec = { q: q + 1, id: st.prompt.id, tries: [] };
  let done = false;
  for (const g of (PLAN[q] || [])) {
    const r = await typeG(g); rec.tries.push(r);
    if (SNAPQ[q] === 'wrong' && !r.ok && rec.tries.length >= 3 && !rec.snapped) { await snap(`${TAG}-q${q+1}-wrong`); rec.snapped = 1; }
    if (r.ok) { done = true; break; }
  }
  if (!done) { skew(26000); await sleep(400); const l = E().state().last; rec.timeout = { common: l && l.common && l.common.a, deeper: l && l.deeper && (l.deeper.a + ' T' + l.deeper.t) }; }
  await sleep(SNAPQ[q] ? 1600 : 200);
  if (SNAPQ[q]) await snap(`${TAG}-q${q+1}-reveal`);
  log.push(rec);
  await nextQ();
}
await sleep(1500);
await snap(`${TAG}-results`);
await snap(`${TAG}-results-full`, true);
const sum = E().summary();
log.push({ score: sum.score, title: sum.title, share: sum.shareText, best: sum.bestFind && sum.bestFind.answer, newFinds: sum.newFinds, station: sum.station && sum.station.name });
return log;
