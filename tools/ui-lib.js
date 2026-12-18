// Test helpers for the UI screenshots (round 2). Imported from shot.mjs --eval strings, e.g.
//   --eval "const t = await import('/tools/ui-lib.js'); return t.reveal(5)"
// Every helper drives the real UI (clicks, typing, form submits) where it can, and the engine
// directly only to set up state (seeding the Lore Book, forcing a timeout).

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function boot({ intro = false } = {}) {
  for (let i = 0; i < 80 && !window.__wl?.engine; i++) await sleep(100);
  const { ctx } = await import('/js/main.js');
  if (!intro) localStorage.setItem('waterlillion:seen-intro', '1');
  return { e: window.__wl.engine, ctx };
}

const btn = (re) => [...document.querySelectorAll('button')].find((b) => re.test(b.textContent));

/** Shows home again (after changing storage). */
export async function home() {
  const { ctx } = await boot();
  ctx.go('home');
  await sleep(200);
}

/** Boards today's daily from the home screen's main button. */
export async function startDaily() {
  const { ctx } = await boot();
  ctx.go('home');
  await sleep(100);
  const b = document.querySelector('.home-dock .btn-gold');
  b.click();
  await sleep(250);
}

function pick(list, t) {
  return list.find((x) => x.t === t && !/\(/.test(x.a)) || list.find((x) => x.t === t) || null;
}

/** Types `text` into the answer box and submits it like a player. */
export async function type(text) {
  const input = document.querySelector('.answer-input');
  input.value = text;
  input.form.requestSubmit();
  await sleep(60);
}

/** Answers the current question with an answer of tier t (nearest available tier). */
export async function answer(t) {
  const e = window.__wl.engine;
  const list = e.review(e.state().prompt.id);
  let x = null;
  for (let d = 0; d <= 4 && !x; d++) x = pick(list, t - d) || pick(list, t + d);
  await type(x.a.replace(/\s*\(.*\)\s*$/, ''));
  return x;
}

/** Forces the current question to time out (shifts the clock past its deadline). */
export async function timeout() {
  const real = Date.now.bind(Date);
  const shift = 26000;
  Date.now = () => real() + shift;
  await sleep(250);
}

/** Starts the daily and reveals Q1 with tier t (0 = timeout). Optionally stops mid-choreography. */
export async function reveal(t, { wait = 1500, before = [] } = {}) {
  await startDaily();
  for (const g of before) { await type(g); await sleep(120); }
  if (t === 0) await timeout(); else await answer(t);
  await sleep(wait);
  return window.__wl.engine.state().last;
}

/** Plays practice rides straight through the engine, answering the rarest answers, to fill the Lore Book. */
export async function seedLore(rides = 2, { theme } = {}) {
  const e = window.__wl.engine;
  for (let r = 0; r < rides; r++) {
    e.startRide(theme ? { mode: 'practice', theme } : { mode: 'practice', theme: null });
    for (let q = 0; q < 7; q++) {
      const st = e.state();
      const list = e.review(st.prompt.id);
      const x = list[(r + q) % Math.min(3, list.length)];
      e.guess(x.a.replace(/\s*\(.*\)\s*$/, ''));
      e.next();
    }
  }
  return e.lorebook ? { found: e.lorebook().found, total: e.lorebook().total } : null;
}

/**
 * Plays one complete daily ride through the UI with a plan of tiers (0 = timeout), including a
 * wrong guess and a repeat on Q3. Returns what the player would see.
 */
export async function playDaily(plan = [5, 1, 3, 2, 0, 4, 1]) {
  const { e } = await boot();
  const before = e.lorebook ? e.lorebook().found : null;
  await startDaily();
  let expected = 0;
  const TP = [0, 20, 45, 70, 90, 100];
  const real = Date.now.bind(Date);
  let shift = 0;
  for (let q = 0; q < 7; q++) {
    const st = e.state();
    if (st.phase !== 'question' || st.index !== q) return { error: 'unexpected state', q, st };
    if (q === 2) { await type('banana phone'); await sleep(100); await type('Banana Phone'); await sleep(100); }
    if (plan[q] === 0) {
      shift += 26000; Date.now = () => real() + shift;
      await sleep(250);
    } else {
      const x = await answer(plan[q]);
      expected += TP[x.t];
    }
    await sleep(500);
    document.querySelector('.btn-next').click(); // skips the choreography if it's still running
    await sleep(80);
    document.querySelector('.btn-next')?.click();
    await sleep(160);
  }
  await sleep(400);
  const sum = e.summary();
  return {
    expected, score: sum.score, title: document.querySelector('.res-title').textContent,
    station: (document.querySelector('.res-station') || document.querySelector('.arrive'))?.textContent ?? null,
    best: document.querySelector('.best-a')?.textContent ?? null,
    history: e.history()[e.today().dateKey],
    lore: { before, after: e.lorebook ? e.lorebook().found : null, newFinds: sum.newFinds },
    share: sum.shareText,
    stats: e.stats(),
  };
}

/** Plays a whole practice ride through the UI (answers of tier `plan[q]`, 0 = timeout). */
export async function playPractice(plan = [3, 1, 5, 0, 2, 4, 1], theme = null) {
  const { e, ctx } = await boot();
  ctx.ride({ mode: 'practice', theme });
  await sleep(300);
  const real = Date.now.bind(Date);
  let shift = 0;
  for (let q = 0; q < 7; q++) {
    if (plan[q] === 0) { shift += 50000; Date.now = () => real() + shift; await sleep(250); } else await answer(plan[q]);
    await sleep(300);
    document.querySelector('.btn-next')?.click();
    await sleep(80);
    document.querySelector('.btn-next')?.click();
    await sleep(160);
  }
  await sleep(400);
  return e.summary();
}
