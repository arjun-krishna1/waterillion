// Waterillion — app entry. Wires the engine, audio and pixel scene to the screens:
//
//   home ─ Start → play (question ⇄ reveal ×7) → results
//   #rides  past rides (archive / replay / view results)
//   #how    how-to-play dialog, over whatever screen is showing
//   #lore   the Lore Book dialog, over whatever screen is showing
//
// Screens are plain functions in js/ui/*.js: mountX(ctx, host, opts) → dispose(). `ctx` is the app
// object built here (engine, audio, scene, navigation helpers).

import { GAME, CATEGORIES, progressFor } from './config.js';
import { createEngine, dateKeyFor, rideNoFor } from './engine.js';
import { createAudio } from './audio.js';
import { h, icon, clear, fmtDate, confirmDialog, prefersReducedMotion } from './ui.js';
import { mountHome } from './ui/home.js';
import { mountPlay } from './ui/play.js';
import { mountResults } from './ui/results.js';
import { mountRides } from './ui/rides.js';
import { openHow, INTRO_KEY } from './ui/how.js';
import { openLore } from './ui/lore.js';
import { openPractice } from './ui/practice.js';

const SOUND_KEY = 'waterlillion:sound'; // storage key: stays stable across renames

// ───────────────────────────── storage (localStorage may be missing or throw) ─────────────────────
const storage = {
  get(key) {
    try { return window.localStorage ? window.localStorage.getItem(key) : null; } catch { return null; }
  },
  set(key, value) {
    try { if (window.localStorage) window.localStorage.setItem(key, value); } catch { /* full / blocked */ }
  },
};

// A scene stand-in so the game runs over the CSS dusk backdrop when scene.js is missing or throws.
const NULL_SCENE = {
  setView() {}, setProgress() {}, celebrate() {}, miss() {}, setReducedMotion() {},
  start() {}, stop() {}, resize() {}, isNull: true,
};

// ───────────────────────────── the app context shared with every screen ───────────────────────────
const ctxStorage = storage;
const ctx = {
  engine: null,
  audio: createAudio(),
  scene: NULL_SCENE,
  load: { state: 'loading', error: null },  // 'loading' | 'ready' | 'error'
  screen: 'home',
  /** Navigate to a screen ('home' | 'play' | 'results' | 'rides'). */
  go,
  /** Start or resume a ride and show it (or its results when already finished). */
  ride: beginRide,
  /** Retry loading the questions after a failure. */
  retryLoad: loadQuestions,
  /** Guarded home/rides navigation used by header and in-screen links. */
  nav,
  /** Opens the practice picker (mixed + themed rides). */
  practice: () => openPracticeSheet(),
  /** Opens the Lore Book (#lore). */
  openLore: () => setHash('lore'),
  storage: null, // set below (the localStorage wrapper)
  soundOn: () => ctx.audio.enabled,
  todayKey: () => (ctx.engine ? ctx.engine.today().dateKey : dateKeyFor(Date.now())),
};
ctx.storage = ctxStorage;
window.__wl = { engine: null, audio: ctx.audio, scene: null }; // testing hook only

let current = null;   // { name, dispose }
let howDialog = null; // open how-to-play dialog handle
let loreDialog = null; // open Lore Book dialog handle
let practiceDialog = null;
let els = {};         // shell elements

// ───────────────────────────── shell ─────────────────────────────

function buildShell() {
  const root = document.getElementById('app');
  clear(root);

  const soundBtn = h('button', { class: 'icon-btn', type: 'button', id: 'btn-sound', on: { click: toggleSound } });
  const dateEl = h('span', { class: 'hdr-date', 'aria-hidden': 'true' });

  const ridesBtn = h('button', { class: 'icon-btn', type: 'button', id: 'btn-rides', 'aria-label': 'Past rides', title: 'Past rides', on: { click: () => nav('rides') } }, icon('calendar', { px: 2 }));
  const header = h('header', { class: 'hdr' },
    h('button', {
      class: 'brand', type: 'button', 'aria-label': `${GAME.name} — home`,
      on: { click: () => nav('home') },
    },
    h('span', { class: 'brand-tram' }, icon('tram', { px: 1 })),
    h('span', { class: 'brand-text' },
      h('span', { class: 'brand-word', 'aria-hidden': 'true', text: GAME.name }),
      dateEl)),
    h('nav', { class: 'hdr-actions', 'aria-label': 'Game menu' },
      soundBtn,
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'How to play', title: 'How to play', on: { click: () => setHash('how') } }, icon('infoRing', { px: 2 })),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Lore Book', title: 'Lore Book', on: { click: () => setHash('lore') } }, icon('book', { px: 2 })),
      ridesBtn,
    ),
  );
  const main = h('main', { class: 'screen-host', id: 'main' });
  root.append(header, main);
  els = { root, header, main, soundBtn, dateEl, ridesBtn };
  renderSoundBtn();
  renderDate();
}

/** The tiny line under the header wordmark during a ride or its results: which ride this is. */
function renderDate() {
  const key = ctx.todayKey();
  const st = ctx.engine && (ctx.screen === 'play' || ctx.screen === 'results') ? ctx.engine.state() : null;
  let text = '';
  if (st && st.mode === 'practice') {
    // Short theme words keep the line on one line at every width ("Practice · Lore").
    const SHORT = { campus: 'Campus', food: 'Food', lore: 'Lore', life: 'Co-op', city: 'City' };
    const theme = st.theme && CATEGORIES[st.theme] ? (SHORT[st.theme] || CATEGORIES[st.theme].label) : 'Mixed';
    text = `Practice · ${theme}`;
  } else if (st && st.mode === 'replay') {
    text = `Replay · ${fmtDate(st.dateKey, { year: true })}`;
  } else if (st && st.mode === 'archive') {
    text = `#${rideNoFor(st.dateKey)} · ${fmtDate(st.dateKey, { year: true })}`;
  } else if (st || ctx.screen === 'rides') {
    text = fmtDate(key, { year: true });
  }
  els.dateEl.textContent = text.toUpperCase();
  els.dateEl.hidden = !text;
  // Like a ferry with no timetable mid-crossing: the calendar hides during a ride.
  els.ridesBtn.hidden = ctx.screen === 'play';
}

function renderSoundBtn() {
  const on = ctx.audio.enabled;
  clear(els.soundBtn).append(icon(on ? 'soundOn' : 'soundOff', { px: 2 }));
  els.soundBtn.setAttribute('aria-label', on ? 'Sound on — mute' : 'Sound off — unmute');
  els.soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  els.soundBtn.title = on ? 'Sound on' : 'Sound off';
}

function toggleSound() {
  const on = !ctx.audio.enabled;
  ctx.audio.unlock();
  ctx.audio.setEnabled(on);
  storage.set(SOUND_KEY, on ? '1' : '0');
  renderSoundBtn();
  if (on) ctx.audio.play('ui');
}

// ───────────────────────────── navigation ─────────────────────────────

const SCENE_VIEW = { home: 'home', play: 'ride', results: 'results', rides: 'results' };

let boarding = 0;
function go(name, opts = {}) {
  boarding++;
  if (current) { try { current.dispose(); } catch (e) { setTimeout(() => { throw e; }); } }
  current = null;
  ctx.screen = name;
  document.body.dataset.screen = name;
  clear(els.main);
  window.scrollTo(0, 0);
  ctx.scene.setView(SCENE_VIEW[name] || 'home');
  if (name !== 'play' && name !== 'results') ctx.scene.setProgress(0, { animate: false });
  if (practiceDialog) practiceDialog.close();
  const mount = { home: mountHome, play: mountPlay, results: mountResults, rides: mountRides }[name] || mountHome;
  const dispose = mount(ctx, els.main, opts) || (() => {});
  current = { name, dispose };
  if (name !== 'rides' && ctx.load.state !== 'loading' && location.hash === '#rides') setHash('');
  renderDate();
}

let loadedOn;
async function fetchJSON(path) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (!res.ok) throw new Error(path + ' HTTP ' + res.status);
  return res.json();
}

async function ensureEdition(engine, date) {
  if (engine.needsEdition(date)) engine.loadEdition(date, await fetchJSON('data/daily/' + date + '.json'));
}

/** Load the selected day's answers before starting its timer. */
async function beginRide({ mode, dateKey, theme, silent = false } = {}) {
  if (!ctx.engine) return null;
  ctx.audio.unlock();
  storage.set(INTRO_KEY, '1'); // any ride boarded counts as having seen the explainer
  // A tab left open overnight may predate the next edition's deployment.
  if (loadedOn !== ctx.todayKey() && !(await loadQuestions())) return null;
  const ticket = ++boarding;
  if (mode !== 'practice') {
    try {
      await ensureEdition(ctx.engine, dateKey ?? ctx.todayKey());
    } catch (error) {
      if (ticket === boarding) showLoadError(error);
      return null;
    }
    if (ticket !== boarding) return null;
  }
  const args = { mode, dateKey };
  if (mode === 'practice' && theme !== undefined) args.theme = theme;
  let st;
  try {
    st = ctx.engine.startRide(args);
  } catch (err) {
    // An older engine without themes, or a theme it doesn't know: fall back to a mixed ride.
    if (args.theme === undefined) throw err;
    st = ctx.engine.startRide({ mode, dateKey });
  }
  if (st.phase === 'done') {
    go('results', { fromRide: false });
  } else {
    if (!silent) ctx.audio.play('start');
    go('play', { resumed: silent });
  }
  return st;
}

/**
 * Leaving an unfinished ride asks first. The daily ride can't be abandoned (its clock keeps
 * running) — we say so and only leave on request. Other rides are dropped when the player leaves.
 * Resolves true when navigation may proceed.
 */
async function guardLeave() {
  if (ctx.screen !== 'play' || !ctx.engine) return true;
  const st = ctx.engine.state();
  if (st.phase !== 'question' && st.phase !== 'reveal') return true;
  if (st.mode === 'daily') {
    if (st.phase === 'reveal') return true; // nothing is ticking on a reveal
    return confirmDialog({
      title: 'The train doesn’t wait',
      body: ['Today’s ride can’t be paused. The clock keeps running while you’re away.',
        'You can hop back on from the home screen.'],
      confirm: 'Leave anyway',
    });
  }
  const what = st.mode === 'practice' ? 'practice ride' : st.mode === 'replay' ? 'replay' : `${fmtDate(st.dateKey)} ride`;
  // Rare finds are already in the Lore Book; only the score is dropped.
  const ok = await confirmDialog({
    title: `Leave this ${what}?`,
    body: [st.mode === 'archive'
      ? 'This ride’s score will be dropped. You can start it again from Past rides.'
      : 'This ride’s score will be dropped. Anything you added to the Lore Book stays.'],
    confirm: 'Get off here',
    danger: true,
  });
  if (ok) ctx.engine.abandon();
  return ok;
}

async function nav(target) {
  if (!(await guardLeave())) return;
  if (target === 'rides') {
    if (location.hash === '#rides') go('rides'); else setHash('rides');
  } else {
    go('home');
  }
}

/** Plain #name hashes only. Clearing uses replaceState so it doesn't fire a route. */
function setHash(name) {
  if (name) {
    if (location.hash === `#${name}`) route();
    else location.hash = name;
    return;
  }
  if (!location.hash) return;
  try { history.replaceState(null, '', location.pathname + location.search); } catch { location.hash = ''; }
}

function route() {
  const name = location.hash.replace(/^#/, '');
  if (name === 'how') {
    if (loreDialog) loreDialog.close();
    if (!howDialog) {
      howDialog = openHow({ ctx, onClose: () => { howDialog = null; if (location.hash === '#how') setHash(''); } });
    }
    return;
  }
  if (name === 'lore') {
    if (howDialog) howDialog.close();
    if (!loreDialog) {
      loreDialog = openLore(ctx, { onClose: () => { loreDialog = null; if (location.hash === '#lore') setHash(''); } });
    }
    return;
  }
  if (howDialog) howDialog.close();
  if (loreDialog) loreDialog.close();
  if (name === 'rides') {
    if (ctx.screen !== 'rides') {
      guardLeave().then((ok) => { if (ok) go('rides'); else setHash(''); });
    }
  } else if (ctx.screen === 'rides') {
    go('home');
  }
}

// ───────────────────────────── practice picker ─────────────────────────────

async function openPracticeSheet() {
  if (!ctx.engine || practiceDialog) return;
  if (!(await guardLeave())) return;
  practiceDialog = openPractice(ctx, { onClose: () => { practiceDialog = null; } });
}

// ───────────────────────────── data + engine ─────────────────────────────

/** Global "nope" easter eggs (optional file; a 404 or bad JSON just means none). */
async function loadNopes() {
  try {
    const res = await fetch('data/nopes.json', { cache: 'no-cache' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : (data && Array.isArray(data.nopes) ? data.nopes : []);
  } catch { return []; }
}

function showLoadError(error) {
  ctx.engine = null;
  ctx.load = { state: 'error', error };
  go('home');
}

async function loadQuestions() {
  ctx.load = { state: 'loading', error: null };
  if (ctx.screen === 'home') go('home');
  try {
    loadedOn = dateKeyFor(Date.now());
    const [data, daily, nopes] = await Promise.all([
      fetchJSON('data/questions.json'), fetchJSON('data/daily/index.json'), loadNopes(),
    ]);
    const prompts = Array.isArray(data) ? data : data.prompts;
    const engine = createEngine({ prompts, daily, nopes, storage });
    await ensureEdition(engine, loadedOn);
    ctx.engine = engine;
    window.__wl.engine = ctx.engine;
    ctx.load = { state: 'ready', error: null };
    return true;
  } catch (err) {
    showLoadError(err);
    return false;
  }
}

// ───────────────────────────── scene (optional) ─────────────────────────────

async function loadScene() {
  const canvas = document.getElementById('scene');
  try {
    const mod = await import('./scene.js');
    if (typeof mod.createScene !== 'function') throw new Error('createScene missing');
    const scene = mod.createScene(canvas, { season: 'auto' });
    scene.setReducedMotion(prefersReducedMotion());
    scene.setView(SCENE_VIEW[ctx.screen] || 'home');
    if (ctx.engine && (ctx.screen === 'play' || ctx.screen === 'results')) {
      const st = ctx.engine.state();
      scene.setProgress(progressFor(st.score), { animate: false });
    }
    scene.start();
    ctx.scene = scene;
    window.__wl.scene = scene;
    document.body.classList.add('has-scene');
  } catch (err) {
    // No scene: the CSS dusk gradient behind the canvas carries the look.
    canvas.hidden = true;
    ctx.scene = NULL_SCENE;
    console.warn(`${GAME.name}: scene unavailable, using CSS backdrop.`, err); // eslint-disable-line no-console
  }
}

// ───────────────────────────── viewport (on-screen keyboard) ─────────────────────────────

function watchViewport() {
  const rootStyle = document.documentElement.style;
  const vv = window.visualViewport;
  const sync = () => {
    const height = vv ? vv.height : window.innerHeight;
    const top = vv ? vv.offsetTop : 0;
    rootStyle.setProperty('--vh', `${Math.round(height)}px`);
    rootStyle.setProperty('--vtop', `${Math.round(top)}px`);
    // Keyboard height ≈ what the visual viewport lost at the bottom of the layout viewport.
    rootStyle.setProperty('--kb', `${Math.max(0, Math.round(window.innerHeight - height - top))}px`);
  };
  sync();
  if (vv) { vv.addEventListener('resize', sync); vv.addEventListener('scroll', sync); }
  window.addEventListener('resize', sync);
}

// ───────────────────────────── boot ─────────────────────────────

let started = false;
async function start(saved) {
  if (started) return;
  started = true;
  const soundPref = storage.get(SOUND_KEY);
  ctx.audio.setEnabled(soundPref !== '0');

  buildShell();
  watchViewport();
  // First gesture unlocks WebAudio (browsers keep it suspended until then).
  const unlock = () => ctx.audio.unlock();
  window.addEventListener('pointerdown', unlock, { capture: true });
  window.addEventListener('keydown', unlock, { capture: true });
  try {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener('change', () => ctx.scene.setReducedMotion(mq.matches));
  } catch { /* old browsers */ }

  go('home');                 // loading state straight away
  const scenePromise = loadScene();
  const ok = await loadQuestions();
  window.addEventListener('hashchange', route);
  if (!ok) return;

  // Decide the first real screen.
  const engine = ctx.engine;
  const hash = location.hash.replace(/^#/, '');
  const ip = engine.inProgress();
  const sameRide = ip && saved && saved.screen === 'play' && saved.mode === ip.mode
    && (ip.mode === 'practice' || ip.dateKey === saved.dateKey);
  if (hash === 'rides') {
    go('rides');
  } else if (sameRide) {
    beginRide({ mode: ip.mode, dateKey: ip.dateKey, silent: true });
  } else if (saved && saved.screen === 'results' && (saved.mode === 'daily' || saved.mode === 'archive')
    && saved.dateKey && engine.history()[saved.dateKey]) {
    const mode = saved.dateKey === engine.today().dateKey ? 'daily' : 'archive';
    beginRide({ mode, dateKey: saved.dateKey, silent: true });
  } else {
    go('home');
  }
  if (hash === 'how' || hash === 'lore') route();
  await scenePromise;
}

// Snapshot for hot reload: which screen and ride to restore.
try {
  window.claude?.hot?.snapshot?.(() => {
    const st = ctx.engine ? ctx.engine.state() : null;
    return { screen: ctx.screen, mode: st ? st.mode : null, dateKey: st ? st.dateKey : null };
  });
} catch { /* host without hot reload */ }

const boot = (saved) => start(saved || {});
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);

export { ctx };
