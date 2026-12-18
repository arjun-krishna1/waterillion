// Ride view — the sky, in the same family as the home view's (home-sky.js): a deep indigo zenith
// falling to a hot afterglow right over the vanishing point (the sun has just set behind campus),
// cumulus banks lit from below, thin stratus streaks near the horizon, high wisps. The cloud bands
// are tileable canvases that drift slowly; their float colours are also baked into the sky buffer
// (used for reflections on the rails, ice and glass).
import { createBuffer, put, sample, mix, fbm, hash, rng, quantize } from './core.js';
import { clamp } from './ride-util.js';

const R = Math.round;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** Sky colour stops (index into pal.sky) by height: 0 = zenith, 1 = horizon. */
const STOPS = [[0, 0.3], [0.15, 1.2], [0.32, 2.9], [0.52, 3.8], [0.64, 5.0], [0.74, 6.0], [0.83, 7.0], [0.9, 8.0], [0.96, 9.0], [1.0, 10.0]];
function skyIndex(t) {
  if (t <= 0) return STOPS[0][1];
  for (let i = 1; i < STOPS.length; i++) if (t <= STOPS[i][0]) { const [a, ia] = STOPS[i - 1], [b, ib] = STOPS[i]; return lerp(ia, ib, (t - a) / (b - a)); }
  return 10.6;
}
function glowE(buf, cx, cy, rx, ry, c, strength = 1, pow = 2) {
  for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(buf.h - 1, Math.ceil(cy + ry)); y++) {
    for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(buf.w - 1, Math.ceil(cx + rx)); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy;
      if (d < 1) put(buf, x, y, c, strength * Math.pow(1 - d, pow), true);
    }
  }
}
function h2(x, y, s) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function pvnoise(x, y, P, s) {
  const xi = Math.floor(x), yi = Math.floor(y), u0 = x - xi, v0 = y - yi;
  const u = u0 * u0 * (3 - 2 * u0), v = v0 * v0 * (3 - 2 * v0);
  const x0 = ((xi % P) + P) % P, x1 = (x0 + 1) % P;
  const a = h2(x0, yi, s), b = h2(x1, yi, s), c = h2(x0, yi + 1, s), d = h2(x1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function pfbm(x, y, P, oct = 4, s = 0) {
  let sum = 0, amp = 0.5, norm = 0, f = 1;
  for (let i = 0; i < oct; i++) { sum += amp * pvnoise(x * f, y * f, P * f, s + i * 31); norm += amp; f *= 2; amp *= 0.5; }
  return sum / norm;
}

/**
 * Paint the ride sky. L = { W, H, vy, cx }. Returns { buf (float composite incl. clouds), canvas
 * (gradient + glow, quantized), clouds: [{ canvas, y, tw, v }], stars }.
 */
export function paintRideSky(L, pal) {
  const { W, vy, cx } = L;
  const k = clamp(L.H / 422, 0.62, 1.1);
  const B = vy;
  const hS = vy + 2;
  const buf = createBuffer(W, hS);
  const span = 150 * k + W * 0.22;
  for (let y = 0; y < hS; y++) {
    const t = Math.min(1, y / (B + 2));
    for (let x = 0; x < W; x++) {
      const dx = (x - cx) / span;
      const near = Math.exp(-dx * dx);
      const warm = near * 1.15 * sstep(0.35, 1.0, t) - (1 - near) * 0.7 * sstep(0.5, 1, t);
      let c = sample(pal.sky, clamp((skyIndex(t) + warm) / 12, 0, 1));
      const st = fbm(x / 70, y / 4.5, 3, 11);
      c = mix(c, pal.sky[Math.min(12, Math.round(skyIndex(t) + 1))], clamp((st - 0.62) * 2.2, 0, 1) * sstep(0.3, 0.7, t) * 0.5);
      put(buf, x, y, c, 1);
    }
  }
  // the afterglow right over the end of the track: a wide warm dome, a hot core on the horizon
  const gy = B + 1;
  glowE(buf, cx, gy, 150 * k + W * 0.14, 104 * k, pal.glow[2], 0.3, 1.4);
  glowE(buf, cx, gy, 84 * k + W * 0.04, 60 * k, pal.glow[3], 0.38, 1.5);
  glowE(buf, cx, gy, 40 * k, 26 * k, pal.glow[5], 0.55, 1.4);
  const canvas = quantize(buf, pal, { colors: [...pal.sky, ...pal.cloud, ...pal.glow], opaque: true, dither: 20 });
  const clouds = makeCloudBands({ W, B, k, sx: cx }, pal, buf);
  // stars in the indigo top
  const g = rng(77), stars = [];
  const n = R(W * L.H / 2600) + 6;
  for (let i = 0; i < n; i++) stars.push({ x: Math.floor(g() * W), y: Math.floor(Math.pow(g(), 1.6) * B * 0.4), b: g(), ph: g() * 6.28, big: g() < 0.08 });
  return { buf, canvas, clouds, stars };
}

/** Tileable drifting cloud bands (the home view's painter, centred on the vanishing point). */
function makeCloudBands(L, pal, comp) {
  const { W, B, k, sx } = L;
  const TW = Math.max(W + 160, 360);
  const kk = Math.max(0.75, k);
  const specs = [
    { y0: 0.05, y1: 0.3, kind: 'wisp', heat: 0.08, v: 0.25, seed: 5, per: 3.0 },
    { y0: 0.3, y1: 0.68, kind: 'cumulus', heat: 0.62, v: 0.16, seed: 9, per: 3.4 },
    { y0: 0.66, y1: 0.9, kind: 'stratus', heat: 1.0, v: 0.34, seed: 21, per: 4 },
  ];
  const ramp = [pal.sky[2], pal.cloud[0], pal.cloud[1], pal.cloud[2], pal.cloud[3], pal.cloud[4], pal.cloud[5], pal.glow[4]];
  const colors = [...pal.sky.slice(1, 9), ...pal.cloud, pal.glow[3], pal.glow[4], pal.glow[5]];
  const getRGB = (x, y) => { x = clamp(x | 0, 0, comp.w - 1); y = clamp(y | 0, 0, comp.h - 1); const i = (y * comp.w + x) * 3; return [comp.rgb[i], comp.rgb[i + 1], comp.rgb[i + 2]]; };
  return specs.map((s) => {
    const pad = R(26 * kk), y0 = Math.max(0, Math.floor(B * s.y0) - pad), y1 = Math.ceil(B * s.y1), bh = y1 - y0 + 4;
    const g = rng(s.seed * 7 + 1);
    const dens = new Float32Array(TW * bh).fill(-1);
    const n = Math.max(3, Math.round(TW / 200 * s.per));
    const blob = (bx, by, rx, ry) => {
      for (let y = Math.max(0, Math.floor(by - ry)); y <= Math.min(bh - 1, Math.ceil(by + ry)); y++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const x = ((R(bx) + dx) % TW + TW) % TW;
          const ex = dx / rx, ey = (y - by) / ry, d = 1 - Math.sqrt(ex * ex + ey * ey);
          const i = y * TW + x;
          if (d > dens[i]) dens[i] = d;
        }
      }
    };
    const passes = s.kind === 'wisp' ? 1 : 2;
    for (let pass = 0; pass < passes; pass++) {
      let cur = g() * 60;
      for (let c = 0; c < n * 2 && cur < TW - 20; c++) {
        if (s.kind === 'cumulus') {
          const wC = (36 + Math.pow(g(), 1.4) * 170) * kk, peak = 0.35 + g() * 0.65;
          const cxp = cur + wC / 2;
          cur += wC * (0.5 + g() * 0.6) + g() * (pass ? 70 : 25) * kk;
          const base = pad + (bh - 4 - pad) * (pass ? 0.2 + g() * 0.4 : 0.55 + g() * 0.43);
          const nb = 3 + R(wC / (9 * kk));
          for (let i = 0; i < nb; i++) {
            const u = g() - 0.5;
            const r = (3 + 13 * peak * (1 - Math.pow(Math.abs(u * 2), 1.5)) * (0.55 + g() * 0.6)) * kk;
            blob(cxp + u * wC, base - r * (0.35 + g() * 0.5), r * (1.15 + g() * 0.6), r);
          }
          blob(cxp, base - 2 * kk, wC * 0.5, 2.6 * kk);
        } else if (s.kind === 'stratus') {
          const wC = (50 + g() * 150) * kk, cxp = cur + wC / 2;
          cur += wC * (0.5 + g() * 0.7) + g() * 30 * kk;
          const base = pad + (bh - 4 - pad) * (0.15 + g() * 0.8);
          const nb = 2 + (g() * 3 | 0);
          for (let i = 0; i < nb; i++) blob(cxp + (g() - 0.5) * wC * 0.6, base - g() * 3 * kk, wC * (0.2 + g() * 0.35), (1.4 + g() * 2.6) * kk);
        } else {
          // high wisps broken into dashes of different lengths
          const wC = (24 + g() * 110) * kk, cxp = cur + wC / 2;
          cur += wC * (0.6 + g() * 0.8) + (24 + g() * 100) * kk;
          const base = pad + (bh - 4 - pad) * (0.1 + g() * 0.85);
          blob(cxp, base, wC * 0.5, (1 + g() * 1.6) * kk);
          if (g() < 0.5) blob(cxp + wC * (g() - 0.5) * 0.6, base - (2 + g() * 3) * kk, wC * (0.15 + g() * 0.2), 1.1 * kk);
        }
      }
    }
    const P = Math.max(4, R(TW / (16 * kk)));
    const fx = P / TW;
    for (let y = 0; y < bh; y++) for (let x = 0; x < TW; x++) {
      const i = y * TW + x;
      if (dens[i] < -0.6) continue;
      const amp = s.kind === 'cumulus' ? 0.55 : 0.75;
      dens[i] += (pfbm(x * fx, y / (s.kind === 'cumulus' ? 6 * kk : 2.5 * kk), P, 4, s.seed) - 0.5) * amp;
    }
    const D = (x, y) => (y < 0 || y >= bh ? -1 : dens[y * TW + ((x % TW) + TW) % TW]);
    const buf = createBuffer(TW, bh);
    for (let y = 0; y < bh; y++) {
      const wy = y0 + y;
      for (let x = 0; x < TW; x++) {
        const d = D(x, y);
        if (d <= -0.02) continue;
        const i = y * TW + x;
        let up = 0; while (up < 30 && D(x, y - up - 1) > 0.12) up++;
        let down = 0; while (down < 24 && D(x, y + down + 1) > 0.12) down++;
        const vloc = up / Math.max(1, up + down);
        // warmest nearest the sun (the band wraps, so measure to the nearest copy of the glow)
        const xs = Math.min(Math.abs(x - sx), Math.abs(x + TW - sx), Math.abs(x - TW - sx));
        const near = Math.exp(-Math.pow(xs / (110 * kk + W * 0.15), 2));
        let lit = 0.1 + Math.pow(vloc, 1.4) * (0.42 + s.heat * 0.4) + s.heat * 0.16 + near * 0.16;
        if (down <= 1) lit += 0.06 + s.heat * 0.22 * (0.6 + 0.4 * near);
        if (up <= 1 && down > 2) lit -= 0.12;
        lit += (hash(x >> 2, y >> 1, s.seed) - 0.5) * 0.06;
        lit = clamp(lit, 0, 1);
        let c = sample(ramp, lit);
        if (down === 0 && s.heat > 0.4) c = mix(c, pal.glow[4], 0.45 + near * 0.45);
        const sky = getRGB(Math.min(W - 1, x), wy);
        const cov = clamp((d + 0.02) / 0.12, 0, 1);
        const m = Math.min(1, cov * 1.3);
        buf.rgb[i * 3] = lerp(sky[0], c[0], m); buf.rgb[i * 3 + 1] = lerp(sky[1], c[1], m); buf.rgb[i * 3 + 2] = lerp(sky[2], c[2], m);
        const bt = ((((y & 3) << 2) | (x & 3)) * 7 % 16 + 0.5) / 16;
        buf.a[i] = cov >= 0.9 || cov > bt ? 1 : 0;
      }
    }
    const canvas = quantize(buf, pal, { colors, dither: 14 });
    for (let y = 0; y < bh; y++) for (let x = 0; x < W; x++) {
      const i = y * TW + x;
      if (buf.a[i] >= 0.5 && y0 + y < comp.h) { const j = ((y0 + y) * W + x) * 3; comp.rgb[j] = buf.rgb[i * 3]; comp.rgb[j + 1] = buf.rgb[i * 3 + 1]; comp.rgb[j + 2] = buf.rgb[i * 3 + 2]; }
    }
    return { canvas, y: y0, tw: TW, v: s.v * kk };
  });
}
