// Waterillion scene shell — owns the canvas, the frame loop, season, reduced motion and effect
// timing, and delegates the painting to two views (see ART.md "Module contract"):
//   js/scene/home.js → createHomeView({ pal, season })   (static import)
//   js/scene/ride.js → createRideView({ pal, season })   (lazy, guarded dynamic import)
// Until ride.js has loaded — or if it fails to load or throws — 'ride' and 'results' draw the home
// view, so the scene never breaks.
//
// The canvas backing store is the logical size (ceil(cssW / PIXEL) × ceil(cssH / PIXEL)); CSS
// stretches it with `image-rendering: pixelated`.
//
// 'results' = the ride view drawn with fx.dim = 0.65. The SHELL applies the dimming (one translucent
// #17121f fillRect after view.draw); views may read fx.dim only to calm their own motion.
import { PIXEL, palette } from './scene/core.js';
import { createHomeView } from './scene/home.js';

const FPS_GAP = 1000 / 30 - 1;          // ≤ 30 fps
const DIM = 0.65;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export function createScene(canvas, { season = 'auto' } = {}) {
  if (season !== 'winter' && season !== 'summer') {
    const m = new Date().getMonth();                     // auto: winter Dec–Mar
    season = (m === 11 || m <= 2) ? 'winter' : 'summer';
  }
  const pal = palette(season);
  const ctx = canvas.getContext('2d', { alpha: false });
  try { canvas.style.imageRendering = 'pixelated'; } catch (e) { /* ignore */ }

  const home = createHomeView({ pal, season });
  let ride = null, rideState = 'idle';                    // idle | loading | ready | failed
  let view = 'home';
  let progress = 0;
  let reduced = false;
  try { reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { /* ignore */ }

  let W = 0, H = 0;
  const sized = new WeakMap();                            // view → "WxH" it was last resized to
  let running = false, raf = 0, lastDraw = -1e9;
  const t0 = performance.now();
  let cele = null, missT = -1e9;
  const now = () => (performance.now() - t0) / 1000;

  function loadRide() {
    if (rideState !== 'idle') return;
    rideState = 'loading';
    import('./scene/ride.js').then((m) => {
      if (typeof m.createRideView !== 'function') throw new Error('createRideView missing');
      ride = m.createRideView({ pal, season });
      ride.setProgress(progress, false);
      rideState = 'ready';
      draw();
    }).catch((e) => { rideState = 'failed'; ride = null; console.warn('scene: ride view unavailable, showing home', e); });
  }

  function ensureSize(v) {
    const key = W + 'x' + H;
    if (sized.get(v) !== key) { v.resize(W, H); sized.set(v, key); }
  }

  function resize() {
    const cw = canvas.clientWidth || window.innerWidth || 390, ch = canvas.clientHeight || window.innerHeight || 844;
    const nW = Math.max(16, Math.ceil(cw / PIXEL)), nH = Math.max(16, Math.ceil(ch / PIXEL));
    if (nW === W && nH === H) return;
    W = nW; H = nH;
    canvas.width = W; canvas.height = H;
    ctx.imageSmoothingEnabled = false;
    draw();
  }

  function fx(t) {
    return {
      celebrate: cele ? { tier: cele.tier, age: t - cele.t } : null,
      miss: t - missT < 1 ? { age: t - missT } : null,
      reduced,
      dim: view === 'results' ? DIM : 0,
    };
  }

  function draw() {
    if (!W || !H) return;
    const t = now();
    if (cele && t - cele.t > 4) cele = null;
    const f = fx(t);
    let v = home;
    if (view !== 'home' && rideState === 'ready' && ride) v = ride;
    try {
      ensureSize(v);
      v.draw(ctx, t, f);
    } catch (e) {
      if (v === ride) {                                   // a broken ride view must never break the scene
        console.warn('scene: ride view threw, falling back to home', e);
        rideState = 'failed'; ride = null;
        ensureSize(home); home.draw(ctx, t, f);
      } else throw e;
    }
    if (f.dim > 0) { ctx.globalAlpha = f.dim; ctx.fillStyle = '#17121f'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    if (f.miss && f.miss.age < 0.3) {                     // small dull flicker
      ctx.globalAlpha = (Math.floor(f.miss.age * 20) % 2 ? 0.08 : 0.18); ctx.fillStyle = '#17121f'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    }
  }

  function loop(ts) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    if (document.hidden) return;
    const t = now();
    const busy = !reduced || cele || t - missT < 0.5 || view !== 'home';
    const gap = busy ? FPS_GAP : 500;
    if (ts - lastDraw < gap) return;
    lastDraw = ts;
    draw();
  }

  // Rebuilding the cached layers takes a few hundred ms, so live window drags are debounced.
  let rT = 0;
  const onResize = () => { clearTimeout(rT); rT = setTimeout(resize, W ? 140 : 0); };
  try { new ResizeObserver(onResize).observe(canvas); } catch (e) { window.addEventListener('resize', onResize); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });

  const api = {
    setView(v) {
      if (v !== 'home' && v !== 'ride' && v !== 'results') return;
      view = v;
      if (v !== 'home') loadRide();
      draw();
    },
    setProgress(p, { animate = true } = {}) {
      progress = clamp(+p || 0, 0, 1);
      if (ride) ride.setProgress(progress, !!animate && !reduced);
      draw();
    },
    celebrate(tier = 1) { cele = { tier: clamp(tier | 0, 1, 5), t: now() }; draw(); },
    miss() { missT = now(); draw(); },
    setReducedMotion(b) { reduced = !!b; draw(); },
    start() { if (running) return; running = true; raf = requestAnimationFrame(loop); },
    stop() { running = false; cancelAnimationFrame(raf); },
    resize,
    get view() { return view; },
    get progress() { return progress; },
    get size() { return [W, H]; },
    /** Test hook: draw one frame and return how long it took (ms). */
    _drawTimed() { const a = performance.now(); draw(); return performance.now() - a; },
  };
  resize();
  return api;
}
