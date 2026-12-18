// Home view — winter golden hour over the University of Waterloo, side-on panorama.
// Static depth planes are painted in float buffers and quantized once (core.js pipeline):
//   sky → 3 drifting cloud bands → Northdale haze → campus skyline → tree line + wires → foreground.
// Per frame, straight in palette colours: stars, geese V, window flicker, bridge walkers, steam,
// aircraft light, the ION tram (+ its window light on the snow and headlight beam), standing and
// waddling geese, ice glints, two-depth snowfall, celebrate sparkles.
import { createBuffer, css, rng, hash, bayer } from './core.js';
import { clamp, R } from './home-paint.js';
import { paintSky, makeStars, makeCloudBands, paintHaze } from './home-sky.js';
import { paintCampus } from './home-campus.js';
import { paintMid, paintFore } from './home-ground.js';
import { buildTram, buildGeese, sparkle } from './home-sprites.js';

export function layout(W, H) {
  const k = clamp(H / 422, 0.62, 1.1);
  const cx = Math.floor(W / 2);
  const B = R(H * 0.545);              // building base line
  const Rl = R(H * 0.636);              // rail line (clears the phone's button panel at 68 %)
  return {
    W, H, k, cx, B, R: Rl,
    sx: cx - R(4 * k), sy: B + 4,       // where the sun went down
    pondTop: R(H * 0.71), pondBot: R(H * 0.825),
  };
}


export function createHomeView({ pal, season }) {
  const winter = season !== 'summer';
  const C = {};                                     // css colour strings
  for (const key of Object.keys(pal)) if (key !== 'all') C[key] = pal[key].map(css);
  const GEESE = buildGeese(pal);
  const SPARK = sparkle(pal);
  let L = null, S = null;

  function build(W, H) {
    L = layout(W, H);
    const comp = createBuffer(W, H);
    const sky = paintSky(comp, L, pal, season);
    const clouds = makeCloudBands(L, pal, comp);
    const haze = paintHaze(comp, L, pal);
    const campus = paintCampus(comp, L, pal, season);
    const mid = paintMid(comp, L, pal, season, campus);
    const bodyTop = L.R - 1 - Math.max(11, Math.max(1, R(18 * L.k)));
    const tram = buildTram(L.k, pal, bodyTop - mid.wireY - 2);
    const fore = paintFore(comp, L, pal, season, mid);
    // snow particles, standing geese, glints — all seeded
    const g = rng(99);
    const flakes = [];
    const nFar = R(W * H / 700), nNear = R(W * H / 2600);
    for (let i = 0; i < nFar + nNear; i++) flakes.push({ x: g() * W, y: g() * H, near: i >= nFar, sp: 0.7 + g() * 0.6, ph: g() * 6.28, big: g() < 0.3 });
    const flock = [];
    const gy = fore.fenceY + Math.max(4, R(6 * L.k));
    const iy = L.pondTop + Math.max(5, R(7 * L.k));
    const kq = Math.max(0.8, L.k);
    // [dx, y, flip, id]: a family on the bank, a pair out on the ice, one loner
    const spots = [[-58, gy, 0, 0], [-49, gy + 2, 0, 1], [-39, gy, 1, 2], [-12, iy + 2, 1, 3], [2, iy, 0, 4], [34, gy + 1, 1, 5], [44, gy + 3, 1, 6], [78, gy, 0, 7]];
    for (const [dx, y, flip, i] of spots) flock.push({ x: L.cx + R(dx * kq), y, flip, i });
    for (const sgn of [1, -1]) {
      for (let x = L.cx + sgn * R(150 * kq); x > 8 && x < W - 8; x += sgn * R((90 + g() * 110) * kq)) {
        const n = 1 + (g() * 4 | 0), onIce = g() < 0.35;
        for (let j = 0; j < n; j++) flock.push({ x: x + R(j * (8 + g() * 5)), y: (onIce ? iy + R(g() * 6) : gy + R(g() * 3)), flip: g() < 0.5 ? 1 : 0, i: x + j });
      }
    }
    flock.sort((a, b) => a.y - b.y);
    { let best = null; for (const f of flock) if (!best || Math.abs(f.x - L.cx) < Math.abs(best.x - L.cx)) best = f; if (best) best.honker = true; }
    const glints = [];
    for (let i = 0; i < Math.max(24, R(W / 5)); i++) {
      const path = i % 2 === 0;                                  // half of them on the sunset's reflection path
      const x = path ? R(L.sx + (g() + g() + g() - 1.5) * 34 * L.k) : R(g() * W);
      glints.push({ x, y: L.pondTop + 2 + R(Math.pow(g(), 1.4) * (L.pondBot - L.pondTop - 4)), ph: g(), sp: 0.25 + g() * 0.5, path });
    }
    const glitter = [];
    for (let i = 0; i < R(W * H / 260); i++) {
      const x = R(g() * W), y = R(L.R + 4 + g() * (H - L.R - 4));
      if (y >= L.pondTop - 1 && y < L.pondBot) continue;
      glitter.push({ x, y, ph: g(), sp: 0.15 + g() * 0.35 });
    }
    // flicker colours must be palette colours: snap the painted window tones to the nearest entry
    const near = (c) => { let b = pal.all[0], bd = 1e9; for (const p of pal.all) { const d = (p[0] - c[0]) ** 2 * 0.3 + (p[1] - c[1]) ** 2 * 0.59 + (p[2] - c[2]) ** 2 * 0.11; if (d < bd) { bd = d; b = p; } } return css(b); };
    for (const w of campus.wins) { w.onC = near(w.on); w.offC = near(w.off); }
    S = { sky, clouds, haze, campus, mid, fore, tram, stars: makeStars(L, season), flakes, flock, glints, glitter, gy, bodyTop };
  }

  // ── per-frame helpers (fillRect in palette colours, integer coords) ──
  let ctx = null;
  const px = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, 1, 1); };

  function drawStars(t, reduced) {
    for (const s of S.stars) {
      const tw = reduced ? 0.7 : 0.5 + 0.5 * Math.sin(t * (0.6 + s.b) + s.ph);
      if (tw < 0.2) continue;
      px(s.x, s.y, tw > 0.75 && s.b > 0.5 ? C.sky[12] : s.b > 0.35 ? C.sky[11] : C.sky[6]);
      if (s.big && tw > 0.65) { ctx.fillStyle = C.sky[7]; ctx.fillRect(s.x - 1, s.y, 1, 1); ctx.fillRect(s.x + 1, s.y, 1, 1); ctx.fillRect(s.x, s.y - 1, 1, 1); ctx.fillRect(s.x, s.y + 1, 1, 1); }
    }
  }
  function drawClouds(t) {
    for (const c of S.clouds) {
      const off = Math.floor((t * c.v) % c.tw);
      ctx.drawImage(c.canvas, -off, c.y);
      if (c.tw - off < L.W) ctx.drawImage(c.canvas, c.tw - off, c.y);
    }
  }
  function drawV(t, reduced) {
    const period = 26, v = 16 * Math.max(0.8, L.k);
    const span = L.W + 90, dur = span / v;
    const cyc = reduced ? (L.W * 0.62 + 10) / v : (t + 9) % Math.max(period, dur + 6);   // reduced motion: parked mid-sky
    if (cyc > dur) return;
    const lead = L.W + 10 - cyc * v;
    const yb = R(L.H * 0.31 + Math.sin(t * 0.4) * 3);
    for (let i = 0; i < 7; i++) {
      const kk = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
      const x = R(lead + kk * 9), y = R(yb + side * kk * 4 + Math.sin(t * 1.7 + i) * 0.7);
      const fr = Math.floor(t * 5 + i * 0.6) % 4;
      ctx.drawImage(GEESE.fly[fr === 3 ? 1 : fr], x, y);
    }
  }
  function drawWindowFlicker(t) {
    const wins = S.campus.wins;
    if (!wins.length) return;
    const bucket = Math.floor(t / 3.1);
    for (let j = 0; j < 4; j++) {
      const w = wins[Math.floor(hash(bucket, j, 17) * wins.length)];
      ctx.fillStyle = w.lit ? w.offC : w.onC;
      ctx.fillRect(w.x, w.y, w.w, w.h);
    }
  }
  function drawBridgeWalkers(t) {
    const b = S.campus.bridge, span = b.x1 - b.x0 - 3;
    if (span < 4) return;
    for (let i = 0; i < 2; i++) {
      const ph = t * (0.06 + i * 0.035) + i * 0.47, u = ph % 2;
      const x = b.x0 + 1 + R((u < 1 ? u : 2 - u) * span);
      px(x, b.y - 4, C.ink[2]); ctx.fillRect(x, b.y - 3, 1, 3);
      if ((Math.floor(t * 3) + i) % 2) px(x + 1, b.y - 1, C.ink[2]);
      if (i === 0 && Math.floor(ph / 2) % 2 === 0) {          // an engineer carrying the purple Tool over their shoulder
        const d = u < 1 ? -1 : 1;
        px(x + d, b.y - 4, C.signal[3]); px(x + 2 * d, b.y - 5, C.signal[3]); px(x + 3 * d, b.y - 6, C.sky[4]); px(x + 3 * d, b.y - 5, C.signal[3]); px(x + 2 * d, b.y - 6, C.signal[3]);
      }
    }
  }
  function drawAllNighter(t, reduced) {
    // one Dana Porter carrel on a dark floor: the light keeps going off and on again
    const a = S.campus.allNighter;
    if (!a || reduced) return;
    const c = t % 7.3;
    const on = !(c > 5.0 && c < 5.7) && !(c > 6.0 && c < 6.15);
    ctx.fillStyle = on ? C.glow[4] : C.glass[0]; ctx.fillRect(a.x, a.y, a.w, a.h);
  }
  function drawCraneLight(t, reduced) {
    let top = null;
    for (const c of S.haze.cranes) if (!top || c.y < top.y) top = c;
    if (!top) return;
    px(top.x, top.y, (reduced || (t % 2) < 1) ? C.signal[0] : C.brick[0]);
  }
  function drawSkaters(t, reduced) {
    if (!winter || L.H - L.pondTop < 40) return;
    const span = L.pondBot - L.pondTop;
    for (let i = 0; i < 2; i++) {
      const a = (reduced ? 1.3 + i * 2 : t * (0.16 + i * 0.05)) + i * 2.4;
      const x = R(L.cx + (i ? -40 : 70) * L.k + Math.cos(a) * 46 * L.k), y = R(L.pondTop + span * (0.42 + i * 0.22) + Math.sin(a) * span * 0.14);
      const dir = -Math.sin(a) > 0 ? 1 : -1, stride = reduced ? 0 : Math.floor(t * 2.2 + i) % 2;
      px(x, y - 7, i ? C.signal[0] : C.glow[3]); px(x + 1, y - 7, i ? C.signal[0] : C.glow[3]);   // toques
      ctx.fillStyle = C.ink[1]; ctx.fillRect(x, y - 6, 2, 1); ctx.fillRect(x - (dir > 0 ? 0 : 1) + (dir > 0 ? 0 : 0), y - 5, 3, 2);
      px(x + (dir > 0 ? 2 : -1), y - 5, C.cloud[2]);                 // scarf tail
      ctx.fillStyle = C.ink[2]; ctx.fillRect(x, y - 3, 1, 2); px(x + 1, y - 3, C.ink[2]);
      if (stride) { px(x - dir, y - 1, C.ink[2]); px(x + 1, y - 1, C.ink[2]); } else { px(x, y - 1, C.ink[2]); px(x + 1, y - 1, C.ink[2]); }
      ctx.fillStyle = C.water[4]; ctx.fillRect(x - dir * 4, y + 1, 3, 1);                           // a scratch in the ice behind
    }
  }
  function drawSteam(t) {
    const { x, y } = S.campus.stackTop;
    const k = Math.max(0.8, L.k);
    for (let i = 0; i < 12; i++) {
      const life = (t * 0.07 + i / 12) % 1;
      const cx = x + life * 34 * k + Math.sin(life * 5 + i) * 1.5;
      const cy = y - 2 - Math.sqrt(life) * 20 * k;
      const rad = 1.5 + life * 6 * k;
      const fade = life < 0.08 ? life * 12 : 1 - Math.pow(life, 1.3);
      const r2 = rad * rad;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
        const d = (dx * dx + dy * dy * 1.6) / r2;
        if (d > 1) continue;
        const X = R(cx + dx), Y = R(cy + dy);
        if ((1.35 - d * 0.95) * fade < bayer(X, Y) + 0.5) continue;
        px(X, Y, dy > rad * 0.3 ? C.cloud[3] : dy > -rad * 0.2 ? (dx < 0 ? C.cloud[2] : C.stone[5]) : C.stone[4]);
      }
    }
  }
  function drawAircraftLight(t) {
    const { x, y } = S.campus.stackTop;
    if ((t % 1.6) < 0.8) { px(x, y - 1, C.signal[0]); ctx.globalAlpha = 0.5; px(x - 1, y - 1, C.signal[0]); px(x + 1, y - 1, C.signal[0]); px(x, y - 2, C.signal[0]); ctx.globalAlpha = 1; }
    else px(x, y - 1, C.brick[1]);
  }
  // The tram glides in from the left, eases to a stop at the station, dwells, and leaves to the
  // right; the first frame (t = 0) is mid-dwell so first-time visitors see it at once.
  const ARRIVE = 7, DWELL = 9, LEAVE = 7, GAP = 5, TRAM_CYCLE = ARRIVE + DWELL + LEAVE + GAP;
  function tramX(t, reduced) {
    const T = S.tram, xs = S.mid.stopX - (T.len >> 1);
    if (reduced) return { x: xs, vis: true, v: 0 };
    const cyc = ((t + ARRIVE + DWELL * 0.25) % TRAM_CYCLE + TRAM_CYCLE) % TRAM_CYCLE;
    if (cyc < ARRIVE) { const u = 1 - cyc / ARRIVE, d = xs + T.len + 12; return { x: R(xs - d * u * u), vis: true, v: 2 * d * u / ARRIVE }; }
    if (cyc < ARRIVE + DWELL) return { x: xs, vis: true, v: 0, dwell: cyc - ARRIVE };
    const u = (cyc - ARRIVE - DWELL) / LEAVE, d = L.W - xs + 12;
    if (u < 1) return { x: R(xs + d * u * u), vis: true, v: 2 * d * u / LEAVE };
    return { vis: false };
  }
  function gooseSprite(i, flip, t, reduced, honker) {
    // two in three graze heads-down, the rest stand sentry; the honker stretches up and honks
    const role = i % 3, ph = (t * 0.31 + i * 0.29) % 1;
    if (honker && !reduced && (t % 12.5) > 11.5) return GEESE.honk[flip];
    if (reduced) return role === 2 ? GEESE.stand[flip] : GEESE.peck[flip];
    if (role === 2) return ph < 0.12 ? GEESE.peck[flip] : GEESE.stand[flip];
    return ph < 0.7 ? GEESE.peck[flip] : GEESE.stand[flip];
  }
  function honkMarks(x, y, flip, t) {
    if ((t % 12.5) <= 11.5 || Math.floor(t * 6) % 2) return;
    const d = flip ? -1 : 1, bx = x + (flip ? -1 : 12);
    px(bx + d * 2, y - 1, C.ground[8]); px(bx + d * 3, y - 2, C.ground[8]); px(bx + d * 3, y, C.ground[7]);
  }
  function drawGoose(gs, t, reduced) {
    const { x, y, flip, i } = gs;
    const spr = gooseSprite(i, flip, t, reduced, gs.honker);
    const ox = x - 5 - (flip && spr.width > GEESE.w ? spr.width - GEESE.w : 0);
    if (!winter && y >= L.pondTop) {                       // summer: swimming, legs under water + a ripple
      ctx.drawImage(spr, 0, 0, spr.width, GEESE.h - 1, ox, y - GEESE.h + 2, spr.width, GEESE.h - 1);
      ctx.fillStyle = C.water[4]; ctx.fillRect(x - 5, y + 1, 3, 1); ctx.fillRect(x + 3, y + 1, 3, 1);
      return;
    }
    ctx.drawImage(spr, ox, y - GEESE.h + 1);
    if (gs.honker && !reduced) honkMarks(ox, y - GEESE.h + 2, flip, t);
    if (winter) { px(x - 3, y + 1, C.ground[3]); px(x + 3, y + 1, C.ground[3]); }
  }
  // The goose on the tracks: stands in the tram's headlight, honks at it, and only steps off at the
  // last moment before the tram leaves; wanders back while the line is empty.
  function drawTrackGoose(t, reduced, tp) {
    const T = S.tram, gx0 = S.mid.stopX + (T.len >> 1) + R(12 * L.k), gy0 = L.R - 1;
    const gx1 = gx0 + R(10 * L.k), gy1 = L.R + R(7 * L.k);
    const cyc = reduced ? ARRIVE + 2 : ((t + ARRIVE + DWELL * 0.25) % TRAM_CYCLE + TRAM_CYCLE) % TRAM_CYCLE;
    const off0 = ARRIVE + DWELL - 1.4, off1 = ARRIVE + DWELL - 0.2;            // stepping off
    const back0 = ARRIVE + DWELL + LEAVE + 1, back1 = TRAM_CYCLE - 0.6;       // wandering back
    let u, walking = false, flip = 1;
    if (cyc < off0) u = 0;
    else if (cyc < off1) { u = (cyc - off0) / (off1 - off0); walking = true; flip = 0; }
    else if (cyc < back0) u = 1;
    else if (cyc < back1) { u = 1 - (cyc - back0) / (back1 - back0); walking = true; flip = 1; }
    else u = 0;
    const x = R(gx0 + (gx1 - gx0) * u), y = R(gy0 + (gy1 - gy0) * u);
    if (walking && !reduced) {
      const step = Math.floor(t * 5) % 2;
      ctx.drawImage(GEESE.walk[flip][step], x - 5, y - GEESE.h + 1 - (step ? 1 : 0));
      return;
    }
    const onTrack = u === 0;
    const honking = onTrack && tp.vis && !reduced && (t % 3.2) > 2.5;
    const spr = honking ? GEESE.honk[1] : onTrack ? GEESE.stand[1] : gooseSprite(1, 0, t, reduced, false);
    const gx = x - 5 - (honking ? spr.width - GEESE.w : 0);
    if (onTrack && tp.vis) ctx.drawImage(honking ? GEESE.rim.honk : GEESE.rim.stand, gx - 1, y - GEESE.h + 1);   // rim-lit by the headlight
    ctx.drawImage(spr, gx, y - GEESE.h + 1);
    if (honking && Math.floor(t * 6) % 2 === 0) { const bx = x - 7; px(bx, y - GEESE.h + 2, C.ground[8]); px(bx - 1, y - GEESE.h + 1, C.ground[8]); px(bx - 1, y - GEESE.h + 3, C.ground[7]); }
  }
  function drawWaddler(t) {
    const period = 34, dur = 22;
    const cyc = t % period;
    if (cyc > dur) return;
    const x0 = L.cx + R(110 * L.k), x1 = L.cx - R(110 * L.k);
    const u = cyc / dur, x = R(x0 + (x1 - x0) * u);
    const step = Math.floor(t * 4) % 2;
    const y = S.gy + 3;
    ctx.drawImage(GEESE.walk[1][step], x - 5, y - GEESE.h + 1 - (step ? 1 : 0));
  }
  function drawGlints(t, reduced) {
    for (const g of S.glints) {
      const ph = reduced ? g.ph : (t * g.sp + g.ph) % 1;
      if (ph > (winter ? 0.25 : 0.5)) continue;
      const near = Math.abs(g.x - L.sx) < L.W * 0.3 + 30;
      if (winter) {
        if (!near && !g.path && ph > 0.12) continue;
        px(g.x, g.y, ph < 0.12 ? C.glow[5] : C.ground[8]);
        if (ph > 0.05 && ph < 0.09) { px(g.x - 1, g.y, C.ground[7]); px(g.x + 1, g.y, C.ground[7]); }
      } else {
        const len = ph < 0.1 || ph > 0.4 ? 1 : 3;
        ctx.fillStyle = near ? C.glow[4] : C.water[5]; ctx.fillRect(g.x, g.y, len, 1);
      }
    }
  }
  function drawGlitter(t, reduced) {
    for (let i = 0; i < S.glitter.length; i++) {
      const g = S.glitter[i];
      if (!winter && i % 5) continue;                 // summer: a few fireflies instead of snow glitter
      const ph = reduced ? g.ph : (t * g.sp + g.ph) % 1;
      if (ph > 0.14) continue;
      px(g.x, g.y, ph < 0.05 || ph > 0.1 ? (winter ? C.ground[7] : C.glow[3]) : (winter ? C.ground[8] : C.glow[4]));
    }
  }
  function drawSnow(t, reduced) {
    const { W, H } = L;
    const tt = reduced ? 0 : t;
    for (const f of S.flakes) {
      const vy = (f.near ? 15 : 6) * f.sp, vx = (f.near ? 5 : 2.2) * f.sp;
      const y = ((f.y + tt * vy) % H + H) % H;
      const x = (((f.x + tt * vx + Math.sin(tt * 0.8 + f.ph) * (f.near ? 3 : 1.5)) % W) + W) % W;
      if (f.near) {
        ctx.fillStyle = C.ground[8]; ctx.fillRect(x | 0, y | 0, 1, 1);
        if (f.big) { ctx.fillStyle = C.ground[6]; ctx.fillRect((x | 0) + 1, y | 0, 1, 1); ctx.fillRect(x | 0, (y | 0) + 1, 1, 1); }
      } else if (y > L.H * 0.08) { ctx.fillStyle = y < L.B ? C.sky[11] : C.ground[5]; ctx.fillRect(x | 0, y | 0, 1, 1); }
    }
  }
  function drawCelebrate(fx) {
    const c = fx.celebrate;
    if (!c || c.age > 1.8) return;
    const n = 4 + c.tier * 3;
    for (let i = 0; i < n; i++) {
      const st = hash(i, 1, 5) * 0.7, lt = (c.age - st) / 0.9;
      if (lt < 0 || lt > 1) continue;
      const x = R(L.cx + (hash(i, 2, 5) - 0.5) * Math.min(L.W, 260)), y = R(L.H * (0.3 + hash(i, 3, 5) * 0.32) - lt * 6);
      if (lt < 0.2 || lt > 0.8) px(x, y, C.glow[5]); else ctx.drawImage(SPARK, x - 3, y - 3);
    }
  }

  function draw(c2d, t, fx) {
    ctx = c2d;
    ctx.imageSmoothingEnabled = false;
    const reduced = !!fx.reduced;
    const tm = reduced ? 0 : t;
    ctx.drawImage(S.sky, 0, 0);
    drawStars(t, reduced);
    drawClouds(tm);
    ctx.drawImage(S.haze.canvas, 0, 0);
    ctx.drawImage(S.campus.canvas, 0, 0);
    if (!reduced) drawWindowFlicker(t);
    drawV(reduced ? 0 : t, reduced);
    drawBridgeWalkers(reduced ? 3 : t);
    drawSteam(reduced ? 4.2 : t);
    drawAircraftLight(reduced ? 0 : t);
    drawAllNighter(t, reduced);
    drawCraneLight(t, reduced);
    ctx.drawImage(S.mid.canvas, 0, 0);
    const T = S.tram, tp = tramX(t, reduced);
    if (tp.vis) ctx.drawImage(T.canvas, tp.x, S.bodyTop - T.top);
    ctx.drawImage(S.fore.canvas, 0, 0);
    if (tp.vis) {
      ctx.drawImage(T.light, tp.x - 3, L.R + 3);
      ctx.drawImage(T.beam, tp.x + T.len - 1, L.R - T.beam.height);
    }
    drawSkaters(t, reduced);
    drawTrackGoose(t, reduced, tp);
    drawGlints(t, reduced);
    drawGlitter(t, reduced);
    for (const g of S.flock) drawGoose(g, t, reduced);
    if (!reduced) drawWaddler(t);
    if (S.fore.hero) {
      const h = S.fore.hero, bob = !reduced && (t % 5) < 0.4 ? 1 : 0;
      ctx.drawImage(GEESE.hero, h.heroX - 10, h.heroY - GEESE.heroH + 1 + bob);
      ctx.fillStyle = C.ground[2]; ctx.fillRect(h.heroX - 2, h.heroY + 1, 9, 1);
    }
    if (winter) drawSnow(t, reduced);
    drawCelebrate(fx);
  }

  return {
    resize(w, h) { build(w, h); },
    setProgress() {},
    draw,
  };
}
