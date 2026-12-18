// Waterillion — the RIDE view: first-person from the ION cab, heading up the track to UW at winter
// golden hour. Contract (ART.md): createRideView({ pal, season }) → { resize, setProgress, draw }.
//
// Layers, back → front (cached unless noted):
//   sky (float-painted, quantized) · stars* · campus at bridge distance zb (re-painted per scale step)
//   · steam*, window flicker*, bridge walkers* · corridor ground phase (one of NPH pre-rendered loop
//   phases) · static rails · mast shadows* · beyond-fence trees, lamps, pools, walkers* · fence phase
//   · catenary wires* · masts, signals, cabinets, km posts, geese* · station sign* · flying geese,
//   snow, sparkles, speed lines* · cab: dash, route display*, plush goose*      (* = drawn per frame)
import { createBuffer, put, glow, sample, mix, hash, fbm, quantize, makeCanvas, bayer, pixelsToCanvas } from './core.js';
import { CAM_H, PZ, NPH, STEP, T0, T1, RAIL, FENCE_R, FENCE_L, MAST_R, MAST_L, TRAIL0, TRAIL1, createGroundPainter } from './ride-ground.js';
import { paintCampus, BRIDGE, SIGN, PLAT_LEN, STACK } from './ride-campus.js';
import { createSpriteKit, gooseSprites, bucketOf, scaleOf, textWidth, drawText, flipX, MAX_TREE_S } from './ride-sprites.js';
import { clamp, zbOf, zEff } from './ride-util.js';
import { paintRideSky } from './ride-sky.js';
import { drawStop, STOP_LEN, boardLines, stopName, DWELL_Z } from './ride-stops.js';

export { zbOf };
const MAST_GAP = 28.8;
const EASE_S = 1.2;
const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u));
const rgb = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
const R = Math.round;

export function createRideView({ pal, season }) {
  const winter = season !== 'summer';
  const SK = pal.sky, G = pal.ground, GL = pal.glow, I = pal.ink, M = pal.metal, S = pal.stone, CL = pal.cloud, TR = pal.tram, GS = pal.glass;
  const C = {};                                   // css colour strings, cached
  const cs = (c) => { const k = c.join(); return C[k] || (C[k] = rgb(c)); };
  const geese = gooseSprites(pal);
  const flyR = geese.fly.map(flipX);

  let W = 0, H = 0, L = null;
  let skyBuf = null, skyCv = null, stars = [];
  let gp = null, phases = [], railsCv = null, kit = null;
  let campus = null, campusFrames = 0;
  let cabCv = null;
  let flakes = [];
  let prog = 0, pFrom = 0, pTo = 0, pT0 = -1, animating = false;
  let stop = null, stopFor = -1, firstStop = true;          // the platform of the stop just reached
  let steps = 0, acc = 0, lastT = -1, curSpeed = 0, jumped = false;
  const stats = {};

  // ── layout ──
  function layout(w, h) {
    const vy = R(h * 0.55);                          // low horizon: the campus and sky get the stage
    const dashTop = R(h * 0.845);
    // focal length: phone portrait keeps 5.4 m of hidden ground under the dash; wide screens get a
    // longer lens so the campus still has a stage instead of shrinking into a strip
    const f = Math.max((dashTop - vy) * 5.4 / CAM_H, w * 0.4);
    return { W: w, H: h, vy, dashTop, f, cx: w / 2 };
  }
  const sx = (X, z) => L.cx + X * L.f / z;
  const sy = (Y, z) => L.vy + (CAM_H - Y) * L.f / z;

  // ── sky (ride-sky.js: the home view's sky family, glow centred on the vanishing point) ──
  let clouds = [];
  function paintSky() {
    const sk = paintRideSky(L, pal);
    skyBuf = sk.buf; skyCv = sk.canvas; clouds = sk.clouds; stars = sk.stars;
  }
  function skyAt(x, y) {
    x = clamp(x | 0, 0, W - 1); y = clamp(y | 0, 0, skyBuf.h - 1);
    const i = (y * W + x) * 3;
    return [skyBuf.rgb[i], skyBuf.rgb[i + 1], skyBuf.rgb[i + 2]];
  }
  const hazeCol = (side) => mix(skyAt(R(L.cx + side * W * 0.3), L.vy - R(L.f * 0.05)), SK[3], 0.68);

  // ── cab (static part) ──
  function paintCab() {
    const { dashTop, cx } = L;
    const cv = makeCanvas(W, H), ctx = cv.getContext('2d');
    const set = (c) => { ctx.fillStyle = cs(c); };
    const dot = (x, y, c) => { set(c); ctx.fillRect(x, y, 1, 1); };
    // the binnacle hump in the middle carries the route display
    const dw = Math.min(70, Math.max(52, Math.round(W * 0.28)));
    const hump = (x) => { const d = Math.abs(x + 0.5 - cx) / (dw / 2 + 6); return d < 1 ? Math.round(7 * Math.min(1, (1 - d) * 3.2)) : 0; };
    for (let x = 0; x < W; x++) {
      const top = dashTop - hump(x);
      const ax = Math.abs(x + 0.5 - cx) / (W / 2);
      // the dash's top surface: a glossy strip catching the afterglow through the glass
      for (let y = top - 2; y < top + 1; y++) {
        const k = (y - (top - 2)) / 2;
        const g = Math.exp(-ax * ax * 5) * (1 - k * 0.5) + bayer(x, y) * 0.3;
        dot(x, y, g > 0.75 ? CL[2] : g > 0.45 ? CL[1] : g > 0.2 ? I[3] : I[2]);
      }
      dot(x, top - 3, I[0]);                                   // the windscreen's rubber seal
      // front edge rim light: hot centre, rose sides
      dot(x, top + 1, ax < 0.22 ? GL[2] : ax < 0.5 ? CL[3] : CL[1]);
      // console body: dark, dithered, with a soft reflected band
      for (let y = top + 2; y < H; y++) {
        const k = (y - top) / Math.max(1, H - top);
        const v = 0.6 - k * 0.75 + bayer(x, y) * 0.4 + (y - top === 3 ? 0.25 : 0);
        dot(x, y, v > 0.42 ? I[2] : v > 0.08 ? I[1] : I[0]);
      }
    }
    // route display: a dark glass screen in a bezel on the binnacle
    const dx = Math.round(cx - dw / 2), dy = dashTop - 7;
    set(I[0]); ctx.fillRect(dx - 2, dy - 1, dw + 4, 9);
    set(M[0]); ctx.fillRect(dx - 2, dy - 1, dw + 4, 1);
    set(GS[0]); ctx.fillRect(dx, dy + 1, dw, 6);
    // panel seams and buttons lower on the console (mostly under the dock)
    set(I[2]); ctx.fillRect(0, dashTop + 9, W, 1);
    for (let i = 0; i < 5; i++) { dot(R(dx - 16 + i * 3), dashTop + 4, I[3]); dot(R(dx + dw + 6 + i * 3), dashTop + 4, I[3]); }
    // A-pillars with a sunset reflection streak on their inner edge
    const pw = Math.max(3, Math.round(W * 0.022));
    for (let y = 0; y < dashTop + 2; y++) {
      const wy = pw + Math.round((y / dashTop) * 3);
      for (const sd of [0, 1]) {
        set(I[0]); ctx.fillRect(sd ? W - wy : 0, y, wy, 1);
        const k = Math.sin(Math.PI * clamp(y / dashTop, 0, 1));
        dot(sd ? W - wy : wy - 1, y, k > 0.8 ? CL[1] : k > 0.45 ? I[3] : I[2]);
        if (wy > 4) dot(sd ? W - wy + 1 : wy - 2, y, I[1]);
      }
    }
    // the wiper resting along the bottom of the glass (pivot on the left)
    const wx0 = R(cx - W * 0.42), wx1 = R(dx - 4);
    for (let x = wx0; x <= wx1; x++) {
      const y = dashTop - 5 - Math.round((x - wx0) / Math.max(1, wx1 - wx0) * 1.5);
      set(I[0]); ctx.fillRect(x, y, 1, x < wx0 + 12 ? 2 : 1);
      if ((x % 3) === 0) dot(x, y + 1, I[1]);
      dot(x, y - 1, x % 5 === 0 ? CL[2] : I[3]);
    }
    set(I[2]); ctx.fillRect(wx0 - 2, dashTop - 6, 4, 4);
    dot(wx0 - 1, dashTop - 6, M[1]);
    cabCv = { cv, dw, dx, dy: dy + 1, pw, hump };
  }

  // ── background painting: a module Worker when available, else the main thread ──
  // Ground phases (NPH loop frames) and the campus layer are painted off-thread and posted back as
  // packed pixels. The view keeps drawing with what it has: the nearest painted phase, and the last
  // crisp campus scaled nearest-neighbour about the vanishing point until the new one arrives.
  let worker = null, workerOK = true, gen = 0, phaseJob = false, campusJob = null, campusWant = 0, wantPhase = 0;
  /** One phase job in flight at a time, so campus requests never queue behind the whole loop. */
  function nextPhase() {
    if (!worker || phaseJob) return;
    for (let d = 0; d < NPH; d++) {
      const k = (wantPhase + d) % NPH;
      if (!phases[k]) { phaseJob = true; worker.postMessage({ type: 'phase', gen, k }); return; }
    }
  }
  function startWorker() {
    if (worker || !workerOK || typeof Worker === 'undefined') return;
    try {
      worker = new Worker(new URL('./ride-worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = onWorker;
      worker.onerror = (e) => { console.warn('ride worker failed; painting on the main thread', e && e.message); workerOK = false; worker = null; campusJob = null; };
    } catch (e) { workerOK = false; worker = null; }
  }
  function onWorker(e) {
    const m = e.data;
    if (m.type === 'error') { console.warn('ride worker error', m.message); workerOK = false; try { worker.terminate(); } catch (er) { /* ignore */ } worker = null; campusJob = null; return; }
    if (m.gen !== gen) return;
    if (m.type === 'phase') {
      phases[m.k] = { ground: pixelsToCanvas(m.ground, m.w, m.h), fence: pixelsToCanvas(m.fence, m.w, m.h) };
      phaseJob = false;
      nextPhase();
    } else if (m.type === 'campus') {
      campusJob = null;
      campus = { canvas: pixelsToCanvas(m.pixels, m.w, m.h), zb: m.zb, windows: m.windows, lamps: m.lamps, glints: m.glints, stringLights: m.stringLights, skaters: m.skaters };
      nextPhase();
    }
  }
  function phaseSync(k) {
    const tp = performance.now();
    const r = gp.renderPhase(k);
    phases[k] = { ground: pixelsToCanvas(r.ground, r.w, r.h), fence: pixelsToCanvas(r.fence, r.w, r.h) };
    stats.phase = performance.now() - tp;
  }
  function campusSync(zb) {
    const tc = performance.now();
    if (!gp.float0) gp.renderPhase(0);
    const c = paintCampus({ pal, L, zb, skyAt, winter, ground0: gp.float0, kit, mirror: gp.mirror });
    campus = { canvas: pixelsToCanvas(c.pixels, c.w, c.h), zb, windows: c.windows, lamps: c.lamps, glints: c.glints, stringLights: c.stringLights, skaters: c.skaters };
    stats.campus = performance.now() - tc;
  }
  /** The phase to draw: k if painted, else the nearest painted one (only during warm-up). Without a
   *  worker, missing phases are painted in ~3 ms slices per frame (never a long main-thread stall). */
  let slice = null;
  function getPhase(k) {
    if (!worker && !phases[k]) {
      if (!phases.some(Boolean)) phaseSync(k);
      else {
        const t0 = performance.now();
        if (!slice) { let kk = k; for (let d = 0; d < NPH && phases[kk]; d++) kk = (k + d) % NPH; slice = { k: kk, g: gp.phaseGen(kk) }; }
        while (performance.now() - t0 < 3) {
          const r = slice.g.next();
          if (r.done) { const v = r.value; phases[slice.k] = { ground: pixelsToCanvas(v.ground, v.w, v.h), fence: pixelsToCanvas(v.fence, v.w, v.h) }; slice = null; break; }
        }
      }
    }
    if (phases[k]) return phases[k];
    for (let d = 1; d < NPH; d++) { const a = phases[(k + d) % NPH] || phases[(k - d + NPH) % NPH]; if (a) return a; }
    return null;
  }
  function requestCampus(zb, gliding) {
    const have = campus ? Math.abs(Math.log(campus.zb / zb)) : 9;
    if (have < 0.0005) return;
    if (!gliding && have > 0.12 && (!worker || !campus || jumped)) { jumped = false; campusSync(zb); return; }   // a jump: paint it now, never show a blown-up layer
    if (!worker) {
      // main thread: scale the last layer while gliding; repaint crisply once the glide settles
      if (!campus || !gliding) campusSync(zb);
      return;
    }
    if (campusJob && Math.abs(Math.log(campusJob / zb)) < 0.0005) return;
    if (campusJob) return;                       // one at a time; the next request follows the result
    campusJob = zb;
    worker.postMessage({ type: 'campus', gen, zb });
  }

  function resize(w, h) {
    if (w === W && h === H && skyCv) return;
    const first = !skyCv;
    W = w; H = h; L = layout(W, H);
    gen++;
    paintSky();
    gp = createGroundPainter(pal, winter, L, skyAt);
    phases = new Array(NPH); slice = null;
    railsCv = gp.renderRails();
    kit = createSpriteKit(pal, winter, hazeCol);
    paintCab();
    buildWireMap();
    const old = campus;
    campus = null; campusJob = null;
    flakes = [];
    const nf = Math.round(90 + W * H / 1400);
    for (let i = 0; i < nf; i++) flakes.push(newFlake(i, true));
    startWorker();
    if (worker) {
      worker.postMessage({ type: 'init', gen, season, L, sky: skyBuf.rgb, skyH: skyBuf.h });
      phaseJob = false;
    }
    if (first || !worker) { phaseSync(0); campusSync(zbOf(pTo)); }
    else if (old) { stale = old; staleW = old.canvas.width; staleH = old.canvas.height; }
    nextPhase();
  }
  let stale = null, staleW = 0, staleH = 0;

  function newFlake(i, anywhere) {
    const r1 = hash(i, flakes.length, 5 + Math.floor(performance.now()));
    return {
      X: (Math.random() - 0.5) * 34, Y: Math.random() * 10 - 1.5,
      z: anywhere ? 1 + Math.random() * 45 : 30 + Math.random() * 15,
      fall: 0.6 + Math.random() * 0.8, sway: Math.random() * 6.28, big: r1 < 0.2,
    };
  }

  function setProgress(p, animate) {
    p = clamp(+p || 0, 0, 1);
    if (animate && Math.abs(p - prog) > 1e-4) { pFrom = prog; pTo = p; pT0 = -1; animating = true; if (stop && stop.phase !== 'out') { stop.phase = 'out'; stop.t0 = -1; } }
    else { if (Math.abs(p - prog) > 1e-4) jumped = true; prog = p; pTo = p; animating = false; }
  }

  // ── tiny raster helpers on the logical canvas ──
  function line(ctx, x0, y0, x1, y1, col) {
    x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
    ctx.fillStyle = col;
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const n = Math.max(dx, dy);
    if (n > 4000) return;
    for (let i = 0; i <= n; i++) {
      const t = n ? i / n : 0;
      ctx.fillRect(R(x0 + (x1 - x0) * t), R(y0 + (y1 - y0) * t), 1, 1);
    }
  }
  function thick(ctx, x0, y0, x1, y1, w, col) {
    if (w <= 1.2) return line(ctx, x0, y0, x1, y1, col);
    ctx.fillStyle = col;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    const ww = R(w);
    for (let i = 0; i <= n; i++) { const t = n ? i / n : 0; ctx.fillRect(R(x0 + (x1 - x0) * t - ww / 2), R(y0 + (y1 - y0) * t - ww / 2), ww, ww); }
  }

  // ── masts and other trackside furniture (procedural, exact scale) ──
  function drawMast(ctx, X, z, Tx, side, haze) {
    const s = L.f / z;
    const bx = sx(X, z), by = sy(0, z);
    const pw = Math.max(1, R(0.26 * s));
    const dark = cs(z < 22 ? I[1] : z < 40 ? M[0] : z < 70 ? SK[3] : SK[4]);
    const rim = z < 40 ? cs(CL[3]) : dark;
    // foundation
    const fw = Math.max(1, R(0.7 * s)), fh = Math.max(1, R(0.45 * s));
    ctx.fillStyle = cs(S[1]); ctx.fillRect(R(bx - fw / 2), R(by - fh), fw, fh);
    if (winter && fh >= 2) { ctx.fillStyle = cs(G[7]); ctx.fillRect(R(bx - fw / 2), R(by - fh), fw, 1); }
    // pole (the nearest ones leave a short darker smear toward the centre while moving)
    const top = sy(7.9, z);
    if (z < 9 && curSpeed > 0.3) {
      const sm = Math.min(4, R(pw * 0.6 * curSpeed + 1)), sx0 = side > 0 ? R(bx - pw / 2) - sm : R(bx + pw / 2);
      ctx.fillStyle = cs(I[2]);
      for (let y = R(top); y < R(by - fh); y += 1) if (((y + sx0) & 1) === 0) ctx.fillRect(sx0, y, sm, 1);
    }
    ctx.fillStyle = dark; ctx.fillRect(R(bx - pw / 2), R(top), pw, R(by - fh - top));
    if (pw >= 2) { ctx.fillStyle = rim; ctx.fillRect(side > 0 ? R(bx - pw / 2) : R(bx - pw / 2) + pw - 1, R(top), 1, R(by - fh - top)); }
    if (winter && pw >= 2) { ctx.fillStyle = cs(G[7]); ctx.fillRect(R(bx - pw / 2), R(top) - 1, pw, 1); }
    // cantilever: horizontal tube to the registration point and the diagonal stay
    const xt = sx(Tx, z);
    const yA = sy(6.15, z), yS0 = sy(7.6, z), yM = sy(6.95, z);
    const aw = clamp(0.06 * s, 1, 3);
    if (yS0 < L.H * 0.21) return;                     // under the question card: keep its field calm
    thick(ctx, bx, yA, xt, yA, aw, dark);
    thick(ctx, bx, yS0, xt + (bx - xt) * 0.12, yM, aw, dark);
    // insulators (pale) near the pole
    if (s > 3) {
      ctx.fillStyle = cs(M[3]);
      const ix = bx + (xt - bx) * 0.12;
      ctx.fillRect(R(ix - 0.15 * s), R(yA) - Math.max(1, R(0.05 * s)), Math.max(1, R(0.3 * s)), Math.max(1, R(0.11 * s)));
      ctx.fillRect(R(bx + (xt - bx) * 0.1 - 0.15 * s), R(yS0 + (yM - yS0) * 0.1), Math.max(1, R(0.3 * s)), Math.max(1, R(0.11 * s)));
    }
    // dropper to the contact wire
    line(ctx, xt, yA, xt, sy(5.6, z), dark);
    // number plate
    if (s > 6) { ctx.fillStyle = cs(M[4]); ctx.fillRect(R(bx - 0.12 * s), R(sy(3.2, z)), Math.max(1, R(0.24 * s)), Math.max(1, R(0.3 * s))); }
  }
  function drawSignal(ctx, X, z) {
    const s = L.f / z;
    const bx = sx(X, z), by = sy(0, z), top = sy(3.6, z);
    const pw = Math.max(1, R(0.14 * s));
    ctx.fillStyle = cs(I[1]); ctx.fillRect(R(bx - pw / 2), R(top), pw, R(by - top));
    const hw = Math.max(2, R(0.42 * s)), hh = Math.max(3, R(0.95 * s));
    ctx.fillStyle = cs(I[0]); ctx.fillRect(R(bx - hw / 2), R(top - hh), hw, hh);
    const lr = Math.max(1, R(0.14 * s));
    ctx.fillStyle = cs(pal.signal[1]); ctx.fillRect(R(bx - lr / 2), R(top - hh + hh * 0.22), lr, lr);
    if (s > 4) { ctx.fillStyle = cs(I[3]); ctx.fillRect(R(bx - lr / 2), R(top - hh + hh * 0.6), lr, lr); }
    return { x: bx, y: top - hh + hh * 0.22 + lr / 2, r: Math.max(2, 0.7 * s) };
  }
  function drawCabinet(ctx, X, z) {
    const s = L.f / z;
    const x0 = sx(X - 0.6, z), x1 = sx(X + 0.6, z), yT = sy(1.5, z), yB = sy(0, z);
    ctx.fillStyle = cs(S[2]); ctx.fillRect(R(x0), R(yT), Math.max(1, R(x1 - x0)), Math.max(1, R(yB - yT)));
    if (x1 - x0 > 4) {
      ctx.fillStyle = cs(S[1]); ctx.fillRect(R((x0 + x1) / 2), R(yT) + 1, 1, R(yB - yT) - 1);
      ctx.fillStyle = cs(S[4]); ctx.fillRect(X > 0 ? R(x0) : R(x1) - 1, R(yT), 1, R(yB - yT));
    }
    if (winter) { ctx.fillStyle = cs(G[7]); ctx.fillRect(R(x0) - (s > 8 ? 1 : 0), R(yT) - Math.max(1, R(0.12 * s)), Math.max(1, R(x1 - x0) + (s > 8 ? 2 : 0)), Math.max(1, R(0.12 * s))); }
  }
  function drawKmPost(ctx, X, z) {
    const s = L.f / z;
    const bx = sx(X, z), by = sy(0, z), top = sy(1.2, z);
    const pw = Math.max(1, R(0.12 * s));
    ctx.fillStyle = cs(S[6]); ctx.fillRect(R(bx - pw / 2), R(top), pw, R(by - top));
    if (s > 5) { ctx.fillStyle = cs(I[1]); ctx.fillRect(R(bx - pw / 2), R(top + 0.2 * s), pw, Math.max(1, R(0.08 * s))); ctx.fillRect(R(bx - pw / 2), R(top + 0.45 * s), pw, Math.max(1, R(0.08 * s))); }
  }
  function drawLamp(ctx, X, z, haloList, Y0 = 0) {
    const s = L.f / z;
    const bx = sx(X, z), by = sy(Y0, z), top = sy(5.6 + Y0, z);
    const pw = Math.max(1, R(0.13 * s));
    ctx.fillStyle = cs(I[1]); ctx.fillRect(R(bx - pw / 2), R(top), pw, R(by - top));
    const hx = sx(X - 0.9, z);
    thick(ctx, bx, top, hx, top + 0.15 * s, Math.max(1, 0.08 * s), cs(I[1]));
    ctx.fillStyle = cs(GL[5]); ctx.fillRect(R(hx - Math.max(1, 0.2 * s) / 2), R(top + 0.15 * s), Math.max(1, R(0.25 * s)), Math.max(1, R(0.1 * s)));
    haloList.push({ x: hx, y: top + 0.2 * s, r: clamp(0.5 * s, 2.5, 10) });
  }
  function drawPerson(ctx, X, z, t, seed, bike, Y0 = 0) {
    const s = L.f / z;
    const bx = sx(X, z), by = sy(Y0, z);
    const h = 1.7 * s;
    if (h < 3) { ctx.fillStyle = cs(I[1]); ctx.fillRect(R(bx), R(by - h), 1, Math.max(1, R(h))); return; }
    const coats = [pal.signal[0], GS[2], TR[2], GL[1], pal.brick[3]];
    const coat = cs(coats[Math.floor(hash(seed, 1, 3) * coats.length)]);
    const w = Math.max(1, R(0.5 * s));
    const step = Math.floor(t * 3 + seed) & 1;
    if (bike) {
      const wr = Math.max(1, R(0.33 * s));
      ctx.fillStyle = cs(I[0]);
      ctx.fillRect(R(bx - w / 2), R(by - wr * 2), Math.max(1, R(0.08 * s)), wr * 2);
      ctx.fillStyle = coat; ctx.fillRect(R(bx - w / 2), R(by - h * 0.85), w, R(h * 0.35));
      ctx.fillStyle = cs(I[1]); ctx.fillRect(R(bx - w / 2), R(by - h * 0.5), w, R(h * 0.25));
      ctx.fillStyle = cs(GL[3]); ctx.fillRect(R(bx - w / 2), R(by - h), w, Math.max(1, R(h * 0.15)));
      return;
    }
    ctx.fillStyle = cs(I[1]);
    ctx.fillRect(R(bx - w / 2) + (step ? 0 : 1), R(by - h * 0.42), Math.max(1, R(w / 2)), R(h * 0.42));
    ctx.fillRect(R(bx) + (step ? 0 : -1), R(by - h * 0.42), Math.max(1, R(w / 2)), R(h * 0.42));
    if (!winter) {                                                   // summer: shorts, bare shins
      ctx.fillStyle = cs(pal.brick[4]); ctx.fillRect(R(bx - w / 2), R(by - h * 0.25), w, Math.max(1, R(h * 0.16)));
      ctx.fillStyle = cs(TR[0]); ctx.fillRect(R(bx - w / 2), R(by - h * 0.42), w, Math.max(1, R(h * 0.17)));
    }
    ctx.fillStyle = coat; ctx.fillRect(R(bx - w / 2), R(by - h * 0.82), w, R(winter ? h * 0.45 : h * 0.4));
    if (!winter && h >= 8) { ctx.fillStyle = cs(pal.brick[1]); ctx.fillRect(R(bx + w / 2), R(by - h * 0.78), Math.max(1, R(w * 0.35)), R(h * 0.28)); }   // backpack
    ctx.fillStyle = cs(pal.brick[4]); ctx.fillRect(R(bx - w / 4), R(by - h), Math.max(1, R(w / 2)), Math.max(1, R(h * 0.17)));
    ctx.fillStyle = cs(winter ? GL[3] : I[1]); ctx.fillRect(R(bx - w / 4), R(by - h), Math.max(1, R(w / 2)), Math.max(1, R(h * 0.06)));
  }

  const stopEnv = { get L() { return L; }, sx: (X, z) => sx(X, z), sy: (Y, z) => sy(Y, z), cs, pal, winter, drawLamp: (...a) => drawLamp(...a), drawPerson: (...a) => drawPerson(...a), halos: [] };

  // ── per-frame draw ──
  function draw(ctx, t, fx = {}) {
    if (!L) return;
    const reduced = !!fx.reduced, dim = fx.dim || 0;
    const cele = fx.celebrate, miss = fx.miss;
    const dt = lastT < 0 ? 1 / 30 : clamp(t - lastT, 0, 0.25);
    lastT = t;
    // progress easing
    if (animating) {
      if (pT0 < 0) pT0 = t;
      const u = clamp((t - pT0) / EASE_S, 0, 1);
      prog = pFrom + (pTo - pFrom) * ease(u);
      if (u >= 1 || reduced) { prog = pTo; animating = false; }
    }
    const zb = zbOf(prog);
    requestCampus(animating ? zb : zbOf(pTo), animating);
    // motion: whole phases per frame, never strobing
    const zS = zb - PLAT_LEN;
    const arrive = clamp((zS - 3) / 26, 0, 1);                 // the tram slows into the station
    let speed = (reduced || dim > 0 ? 0 : 1) * arrive * arrive * (3 - 2 * arrive);
    // the tram calls at the stop: eases in until the name board sits readable beside the cab,
    // dwells a few seconds, then pulls away
    if (stop && !reduced) {
      const zBoard = stop.zw - steps * STEP + 2.5;
      if (stop.phase === 'in') {
        const k = clamp((zBoard - DWELL_Z) / 13, 0, 1);
        speed *= 0.1 + 0.9 * k * k * (3 - 2 * k);
        if (zBoard <= DWELL_Z + 0.15) { stop.phase = 'dwell'; stop.t0 = t; }
      } else if (stop.phase === 'dwell') {
        speed = 0;
        if (t - stop.t0 > 3.2) { stop.phase = 'out'; stop.t0 = t; }
      } else {
        if (stop.t0 < 0) stop.t0 = t - 1.2;
        const k = clamp((t - stop.t0) / 2.2, 0, 1);
        speed *= 0.08 + 0.92 * k * k;
      }
    }
    if (cele && cele.age < 1.1) speed *= 1 + 1.4 * Math.sin(Math.PI * cele.age / 1.1);
    if (animating && pT0 >= 0) speed *= 1 + 1.2 * Math.sin(Math.PI * clamp((t - pT0) / EASE_S, 0, 1));     // the surge between stops
    acc += dt * 30 * speed;
    curSpeed = speed;
    const n = Math.round(acc); acc -= n; steps += n;
    const phase = ((steps % NPH) + NPH) % NPH;
    const travel = steps * STEP;
    const { vy, f, cx, dashTop } = L;
    const zStart = zb - PLAT_LEN;
    ctx.imageSmoothingEnabled = false;
    kit.frameBudget(3);

    // 1. sky, stars, drifting cloud bands
    ctx.drawImage(skyCv, 0, 0);
    for (const st of stars) {
      const tw = reduced ? 0.7 : 0.5 + 0.5 * Math.sin(t * (0.6 + st.b) + st.ph);
      if (tw < 0.2) continue;
      ctx.fillStyle = cs(tw > 0.75 && st.b > 0.5 ? SK[12] : st.b > 0.35 ? SK[11] : SK[6]);
      ctx.fillRect(st.x, st.y, 1, 1);
      if (st.big && tw > 0.65) { ctx.fillStyle = cs(SK[7]); ctx.fillRect(st.x - 1, st.y, 1, 1); ctx.fillRect(st.x + 1, st.y, 1, 1); ctx.fillRect(st.x, st.y - 1, 1, 1); ctx.fillRect(st.x, st.y + 1, 1, 1); }
    }
    for (const c of clouds) {
      const off = reduced ? 0 : Math.floor((t * c.v) % c.tw);
      ctx.drawImage(c.canvas, -off, c.y);
      if (c.tw - off < W) ctx.drawImage(c.canvas, c.tw - off, c.y);
    }
    // 2. campus (NN-scaled about the vanishing point between crisp re-paints while gliding)
    if (!campus) {
      if (stale) ctx.drawImage(stale.canvas, 0, 0, staleW, staleH, 0, 0, W, H);
      drawCab(ctx, t, cele, miss, reduced, 0);
      return;
    }
    stale = null;
    {
      const k = campus.zb / zb;
      if (crispK(k)) ctx.drawImage(campus.canvas, 0, 0);
      else ctx.drawImage(campus.canvas, R(cx - cx * k), R(vy - vy * k), R(W * k), R(H * k));
    }
    drawCampusLife(ctx, t, zb, cele, reduced, dim);

    // 3. corridor ground phase (rows nearer than the station)
    wantPhase = phase;
    const gph = getPhase(reduced ? 0 : phase);
    const { y0, gh } = gp;
    const yStart = zStart > 0.5 ? clamp(Math.ceil(vy + CAM_H * f / zStart), y0, y0 + gh) : y0 + gh;
    if (gph && zStart > 0.5 && yStart < y0 + gh) ctx.drawImage(gph.ground, 0, yStart - y0, W, y0 + gh - yStart, 0, yStart, W, y0 + gh - yStart);
    // rails (static) up to the campus' far side
    {
      const zr = zb + 90;
      const yr = clamp(Math.ceil(vy + CAM_H * f / zr), y0, y0 + gh);
      ctx.drawImage(railsCv, 0, yr - y0, W, y0 + gh - yr, 0, yr, W, y0 + gh - yr);
    }
    if (cele && cele.age < 1.4) headlight(ctx, cele.age, t);

    // 4. world objects in the corridor
    const halos = [];
    stopEnv.halos = halos;
    stopEnv.board = null;
    const zMaxCorr = Math.min(zStart, 160);
    const relZ = (Zw, period) => { let z = Zw - travel; if (period) z = ((z % period) + period) % period; return z; };
    // mast shadows: long, cool, toward us
    const masts = [];
    {
      const i0 = Math.floor((travel + 0.5) / MAST_GAP), i1 = Math.floor((travel + Math.min(zb, 190)) / MAST_GAP);
      for (let i = i0; i <= i1; i++) {
        const z = i * MAST_GAP - travel;
        if (z < 0.8 || z > zb - 1 || z > 80) continue;
        masts.push({ z, i });
      }
      ctx.fillStyle = cs(G[1]);
      for (const m of masts) {
        if (m.z > zStart || m.z < 2) continue;
        for (const X of (m.i & 1) ? [MAST_R] : [MAST_R, MAST_L]) {
          const za = m.z, zc = Math.max(1, m.z - 11);
          const ya = sy(0, za), yc = sy(0, zc);
          for (let y = R(ya); y < Math.min(dashTop + 2, R(yc)); y++) {
            const zz = CAM_H * f / (y + 0.5 - vy);
            const w = Math.max(1, R(0.22 * f / zz));
            const xs = sx(X + (X > 0 ? 0.35 : -0.35) * (1 - (zz - zc) / (za - zc)), zz);
            if ((y & 1) || w > 1) ctx.fillRect(R(xs - w / 2), y, w, 1);
          }
        }
      }
    }
    // beyond the fences: trees, lamp posts + pools, Laurel Trail walkers
    const far = [];
    {
      const SL = 3.7;
      const j0 = Math.floor((travel + 2) / SL), j1 = Math.floor((travel + zMaxCorr) / SL);
      for (let j = j0; j <= j1; j++) for (const side of [-1, 1]) {
        const h0 = hash(j, side, 101);
        if (h0 < 0.22) continue;
        const z = j * SL + hash(j, side, 102) * SL * 0.8 - travel;
        if (z < 2 || z > zMaxCorr) continue;
        const X = side > 0 ? 13 + hash(j, side, 103) * 16 : -(12 + hash(j, side, 103) * 16);
        if (z > 38 + 30 * hash(j, side, 106) && Math.abs(X) < 24) continue;     // keep the view to campus open
        const spruceBias = side < 0 ? 0.6 : 0.35;
        const v = hash(j, side, 104) < spruceBias ? 5 + Math.floor(hash(j, side, 105) * 4) : Math.floor(hash(j, side, 105) * 5);
        far.push({ kind: 'tree', z, X, v, side });
      }
      // a sparser outer band of spruce clumps and big bare trees out in the fields
      const SL2 = 9.3;
      const k0 = Math.floor((travel + 4) / SL2), k1 = Math.floor((travel + zMaxCorr) / SL2);
      for (let j = k0; j <= k1; j++) for (const side of [-1, 1]) {
        if (hash(j, side, 111) < 0.45) continue;
        const z = j * SL2 + hash(j, side, 112) * SL2 - travel;
        if (z < 4 || z > zMaxCorr) continue;
        const X = side * (34 + hash(j, side, 113) * 40);
        const v = hash(j, side, 114) < 0.7 ? 5 + Math.floor(hash(j, side, 115) * 4) : Math.floor(hash(j, side, 115) * 5);
        far.push({ kind: 'tree', z, X, v, side });
      }
      const li0 = Math.floor((travel - 9.6) / MAST_GAP), li1 = Math.floor((travel + zMaxCorr) / MAST_GAP);
      for (let i = li0; i <= li1; i++) {
        const z = i * MAST_GAP + 9.6 - travel;
        if (z < 1.5 || z > zMaxCorr) continue;
        far.push({ kind: 'lamp', z, X: 11.3 });
        far.push({ kind: 'pool', z: z + 0.01, X: 10.3 });
      }
      if (!reduced) {
        for (let k = 0; k < 4; k++) {
          const bike = k === 3;
          const v = (bike ? 5 : 1.3) * (hash(k, 0, 7) < 0.5 ? 1 : -1);
          const z = relZ(k * 83 + v * t + 40, 300);
          if (z < 3 || z > Math.min(zMaxCorr, 140)) continue;
          far.push({ kind: 'person', z, X: TRAIL0 + 0.7 + hash(k, 1, 7) * 1.0, seed: k, bike });
        }
      }
      far.sort((a, b) => b.z - a.z);
      for (const o of far) {
        const s = f / o.z;
        if (o.kind === 'tree') {
          const bx = R(sx(o.X, o.z)), by = R(sy(0, o.z));
          const b0 = bucketOf(Math.min(s, MAX_TREE_S));
          const big = s / scaleOf(b0);                       // > 1 only for the nearest trees
          if (bx + 16 * s < 0 || bx - 16 * s > W) continue;
          const tn = kit.treeNear(o.v, b0, o.side > 0 ? 1 : -1, f / scaleOf(b0));
          if (!tn) continue;
          const k = tn.k * (big > 1.05 ? big : 1), spr = tn.spr;
          if (Math.abs(k - 1) < 0.02) ctx.drawImage(spr.cv, bx - spr.ox, by - spr.oy);
          else ctx.drawImage(spr.cv, R(bx - spr.ox * k), R(by - spr.oy * k), R(spr.cv.width * k), R(spr.cv.height * k));
        } else if (o.kind === 'lamp') {
          if (sx(o.X, o.z) > W + 4 || sx(o.X, o.z) < -4) continue;
          drawLamp(ctx, o.X, o.z, halos);
        } else if (o.kind === 'pool') {
          const rx = Math.round(2.4 * s), ry = Math.max(1, Math.round(2.4 * s * CAM_H / o.z));
          if (rx < 2 || rx > 120) continue;
          const p = kit.pool(rx, ry);
          ctx.drawImage(p.cv, R(sx(o.X, o.z) - p.rx), R(sy(0, o.z) - p.ry));
        } else if (o.kind === 'person') {
          drawPerson(ctx, o.X, o.z, t, o.seed, o.bike);
        }
      }
    }
    // fences (columns nearer than the station)
    if (gph && zStart > 1) {
      const xr = clamp(Math.ceil(cx + FENCE_R * f / zStart), 0, W), xl = clamp(Math.floor(cx + FENCE_L * f / zStart), 0, W);
      if (xr < W) ctx.drawImage(gph.fence, xr, 0, W - xr, gh, xr, y0, W - xr, gh);
      if (xl > 0) ctx.drawImage(gph.fence, 0, 0, xl, gh, 0, y0, xl, gh);
    }
    // the stop just reached drifts past on the right (spawned when a progress change settles)
    if (!animating && stopFor !== pTo) {
      stopFor = pTo;
      const idx = Math.floor(pTo * 12 + 1e-6);
      let zr = reduced ? DWELL_Z - 2.5 : firstStop ? 27 : 52;
      firstStop = false;
      zr = Math.min(zr, zStart - 4 - STOP_LEN);
      stop = idx < 12 && zr > (reduced ? 3 : 6) ? { idx, zw: travel + zr, phase: zr + 2.5 > DWELL_Z - 0.6 ? 'in' : 'out', t0: t } : null;
    }
    let stopZ = stop ? stop.zw - travel : -1e9;
    if (stop && stopZ + STOP_LEN < 0.5) { stop = null; stopZ = -1e9; }
    if (stop) drawStop(ctx, stopEnv, stopZ, stop.idx, t);
    // catenary: contact wires zig-zag between masts
    {
      // lamp halos glow over the world but never over the name board in front of them
      const br = stopEnv.board;
      if (br && halos.length) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(br.x0, br.y0 + 1, br.x1 - br.x0, br.y1 - br.y0 - 1); ctx.clip('evenodd'); }
      for (const h of halos) { const hh = kit.halo(h.r); ctx.drawImage(hh.cv, R(h.x - hh.r), R(h.y - hh.r)); }
      if (br && halos.length) ctx.restore();
    }
    drawWires(ctx, masts, travel, zb);
    // trackside: masts, signals, cabinets, km posts, geese
    {
      const near = [];
      for (const m of masts) { if (!(m.z > stopZ - 3 && m.z < stopZ + STOP_LEN)) near.push({ kind: 'mast', z: m.z, X: MAST_R, T: T0 + (m.i & 1 ? 0.2 : -0.2), side: 1 }); if (!(m.i & 1)) near.push({ kind: 'mast', z: m.z + 0.01, X: MAST_L, T: T1 + (m.i & 2 ? -0.2 : 0.2), side: -1 }); }
      const add = (kind, period, offset, X, zmax) => {
        const z = relZ(offset, period);
        if (X > 0 && z > stopZ - 6 && z < stopZ + STOP_LEN + 2) return;      // the platform is there
        if (z > 2 && z < Math.min(zmax, zStart)) near.push({ kind, z, X });
      };
      add('signal', 420, 150, 2.5, 400);
      add('cab', 230, 60, 2.75, 300);
      add('cab', 290, 200, -5.6, 300);
      add('km', 100, 30, 2.45, 160);
      add('km', 100, 80, -5.5, 160);
      add('geese', 190, 110, 4.1, 120);
      add('geese', 510, 380, -7.4, 120);
      near.sort((a, b) => b.z - a.z);
      for (const o of near) {
        if (o.kind === 'mast') drawMast(ctx, o.X, o.z, o.T, o.side, 1 - Math.exp(-o.z / 120));
        else if (o.kind === 'signal') { const g = drawSignal(ctx, o.X, o.z); if (g.r >= 2) { const hh = kit.halo(g.r); ctx.globalAlpha = 1; ctx.drawImage(hh.cv, R(g.x - hh.r), R(g.y - hh.r)); ctx.fillStyle = cs(pal.signal[1]); ctx.fillRect(R(g.x) - 1, R(g.y) - 1, 2, 2); } }
        else if (o.kind === 'cab') drawCabinet(ctx, o.X, o.z);
        else if (o.kind === 'km') drawKmPost(ctx, o.X, o.z);
        else if (o.kind === 'geese') drawStandingGeese(ctx, o.X, o.z, t, reduced, cele);
      }
    }
    // the station sign stays legible in front of the wires
    drawSign(ctx, zb);

    // 5. atmosphere and effects
    if (!reduced) {
      drawGeeseV(ctx, t, cele, dim);
      drawSnow(ctx, dt, speed, cele, dim);
    }
    if (cele) drawCelebration(ctx, t, cele, reduced);

    // 6. the cab
    drawCab(ctx, t, cele, miss, reduced, speed);

    if (miss && miss.age < 0.3) {
      ctx.globalAlpha = 0.1 * Math.sin(Math.PI * miss.age / 0.3) + 0.0;
      ctx.fillStyle = cs(I[0]); ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
  }

  // ── wires: thin, one step darker than the sky behind them, a warm glint where they cross the
  //    glow; one contact wire per track, faded out under the question card and toward the horizon ──
  let wireIdx = null;
  function buildWireMap() {
    const n = L.vy + 1;
    wireIdx = new Uint8Array(W * n);
    const lum = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
    const sl = SK.map(lum);
    for (let y = 0; y < n; y++) for (let x = 0; x < W; x++) {
      const l = lum(skyAt(x, y));
      let bi = 0, bd = 1e9;
      for (let i = 0; i < sl.length; i++) { const d = Math.abs(sl[i] - l); if (d < bd) { bd = d; bi = i; } }
      wireIdx[y * W + x] = Math.max(0, bi - 2);
    }
  }
  function drawWires(ctx, masts, travel, zb) {
    const zFar = Math.min(zb, 160);
    for (const [T, sgn, own] of [[T0, 1, true], [T1, -1, false]]) {
      const pts = [];
      const iNear = Math.floor((travel + 0.8) / MAST_GAP) - 1;
      pts.push({ X: T + ((iNear & 1) ? 0.2 : -0.2) * sgn, z: iNear * MAST_GAP - travel });
      for (const m of masts) if (own || !(m.i & 1)) pts.push({ X: T + ((m.i & 1) ? 0.2 : -0.2) * sgn, z: m.z });
      pts.push({ X: T, z: Math.max(zFar, pts[pts.length - 1].z + 1) });
      for (let k = 0; k < pts.length - 1; k++) {
        let a = pts[k], b = pts[k + 1];
        const zc = 0.6;
        if (b.z <= zc) continue;
        if (a.z < zc) { const u = (zc - a.z) / (b.z - a.z); a = { X: a.X + (b.X - a.X) * u, z: zc }; }
        let x0 = sx(a.X, a.z), y0 = sy(5.6, a.z), x1 = sx(b.X, b.z), y1 = sy(5.6, b.z);
        if (y0 < -2) { const u = (-2 - y0) / (y1 - y0); if (u >= 1) continue; x0 += (x1 - x0) * u; y0 = -2; }
        wireLine(ctx, x0, y0, x1, y1, a.z, b.z);
      }
    }
  }
  function wireLine(ctx, x0, y0, x1, y1, za, zb2) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    if (n > 3000 || n < 1) return;
    const yTop = L.H * 0.22, yFade = L.H * 0.3;
    let lastX = -9, lastY = -9;
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = R(x0 + (x1 - x0) * u), y = R(y0 + (y1 - y0) * u);
      if (x === lastX && y === lastY) continue;
      lastX = x; lastY = y;
      if (y < yTop || y >= L.vy || x < 0 || x >= L.W) continue;
      if (y < yFade && (y - yTop) / (yFade - yTop) < bayer(x, y) + 0.5) continue;
      const z = za + (zb2 - za) * u;
      if (z > 70 && (z - 70) / 90 > bayer(x, y) + 0.5) continue;      // dissolve into the distance
      const ax = (x - L.cx) / L.f, ay = (L.vy - y) / L.f;
      const g = Math.exp(-(ax * ax) / 0.06 - (ay * ay) / 0.03);
      ctx.fillStyle = g > 0.6 ? cs(GL[3]) : g > 0.3 ? cs(CL[3]) : g > 0.12 && (x + y) % 3 === 0 ? cs(CL[2]) : cs(SK[wireIdx[y * W + x]]);
      ctx.fillRect(x, y, 1, 1);
    }
  }

  /** The campus layer is drawn unscaled (pixel-exact) when the scale is within half a pixel. */
  const crispK = (k) => Math.abs(k - 1) * Math.max(W, H) < 0.5;
  /** Fill a facade window's still-visible pixels (baked occlusion: rect, or its visible runs). */
  function fillWin(ctx, w, col, top) {
    if (!w.runs) {
      ctx.fillStyle = col; ctx.fillRect(w.x, w.y, w.w, w.h);
      if (top && w.h >= 4) { ctx.fillStyle = top; ctx.fillRect(w.x, w.y, w.w, 1); }
      return;
    }
    const r = w.runs;
    ctx.fillStyle = col;
    for (let j = 0; j < r.length; j += 3) ctx.fillRect(r[j], r[j + 1], r[j + 2], 1);
    if (top && w.h >= 4) { ctx.fillStyle = top; for (let j = 0; j < r.length; j += 3) if (r[j + 1] === w.y) ctx.fillRect(r[j], r[j + 1], r[j + 2], 1); }
  }

  // ── campus life: steam, window flicker / ripple, bridge walkers ──
  function drawCampusLife(ctx, t, zb, cele, reduced, dim) {
    const { f } = L;
    const k = campus.zb / zb;
    const crisp = crispK(k);
    // windows: a few switch on/off; celebrations light a ripple / a staggered warm-up. Only on the
    // settled, pixel-exact campus layer (never while it is being scaled between repaints), and only
    // on pixels that are still window pixels after trees, lamps, signs and nearer buildings.
    const wins = campus.windows;
    if (wins.length && crisp) {
      const age = cele ? cele.age : 99;
      const warmUp = cele && cele.tier >= 5 && age < 3.2;
      const ripple = cele && cele.tier >= 3 && age < 3 ? age * Math.max(W, H) * 0.6 : -1;
      const bxs = L.cx, bys = sy(8.5, zb);
      for (let i = 0; i < wins.length; i++) {
        const w = wins[i];
        let lit = w.lit, col = null, top = null;
        if (!reduced) {
          const slot = Math.floor(t / 7 + hash(i, 0, 3) * 50);
          if (hash(i, slot, 4) < 0.05) lit = !lit;
        }
        if (!w.lit && ripple > 0) { const d = Math.hypot(w.x + w.w / 2 - bxs, w.y + w.h / 2 - bys); if (d < ripple && d > ripple - 260) lit = hash(i, 1, 9) < 0.7; }
        if (warmUp && hash(i, 7, 21) < 0.42) {
          // tier 5: ~40 % of the windows warm up one after another (dim amber → full), hold, settle
          const on = reduced ? 0.4 : 0.45 + hash(i, 8, 21) * 1.0, off = on + 1.1 + hash(i, 9, 21) * 0.7;
          if (age >= on && age < off) {
            const a = age - on;
            col = cs(a < 0.12 ? GL[1] : hash(i, 2, 5) < 0.5 ? GL[2] : GL[3]);
            top = a < 0.12 ? null : cs(GL[4]);
            fillWin(ctx, w, col, top);
            continue;
          }
        }
        if (lit === w.lit) continue;
        fillWin(ctx, w, lit ? cs(hash(i, 2, 5) < 0.5 ? GL[2] : GL[3]) : cs(GS[0]), null);
      }
    }
    // shimmering reflections on the wet station slab
    if (campus.glints && campus.glints.length && crisp) {
      const g = campus.glints, slot = reduced ? 0 : Math.floor(t * 6);
      for (let i = 0; i < g.length; i += 2) {
        const h = hash(i, slot, 13);
        if (h > 0.05) continue;
        ctx.fillStyle = cs(h < 0.02 ? GL[5] : GL[4]);
        ctx.fillRect(g[i], g[i + 1] - (h < 0.03 ? 1 : 0), 1, h < 0.03 ? 3 : 2);        // vertical, like the streaks
      }
    }
    if (crisp) {
      // red aircraft lights on the cranes, Uptown's string lights, skaters on the Public Square rink
      for (const l of campus.lamps) if (l.red && (reduced || Math.floor(t * 1.2 + l.X) % 2 === 0)) { ctx.fillStyle = cs(pal.signal[0]); ctx.fillRect(R(l.x), R(l.y) - 1, 1, 2); }
      const sl = campus.stringLights || [];
      for (let i = 0; i < sl.length; i += 2) if (!reduced && hash(i, Math.floor(t * 2), 31) < 0.15) { ctx.fillStyle = cs(GL[5]); ctx.fillRect(sl[i], sl[i + 1], 1, 1); }
      for (const [i, sk] of (campus.skaters || []).entries()) {
        const a = reduced ? i : t * 0.25 + i * 0.9;
        const X = sk.X + Math.sin(a) * 2.5, z = sk.z + Math.cos(a) * 1.5;
        const s2 = f / z, x = R(sx(X, z)), y = R(sy(0, z));
        ctx.fillStyle = cs(i % 3 ? pal.signal[0] : TR[2]); ctx.fillRect(x, y - Math.max(2, R(1.7 * s2)), 1, Math.max(2, R(1.7 * s2)));
      }
    }
    // steam from the smokestack, drifting right
    {
      const z = zEff(zb, STACK.dz, STACK.c), s = f / z;
      const x0 = sx(STACK.X, z), y0 = sy(STACK.H, z);
      const nP = 9;
      for (let i = 0; i < nP; i++) {
        const age = reduced ? (i + 0.5) / nP : ((t * (dim ? 0.08 : 0.16) + i / nP) % 1);
        const r = Math.max(1, (1.2 + age * 5.5) * s);
        const px = x0 + (age * 14 + Math.sin(age * 5 + i) * 1.5) * s, py = y0 - (age * 9 + Math.sqrt(age) * 4) * s;
        const dens = (1 - age);
        const col = age < 0.3 ? cs(G[8]) : age < 0.6 ? cs(CL[5]) : cs(CL[4]);
        puff(ctx, px, py, r, col, dens, i);
      }
    }
    // silhouettes walking inside the bridge
    if (!reduced || true) {
      const z = zb, s = f / z;
      if (s > 0.9) {
        const xa = sx(BRIDGE.X0 + 0.5, z), xb = sx(BRIDGE.X1 - 0.5, z);
        const yFloor = sy(7.55, z);
        for (let i = 0; i < 7; i++) {
          const dir = hash(i, 0, 11) < 0.5 ? 1 : -1;
          const v = 1.1 + hash(i, 1, 11) * 0.6;
          const span = BRIDGE.X1 - BRIDGE.X0 - 1;
          const X = BRIDGE.X0 + 0.5 + (((hash(i, 2, 11) * span + (reduced ? 0 : dir * v * t)) % span) + span) % span;
          const x = sx(X, z);
          if (x < xa || x > xb) continue;
          const h = Math.max(2, R(1.7 * s)), w = Math.max(1, R(0.45 * s));
          ctx.fillStyle = cs(I[2]);
          ctx.fillRect(R(x - w / 2), R(yFloor - h), w, h);
          if (h >= 5) { ctx.fillStyle = cs(I[1]); ctx.fillRect(R(x - w / 2) + ((Math.floor(t * 3 + i) & 1) ? 0 : 1), R(yFloor - h * 0.4), 1, R(h * 0.4)); }
        }
      }
    }
  }
  function puff(ctx, x, y, r, col, dens, seed) {
    ctx.fillStyle = col;
    const ri = Math.ceil(r);
    for (let yy = -ri; yy <= ri; yy++) for (let xx = -ri; xx <= ri; xx++) {
      const d = Math.hypot(xx, yy) / r;
      if (d > 1) continue;
      const px = R(x) + xx, py = R(y) + yy;
      if ((1 - d) * dens * 1.6 < bayer(px + seed, py) + 0.5) continue;
      ctx.fillRect(px, py, 1, 1);
    }
  }

  // ── station sign ──
  function drawSign(ctx, zb) {
    const z = zb;
    const x0 = R(sx(SIGN.X0, z)), x1 = R(sx(SIGN.X1, z)), y0 = R(sy(SIGN.Y1, z)), y1 = R(sy(SIGN.Y0, z));
    const w = x1 - x0, h = y1 - y0;
    if (w < 4 || h < 1) return;
    ctx.fillStyle = cs(TR[1]); ctx.fillRect(x0, y0, w, h);
    if (h >= 3) { ctx.fillStyle = cs(TR[3]); ctx.fillRect(x0, y0, w, 1); ctx.fillStyle = cs(TR[0]); ctx.fillRect(x0, y1 - 1, w, 1); }
    const txt = 'UNIVERSITY OF WATERLOO';
    const ink = cs(TR[5]);
    const tw1 = textWidth(txt);
    const lines2 = ['UNIVERSITY', 'OF WATERLOO'];
    const tw2 = Math.max(textWidth(lines2[0]), textWidth(lines2[1]));
    // pick the biggest layout that fits
    let done = false, crestOK = false, txS = x0, scU = 1;
    const wMax = Math.min(w, R(W * 0.88));                     // never wider than ~90 % of the glass
    for (const sc of [3, 2, 1]) {
      const cw = R((h - 4) * 0.75) + 5;
      if (tw1 * sc + 4 * sc <= wMax && 5 * sc + 2 <= h) {
        crestOK = tw1 * sc + 4 * sc + cw * 2 <= wMax && h >= 9;
        txS = R(x0 + (w - tw1 * sc) / 2); scU = sc;
        drawText(ctx, txt, txS, R(y0 + (h - 5 * sc) / 2), ink, sc); done = true; break;
      }
      if (tw2 * sc + 4 <= wMax && 11 * sc + 2 <= h) { const yy = R(y0 + (h - 11 * sc) / 2); drawText(ctx, lines2[0], R(x0 + (w - textWidth(lines2[0]) * sc) / 2), yy, ink, sc); drawText(ctx, lines2[1], R(x0 + (w - textWidth(lines2[1]) * sc) / 2), yy + 6 * sc, ink, sc); done = true; break; }
    }
    if (!done && h >= 3 && w >= 8) {
      // too small to read: a pale dashed suggestion of lettering
      ctx.fillStyle = cs(TR[4]);
      const yy = R(y0 + h / 2);
      for (let x = x0 + 2; x < x1 - 2; x++) if (hash(x, 0, 3) < 0.7) ctx.fillRect(x, yy, 1, 1);
    }
    // gold shield (UW crest) at the left end when there's room
    if (crestOK) {
      const ch = Math.min(h - 4, 5 * scU + 4), cw = Math.max(3, R(ch * 0.75)), cx0 = txS - cw - 2 - scU, cy0 = R(y0 + (h - ch) / 2);
      ctx.fillStyle = cs(GL[3]);
      for (let yy = 0; yy < ch; yy++) { const inset = yy > ch * 0.6 ? R((yy - ch * 0.6) * 0.9) : 0; ctx.fillRect(cx0 + inset, cy0 + yy, Math.max(1, cw - inset * 2), 1); }
      ctx.fillStyle = cs(I[0]); ctx.fillRect(cx0 + R(cw / 2) - 1, cy0 + 1, 2, Math.max(1, ch - 3)); ctx.fillRect(cx0 + 1, cy0 + R(ch * 0.35), cw - 2, 1);
    }
  }

  // ── standing geese on the bank ──
  function drawStandingGeese(ctx, X, z, t, reduced, cele) {
    const s = L.f / z;
    if (s < 1.5) return;
    if (cele && cele.tier >= 2 && cele.age < 2.4 && !reduced) {
      // a good answer: the bank's geese startle and lift off, wings beating, honking off over the field
      for (let g = 0; g < 2; g++) {
        const a = cele.age * (1 + g * 0.3);
        const gx = sx(X + g * 0.9 + a * 4 * (X > 0 ? 1 : -1), z + g * 0.6), gy = sy(0.5 + a * a * 3, z + g * 0.6);
        const spr = (X > 0 ? flyR : geese.fly)[Math.floor(t * 8 + g) & 1];
        const sc = s > 22 ? 2 : 1;
        ctx.drawImage(spr.cv, R(gx - spr.w * sc / 2), R(gy - spr.h * sc), spr.w * sc, spr.h * sc);
      }
      return;
    }
    for (let g = 0; g < 2; g++) {
      const gx = sx(X + g * 0.9, z + g * 0.6), gy = sy(0.5, z + g * 0.6);
      const peck = !reduced && ((Math.floor(t * 0.8 + g * 1.7) % 4) === 0);
      const spr = peck ? geese.peck : geese.stand;
      if (s < 5) { ctx.fillStyle = cs(pal.goose[0]); ctx.fillRect(R(gx), R(gy) - 3, 1, 2); ctx.fillStyle = cs(pal.goose[2]); ctx.fillRect(R(gx) - 1, R(gy) - 1, 2, 1); continue; }
      const sc = s > 22 ? 2 : 1;
      ctx.drawImage(spr.cv, R(gx - spr.w * sc / 2), R(gy - spr.h * sc), spr.w * sc, spr.h * sc);
    }
  }
  // ── a V of geese crossing the sky now and then ──
  function drawGeeseV(ctx, t, cele, dim) {
    const draws = [];
    const period = 26;
    const cyc = Math.floor(t / period), u = (t % period) / 11;
    if (u < 1 && !dim) draws.push({ u, y: L.H * (0.3 + 0.06 * hash(cyc, 0, 5)), n: 5 + Math.floor(hash(cyc, 1, 5) * 4), sc: 1, dir: hash(cyc, 2, 5) < 0.5 ? -1 : 1 });
    if (cele && cele.tier >= 4 && cele.age < 2.6) draws.push({ u: cele.age / 2.6, y: L.H * 0.6, n: 7, sc: 2, dir: -1, low: true });
    for (const d of draws) {
      const span = W + 80;
      const lead = d.dir < 0 ? W + 20 - d.u * span : -20 + d.u * span;
      for (let i = 0; i < d.n; i++) {
        const k = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
        const gx = lead - d.dir * Math.abs(k) * 7 * d.sc, gy = d.y + k * 4 * d.sc + (d.low ? Math.sin(d.u * Math.PI) * -20 : 0);
        const fr = Math.floor(t * 4 + i * 0.7) & 1;
        const spr = d.dir < 0 ? geese.fly[fr] : flyR[fr];
        ctx.drawImage(spr.cv, R(gx), R(gy), spr.w * d.sc, spr.h * d.sc);
      }
    }
  }

  // ── snow in perspective, two depths ──
  function drawSnow(ctx, dt, speed, cele, dim) {
    const { f, cx, vy, dashTop } = L;
    const vz = 9 * speed * (dim ? 0.3 : 1);
    const nUse = dim ? Math.floor(flakes.length / 3) : flakes.length;
    for (let i = 0; i < nUse; i++) {
      const fl = flakes[i];
      fl.z -= vz * dt;
      fl.Y -= fl.fall * dt;
      fl.X += Math.sin(fl.sway += dt * 1.3) * 0.3 * dt + 0.25 * dt;
      if (fl.z < 0.7 || fl.Y < -1.5) { Object.assign(fl, newFlake(i, false)); fl.Y = Math.random() * 9; }
      const x = cx + fl.X * f / fl.z, y = vy + (CAM_H - fl.Y) * f / fl.z;
      if (y >= dashTop - 4 || y < 0 || x < 0 || x >= W) { if (fl.z > 2 && (x < -40 || x > W + 40)) fl.z = 0; continue; }
      const near = fl.z < 7;
      // keep 1-px flakes off the stop's name board so its lettering stays legible
      const br = stopEnv.board;
      if (br && fl.z > br.z - 1 && x >= br.x0 && x < br.x1 && y >= br.y0 && y < br.y1) continue;
      if (!winter) {
        // summer: a few drifting seeds and fireflies instead of snow
        if (i % 4) continue;
        ctx.fillStyle = cs((i >> 2) % 3 ? GL[4] : GL[5]);
        ctx.fillRect(R(x), R(y), 1, 1);
        continue;
      }
      ctx.fillStyle = near ? cs(G[8]) : fl.z < 18 ? cs(G[6]) : cs(G[5]);
      const sz = fl.z < 2.5 ? 2 : 1;
      ctx.fillRect(R(x), R(y), sz, sz);
      // motion streak for near flakes when the tram speeds up
      if (near && speed > 1.3) {
        const x2 = cx + fl.X * f / (fl.z + 0.6), y2 = vy + (CAM_H - fl.Y) * f / (fl.z + 0.6);
        line(ctx, x, y, x2, y2, cs(G[6]));
      }
    }
  }

  // ── celebration effects ──
  function headlight(ctx, age, t) {
    const { f, cx, vy, dashTop } = L;
    const k = Math.sin(Math.PI * clamp(age / 1.4, 0, 1));
    const zMax = 8 + 60 * k;
    ctx.fillStyle = cs(GL[5]);
    for (let y = dashTop; y > vy + 2; y--) {
      const z = CAM_H * f / (y + 0.5 - vy);
      if (z > zMax) break;
      for (const sd of [-1, 1]) {
        const xs = cx + (T0 + sd * RAIL) * 1.06 * f / z;
        if (hash(y, Math.floor(t * 15), sd + 3) < 0.75) ctx.fillRect(R(xs), y, 1, 1);
      }
    }
  }
  function drawCelebration(ctx, t, cele, reduced) {
    const { cx, vy, dashTop } = L;
    const tier = cele.tier, age = cele.age;
    // speed lines streaking out from the vanishing point
    if (!reduced && age < 1.1) {
      const nL = 10 + tier * 6;
      const fade = age < 0.15 ? age / 0.15 : 1 - Math.max(0, (age - 0.7) / 0.4);
      for (let i = 0; i < nL; i++) {
        if (hash(i, 9, 3) > fade) continue;
        const ang = (hash(i, tier, 3) - 0.5) * Math.PI * 1.7 + (hash(i, 7, 3) < 0.5 ? 0 : Math.PI);
        const ca = Math.cos(ang), sa = Math.sin(ang) * 0.75;
        const r0 = 14 + ((age * 2.2 + hash(i, 1, 3)) % 1) * Math.max(W, H) * 0.55;
        const len = 10 + 14 * hash(i, 2, 3) + tier * 3 + r0 * 0.15;
        const x0 = cx + ca * r0, y0 = vy + sa * r0, x1 = cx + ca * (r0 + len), y1 = vy + sa * (r0 + len);
        if (y1 > dashTop - 5 || y0 > dashTop - 5) continue;
        line(ctx, x0, y0, x1, y1, cs(i % 3 ? G[8] : GL[4]));
        if (r0 > 90) line(ctx, x0 + 1, y0, x1 + 1, y1, cs(G[6]));
      }
    }
    // sparkles
    if (tier >= 4 && age < 2.8) {
      const nS = tier >= 5 ? 70 : 26;
      for (let i = 0; i < nS; i++) {
        const life = (age * 1.6 + hash(i, 0, 21)) % 1;
        const x = tier >= 5 ? hash(i, 1, 21) * W : cx + (hash(i, 1, 21) - 0.5) * W * 0.6;
        const y = tier >= 5 ? hash(i, 2, 21) * (dashTop - 4) : vy - hash(i, 2, 21) * H * 0.25;
        if (y > dashTop - 3) continue;
        const r = life < 0.5 ? (life < 0.25 ? 1 : 2) : life < 0.75 ? 1 : 0;
        const col = cs(tier >= 5 ? (i % 3 ? GL[4] : GL[3]) : (i % 2 ? G[8] : GL[4]));
        ctx.fillStyle = col;
        const X = R(x), Y = R(y);
        ctx.fillRect(X, Y, 1, 1);
        if (r >= 1) { ctx.fillRect(X - r, Y, 1, 1); ctx.fillRect(X + r, Y, 1, 1); ctx.fillRect(X, Y - r, 1, 1); ctx.fillRect(X, Y + r, 1, 1); }
        if (r >= 2) { ctx.fillStyle = cs(GL[5]); ctx.fillRect(X, Y, 1, 1); }
      }
    }
  }

  // ── cab ──
  function drawCab(ctx, t, cele, miss, reduced, speed) {
    const { dashTop, cx } = L;
    ctx.drawImage(cabCv.cv, 0, 0);
    // route display: 13 stops, Fairway → University of Waterloo
    const { dw, dx, dy } = cabCv;
    const nSt = 13;
    const cur = Math.floor(clamp(pTo, 0, 1) * (nSt - 1) + 1e-6);
    const name = boardLines(stopName(cur)).join(' ');
    const tw = textWidth(name), cyc = 4 + (tw + dw) / 14;
    const tc = t % (cyc + 5);
    if (!reduced && tc > 5) {
      // the destination display scrolls the stop's name, ION-style amber on dark glass
      ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, dw, 6); ctx.clip();
      drawText(ctx, name, R(dx + dw - (tc - 5) * 14), dy, cs(GL[3]), 1);
      ctx.restore();
    } else {
      const x0 = dx + 3, x1 = dx + dw - 14;
      ctx.fillStyle = cs(GS[1]); ctx.fillRect(x0, dy + 3, x1 - x0 + 1, 1);
      ctx.fillStyle = cs(GS[3]); ctx.fillRect(x0, dy + 3, R((x1 - x0) * cur / (nSt - 1)), 1);
      const blink = reduced || Math.floor(t * 2.5) % 2 === 0;
      for (let i = 0; i < nSt; i++) {
        const x = R(x0 + (x1 - x0) * i / (nSt - 1));
        ctx.fillStyle = cs(i < cur ? GS[3] : i === cur ? GL[4] : GS[2]);
        ctx.fillRect(x, dy + 2, 1, 3);
        if (i === cur && blink) { ctx.fillStyle = cs(GL[4]); ctx.fillRect(x - 1, dy + 3, 3, 1); ctx.fillRect(x, dy + 1, 1, 1); }
      }
      drawText(ctx, 'UW', dx + dw - 11, dy, cs(cur === nSt - 1 ? GL[3] : GS[2]), 1);
    }
    // indicator LEDs
    const leds = [pal.signal[1], GL[2], pal.signal[1], pal.signal[0]];
    leds.forEach((c, i) => {
      const on = reduced || i !== 3 || Math.floor(t * 1.5) % 2 === 0;
      ctx.fillStyle = cs(on ? c : I[3]);
      ctx.fillRect(R(dx - 13 + i * 3), dashTop - 1, 1, 1);
    });
  }

  return { resize, setProgress, draw, stats, get progress() { return prog; } };
}
