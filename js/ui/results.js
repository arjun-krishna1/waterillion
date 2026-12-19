// Results screen, top to bottom like a calm daily game's: "Ride complete" → the big score →
// where you got off → streak → the estimated field curve with the tram at YOU → "You beat an
// estimated N% of riders" (+ the honesty note) → the ride log → Copy / Share → the return ticket
// → the answer review (collapsible; search + tier chips + every accepted answer, the Deeper cut
// pinned on top) → next ride countdown. Practice rides keep their answer lists sealed.

import { GAME, TIERS, MISS, progressFor } from '../config.js';
import { normalize, typeable } from '../engine.js';
import { h, s, icon, clear, fmtClock, fmtDate, tierInfo, copyText, shareText, withSiteLink, countUp } from '../ui.js';
import { tierIcon } from './icons.js';
import { COPY, stationSentence } from './copy.js';

export function mountResults(ctx, host, opts = {}) {
  const { engine, audio } = ctx;
  const sum = engine.summary();
  if (!sum) { ctx.go('home'); return () => {}; }
  let timer = 0;
  let copyTimer = 0;
  const scene = ctx.scene;

  scene.setView('results');
  scene.setProgress(progressFor(sum.score), { animate: !!opts.fromRide });
  const arrived = !!(sum.station && sum.station.arrived);
  if (opts.fromRide && arrived) {
    setTimeout(() => { audio.play('honk'); try { scene.celebrate(5); } catch { /* scene without celebrate */ } }, 900);
  }

  const page = h('section', { class: 'screen screen-results', 'aria-labelledby': 'res-title' },
    hero(sum, opts),
    curvePanel(sum),
    rideLog(sum),
    actions(),
    ticket(),
    sum.mode === 'practice' ? sealedPanel(sum) : reviewPanel(engine, sum),
    nextRide(),
  );
  host.append(page);

  // ── Copy result + Share ──
  function actions() {
    const text = withSiteLink(sum.shareText);
    const fallback = h('div', { class: 'copy-box', hidden: true });
    const note = h('p', { class: 'copy-note', role: 'status', 'aria-live': 'polite' });
    const label = h('span', { text: COPY.copy });
    const copyBtn = h('button', { class: 'btn btn-gold btn-copy', type: 'button', on: { click: () => doCopy() } },
      icon('copy', { px: 2 }), label);
    async function doCopy() {
      const ok = await copyText(text, fallback);
      clearTimeout(copyTimer);
      if (!ok) { note.textContent = COPY.copyManual; return; }
      fallback.hidden = true;
      copyBtn.classList.remove('is-copied');
      void copyBtn.offsetWidth; // restart the pop on a second click
      copyBtn.classList.add('is-copied');
      label.textContent = COPY.copiedBtn;
      note.textContent = COPY.copied;
      try { audio.play('hit2'); } catch { /* sound is optional */ }
      copyTimer = setTimeout(() => { copyBtn.classList.remove('is-copied'); label.textContent = COPY.copy; note.textContent = ''; }, 3000);
    }
    const shareBtn = h('button', {
      class: 'btn btn-outline btn-share', type: 'button',
      on: { click: async () => { const r = await shareText(text); if (r === 'unavailable') doCopy(); } },
    }, icon('share', { px: 2 }), h('span', { text: 'Share' }));
    return h('div', { class: 'res-actions' }, h('div', { class: 'res-btns' }, copyBtn, shareBtn), note, fallback);
  }

  // ── Return ticket: replay (or another practice ride) ──
  function ticket() {
    const practice = sum.mode === 'practice';
    const go = practice
      ? () => ctx.ride({ mode: 'practice', theme: sum.theme ?? null })
      : () => ctx.ride({ mode: 'replay', dateKey: sum.dateKey });
    return h('button', { class: 'btn-ticket', type: 'button', on: { click: go } },
      h('span', { class: 'ticket-body' },
        h('span', { class: 'ticket-tram' }, icon('tram', { px: 2 })),
        h('span', { class: 'ticket-txt' },
          h('span', { class: 'ticket-k', text: practice ? 'Practice' : COPY.replayL }),
          h('span', { class: 'ticket-r', text: practice ? 'Another ride' : 'Replay' })),
        h('span', { class: 'ticket-stub', 'aria-hidden': 'true' }, icon('replay', { px: 2 }))));
  }

  // ── next ride countdown ──
  function nextRide() {
    const digits = [];
    const groups = [0, 1, 2].map(() => {
      const pair = [0, 1].map(() => { const d = h('span', { class: 'flip-d', text: '0' }); digits.push(d); return d; });
      return h('span', { class: 'flip-g' }, ...pair);
    });
    const clock = h('div', { class: 'flip', role: 'timer', 'aria-label': 'Time until the next ride' },
      groups[0], h('span', { class: 'flip-sep', text: ':' }), groups[1], h('span', { class: 'flip-sep', text: ':' }), groups[2]);
    const tick = () => {
      const txt = fmtClock(engine.msUntilNextRide()).replace(/:/g, '');
      digits.forEach((d, i) => { if (d.textContent !== txt[i]) d.textContent = txt[i]; });
    };
    tick();
    timer = setInterval(tick, 1000);
    const tomorrow = nextKey(engine.today().dateKey);
    return h('div', { class: 'res-next' },
      h('span', { class: 'next-ico' }, icon('clock', { px: 2 })),
      h('div', { class: 'next-txt' },
        h('p', { class: 'next-t', text: 'Next ride in' }),
        h('p', { class: 'next-d', text: `${fmtDate(tomorrow)} · 12 AM ET` })),
      h('span', { class: 'next-dash', 'aria-hidden': 'true' }),
      clock);
  }

  return () => { clearInterval(timer); clearTimeout(copyTimer); };
}

function nextKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + 1));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
}

// ───────────────────────────── hero ─────────────────────────────

function hero(sum, opts) {
  const scoreEl = h('span', { class: 'res-score-n', text: String(sum.score) });
  if (opts.fromRide) countUp(scoreEl, 0, sum.score, 900);
  const st = stationSentence(sum.station);
  const title = sum.mode === 'practice' ? 'Practice complete' : sum.mode === 'replay' ? 'Replay complete' : 'Ride complete';
  return h('div', { class: 'res-hero' },
    h('h1', { class: 'res-title', id: 'res-title', text: title }),
    h('p', { class: 'res-score', 'aria-label': `${sum.score} out of ${sum.max} points` }, scoreEl, h('span', { class: 'res-max', text: `/ ${sum.max}` })),
    st.head ? h('p', { class: 'res-station', text: st.head }) : null,
    sum.mode === 'daily' && sum.streak >= 1 ? h('p', { class: 'res-streak', text: `${sum.streak}-day streak` }) : null,
    sum.mode === 'replay' ? h('p', { class: 'res-note', text: COPY.replayNote }) : null);
}

// ───────────────────────────── estimated field curve ─────────────────────────────

const SIGMA = 25;
const STEP = 5;

/** Gaussian-smoothed density of the modelled score PMF, sampled every STEP points. */
function smoothCurve(curve) {
  const out = [];
  for (let x = 0; x <= GAME.maxScore; x += STEP) {
    let y = 0;
    for (const { score, p } of curve) {
      const d = x - score;
      if (Math.abs(d) < SIGMA * 4) y += p * Math.exp(-(d * d) / (2 * SIGMA * SIGMA));
    }
    out.push({ x, y });
  }
  return out;
}

function curvePanel(sum) {
  const W = 340; const H = 150; const L = 12; const R = 12; const TOP = 46; const BASE = 122;
  const xOf = (score) => L + (score / GAME.maxScore) * (W - L - R);
  const pts = smoothCurve(sum.curve);
  const maxY = Math.max(...pts.map((p) => p.y)) || 1;
  const yOf = (y) => BASE - (y / maxY) * (BASE - TOP);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${xOf(p.x).toFixed(1)} ${yOf(p.y).toFixed(1)}`).join('');
  const area = `${line}L${xOf(GAME.maxScore)} ${BASE}L${xOf(0)} ${BASE}Z`;
  const youX = xOf(sum.score);
  const yAt = (() => { const i = Math.round(sum.score / STEP); return yOf((pts[Math.min(pts.length - 1, i)] || { y: 0 }).y); })();
  const near = (v) => Math.abs(v - sum.score) < 60;
  const pct = Math.max(1, Math.min(99, Math.round(Number(sum.percentile) || 0)));
  const tram = icon('tram', { px: 1 }); tram.setAttribute('x', youX - 7.5); tram.setAttribute('y', 14); tram.setAttribute('class', 'curve-tram');
  const svg = s('svg', { class: 'curve', viewBox: `0 0 ${W} ${H}`, role: 'img',
    'aria-label': `Estimated score curve. Your score ${sum.score} is marked; you beat an estimated ${pct}% of riders.` },
  s('defs', {}, s('linearGradient', { id: 'curveFill', x1: 0, y1: 0, x2: 0, y2: 1 },
    s('stop', { offset: '0', 'stop-color': '#7fe3cf', 'stop-opacity': '0.32' }),
    s('stop', { offset: '1', 'stop-color': '#7fe3cf', 'stop-opacity': '0.02' }))),
  s('path', { class: 'curve-area', d: area }),
  s('path', { class: 'curve-line', d: line }),
  s('line', { class: 'curve-base', x1: L, x2: W - R, y1: BASE, y2: BASE }),
  ...Array.from({ length: 8 }, (_, i) => i * 100).filter((v) => !near(v)).map((v) => s('text', { class: 'curve-label', x: xOf(v), y: BASE + 16, 'text-anchor': 'middle' }, String(v))),
  s('text', { class: 'curve-label is-you', x: youX, y: BASE + 16, 'text-anchor': 'middle' }, String(sum.score)),
  s('line', { class: 'curve-you', x1: youX, x2: youX, y1: 24, y2: BASE }),
  s('rect', { class: 'curve-you-dot', x: youX - 3.5, y: yAt - 3.5, width: 7, height: 7 }),
  s('text', { class: 'curve-you-label', x: youX, y: 10, 'text-anchor': 'middle' }, 'YOU'),
  tram);
  return h('div', { class: 'res-curve' }, svg,
    h('p', { class: 'res-pct', text: `You beat an estimated ${pct}% of riders` }),
    h('p', { class: 'res-est', text: 'Estimated from answer rarity · no live player data' }));
}

// ───────────────────────────── ride log ─────────────────────────────

function rideLog(sum) {
  const rows = sum.results.map((r, i) => {
    const hit = r.outcome === 'hit';
    const info = tierInfo(hit ? r.tier : 0);
    const color = hit ? info.color : MISS.color;
    const w = hit ? r.points : 0; // % of the lane: 100 points = all the way
    return h('li', { class: 'log-row', style: { '--c': color, '--w': `${w}%` } },
      h('span', { class: 'log-n', text: String(i + 1) }),
      h('span', { class: 'log-pier', 'aria-hidden': 'true' }),
      h('span', { class: 'log-lane' },
        h('span', { class: 'log-line' }),
        h('span', { class: 'log-end' },
          h('span', { class: 'log-tram' }, icon('tram', { px: 1 })),
          h('span', { class: 'log-pts', text: String(r.points) }))),
      h('span', { class: 'sr-only', text: hit ? `Question ${i + 1}: ${r.answer}, ${info.name}, ${r.points} points.` : `Question ${i + 1}: no answer, 0 points.` }));
  });
  return h('div', { class: 'res-log' },
    h('div', { class: 'panel-head' }, h('h2', { class: 'log-k', text: 'Ride log' }), h('span', { class: 'panel-aside', text: 'Farther = rarer' })),
    h('ol', { class: 'log' }, ...rows));
}

// ───────────────────────────── answer review ─────────────────────────────

function hashString(str) { // same FNV-1a + finaliser as the engine, so picks match the reveal
  let x = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 0x01000193); }
  x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
  return x >>> 0;
}
function richPick(list, seed) {
  if (!list.length) return null;
  const len = (x) => (typeof x.f === 'string' ? x.f.trim().length : 0);
  const longest = Math.max(...list.map(len));
  const sorted = list.filter((x) => len(x) >= longest * 0.75).sort((x, y) => x.a.localeCompare(y.a, 'en'));
  return sorted[hashString(seed) % sorted.length] || null;
}
/** Mirrors engine deeperCut(): the rarest typeable answer above the floor, never your own. */
function deeperCutOf(list, own, floor, seed) {
  const above = list.filter((x) => x.t > floor && (!own || x.a !== own.a));
  if (!above.length) return null;
  const tiers = [...new Set(above.map((x) => x.t))].sort((a, b) => b - a);
  for (const t of tiers) {
    const typ = above.filter((x) => x.t === t && typeable(x.a));
    if (typ.length) return richPick(typ, `${seed}|deeper`);
  }
  return richPick(above.filter((x) => x.t === tiers[0]), `${seed}|deeper`);
}

function reviewRow(r, i, { sealed = false, engine = null, seed = '' } = {}) {
  const hit = r.outcome === 'hit';
  const info = tierInfo(hit ? r.tier : 0);
  const n = String(i + 1).padStart(2, '0');
  const sumRow = [
    h('span', { class: 'rv-n', text: n }),
    h('span', { class: 'rv-main' },
      h('span', { class: 'rv-prompt', text: r.prompt || 'Question' }),
      h('span', { class: `rv-you${hit ? '' : ' is-miss'}`, text: hit ? r.answer : COPY.noAnswer })),
    h('span', { class: 'rv-pts', style: { color: hit ? info.color : 'var(--muted)' } },
      hit ? tierIcon(r.tier, { size: 16 }) : null,
      h('span', { class: 'sr-only', text: hit ? ` ${info.name}` : ' Missed' }),
      ` ${r.points} pts`),
  ];
  if (sealed) return h('div', { class: 'rv is-sealed' }, h('div', { class: 'rv-sum' }, ...sumRow));
  const details = h('details', { class: 'rv' });
  const bodyHost = h('div', { class: 'rv-body' });
  details.append(h('summary', { class: 'rv-sum' }, ...sumRow, h('span', { class: 'rv-caret', 'aria-hidden': 'true' })), bodyHost);
  let built = false;
  details.addEventListener('toggle', () => {
    if (!details.open || built) return;
    built = true;
    const list = engine.review(r.promptId, true);
    const own = hit ? list.find((x) => x.a === r.answer) || null : null;
    const cut = deeperCutOf(list, own, hit ? (own ? own.t : r.tier) : 2, `${seed}|${r.promptId}`);
    buildReview(bodyHost, list, hit ? r.answer : null, cut ? cut.a : null);
  });
  return details;
}

function reviewPanel(engine, sum) {
  const items = sum.results.map((r, i) => reviewRow(r, i, { engine, seed: sum.dateKey }));
  return h('div', { class: 'res-review' },
    h('div', { class: 'review-head' }, h('h2', { class: 'review-t', text: 'Answer review' }), h('span', { class: 'panel-aside', text: `${items.length} questions` })),
    items.length ? h('div', { class: 'rv-list' }, ...items) : h('p', { class: 'res-note', text: 'No answers to review for this ride.' }));
}

/** Practice: your own answers only — the full lists open once those questions have run as dailies. */
function sealedPanel(sum) {
  const items = sum.results.map((r, i) => reviewRow(r, i, { sealed: true }));
  return h('div', { class: 'res-review res-sealed' },
    h('div', { class: 'review-head' }, h('h2', { class: 'review-t', text: 'Answer review' }), h('span', { class: 'panel-aside', text: `${items.length} questions` })),
    h('p', { class: 'sealed-note', text: COPY.sealedNote }),
    h('div', { class: 'rv-list' }, ...items));
}

/** Search box + tier chips + full list of accepted answers for one prompt. */
function buildReview(host, list, mine, deeperName = null) {
  if (deeperName) { const i = list.findIndex((x) => x.a === deeperName); if (i > 0) list = [list[i], ...list.slice(0, i), ...list.slice(i + 1)]; }
  let tierFilter = 0;
  let query = '';
  const counts = [0, 0, 0, 0, 0, 0];
  list.forEach((x) => { counts[x.t]++; });

  const search = h('input', { class: 'rv-search', type: 'search', placeholder: 'Search answers', 'aria-label': 'Search answers',
    autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false' });
  const count = h('p', { class: 'rv-count', 'aria-live': 'polite' });
  const chips = [h('button', { class: 'tchip is-on', type: 'button', 'aria-pressed': 'true', dataset: { t: '0' } },
    h('span', { class: 'tchip-name', text: 'All tiers' }), h('span', { class: 'tchip-n', text: String(list.length) }))];
  for (let t = TIERS.length - 1; t >= 1; t--) {
    if (!counts[t]) continue;
    const info = TIERS[t];
    chips.push(h('button', { class: 'tchip', type: 'button', 'aria-pressed': 'false', dataset: { t: String(t) }, style: { '--c': info.color } },
      h('span', { class: 'tchip-name', text: info.name }), h('span', { class: 'tchip-n', text: String(counts[t]) })));
  }
  const chipRow = h('div', { class: 'tchips', role: 'group', 'aria-label': 'Filter by tier' }, ...chips);

  let mineEl = null;
  const rows = list.map((x) => {
    const info = TIERS[x.t];
    const isMine = mine && x.a === mine;
    const isCut = deeperName && x.a === deeperName;
    const li = h('li', { class: `ans${isMine ? ' is-mine' : ''}`, style: { '--c': info.color } },
      h('div', { class: 'ans-top' },
        h('span', { class: 'ans-name', text: x.a }),
        isMine ? h('span', { class: 'you-badge', text: 'YOU' }) : null,
        isCut ? h('span', { class: 'cut-badge', text: 'Deeper cut' }) : null,
        h('span', { class: 'ans-pts' }, h('span', { class: 'sr-only', text: `${info.name} ` }), `+${x.points} pts`)),
      x.f ? h('p', { class: 'ans-fact', text: x.f }) : null);
    li._keys = [...x.aliases, x.f].map(value => normalize(value).replaceAll(' ', ''));
    li._t = x.t;
    if (isMine) mineEl = li;
    return li;
  });
  const ul = h('ul', { class: 'ans-list', tabindex: '0', 'aria-label': 'Accepted answers' }, ...rows);

  const apply = () => {
    const q = normalize(query).replaceAll(' ', '');
    let shown = 0;
    rows.forEach((li) => {
      const ok = (!tierFilter || li._t === tierFilter) && (!q || li._keys.some(key => key.includes(q)));
      li.hidden = !ok;
      if (ok) shown++;
    });
    count.textContent = shown === list.length ? `${list.length} answers` : `${shown} of ${list.length} answers`;
  };
  // Keep the player's own answer in view when it is listed; otherwise start from the top.
  const scrollToMine = () => {
    ul.scrollTop = mineEl && !mineEl.hidden ? Math.max(0, mineEl.offsetTop - 8) : 0; /* .ans-list is position:relative */
  };
  search.addEventListener('input', () => { query = search.value; apply(); ul.scrollTop = 0; });
  chipRow.addEventListener('click', (e) => {
    const b = e.target.closest('.tchip');
    if (!b) return;
    tierFilter = Number(b.dataset.t);
    chips.forEach((c) => { const on = c === b; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
    apply();
    scrollToMine();
  });

  clear(host).append(search, chipRow, count, ul);
  apply();
  // Scroll the player's own answer into view inside the list (not the page).
  requestAnimationFrame(scrollToMine);
}

