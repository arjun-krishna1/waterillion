// Play screen: one question at a time, laid out like a calm daily game.
//
//   top card   "QUESTION 1 OF 7" · seven squares · "0 PTS", then the prompt (and a one-line note)
//   bottom     timer ring · input · Submit; a compact toast just above it for wrong guesses
//   reveal     the same card grows: the answer, "Tier +45" in the tier colour, the 0 —tram— 700
//              track and one quiet fact line; a compact "Next question →" below. Timeout: clock +
//              "Time's up" + "0 points" + "One you could have said: X".
//
// The engine is the source of truth. We render from engine.on(state) and drive the clock with
// requestAnimationFrame: every frame calls engine.poll() (which flips an expired question into a
// timeout reveal) and reads engine.remainingMs() for the countdown ring.
// The reveal choreography (~1 s: answer pops, tier stamps, points count, tram glides) is skippable
// with a tap/Enter and instant under reduced motion. A 400 ms key guard stops accidental skips.

import { GAME, MISS, progressFor, stationFor } from '../config.js';
import { normalize } from '../engine.js';
import { h, s, put, icon, clear, tierInfo, countUp, announce, prefersReducedMotion } from '../ui.js';
import { tierIcon } from './icons.js';
import { WRONG, TOAST, TIMEOUT, COPY } from './copy.js';

const RING_R = 22;
const RING_C = 2 * Math.PI * RING_R;
const REVEAL_KEY_GUARD_MS = 400;
const CHOREO_MS = 1000;
const LOW_MS = 5000;
const RELAXED_MS = 45000;

export function mountPlay(ctx, host, opts = {}) {
  const { engine, audio } = ctx;
  const scene = () => ctx.scene; // the scene may arrive after we mount
  let disposed = false;
  let raf = 0;
  let toastTimer = 0;
  let lastSecs = null;
  let lastAriaSecs = null;
  let view = null;          // { phase, index } currently rendered
  let revealAt = 0;         // performance.now() when the reveal appeared
  let choreo = null;        // running reveal choreography
  let wrongIdx = Math.floor(Math.random() * WRONG.length);
  let localGuesses = [];    // repeat detection when the engine doesn't report state.guesses
  let qTotal = GAME.secondsPerQuestion * 1000; // this question's full duration (ring scale)
  let lastLow = false;

  // ── top card ──
  const qnum = h('span', { class: 'q-num' });
  const pts = h('span', { class: 'q-pts' });
  const strip = h('ol', { class: 'strip', 'aria-label': 'Ride progress' });
  for (let i = 0; i < GAME.questionsPerRide; i++) strip.append(h('li', { class: 'pip' }));
  const body = h('div', { class: 'q-body' });
  const card = h('div', { class: 'qcard' }, h('div', { class: 'q-head' }, qnum, strip, pts), body);

  // ── answer dock (persistent across questions so focus/keyboard survive) ──
  const ringFg = s('circle', { class: 'ring-fg', cx: 26, cy: 26, r: RING_R, 'stroke-dasharray': RING_C.toFixed(2), 'stroke-dashoffset': 0 });
  const ringNum = h('span', { class: 'ring-num', 'aria-hidden': 'true', text: String(GAME.secondsPerQuestion) });
  const ring = h('div', { class: 'ring', role: 'timer', 'aria-label': `${GAME.secondsPerQuestion} seconds left` },
    s('svg', { viewBox: '0 0 52 52', width: 52, height: 52, 'aria-hidden': 'true' },
      s('circle', { class: 'ring-bg', cx: 26, cy: 26, r: RING_R }), ringFg),
    ringNum);
  const input = h('input', {
    class: 'answer-input', type: 'text', id: 'answer', name: 'answer',
    placeholder: COPY.placeholder, 'aria-label': 'Your answer',
    autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false',
    enterkeyhint: 'send', maxlength: 120,
  });
  const submit = h('button', { class: 'btn btn-gold btn-submit', type: 'submit', text: 'Submit' });
  const form = h('form', { class: 'dock-form', autocomplete: 'off', on: { submit: onSubmit } }, ring, input, submit);
  const dock = h('div', { class: 'dock' }, form);

  // Wrong-guess toast: small icon, bold line, quiet line. Sits just above the dock.
  const toastT = h('strong', { class: 'toast-t' });
  const toastS = h('span', { class: 'toast-s' });
  const toastIco = h('span', { class: 'toast-ico', 'aria-hidden': 'true' }, icon('goose', { px: 2 }));
  const toast = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' },
    toastIco, h('span', { class: 'toast-txt' }, toastT, toastS));

  const nextBtn = h('button', { class: 'btn btn-gold btn-next', type: 'button', on: { click: onNextClick } });
  const nextWrap = h('div', { class: 'next-wrap', hidden: true }, nextBtn);
  const dockWrap = h('div', { class: 'dock-wrap' }, toast, dock, nextWrap);

  const section = h('section', { class: 'screen screen-play', 'aria-label': 'Ride' },
    card, h('div', { class: 'play-gap' }), dockWrap);
  host.append(section);

  // ── rendering ──

  function render(st) {
    if (disposed) return;
    if (st.phase === 'done') { finish(); return; }
    if (st.phase === 'idle') { ctx.go('home'); return; }
    const same = view && view.phase === st.phase && view.index === st.index;
    const witnessedReveal = view && view.phase === 'question' && view.index === st.index && st.phase === 'reveal';
    view = { phase: st.phase, index: st.index };
    if (same) return; // e.g. a wrong guess: nothing structural changed
    renderHead(st);
    renderStrip(st);
    if (st.phase === 'question') renderQuestion(st);
    else renderReveal(st, witnessedReveal);
  }

  function renderHead(st) {
    qnum.textContent = `Question ${st.index + 1} of ${st.total}`;
  }

  function setPts(v) { pts.textContent = `${v} pts`; }

  function renderStrip(st) {
    [...strip.children].forEach((li, i) => {
      clear(li);
      li.className = 'pip';
      li.style.removeProperty('--c');
      const r = st.results[i];
      let label;
      if (r) {
        const hit = r.outcome === 'hit';
        const info = tierInfo(hit ? r.tier : 0);
        li.classList.add(hit ? 'pip-hit' : 'pip-miss');
        li.style.setProperty('--c', hit ? info.color : MISS.color);
        li.append(icon(hit ? 'check' : 'close', { px: 1 }));
        label = hit ? `Question ${i + 1}: ${info.name}, ${r.points} points` : `Question ${i + 1}: missed, 0 points`;
      } else if (i === st.index && st.phase === 'question') {
        li.classList.add('pip-now');
        label = `Question ${i + 1}: now`;
      } else {
        label = `Question ${i + 1}: upcoming`;
      }
      li.append(h('span', { class: 'sr-only', text: label }));
    });
  }

  function renderQuestion(st) {
    stopChoreo();
    card.classList.remove('is-reveal', 'is-miss', 'is-gold');
    section.classList.remove('is-reveal');
    const p = st.prompt || {};
    put(clear(body),
      h('h2', { class: 'q-prompt', id: 'q-title', text: p.prompt || '' }),
      p.note ? h('p', { class: 'q-note', text: p.note }) : null);
    setPts(st.score);
    scene().setView('ride');
    scene().setProgress(progressFor(st.score), { animate: false });

    dock.hidden = false;
    nextWrap.hidden = true;
    hideToast();
    localGuesses = [];
    input.value = '';
    input.disabled = false;
    submit.disabled = false;
    lastSecs = null;
    lastAriaSecs = null;
    qTotal = questionTotal(st);
    updateClock();
    // Focus synchronously: when this runs inside a click/Enter handler mobile keeps the keyboard up.
    try { input.focus({ preventScroll: true }); } catch { input.focus(); }
  }

  /** The ring's full scale: this question's real duration (relaxed 45 s rides just work). */
  function questionTotal(st) {
    const rem = engine.remainingMs();
    const relaxed = st && typeof st.relaxed === 'boolean' ? st.relaxed
      : typeof engine.relaxed === 'boolean' ? engine.relaxed : null;
    const nominal = relaxed ? RELAXED_MS : GAME.secondsPerQuestion * 1000;
    return Math.max(Math.ceil(rem / 1000) * 1000, relaxed === null ? 0 : nominal, 1000);
  }

  // ── reveal ──

  function renderReveal(st, animate) {
    const last = st.last || {};
    const hit = last.outcome === 'hit';
    const tier = hit ? last.tier : 0;
    const info = tierInfo(tier);
    const from = st.score - (last.points || 0);
    const promptId = (st.prompt && st.prompt.id) || last.promptId;
    const list = promptId ? engine.review(promptId) : [];
    const motion = animate && !prefersReducedMotion();

    card.classList.add('is-reveal');
    card.classList.toggle('is-miss', !hit);
    card.classList.toggle('is-gold', hit && tier === 5);
    section.classList.add('is-reveal');
    dockWrap.classList.remove('is-low');
    hideToast();

    const step = (el, delay) => { if (el) { el.classList.add('rv-step'); el.style.setProperty('--d', `${delay}ms`); } return el; };
    const track = buildTrack(from, st.score);
    const nodes = [h('p', { class: 'sr-only', text: st.prompt ? st.prompt.prompt : '' })];
    let could = null;
    if (hit) {
      nodes.push(
        step(h('h2', { class: 'r-answer', id: 'q-title', text: last.answer }), 0),
        step(h('p', { class: 'r-tier stamp', style: { '--c': info.color } },
          tierIcon(tier, { size: 16, cls: 'r-ico' }),
          h('span', { class: 'r-tname', text: info.name }),
          h('span', { class: 'r-plus', text: `+${last.points}` })), 150),
        step(track.el, 250),
        last.fact ? step(h('p', { class: 'r-fact', text: last.fact }), 600) : null);
    } else {
      could = last.deeper || last.common || fallbackCommon(list);
      nodes.push(
        step(h('h2', { class: 'r-answer r-timeout', id: 'q-title' }, icon('clock', { px: 3 }), h('span', { text: TIMEOUT })), 0),
        step(h('p', { class: 'r-tier r-zero', style: { '--c': MISS.color }, text: '0 points' }), 150),
        step(track.el, 250),
        could ? step(h('p', { class: 'r-fact r-could' }, h('span', { class: 'r-could-k', text: 'One you could have said: ' }), h('strong', { text: could.a })), 500) : null);
    }
    put(clear(body), ...nodes);

    dock.hidden = true;
    nextWrap.hidden = false;
    nextBtn.textContent = st.index + 1 >= st.total ? COPY.lastQuestion : COPY.nextQuestion;
    input.blur();
    revealAt = performance.now();
    try { nextBtn.focus({ preventScroll: true }); } catch { nextBtn.focus(); }

    if (animate) {
      // Sounds, scene, announcement: once, only when the player saw it happen.
      if (hit) {
        audio.play(`hit${tier}`);
        scene().celebrate(tier);
        scene().setProgress(progressFor(st.score), { animate: true });
        if (tier >= 4) setTimeout(() => { if (!disposed) audio.play('honk'); }, 380);
        const st2 = stationFor(st.score);
        announce(`Accepted: ${last.answer}. ${info.name}, plus ${last.points} points. `
          + `${last.isNewFind ? 'New find, added to your Lore Book. ' : ''}`
          + `Score ${st.score}. ${st2.arrived ? 'Arrived at campus.' : `At ${st2.name}.`}${last.fact ? ` ${last.fact}` : ''}`);
      } else {
        audio.play('timeup');
        scene().miss();
        announce(`${TIMEOUT}. 0 points. Score ${st.score}.${could ? ` One you could have said: ${could.a}.` : ''}`);
      }
    } else {
      scene().setProgress(progressFor(st.score), { animate: false });
    }

    if (motion) startChoreo({ from, to: st.score, track });
    else { setPts(st.score); track.finish(); card.classList.add('rv-skip'); }
  }

  function startChoreo({ from, to, track }) {
    stopChoreo();
    card.classList.remove('rv-skip');
    nextBtn.classList.add('is-wait');
    setPts(from);
    const timers = [
      setTimeout(() => countUp(pts, from, to, 450, (v) => `${v} pts`), 250),
      setTimeout(() => track.run(), 300),
      setTimeout(() => endChoreo(), CHOREO_MS),
    ];
    choreo = { timers, to, track };
  }
  function endChoreo() {
    if (!choreo) return;
    const { timers, to, track } = choreo;
    timers.forEach(clearTimeout);
    choreo = null;
    track.finish();
    if (pts._countRaf) { cancelAnimationFrame(pts._countRaf); pts._countRaf = 0; }
    setPts(to);
    card.classList.add('rv-skip');
    nextBtn.classList.remove('is-wait');
  }
  function stopChoreo() {
    if (choreo) { choreo.timers.forEach(clearTimeout); choreo.track.stop(); choreo = null; }
    card.classList.remove('rv-skip');
    nextBtn.classList.remove('is-wait');
  }

  // ── clock ──

  function updateClock() {
    const rem = engine.remainingMs();
    if (rem > qTotal) qTotal = Math.ceil(rem / 1000) * 1000;
    ringFg.setAttribute('stroke-dashoffset', (RING_C * (1 - rem / qTotal)).toFixed(2));
    const secs = Math.ceil(rem / 1000);
    const low = rem > 0 && rem <= LOW_MS;
    if (low !== lastLow) {
      lastLow = low;
      ring.classList.toggle('is-low', low);
      dockWrap.classList.toggle('is-low', low);
    }
    if (secs !== lastSecs) {
      ringNum.textContent = String(secs);
      if (lastSecs !== null && secs < lastSecs && secs >= 1 && secs <= 5) audio.play('tick');
      lastSecs = secs;
      // Screen readers: refresh the timer label every 5 s, not every frame.
      if (lastAriaSecs === null || (secs % 5 === 0 && secs !== lastAriaSecs)) {
        ring.setAttribute('aria-label', `${secs} seconds left`);
        lastAriaSecs = secs;
      }
    }
  }

  function frame() {
    if (disposed) return;
    engine.poll(); // may flip to a timeout reveal (→ render via engine.on)
    if (view && view.phase === 'question') updateClock();
    else if (lastLow) { lastLow = false; ring.classList.remove('is-low'); dockWrap.classList.remove('is-low'); }
    raf = requestAnimationFrame(frame);
  }

  // ── input ──

  function onSubmit(e) {
    e.preventDefault();
    if (!view || view.phase !== 'question') return;
    const typed = input.value;
    const r = engine.guess(typed);
    if (!r || r.ok || r.reason === 'timeout' || r.reason === 'inactive') return; // render handles it
    if (r.reason === 'empty') { input.focus(); return; }

    const st = engine.state();
    const key = normalize(typed);
    let title = TOAST.wrong;
    let sub;
    let kind = 'wrong';
    if (r.reason === 'close') {
      // An ambiguous near-match: not a miss, just not specific enough.
      title = TOAST.close; sub = TOAST.closeSub; kind = 'close';
    } else if (r.repeat || r.reason === 'repeat') {
      title = TOAST.repeat; sub = TOAST.repeatSub; kind = 'repeat';
    } else {
      if (!Array.isArray(st.guesses)) {
        // Old engine: spot repeats ourselves.
        if (localGuesses.includes(key)) { title = TOAST.repeat; sub = TOAST.repeatSub; kind = 'repeat'; } else localGuesses.push(key);
      }
      if (!sub) {
        if (r.reason === 'nope' && r.line) { sub = r.line; kind = 'nope'; } else sub = nextWrongLine();
      }
    }
    audio.play(kind === 'close' ? 'ui' : 'wrong');
    showToast(title, sub, kind);
    if (!prefersReducedMotion() && kind !== 'close') {
      input.classList.remove('shake');
      void input.offsetWidth; // restart the animation
      input.classList.add('shake');
    }
    input.focus();
    input.select();
  }

  function nextWrongLine() {
    wrongIdx = (wrongIdx + 1) % WRONG.length;
    return WRONG[wrongIdx];
  }

  function showToast(title, sub, kind) {
    clearTimeout(toastTimer);
    toast.classList.remove('show', 'is-nope', 'is-close', 'is-repeat', 'is-wrong');
    void toast.offsetWidth;
    toastT.textContent = title;
    toastS.textContent = sub || '';
    toast.classList.add('show', `is-${kind}`);
    toastTimer = setTimeout(hideToast, kind === 'nope' ? 4200 : 2800);
  }
  function hideToast() {
    clearTimeout(toastTimer);
    toast.classList.remove('show');
  }

  function onNextClick() {
    if (choreo) { endChoreo(); return; }
    advance();
  }

  function advance() {
    if (!view || view.phase !== 'reveal') return;
    if (performance.now() - revealAt < REVEAL_KEY_GUARD_MS) return;
    audio.play('advance');
    engine.next();
  }

  function onKey(e) {
    if (!view || view.phase !== 'reveal' || e.defaultPrevented) return;
    if (document.querySelector('dialog[open]')) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault(); // stops the focused Next button from also clicking
      if (e.repeat) return;
      if (performance.now() - revealAt < REVEAL_KEY_GUARD_MS) return;
      if (choreo) { endChoreo(); return; }
      advance();
    }
  }

  // A tap on the reveal card skips the choreography.
  card.addEventListener('click', () => { if (choreo) endChoreo(); });

  function finish() {
    if (disposed) return;
    audio.play('arrive');
    ctx.go('results', { fromRide: true });
  }

  // ── lifecycle ──
  const off = engine.on(render);
  document.addEventListener('keydown', onKey);
  render(engine.state());
  if (opts.resumed && view && view.phase === 'question') announce('Ride resumed. The clock kept running.');
  raf = requestAnimationFrame(frame);

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    clearTimeout(toastTimer);
    stopChoreo();
    off();
    document.removeEventListener('keydown', onKey);
  };
}

// ───────────────────────────── the track ─────────────────────────────

/**
 * Reveal track: "0", a rail with the gold fill and the tram at progressFor(score), "700".
 * run() glides the tram from the old score to the new one with a little overshoot; finish() jumps
 * to the end. Returns { el, run, finish, stop }.
 */
function buildTrack(fromScore, toScore) {
  const p0 = progressFor(fromScore) * 100;
  const p1 = progressFor(toScore) * 100;
  const fill = h('span', { class: 'track-fill', style: { width: `${p0}%` } });
  const tram = h('span', { class: 'track-tram', style: { left: `${p0}%` } }, icon('tram', { px: 2 }));
  const st = stationFor(toScore);
  const el = h('div', { class: 'r-track' },
    h('span', { class: 'track-end', 'aria-hidden': 'true', text: '0' }),
    h('span', { class: 'track', 'aria-hidden': 'true' }, h('span', { class: 'track-rail' }, fill), tram),
    h('span', { class: 'track-end', 'aria-hidden': 'true', text: String(GAME.maxScore) }),
    h('span', { class: 'sr-only', text: st.arrived ? 'Arrived at campus.' : `At ${st.name}.` }));

  let rafId = 0;
  const set = (p) => { tram.style.left = `${p}%`; fill.style.width = `${Math.min(p, p1)}%`; };
  const finish = () => { cancelAnimationFrame(rafId); set(p1); };
  const run = () => {
    if (p1 <= p0 + 0.01) { finish(); return; }
    const t0 = performance.now();
    const dur = 600;
    const over = Math.min(2.2, (p1 - p0) * 0.12); // overshoot in % of the track, capped
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      let p;
      if (k < 0.75) { const e = 1 - Math.pow(1 - k / 0.75, 3); p = p0 + (p1 + over - p0) * e; } else { const e = (k - 0.75) / 0.25; p = p1 + over * (1 - e * e * (3 - 2 * e)); }
      set(p);
      if (k < 1) rafId = requestAnimationFrame(tick); else finish();
    };
    rafId = requestAnimationFrame(tick);
  };
  return { el, run, finish, stop: () => cancelAnimationFrame(rafId) };
}

function fallbackCommon(list) {
  return list.find((x) => x.t === 1) || list[list.length - 1] || null;
}
