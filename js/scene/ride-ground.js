// Ride view — the corridor ground plane, painted in perspective and pre-rendered in NPH phases of a
// PZ-metre loop so the streaming ties/snow cost one drawImage per frame. Also the fence planes
// (vertical planes parallel to the track: one screen column = one depth) and the static rails.
import { createBuffer, put, sample, mix, hash, quantizeData, makeCanvas, bayer } from './core.js';
import { clamp, cov, pcov } from './ride-util.js';

export const CAM_H = 2.6;           // eye height above the rail (m)
export const PZ = 9.6;              // loop length of the corridor ground (m)
export const NPH = 32;              // phases per loop → 0.3 m per frame at 30 fps ≈ 32 km/h
export const STEP = PZ / NPH;
export const TIE_P = 1.2;           // tie pitch (exaggerated so 0.3 m/frame never strobes)
export const T0 = 0.3, T1 = -3.7;   // track centrelines (camera at X = 0, sitting a touch left of centre)
export const RAIL = 0.7175;
export const FENCE_R = 5.6, FENCE_L = -8.8;
export const MAST_R = 3.2, MAST_L = -6.2;
export const TRAIL0 = 8.4, TRAIL1 = 10.6;

const sm = (t) => t * t * (3 - 2 * t);
const fract = (v) => v - Math.floor(v);
/** Periodic value noise: lattice z wraps every pz cells, so the ground loops seamlessly. */
function pnoise(x, z, pz, seed) {
  const xi = Math.floor(x), zi = Math.floor(z), u = sm(x - xi), v = sm(z - zi);
  const z0 = ((zi % pz) + pz) % pz, z1 = (z0 + 1) % pz;
  const a = hash(xi, z0, seed), b = hash(xi + 1, z0, seed), c = hash(xi, z1, seed), d = hash(xi + 1, z1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function pfbm(x, z, pz, oct, seed) {
  let s = 0, amp = 0.5, n = 0;
  for (let i = 0; i < oct; i++) { s += amp * pnoise(x, z, pz, seed + i * 31); n += amp; x *= 2; z *= 2; pz *= 2; amp *= 0.5; }
  return s / n;
}
/** Terrain profile across the corridor: height (m) and lateral slope. */
function profile(X) {
  // ballast beds (raised), banks, fence drifts
  let h = 0;
  const bed = (c) => { const d = Math.abs(X - c); return d < 1.9 ? 0.22 : d < 2.6 ? 0.22 * (1 - sm((d - 1.9) / 0.7)) : 0; };
  h += bed(T0) + bed(T1);
  // right bank: ridge between track and fence
  { const d = (X - 4.3) / 1.2; h += 0.75 * Math.exp(-d * d); }
  // left bank
  { const d = (X + 7.6) / 1.1; h += 0.7 * Math.exp(-d * d); }
  // drifts banked against fences, outside
  { const d = (X - 6.3) / 0.8; h += 0.45 * Math.exp(-d * d); }
  { const d = (X + 9.5) / 0.9; h += 0.5 * Math.exp(-d * d); }
  // plough windrows beside the trail
  { const d = (X - (TRAIL0 - 0.4)) / 0.35; h += 0.35 * Math.exp(-d * d); }
  { const d = (X - (TRAIL1 + 0.4)) / 0.35; h += 0.3 * Math.exp(-d * d); }
  return h;
}

/**
 * Painter for one season's corridor. `skyAt(x, y)` gives the float sky colour (for reflections);
 * `L` = layout { W, H, vy, dashTop, f, cx }.
 */
const PROF_N = 6001;
const posmod = (v, m) => ((v % m) + m) % m;
function makeLut(ramp) {
  const lut = new Float32Array(256 * 3);
  for (let i = 0; i < 256; i++) { const c = sample(ramp, i / 255); lut[i * 3] = c[0]; lut[i * 3 + 1] = c[1]; lut[i * 3 + 2] = c[2]; }
  return lut;
}
function lutInto(c, lut, t) { const i = (t <= 0 ? 0 : t >= 1 ? 255 : (t * 255) | 0) * 3; c[0] = lut[i]; c[1] = lut[i + 1]; c[2] = lut[i + 2]; }
/** Bilinear sample of a w×h table, wrapping in both axes. */
function bil(tab, w, h, u, v) {
  const xi = Math.floor(u), yi = Math.floor(v), fu = u - xi, fv = v - yi;
  const x0 = posmod(xi, w), x1 = x0 + 1 === w ? 0 : x0 + 1, y0 = posmod(yi, h), y1 = y0 + 1 === h ? 0 : y0 + 1;
  const a = tab[y0 * w + x0], b = tab[y0 * w + x1], c = tab[y1 * w + x0], d = tab[y1 * w + x1];
  return a + (b - a) * fu + (c - a) * fv + (a - b - c + d) * fu * fv;
}
let TABLES = null;
/** World-space tables shared by every phase and the campus ground (season independent). */
function tables() {
  if (TABLES) return TABLES;
  const pH = new Float32Array(PROF_N), pS = new Float32Array(PROF_N), pC = new Float32Array(PROF_N);
  for (let i = 0; i < PROF_N; i++) {
    const X = i / 50 - 60;
    const h = profile(X), hl = profile(X - 0.15), hr = profile(X + 0.15);
    pH[i] = h; pS[i] = (hr - hl) / 0.3; pC[i] = (hl + hr - 2 * h) / 0.0225;
  }
  // drift relief (grid 0.12 m; z period 9.6 m = 80 cells), 96 m wide wrap: wind-carved ridges
  // running across the corridor (long in X, short in z). Stores slope along z and height.
  const relief = new Float32Array(800 * 80), rh = new Float32Array(800 * 80);
  for (let j = 0; j < 80; j++) for (let i = 0; i < 800; i++) {
    const X = i * 0.12 - 48, zw = j * 0.12;
    const warp = pfbm(X * 0.15, zw / 2.4, 4, 2, 13) * 1.2;
    const n0 = pfbm(X * 0.2, (zw + warp) / 0.8, 12, 3, 11), n1 = pfbm(X * 0.2, (zw + warp + 0.24) / 0.8, 12, 3, 11);
    relief[j * 800 + i] = (n1 - n0) / 0.24;
    rh[j * 800 + i] = n0;
  }
  // fine sastrugi (grid 0.06 m)
  const fine = new Float32Array(800 * 160);
  for (let j = 0; j < 160; j++) for (let i = 0; i < 800; i++) fine[j * 800 + i] = pfbm(i * 0.06 * 3.1, j * 0.06 / 0.3, 32, 2, 5);
  // snow drifted into the ballast (grid 0.05 m, across a 4 m bed)
  const bsnow = new Float32Array(80 * 192);
  for (let j = 0; j < 192; j++) for (let i = 0; i < 80; i++) bsnow[j * 80 + i] = pfbm((i * 0.05 - 2) * 1.4 + 50, j * 0.05 / 0.6, 16, 3, 23);
  TABLES = { pH, pS, pC, relief, rh, fine, bsnow };
  return TABLES;
}

export function createGroundPainter(pal, winter, L, skyAt) {
  const G = pal.ground, S = pal.stone, M = pal.metal, GL = pal.glow, P = pal.plant, I = pal.ink;
  const { W, vy, f, cx } = L;
  const y0 = vy + 1, y1 = Math.min(L.H, L.dashTop + 6), gh = y1 - y0;
  const groundColors = [...G, ...S, ...M.slice(0, 4), ...GL.slice(1, 5), ...I.slice(1), ...pal.sky.slice(6, 11), ...pal.water, ...(winter ? [] : [...P, pal.brick[1], pal.brick[2]])];
  const fenceColors = [...G, ...M, ...I, ...GL.slice(2, 6), ...S.slice(0, 4), ...(winter ? [] : P)];

  // per-row/column caches
  const rowZ = new Float32Array(gh), rowDz = new Float32Array(gh);
  for (let r = 0; r < gh; r++) {
    const dy = r + y0 + 0.5 - vy;
    rowZ[r] = CAM_H * f / dy;
    rowDz[r] = CAM_H * f / Math.max(0.3, dy - 0.5) - CAM_H * f / (dy + 0.5);
  }
  // mirrored sky (horizontal-mirror reflection) per pixel, used by rails/snow/ice
  const mirror = new Float32Array(W * gh * 3);
  for (let r = 0; r < gh; r++) {
    const my = Math.max(0, 2 * vy - (r + y0));
    for (let x = 0; x < W; x++) { const c = skyAt(x, my); const i = (r * W + x) * 3; mirror[i] = c[0]; mirror[i + 1] = c[1]; mirror[i + 2] = c[2]; }
  }

  const tmp = [0, 0, 0];
  function over(c, col, a) { if (a <= 0) return; if (a > 1) a = 1; c[0] += (col[0] - c[0]) * a; c[1] += (col[1] - c[1]) * a; c[2] += (col[2] - c[2]) * a; }
  const lutG = makeLut(G), lutS = makeLut(S);
  const cA = [0, 0, 0], cB = [0, 0, 0], cD = [0, 0, 0];
  let T = null;

  // ── one ground pixel ── (hot path: tables, no allocation)
  function groundPixel(c, X, zw, z, dX, dz, x, r) {
    if (!T) T = tables();
    if (r >= gh) r = gh - 1;
    const near = Math.exp(-z / 70);                    // detail fades with distance
    const xa = X - dX / 2, xb = X + dX / 2, za = zw - dz / 2, zb2 = zw + dz / 2;
    const pi = clamp(Math.round((X + 60) * 50), 0, PROF_N - 1);
    const slopeX = T.pS[pi], curv = T.pC[pi];
    // drift relief along z: faces toward the glow (+z) catch peach light, faces toward us go blue
    const slopeZ = bil(T.relief, 800, 80, (X + 48) / 0.12, zw / 0.12);
    const dh = bil(T.rh, 800, 80, (X + 48) / 0.12, zw / 0.12);
    let lum = 0.17 + 0.5 * (1 - Math.exp(-z / 28));
    lum += clamp(-slopeZ * 0.5, -0.22, 0.3) * near;
    lum += clamp((dh - 0.56) * 3, 0, 0.18) * (slopeZ < 0.05 ? 1 : 0.3) * near;   // drift crests
    lum += clamp(-curv * 0.06, 0, 0.26) * (0.55 + near * 0.45);   // crests catch the glow
    lum -= Math.abs(slopeX) * 0.14;                                   // bank faces: grazing, cooler
    lum += (bil(T.fine, 800, 160, (X + 24) / 0.06, zw / 0.06) - 0.5) * 0.16 * near;
    const glowX = (x + 0.5 - cx) / f;
    lum += 0.18 * Math.exp(-(glowX * glowX) / 0.07) * (1 - near * 0.8);  // the glow's path on the snow
    // our own headlights: a soft warm pool on the track ahead (camera-relative, so it rides along)
    let hl = 0;
    if (z < 40) { for (const hx of [T0 - 0.6, T0 + 0.6]) { const a1 = (X - hx) / (0.55 + z * 0.08), b1 = (z - 12) / 10; hl += Math.exp(-a1 * a1 - b1 * b1); } }
    lum += hl * 0.16;
    if (!winter) lum = lum * 0.82 - 0.04;
    const lumC = clamp(lum, 0, 1);
    lutInto(c, lutG, lumC);
    // icy sheen: a little of the mirrored sky, more at grazing angles
    const mi = (r * W + x) * 3;
    tmp[0] = mirror[mi]; tmp[1] = mirror[mi + 1]; tmp[2] = mirror[mi + 2];
    over(c, tmp, 0.06 + 0.3 * (1 - Math.exp(-z / 60)));
    if (hl > 0.05) { lutInto(cD, lutG, 0.9); over(c, cD, Math.min(0.35, hl * 0.3)); }

    // ── trackbeds ──
    for (let ti = 0; ti < 2; ti++) {
      const Tc = ti ? T1 : T0;
      const bedA = cov(xa, xb, Tc - 1.75, Tc + 1.75);
      if (bedA <= 0) continue;
      const lx = X - Tc;
      const zz = zw + ti * 4.8;
      const tieIdx = Math.floor(zz / TIE_P);
      // ballast: crushed stone, two scales, a few bright stones; snow drifted into it in patches
      const sp = near > 0.25 ? hash(Math.floor(X / 0.035), Math.floor(posmod(zz, PZ) / 0.035), 91) : 0.5;
      const sp2 = bil(T.fine, 800, 160, (lx + 24 + 7.3) / 0.06 * 2, zz / 0.06 * 2);
      lutInto(cA, lutS, 0.1 + (sp * 0.22 + sp2 * 0.2) * near + 0.14 * (1 - near) + (sp > 0.93 ? 0.25 * near : 0));
      const snowN = bil(T.bsnow, 80, 192, (lx + 2) / 0.05, zz / 0.05);
      const shoulder = clamp((Math.abs(lx) - 1.25) / 0.4, 0, 1);
      const drift = clamp((snowN - 0.5 + (hash(tieIdx, ti, 7) - 0.5) * 0.3) * 4 + shoulder * 1.4, 0, 1);
      lutInto(cB, lutG, clamp(lum + 0.06, 0, 1));
      if (winter) over(cA, cB, 0.3 + drift * 0.65 + (1 - near) * 0.5);
      else {
        // summer: weedy ballast — grey-brown stone, sparse dull-green tufts
        over(cA, pal.brick[1], 0.22);
        if (drift > 0.82 && hash(Math.floor(X / 0.15), Math.floor(posmod(zz, PZ) / 0.15), 92) < 0.6) over(cA, P[2], 0.75);
        lutInto(cB, lutG, clamp(lum - 0.1, 0, 1)); over(cA, cB, (1 - near) * 0.3);
      }
      over(c, cA, bedA);
      // concrete ties: snow-capped tops with a warm far rim, a dark face toward us, a cool shadow
      const tieA = cov(xa, xb, Tc - 1.3, Tc + 1.3);
      if (tieA > 0) {
        const face = Math.min(0.45, 0.17 * z / CAM_H);
        const topA = pcov(za, zb2, TIE_P, 0, 0.24);
        const rimA = pcov(za, zb2, TIE_P, 0.19, 0.26);
        const frontA = pcov(za, zb2, TIE_P, -face, 0);
        const shadA = pcov(za, zb2, TIE_P, -face - 0.25, -face);
        // the snow cap: thick between the rails, thinning toward the tie ends; bare concrete by the rails
        const capEdge = 0.42 + 0.25 * hash(tieIdx, ti, 3);
        const nearRail = Math.abs(Math.abs(lx) - RAIL) < 0.16;
        const capped = winter && !nearRail && (Math.abs(lx) < RAIL - 0.12 ? hash(tieIdx, Math.floor(lx / 0.4) + 9, ti + 3) < 0.85 : Math.abs(lx) < RAIL + capEdge);
        if (capped) lutInto(cB, lutG, clamp(lum + 0.1, 0, 1)); else lutInto(cB, lutS, 0.42 + 0.1 * hash(tieIdx, 0, 5));
        lutInto(cD, lutG, clamp(lum - 0.2, 0, 1));
        const tf = tieA * (0.3 + 0.5 * near);
        lutInto(cA, lutG, clamp(lum - 0.12, 0, 1));
        over(c, cA, shadA * tf * 0.6);
        over(c, cD, frontA * tf * 0.85);
        over(c, cB, topA * tf);
        if (capped && rimA > 0) { lutInto(cA, lutG, clamp(lum + 0.2, 0, 1)); over(c, cA, rimA * tf * 0.7); }
      }
      // rail-web shadows on the ballast just outside each rail (sky light blocked)
      for (let sd = -1; sd <= 1; sd += 2) {
        const xr = Tc + sd * RAIL;
        const a = cov(xa, xb, xr - 0.12, xr + 0.12);
        if (a > 0) { lutInto(cA, lutG, clamp(lum - 0.28, 0, 1)); over(c, cA, a * 0.55); }
      }
    }
    // cable trough along the right side, and its snow lip
    {
      const a = cov(xa, xb, 2.05, 2.45);
      if (a > 0) {
        const lip = cov(xa, xb, 2.05, 2.13) + cov(xa, xb, 2.37, 2.45);
        over(c, sample(S, 0.42), a * (1 - near * 0.2));
        over(c, sample(G, clamp(lum + 0.18, 0, 1)), lip * 1.2);
        const joint = pcov(za, zb2, 2.4, 0, 0.04);
        over(c, sample(S, 0.2), joint * a * near);
      }
    }
    // the Laurel Trail beyond the right fence: packed snow, boot prints and a bike track
    {
      const a = cov(xa, xb, TRAIL0, TRAIL1);
      if (a > 0) {
        let tc = sample(G, clamp(lum - 0.06, 0, 1));
        tc = winter ? mix(tc, sample(S, 0.62), 0.25) : mix(sample(S, 0.45 + 0.1 * lum), tc, 0.2);
        over(c, tc, a);
        if (near > 0.25) {
          const lane = (X - TRAIL0) / (TRAIL1 - TRAIL0);
          const fp = (lx, seed) => {
            const step = Math.floor(zw / 0.7), lzo = zw - step * 0.7;
            const side = (step & 1) ? 0.13 : -0.13;
            const px = lx + side + (hash(step, seed, 3) - 0.5) * 0.12;
            return Math.abs(X - px) < 0.07 && lzo > 0.1 && lzo < 0.32 && hash(step, seed, 4) < 0.85;
          };
          if (winter && (fp(TRAIL0 + 0.8, 1) || fp(TRAIL0 + 1.5, 2))) over(c, sample(G, clamp(lum - 0.28, 0, 1)), a * near * 1.4);
          const bike = TRAIL0 + 1.15 + 0.15 * Math.sin(zw * 0.654);
          const ba = cov(xa, xb, bike - 0.025, bike + 0.025);
          if (ba > 0) over(c, sample(G, clamp(lum - 0.22, 0, 1)), Math.min(1, ba * 2) * near);
          void lane;
        }
      }
    }
    // fields beyond: snow over ploughed furrows (right), Laurel Creek frozen and mirroring the sky (left)
    if (X > 13 && dX < 0.5) {
      const fa = (1 - dX / 0.5) * 0.09;
      const fu = Math.sin((X - 13) * 5.2);
      lutInto(cA, lutG, clamp(lum + fu * 0.5 * fa * 4, 0, 1)); over(c, cA, 0.6);
    }
    {
      const a = cov(xa, xb, -34.5, -29.8);
      if (a > 0) {
        const W2 = pal.water;
        const crack = bil(T.fine, 800, 160, (X + 24) / 0.06 * 0.5, zw / 0.06 * 0.25);
        let ice = sample(W2, 0.35 + 0.25 * crack);
        ice = mix(ice, tmp, 0.55);
        const bank = cov(xa, xb, -34.5, -34.1) + cov(xa, xb, -30.2, -29.8);
        if (crack > 0.62) ice = mix(ice, sample(G, clamp(lum + 0.1, 0, 1)), 0.7);
        over(c, ice, a * (1 - bank));
      }
    }
    // summer: wildflowers on the verges and in the fields
    if (!winter && near > 0.3 && (Math.abs(X - T0) > 2.4 && Math.abs(X - T1) > 2.4) && !(X > TRAIL0 && X < TRAIL1)) {
      const fh = hash(Math.floor(X / 0.12), Math.floor(posmod(zw, PZ) / 0.12), 333);
      if (fh < 0.035 * near) {
        const FL = [pal.signal[0], pal.glow[3], pal.signal[3], pal.cloud[4], pal.glow[5]];
        over(c, FL[Math.floor(hash(Math.floor(X / 0.12), Math.floor(zw / 0.12), 334) * FL.length)], 1);
      }
    }
    // distant haze toward the horizon colour
    const hz = 1 - Math.exp(-z / 260);
    if (hz > 0.01) over(c, tmp, hz * 0.55);
  }

  // ── fence plane (cut-out) ──
  function fencePixel(c, XF, u, Y, du, dY, x, y, z) {
    // snow banked at the fence foot
    const driftH = 0.38 + 0.22 * pfbm(u / 1.2, XF, 8, 2, 77);
    if (!winter) {
      // tall grass at the fence foot instead of a drift
      const gh2 = 0.25 + 0.3 * hash(Math.floor(u / 0.05), 7, 9);
      if (Y < gh2) { const cc = sample(G, 0.35 + 0.3 * (Y / gh2) + 0.15 * (1 - Math.exp(-z / 38))); c[0] = cc[0]; c[1] = cc[1]; c[2] = cc[2]; return 1; }
    } else if (Y < driftH) {
      const lum = 0.42 + 0.28 * (1 - Math.exp(-z / 38)) + (Y > driftH - 0.06 ? 0.2 : 0);
      const cc = sample(G, clamp(lum, 0, 1)); c[0] = cc[0]; c[1] = cc[1]; c[2] = cc[2]; return 1;
    }
    if (Y > 1.98) return 0;
    const near = Math.exp(-z / 60);
    const glowX = (x + 0.5 - cx) / f;
    const glint = Math.exp(-(glowX * glowX) / 0.15);
    let a = 0;
    // posts every 3.2 m (round tubes: dark with a warm rim on the side toward the glow)
    const post = pcov(u - du / 2, u + du / 2, 3.2, 0, 0.07);
    if (post > 0.02 && Y < 1.92) {
      const cc = sample(M, 0.12 + 0.1 * near); c[0] = cc[0]; c[1] = cc[1]; c[2] = cc[2]; a = Math.max(a, Math.min(1, post * 1.6 + 0.15));
      if (winter && Y > 1.86) { const s = sample(G, 0.85); c[0] = s[0]; c[1] = s[1]; c[2] = s[2]; }
      return a;
    }
    // top rail with a snow ridge on it
    const yy0 = Y - dY / 2, yy1 = Y + dY / 2;
    const snowTop = 1.84 + 0.05 * pfbm(u / 0.6, XF + 3, 16, 2, 78);
    const railA = cov(yy0, yy1, 1.74, 1.79);
    const snowA = cov(yy0, yy1, 1.79, snowTop);
    if (winter && snowA > 0.25) { const s = sample(G, 0.72 + 0.2 * glint + 0.1 * (1 - near)); c[0] = s[0]; c[1] = s[1]; c[2] = s[2]; return Math.min(1, snowA * 1.5 + 0.2); }
    if (railA > 0.2) { const s = sample(M, 0.18 + 0.4 * glint); c[0] = s[0]; c[1] = s[1]; c[2] = s[2]; return Math.min(1, railA * 1.6 + 0.3); }
    if (Y > 1.74) return 0;
    // chain-link: diamonds 0.06 m; sub-pixel → dithered veil
    const per = 0.06;
    const pxSize = Math.max(du, dY);
    let wire;
    if (pxSize < per * 0.8) {
      const lw = Math.max(0.18, pxSize / per * 0.6);
      wire = fract((u + Y) / per) < lw || fract((u - Y) / per) < lw;
    } else {
      wire = bayer(x, y) + 0.5 < 0.36 - 0.12 * clamp((pxSize - per) / 0.2, 0, 1);
    }
    if (!wire) return 0;
    const s = sample(M, 0.22 + 0.5 * glint * (1 - near * 0.5));
    c[0] = s[0]; c[1] = s[1]; c[2] = s[2];
    return 1;
  }

  /** Paint phase k → { ground, fence } canvases covering rows [y0, y1). */
  function renderPhase(k) { const g = phaseGen(k); let r; while (!(r = g.next()).done); return r.value; }
  /** The same painting as a generator that yields every few rows (main-thread fallback: chunked). */
  function* phaseGen(k) {
    const off = k * STEP;
    const gb = createBuffer(W, gh), fb = createBuffer(W, gh);
    const c = [0, 0, 0];
    for (let r = 0; r < gh; r++) {
      const z = rowZ[r], dz = rowDz[r], dX = z / f;
      const zw = z + off;
      for (let x = 0; x < W; x++) {
        const X = (x + 0.5 - cx) * dX;
        groundPixel(c, X, zw, z, dX, dz, x, r);
        const i = (r * W + x) * 3, kk = r * W + x;
        gb.rgb[i] = c[0]; gb.rgb[i + 1] = c[1]; gb.rgb[i + 2] = c[2]; gb.a[kk] = 1;
      }
      if ((r & 3) === 3) yield;
    }
    // fences: column → depth
    for (let x = 0; x < W; x++) {
      const dxs = x + 0.5 - cx;
      if (Math.abs(dxs) < 0.5) continue;
      const XF = dxs > 0 ? FENCE_R : FENCE_L;
      const z = XF * f / dxs;
      if (z < 1.2) continue;
      const du = z * z / (Math.abs(XF) * f);
      const u = z + off;
      const dY = z / f;
      for (let r = 0; r < gh; r++) {
        const y = r + y0;
        const Y = CAM_H - (y + 0.5 - vy) * z / f;
        if (Y > 2.05 || Y < -0.2) continue;
        if (rowZ[r] < z * 0.999 && Y < 0) continue;
        const a = fencePixel(c, XF, u, Y, du, dY, x, y, z);
        if (a >= 0.5) {
          // haze
          const hz = 1 - Math.exp(-z / 260);
          const mi = (r * W + x) * 3;
          if (hz > 0.01) { c[0] += (mirror[mi] - c[0]) * hz * 0.5; c[1] += (mirror[mi + 1] - c[1]) * hz * 0.5; c[2] += (mirror[mi + 2] - c[2]) * hz * 0.5; }
          put(fb, x, r, c, 1);
        }
      }
      if ((x & 15) === 15) yield;
    }
    if (k === 0) painter.float0 = gb;
    return {
      k, w: W, h: gh,
      ground: quantizeData(gb, pal, { colors: groundColors, dither: 20, opaque: true }),
      fence: quantizeData(fb, pal, { colors: fenceColors, dither: 16 }),
    };
  }

  /** Static rails: crisp palette lines that reflect the sunset; hottest where they meet the glow. */
  function renderRails() {
    const cv = makeCanvas(W, gh);
    const ctx = cv.getContext('2d');
    const ramp = [I[0], M[0], M[1], pal.sky[5], pal.sky[7], GL[1], GL[2], GL[3], GL[4], GL[5]];
    const lumOf = (c) => (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
    const set = (x, r, col) => { ctx.fillStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`; ctx.fillRect(x, r, 1, 1); };
    for (let r = 0; r < gh; r++) {
      const z = rowZ[r], s = f / z;
      const zClip = 900;
      if (z > zClip) continue;
      for (const T of [T0, T1]) for (const sd of [-1, 1]) {
        const xr = T + sd * RAIL;
        const xh = xr * 1.06;
        const xs = cx + xh * s;
        const wHead = 0.075 * s;
        const mi = (r * W + clamp(Math.round(xs), 0, W - 1)) * 3;
        const m = [mirror[mi], mirror[mi + 1], mirror[mi + 2]];
        let li = (lumOf(m) * 1.25 + 0.15 + (z > 25 ? 0.12 : 0)) * (0.5 + 0.5 * (1 - Math.exp(-z / 25)));
        const shade = (v) => ramp[clamp(Math.round(v * (ramp.length - 1)), 0, ramp.length - 1)];
        if (wHead < 1.2) {
          // 1 px gleaming line
          const xp = Math.floor(xs);
          if (xp < 0 || xp >= W) continue;
          const tw = bayer(xp, r + y0) * 0.12;
          set(xp, r, shade(clamp(li + tw, 0.2, 1)));
        } else {
          const x0 = Math.round(xs - wHead / 2), x1 = Math.round(xs + wHead / 2);
          // web face toward us (dark), then the head with a bright inner lip
          const webDir = Math.sign(xr) || 1;
          const xw = Math.round(cx + xr * s) ;
          if (webDir > 0) { for (let x = Math.min(xw, x0 - 1); x < x0; x++) set(x, r, I[1]); }
          else { for (let x = x1 + 1; x <= Math.max(xw, x1 + 1); x++) set(x, r, I[1]); }
          for (let x = x0; x <= x1; x++) {
            const u = (x - x0) / Math.max(1, x1 - x0);
            const edge = sd > 0 ? 1 - u : u;           // gauge-side lip is polished brightest
            set(x, r, shade(clamp(li * (0.55 + 0.6 * edge) + 0.05, 0.1, 1)));
          }
          set(webDir > 0 ? x0 - 1 : x1 + 1, r, M[0]);
        }
      }
    }
    return cv;
  }

  const painter = { y0, y1, gh, rowZ, renderPhase, phaseGen, renderRails, mirror, groundPixel, float0: null };
  return painter;
}
