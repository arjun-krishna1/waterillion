// Home screen, deliberately bare: a mono kicker with the date, the huge pixel logo, the art, and at
// the bottom one compact button with two short lines under it. States: loading · load error ·
// fresh ("Start →") · daily in progress ("Continue →") · daily done ("See today's result →").

import { GAME } from '../config.js';
import { dateKeyFor } from '../engine.js';
import { h, put, fmtDate } from '../ui.js';
import { COPY } from './copy.js';

/**
 * Keeps a one-line heading inside its box with any font (web font, fallback, or a slow load):
 * measures the text and scales the font size down until it fits. Returns a dispose function.
 */
export function fitText(el, { min = 18 } = {}) {
  let raf = 0;
  const fit = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      if (!el.isConnected) return;
      el.style.fontSize = '';
      const box = el.parentElement ? el.parentElement.clientWidth : el.clientWidth;
      const cs = getComputedStyle(el);
      const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      const avail = box - pad - 6; // the drop shadow sits outside the glyphs
      const need = el.scrollWidth - pad;
      if (avail > 0 && need > avail) {
        const size = parseFloat(cs.fontSize);
        el.style.fontSize = `${Math.max(min, Math.floor(size * (avail / need)))}px`;
      }
    });
  };
  fit();
  let ro = null;
  try { ro = new ResizeObserver(fit); if (el.parentElement) ro.observe(el.parentElement); } catch { window.addEventListener('resize', fit); }
  try {
    if (document.fonts) {
      document.fonts.ready.then(fit);
      document.fonts.addEventListener('loadingdone', fit);
    }
  } catch { /* no font loading API */ }
  return () => {
    cancelAnimationFrame(raf);
    if (ro) ro.disconnect(); else window.removeEventListener('resize', fit);
    try { document.fonts && document.fonts.removeEventListener('loadingdone', fit); } catch { /* ignore */ }
  };
}

export function mountHome(ctx, host) {
  const { engine, load } = ctx;
  const todayKey = engine ? engine.today().dateKey : dateKeyFor(Date.now());
  let timer = 0;

  const logo = h('h1', { class: 'logo', text: GAME.name });
  const kicker = h('p', { class: 'home-kicker', text: `Daily Waterloo trivia · ${fmtDate(todayKey, { year: true })}` });
  const top = h('div', { class: 'home-top' }, kicker, logo);
  const dock = h('div', { class: 'home-dock' });
  const section = h('section', { class: 'screen screen-home', 'aria-label': 'Home' }, top, h('div', { class: 'home-gap' }), dock);
  host.append(section);
  const unfit = fitText(logo, { min: 24 });

  // Tiny easter egg: tapping the logo honks.
  logo.addEventListener('click', () => { ctx.audio.unlock(); ctx.audio.play('honk'); });

  const meta = () => [
    h('p', { class: 'home-meta', text: `${GAME.questionsPerRide} questions · ${GAME.secondsPerQuestion}s each` }),
    h('p', { class: 'home-hint', text: COPY.homeHint }),
  ];
  const cta = (text, on, extra = {}) => h('button', { class: 'btn btn-gold btn-cta', type: 'button', text, on: on ? { click: on } : undefined, ...extra });

  if (load.state === 'loading' || !engine) {
    if (load.state === 'error') {
      put(dock, h('p', { class: 'home-error', role: 'alert', text: COPY.loadError }),
        cta(COPY.retry, () => ctx.retryLoad().then((ok) => ok && ctx.go('home'))));
    } else {
      put(dock, cta(COPY.boarding, null, { disabled: true, 'aria-busy': 'true' }), ...meta());
    }
    return () => { unfit(); };
  }

  const todayRec = engine.history()[todayKey];
  const ip = engine.inProgress();
  const dailyIp = ip && ip.mode === 'daily';
  const board = () => ctx.ride({ mode: 'daily' });

  if (todayRec) {
    put(dock, cta(COPY.seeResult, board), ...meta());
  } else if (dailyIp) {
    put(dock, cta(COPY.continue, board), ...meta());
  } else {
    put(dock, cta(COPY.start, board), ...meta());
  }
  // Midnight: a new ride.
  timer = setInterval(() => { if (engine.today().dateKey !== todayKey) ctx.go('home'); }, 5000);
  return () => { clearInterval(timer); unfit(); };
}
