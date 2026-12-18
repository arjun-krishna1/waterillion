// Home view — sky, drifting cloud bands, stars, and the far Northdale haze.
import { sample, mix, fbm, hash, rng, createBuffer, put, quantize, makeCanvas } from './core.js';
import { clamp, lerp, sstep, R, glowE, pfbm, getRGB, layerOver, commit, line } from './home-paint.js';

/** Sky colour stops (ramp positions in pal.sky) by height above the skyline, 0 = zenith, 1 = horizon. */
const STOPS = [[0, 0.3], [0.15, 1.2], [0.32, 2.9], [0.52, 3.8], [0.64, 5.0], [0.74, 6.0], [0.83, 7.0], [0.9, 8.0], [0.96, 9.0], [1.0, 10.0]];
function skyIndex(t) {
  if (t <= 0) return STOPS[0][1];
  for (let i = 1; i < STOPS.length; i++) {
    if (t <= STOPS[i][0]) { const [a, ia] = STOPS[i - 1], [b, ib] = STOPS[i]; return lerp(ia, ib, (t - a) / (b - a)); }
  }
  return 10.6;
}
export function skyColour(pal, t, warm = 0) {
  const n = pal.sky.length - 1;
  return sample(pal.sky, clamp((skyIndex(t) + warm) / n));
}

/** Paint the sky straight into the (opaque) composite; returns the quantized sky canvas. */
export function paintSky(comp, L, pal, season = 'winter') {
  const { W, H, B, sx, k } = L;
  const summer = season === 'summer';
  const span = 150 * k + W * 0.22;
  for (let y = 0; y < H; y++) {
    const t = Math.min(1, y / (B + 4));
    for (let x = 0; x < W; x++) {
      const dx = (x - sx) / span;
      const near = Math.exp(-dx * dx);                 // 1 near the sun, 0 far away
      const warm = near * 1.1 * sstep(0.35, 1.0, t) - (1 - near) * 0.7 * sstep(0.5, 1, t);
      // summer: a warmer, hazier evening — the gradient sits a step higher and lilac haze lifts the horizon
      let c = skyColour(pal, summer ? Math.min(1, t * 0.9 + 0.12) : t, warm + (summer ? 0.6 + near * 0.4 : 0));
      if (summer) c = mix(c, pal.sky[6], sstep(0.45, 1, t) * 0.22 * (1 - near));
      // faint high streaks of colour (altostratus texture) in the middle sky
      const st = fbm(x / 70, y / 4.5, 3, 11);
      c = mix(c, pal.sky[Math.min(12, Math.round(skyIndex(t) + 1))], clamp((st - 0.62) * 2.2) * sstep(0.3, 0.7, t) * 0.5);
      put(comp, x, y, c, 1);
    }
  }
  // the glow where the sun went down (centred on the hidden horizon, reaching up over the roofs)
  const gy = B + 2;
  glowE(comp, sx, gy, 150 * k + W * 0.12, 96 * k, pal.glow[2], 0.28, 1.4);
  glowE(comp, sx, gy, 80 * k, 62 * k, pal.glow[3], 0.36, 1.5);
  glowE(comp, sx, gy, 40 * k, 34 * k, pal.glow[5], 0.5, 1.4);
  const colors = [...pal.sky, ...pal.cloud, ...pal.glow];
  return quantize(comp, pal, { colors, opaque: true, dither: 20 });
}

/** A few stars in the top of the sky (drawn per frame; twinkle). */
export function makeStars(L, season = 'winter') {
  const g = rng(77), out = [];
  const n = Math.round(L.W * L.H / (season === 'summer' ? 9000 : 2600)) + 4;
  for (let i = 0; i < n; i++) {
    const y = Math.floor(Math.pow(g(), 1.6) * L.B * 0.42);
    out.push({ x: Math.floor(g() * L.W), y, b: g(), ph: g() * 6.28, big: g() < 0.08 });
  }
  return out;
}

/**
 * Cloud bands, tileable horizontally so they can drift forever (slow parallax: high cloudlets
 * fastest, the big bank behind the skyline slowest). Each cloud is a cluster of puffs on a flat
 * base, taller in the middle, edges roughened with fbm, then lit from below: cool dark tops, rose
 * middles, hot gold bellies nearest the sun cooling toward the edges, a bright rim on the underside.
 */
export function makeCloudBands(L, pal, comp) {
  const { W, B, k, sx } = L;
  const TW = Math.max(W + 200, 400);
  const kk = Math.max(0.75, k);
  const specs = [
    // y range as fractions of B; heat = how much glow reaches them; v = drift px/s
    { y0: 0.05, y1: 0.34, kind: 'small', heat: 0.22, v: 0.26, seed: 3 },
    { y0: 0.16, y1: 0.6, kind: 'mid', heat: 0.6, v: 0.16, seed: 9 },
    { y0: 0.3, y1: 0.93, kind: 'bank', heat: 1.0, v: 0.08, seed: 21 },
  ];
  const ramp = [pal.sky[2], pal.cloud[0], pal.cloud[1], pal.cloud[2], pal.cloud[3], pal.cloud[4], pal.cloud[5], pal.glow[4]];
  const colors = [...pal.sky.slice(1, 9), ...pal.cloud, pal.glow[3], pal.glow[4], pal.glow[5]];
  return specs.map((s) => {
    const y0 = Math.max(0, Math.floor(B * s.y0)), y1 = Math.ceil(B * s.y1), bh = y1 - y0 + 4;
    const g = rng(s.seed * 7 + 1);
    const dens = new Float32Array(TW * bh).fill(-1);
    const own = new Int16Array(TW * bh).fill(-1);
    const clouds = [];
    const addCloud = (cxp, base, w, h, puffy) => {
      const id = clouds.length, top = base - h;
      clouds.push({ base, top, cx: cxp, w });
      const n = Math.max(3, Math.round(w / (7 * kk)));
      for (let i = 0; i < n; i++) {
        const u = (i + g() * 0.8) / n - 0.5;
        const prof = Math.max(0.12, 1 - Math.pow(Math.abs(u * 2), 1.7));
        const r = Math.max(1.6 * kk, h * prof * (0.6 + g() * 0.4) * (puffy ? 0.7 : 0.5));
        const by = base - r * (puffy ? 0.75 + g() * 0.5 : 0.6);
        const rx = r * (puffy ? 1.1 + g() * 0.4 : 2 + g() * 1.6);
        for (let y = Math.max(0, Math.floor(by - r)); y <= Math.min(bh - 1, base + 1); y++) {
          for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
            const x = ((Math.round(cxp + u * w) + dx) % TW + TW) % TW;
            const ex = dx / rx, ey = (y - by) / r;
            let d = 1 - Math.sqrt(ex * ex + ey * ey);
            if (y > base) d -= (y - base) * 0.6;                       // flat underside
            const j = y * TW + x;
            if (d > dens[j]) { dens[j] = d; own[j] = id; }
          }
        }
      }
    };
    if (s.kind === 'small') {
      // a few puffy cloudlets and three or four short altocumulus dashes
      for (let x = g() * 80; x < TW - 30; x += (70 + g() * 120) * kk) {
        // (portrait: no dashes, they would sit right under the title)
        if (g() < 0.72 || L.H > L.W) { const w = (16 + g() * 40) * kk; addCloud(x, bh - 4 - g() * (bh * 0.6), w, (5 + g() * 7) * kk, true); }
        else { const yb = bh - 4 - g() * (bh * 0.7); for (let j = 0, xx = x; j < 2 + (g() * 2 | 0); j++) { const w = (8 + g() * 22) * kk; addCloud(xx, yb + (g() - 0.5) * 10 * kk, w, (1.6 + g() * 1.6) * kk, false); xx += w * 0.7 + (4 + g() * 10) * kk; } }
      }
    } else if (s.kind === 'mid') {
      for (let x = g() * 60; x < TW - 40; x += (40 + g() * 110) * kk) {
        const w = (44 + Math.pow(g(), 1.2) * 170) * kk;
        addCloud(x + w / 2, bh - 4 - g() * bh * 0.45, w, (10 + g() * 12) * kk * Math.min(1.5, w / (80 * kk) + 0.5), true);
        x += w * 0.7;
      }
    } else {
      // the big bank: one towering mass behind the skyline (left of the sun, so the stack sits in front
      // of its glowing belly), lower flatter banks elsewhere, and thin stratus streaks near the horizon
      const big = ((sx - 70 * kk) % TW + TW) % TW;
      const bb = B * 0.76 - y0;
      addCloud(big, bb, 240 * kk, Math.min(bb - 2, 52 * kk), true);
      for (let x = big + 170 * kk; x < big + TW - 150 * kk; x += (50 + g() * 110) * kk) {
        const w = (70 + g() * 150) * kk;
        addCloud(x + w / 2, bb - g() * B * 0.08, w, (12 + g() * 16) * kk, g() < 0.7);
        x += w * 0.55;
      }
      for (let x = g() * 40; x < TW; x += (50 + g() * 80) * kk) addCloud(x, B * (0.84 + g() * 0.06) - y0, (30 + g() * 90) * kk, (1.5 + g() * 2) * kk, false);
    }
    // roughen the edges
    const P = Math.max(4, Math.round(TW / (12 * kk))), fx = P / TW;
    for (let y = 0; y < bh; y++) for (let x = 0; x < TW; x++) {
      const i = y * TW + x;
      if (dens[i] < -0.5) continue;
      dens[i] += (pfbm(x * fx, y / (4 * kk), P, 4, s.seed) - 0.5) * 0.5;
    }
    const D = (x, y) => (y < 0 || y >= bh ? -1 : dens[y * TW + ((x % TW) + TW) % TW]);
    const buf = createBuffer(TW, bh);
    for (let y = 0; y < bh; y++) {
      const wy = y0 + y;
      for (let x = 0; x < TW; x++) {
        const i = y * TW + x, d = dens[i];
        if (d <= -0.02 || own[i] < 0) continue;
        const cl = clouds[own[i]];
        const vloc = clamp((y - cl.top) / Math.max(2, cl.base - cl.top));                 // 0 top → 1 base
        const sxx = Math.min(x, W - 1);
        const near = Math.exp(-Math.pow((sxx - sx) / (100 * kk + W * 0.16), 2));
        const grad = clamp((D(x, y - 2) - D(x, y + 2)) * 1.4);                             // faces turned down
        const edgeF = clamp(1 - Math.abs(x - cl.cx) / (cl.w * 0.6));                     // centre of the cloud
        let lit = 0.1 + Math.pow(vloc, 1.5) * (0.36 + s.heat * 0.36) + s.heat * 0.14 + near * 0.16 + grad * 0.22;
        if (D(x, y - 1) <= 0) lit -= 0.1;                                                  // tops face the dark zenith
        lit += (hash(x >> 2, y >> 1, s.seed) - 0.5) * 0.04;
        lit = clamp(lit);
        let c = sample(ramp, lit);
        if (D(x, y + 1) <= 0 && s.heat > 0.3) c = mix(c, near > 0.4 ? pal.glow[4] : pal.cloud[4], 0.45 + near * 0.4 * edgeF);   // underside rim
        const sky = getRGB(comp, sxx, wy);
        const cov = clamp((d + 0.02) / 0.1);
        buf.rgb[i * 3] = lerp(sky[0], c[0], Math.min(1, cov * 1.3)); buf.rgb[i * 3 + 1] = lerp(sky[1], c[1], Math.min(1, cov * 1.3)); buf.rgb[i * 3 + 2] = lerp(sky[2], c[2], Math.min(1, cov * 1.3));
        const bt = ((((y >> 1) & 1) << 1 | ((x >> 1) & 1)) + 0.5) / 4;                     // clustered 2×2 edge dither
        buf.a[i] = cov >= 0.85 || cov > bt ? 1 : 0;
      }
    }
    const canvas = quantize(buf, pal, { colors, dither: 8 });
    for (let y = 0; y < bh; y++) for (let x = 0; x < W; x++) {
      const i = y * TW + x;
      if (buf.a[i] >= 0.5 && y0 + y < comp.h) { const j = ((y0 + y) * W + x) * 3; comp.rgb[j] = buf.rgb[i * 3]; comp.rgb[j + 1] = buf.rgb[i * 3 + 1]; comp.rgb[j + 2] = buf.rgb[i * 3 + 2]; }
    }
    return { canvas, y: y0, tw: TW, v: s.v * kk };
  });
}

/** Far haze: the Northdale student towers + a tower crane or two, soft warm-violet silhouettes. */
export function paintHaze(comp, L, pal) {
  const { W, B, k, cx, sx } = L;
  const buf = layerOver(comp);
  const g = rng(404);
  const towers = [];
  // fixed cluster near the centre (reads on phones), seeded beyond
  const fixed = [[-96, 16, 56], [-82, 12, 44], [-22, 13, 50], [-8, 10, 40], [24, 14, 60], [40, 11, 46], [70, 15, 54], [86, 10, 40]];
  for (const [x, w, h] of fixed) towers.push({ x: cx + R(x * k), w: R(w * k), h: R(h * k) });
  for (let x = cx + R(104 * k); x < W + 20; x += R((10 + g() * 26) * k)) towers.push({ x, w: R((9 + g() * 9) * k), h: R((28 + g() * 34) * k) });
  for (let x = cx - R(112 * k); x > -40; x -= R((10 + g() * 26) * k)) towers.push({ x, w: R((9 + g() * 9) * k), h: R((28 + g() * 34) * k) });
  const base = B - R(4 * k);
  for (const tw of towers) {
    const top = base - tw.h;
    const sunSide = tw.x + tw.w / 2 < sx ? 1 : -1;   // +1: right side faces the glow
    const near = Math.exp(-Math.pow((tw.x - sx) / (140 * k + W * 0.2), 2));
    const seed = tw.x * 13 + tw.h;
    for (let y = top; y < base; y++) {
      const sky = getRGB(comp, tw.x, y);
      const body = mix(mix(sky, pal.stone[3], 0.16), pal.sky[6], 0.12);
      for (let x = tw.x; x < tw.x + tw.w; x++) {
        let c = body;
        const edge = sunSide > 0 ? tw.x + tw.w - 1 - x : x - tw.x;
        if (edge === 0) c = mix(body, pal.cloud[3], 0.35 + near * 0.4);
        else if (edge === 1) c = mix(body, pal.cloud[2], 0.18 + near * 0.2);
        if (y === top) c = mix(body, pal.cloud[4], 0.3 + near * 0.5);
        // balcony stripes on the student towers
        if ((y - top) % 3 === 2 && y > top + 2) c = mix(c, pal.sky[2], 0.18);
        put(buf, x, y, c, 1);
      }
      // lit windows (sparse)
      if ((y - top) % 3 === 1 && y > top + 2) {
        for (let x = tw.x + 1; x < tw.x + tw.w - 1; x += 2) {
          const hv = hash(x, y, seed);
          if (hv < 0.16) put(buf, x, y, mix(sky, hv < 0.05 ? pal.glow[3] : pal.glow[2], 0.55), 1);
        }
      }
    }
    // rooftop box
    if (tw.w > 8) { const bw = R(tw.w * 0.4); for (let y = top - 2; y < top; y++) for (let x = tw.x + 2; x < tw.x + 2 + bw; x++) put(buf, x, y, mix(getRGB(comp, x, y), pal.stone[3], 0.45), 1); }
  }
  // tower cranes — Northdale is never finished
  const cranes = [[-44, 74, 1], [60, 80, -1]];
  if (W > 420) cranes.push([-250, 72, 1], [230, 78, -1]);
  const cranesOut = [];
  for (const [xw, hh, dir] of cranes) {
    const x = cx + R(xw * k), top = base - R(hh * k);
    if (x < -40 || x > W + 40) continue;
    const col = (y) => mix(getRGB(comp, x, y), pal.stone[2], 0.28);
    for (let y = top; y < base; y++) { put(buf, x, y, col(y), 1); if ((y - top) % 3 === 0) put(buf, x + 1, y, col(y), 1); else if ((y + 1) % 3 === 0) put(buf, x + 1, y, col(y), 1); }
    for (let y = top; y < base; y++) put(buf, x + 1, y, col(y), (y % 2) ? 1 : 0.0);
    const jl = R(46 * k), cl = R(14 * k);
    for (let i = -cl; i <= jl; i++) { put(buf, x + dir * i, top + 3, col(top), 1); if (i % 4 === 0 && i > 0) put(buf, x + dir * i, top + 2, col(top), 1); }
    line(buf, x, top - 3, x + dir * jl, top + 2, col(top), 1);
    line(buf, x, top - 3, x - dir * cl, top + 3, col(top), 1);
    for (let y = top - 3; y < top; y++) put(buf, x, y, col(y), 1);
    for (let y = 0; y < 3; y++) put(buf, x - dir * cl + dir * (y < 2 ? 0 : 1), top + 4 + y, mix(col(top), pal.ink[1], 0.5), 1);
    const hx = x + dir * R(jl * 0.7);
    for (let y = top + 4; y < top + 4 + R(18 * k); y++) put(buf, hx, y, col(y), 0.7);
    cranesOut.push({ x: x, y: top - 4 });
  }
  const colors = [...pal.sky.slice(2, 11), ...pal.cloud, ...pal.stone.slice(1, 6), pal.glow[1], pal.glow[2], pal.glow[3], pal.ink[2], pal.ink[3]];
  const canvas = quantize(buf, pal, { colors, dither: 14 });
  commit(comp, buf);
  return { canvas, cranes: cranesOut };
}
