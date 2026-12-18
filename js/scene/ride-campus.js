// Ride view — the UW campus ahead, painted in true perspective at bridge distance `zb` into a float
// buffer and quantized. Re-painted crisply whenever the scale changes (never bitmap-scaled).
// Boxes are drawn far → near; each face is shaded per pixel in world units (metres), so windows,
// ribs and mullions stay crisp at any scale and melt into dithered speckle when sub-pixel.
import { createBuffer, put, glow, hash, fbm, quantizeData, bayer } from './core.js';
import { CAM_H, T0, T1, RAIL, PZ } from './ride-ground.js';
import { pcov, cov, clamp, zEff, pOfZb } from './ride-util.js';

const sm = (t) => t * t * (3 - 2 * t);
// Allocation-free colour maths for the hot shaders: results live in a ring of scratch triples, valid
// until 64 more results have been produced (every consumer copies or blends them immediately).
const RING = Array.from({ length: 64 }, () => [0, 0, 0]);
let ri = 0;
function mix(a, b, t) { const o = RING[ri = (ri + 1) & 63]; o[0] = a[0] + (b[0] - a[0]) * t; o[1] = a[1] + (b[1] - a[1]) * t; o[2] = a[2] + (b[2] - a[2]) * t; return o; }
function sample(r, t) {
  const x = (t < 0 ? 0 : t > 1 ? 1 : t) * (r.length - 1);
  const i = Math.min(r.length - 2, Math.floor(x));
  return mix(r[i], r[i + 1], x - i);
}
const COLORS = new WeakMap();

/** Station / campus layout relative to the bridge distance zb (all metres). */
export const BRIDGE = { X0: -14, X1: 12, Y0: 6.4, Y1: 10.9, depth: 4 };
export const SIGN = { X0: -10.3, X1: 9.7, Y0: 5.95, Y1: 7.45 };
export const PLAT_R = { X0: 1.95, X1: 6.9 }, PLAT_L = { X0: -9.9, X1: -5.35 }, PLAT_Y = 0.35, PLAT_LEN = 34;
export const STACK = { X: -30, R: 1.7, dz: 62, H: 62, c: 0.3 };

export function paintCampus({ pal, L, zb, skyAt, winter, ground0, kit, mirror }) {
  const mirrorH = mirror ? mirror.length / (L.W * 3) : 0;
  const dz0 = (y) => { const dy = y + 0.5 - L.vy; return CAM_H * L.f / Math.max(0.3, dy - 0.5) - CAM_H * L.f / (dy + 0.5); };
  const { W, H, vy, f, cx } = L;
  const buf = createBuffer(W, H);
  const CL = pal.cloud, S = pal.stone, B = pal.brick, GS = pal.glass, GL = pal.glow, M = pal.metal, I = pal.ink, SK = pal.sky, G = pal.ground, P = pal.plant, TR = pal.tram;
  const sx = (X, z) => cx + X * f / z;
  const sy = (Y, z) => vy + (CAM_H - Y) * f / z;
  const lamps = [], stringLights = [], skaters = [];
  const windows = [];               // { x, y, w, h, lit, warm } for per-frame flicker / celebration
  const winMap = new Map();
  // per-pixel owner of the final composited layer: the index of the facade window this pixel still
  // shows, or -1 once anything else (a nearer box, tree, lamp, person, sign) has painted over it.
  // Per-frame window flicker / celebration only ever relights pixels that are still window pixels.
  const winPix = new Int32Array(W * H).fill(-1);
  let curWin = -1;
  const horizonRow = Array.from({ length: W }, (_, x) => { const h = skyAt(x, vy - Math.round(f * 0.05)), m = SK[3], n = SK[5]; return [h[0] * 0.15 + m[0] * 0.55 + n[0] * 0.3, h[1] * 0.1 + m[1] * 0.6 + n[1] * 0.3, h[2] * 0.08 + m[2] * 0.62 + n[2] * 0.3]; });
  const SHADOW = [(S[1][0] + SK[2][0]) / 2, (S[1][1] + SK[2][1]) / 2, (S[1][2] + SK[2][2]) / 2];   // backlit facades
  let zH = 0, FD = 0;          // haze distance override (telephoto skyline); facade darkening of the face being drawn
  const horizonAt = (x) => horizonRow[clamp(x | 0, 0, W - 1)];
  const hazeOf = (z) => 0.4 * (1 - Math.exp(-z / 900));
  const c = [0, 0, 0];
  const eastSky = (elev) => sample(SK, 0.1 + 0.42 * Math.pow(clamp(1 - elev / 0.8, 0, 1), 2.6));
  const glowCol = (x) => { const ax = (x + 0.5 - cx) / f; return Math.exp(-(ax * ax) / 0.35); };

  let hzZ = -1, hzV = 0;
  const RGB = buf.rgb, A = buf.a;
  function finish(x, y, col, z) {
    const zz = zH || z;
    if (zz !== hzZ) { hzZ = zz; hzV = hazeOf(zz); }
    const cw = curWin; curWin = -1;
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    winPix[y * W + x] = cw;
    const o = (y * W + x) * 3;
    if (hzV > 0.005) { const hc = horizonRow[x]; RGB[o] = col[0] + (hc[0] - col[0]) * hzV; RGB[o + 1] = col[1] + (hc[1] - col[1]) * hzV; RGB[o + 2] = col[2] + (hc[2] - col[2]) * hzV; }
    else { RGB[o] = col[0]; RGB[o + 1] = col[1]; RGB[o + 2] = col[2]; }
    A[y * W + x] = 1;
  }
  function noteWindow(id, x, y, lit, warm) {
    let w = winMap.get(id);
    if (!w) { w = { i: winMap.size, lit, warm }; winMap.set(id, w); }
    curWin = w.i;
  }
  /** put() for anything opaque painted outside the face rasterisers: it hides the window beneath. */
  const putO = (x, y, col) => { put(buf, x, y, col, 1); if (x >= 0 && y >= 0 && x < W && y < H) winPix[(y | 0) * W + (x | 0)] = -1; };

  // ── face rasterisers ──
  function front(X0, X1, Y0, Y1, z, shader, rim = 0.8) {
    if (z < 0.5) return;
    const xa = Math.max(0, Math.round(sx(X0, z))), xb = Math.min(W, Math.round(sx(X1, z)));
    const ya = Math.max(0, Math.round(sy(Y1, z))), yb = Math.min(H, Math.round(sy(Y0, z)));
    const d = z / f;
    FD = 0.45;
    const rimX = X1 <= 0.5 ? xb - 1 : X0 >= -0.5 ? xa : -9;
    for (let y = ya; y < yb; y++) {
      const v = CAM_H - (y + 0.5 - vy) * d;
      for (let x = xa; x < xb; x++) {
        const u = (x + 0.5 - cx) * d;
        curWin = -1;
        const col = shader(u, v, d, d, x, y, z);
        if (!col) continue;
        let cc = col;
        if (rim > 0 && x === rimX && xb - xa > 3) cc = mix(col, CL[3], rim * (0.3 + 0.4 * glowCol(x)));
        if (rim > 0 && y === ya) cc = mix(col, mix(GL[3], GL[4], glowCol(x)), rim * (0.45 + 0.55 * glowCol(x)));
        finish(x, y, cc, z);
      }
    }
  }
  function side(X, Y0, Y1, z0, z1, shader, rim = 0.7) {
    const xa = sx(X, z0), xb = sx(X, z1);
    const lo = Math.max(0, Math.floor(Math.min(xa, xb))), hi = Math.min(W - 1, Math.ceil(Math.max(xa, xb)));
    for (let x = lo; x <= hi; x++) {
      const dx = x + 0.5 - cx;
      if (dx * X <= 0) continue;
      const z = X * f / dx;
      if (z < z0 || z > z1 || z < 0.5) continue;
      const ya = Math.max(0, Math.round(sy(Y1, z))), yb = Math.min(H, Math.round(sy(Y0, z)));
      const du = z * z / (Math.abs(X) * f), dv = z / f;
      FD = 0.2;
      for (let y = ya; y < yb; y++) {
        const v = CAM_H - (y + 0.5 - vy) * dv;
        curWin = -1;
        const col = shader(z, v, du, dv, x, y, z);
        if (!col) continue;
        let cc = col;
        if (rim > 0 && y === ya) cc = mix(col, GL[4], rim * (0.4 + 0.6 * glowCol(x)));
        finish(x, y, cc, z);
      }
    }
  }
  function top(X0, X1, z0, z1, Y, shader) {
    if (Y >= CAM_H) return;
    const ya = Math.max(vy + 1, Math.floor(sy(Y, z1))), yb = Math.min(H, Math.ceil(sy(Y, Math.max(0.5, z0))));
    for (let y = ya; y < yb; y++) {
      const z = (CAM_H - Y) * f / (y + 0.5 - vy);
      if (z < z0 || z > z1) continue;
      const d = z / f;
      const xa = Math.max(0, Math.round(sx(X0, z))), xb = Math.min(W, Math.round(sx(X1, z)));
      const dz = (CAM_H - Y) * f / (y - vy) - z;
      for (let x = xa; x < xb; x++) {
        const X = (x + 0.5 - cx) * d;
        curWin = -1;
        const col = shader(X, z, d, Math.abs(dz) * 2, x, y);
        if (col) finish(x, y, col, z);
      }
    }
  }
  /** A box: draws the visible side face (toward the track) and the front face. */
  function box(X0, X1, Y0, Y1, z0, z1, frontSh, sideSh, rim) {
    if (sideSh) {
      if (X0 > 0) side(X0, Y0, Y1, z0, z1, sideSh, rim);
      else if (X1 < 0) side(X1, Y0, Y1, z0, z1, sideSh, rim);
    }
    front(X0, X1, Y0, Y1, z0, frontSh, rim);
  }

  // ── shading helpers ──
  /** Window grid: returns the pixel's colour for a facade with bays/floors. */
  function windowGrid(u, v, du, dv, x, y, z, o) {
    // o: { id, bay, floor, wx, wy (opening fraction), lit (0..1), frame, wall(c), glass(c), warmK }
    const ub = u - o.u0, vb = v - o.v0;
    const cu = pcov(ub - du / 2, ub + du / 2, o.bay, o.bay * (1 - o.wx) / 2, o.bay * (1 + o.wx) / 2);
    const cv = pcov(vb - dv / 2, vb + dv / 2, o.floor, o.floor * o.sill, o.floor * (o.sill + o.wy));
    let open = cu * cv;
    const iu = Math.floor(ub / o.bay), iv = Math.floor(vb / o.floor);
    if (du > o.bay * 0.7) open = 0.85;                 // far: point-sample cells → sparkling lit windows
    const hv = hash(iu, iv, o.seed);
    const lit = hv < o.lit;
    const warm = hash(iu, iv, o.seed + 1);
    let glassC;
    if (lit) {
      // warm interior: ceiling-lit top, darker sill, the odd blind or silhouette when big enough
      const fv = clamp(((vb - iv * o.floor) - o.floor * o.sill) / (o.floor * o.wy), 0, 1);
      const fu = clamp(((ub - iu * o.bay) - o.bay * (1 - o.wx) / 2) / (o.bay * o.wx), 0, 1);
      let t = 0.2 + warm * 0.35 + (fv - 0.5) * (dv < o.floor * o.wy * 0.25 ? 0.5 : 0);
      if (dv < o.floor * o.wy * 0.2) {
        const kind = hash(iu, iv, o.seed + 5);
        if (kind < 0.25 && fv > 0.55 && Math.floor(fv * 9) % 2 === 0) t -= 0.25;                 // blinds
        else if (kind > 0.8 && Math.abs(fu - 0.35 - 0.3 * hash(iu, iv, 8)) < 0.09 && fv < 0.7) t = -1; // someone at the window
      }
      glassC = t < 0 ? B[0] : sample(GL, clamp(t, 0, 1));
    } else glassC = o.glass(u, v, x, y, z, hash(iu, iv, o.seed + 2));
    const wl = o.wall(u, v, x, y, z);
    const col = mix(FD > 0 ? mix(wl, SHADOW, FD) : wl, glassC, open);
    if (open > 0.6 && du < o.bay * 0.6) noteWindow((o.seed * 4096 + (iu & 4095)) * 4096 + (iv & 4095), x, y, lit, warm);
    return col;
  }
  const reflectFront = (v, z, k) => {           // glass facing us reflects the darker eastern sky
    const elev = (v - CAM_H) / z;
    const low = clamp(1 - elev / 0.25, 0, 1);
    let c0 = mix(mix(SK[2], GS[0], 0.35 + 0.3 * k), SK[4], low * 0.7);
    if (k > 0.86) c0 = mix(c0, SK[6], 0.55);                    // a pane catching a pink cloud
    return c0;
  };
  const reflectSide = (x, y, k) => {            // glass along the track mirrors the sunset ahead
    const mx = clamp(Math.round(2 * cx - x), 0, W - 1);
    const c0 = y < vy ? skyAt(mx, Math.max(0, y + Math.round((k - 0.5) * 6))) : mix(GS[1], GL[1], 0.35 + 0.2 * k);
    return mix(c0, k < 0.3 ? GS[2] : GL[3], 0.12 + k * 0.12);
  };

  // ── ground: campus snowfield, station slab, platforms ──
  const zStation0 = zb - PLAT_LEN, zStation1 = zb + BRIDGE.depth + 2;
  const wet = [], glints = [];
  const MR = [0, 0, 0];
  {
    const g0 = ground0, gy0 = vy + 1;
    for (let y = vy + 1; y < H; y++) {
      const r = Math.min(g0.h - 1, y - gy0);
      const dy = y + 0.5 - vy;
      const z = CAM_H * f / dy;
      const d = z / f;
      const inSt = z > zStation0 && z < zStation1;
      const shadow = z > zb - 14 && z < zb + BRIDGE.depth ? clamp(1 - Math.abs(z - (zb - 4)) / 12, 0, 1) * 0.35 : 0;
      for (let x = 0; x < W; x++) {
        const i = (r * W + x) * 3;
        c[0] = g0.rgb[i]; c[1] = g0.rgb[i + 1]; c[2] = g0.rgb[i + 2];
        if (inSt) {
          // embedded track: wet concrete panels mirroring the sunset, swept snow at the kerbs
          const X = (x + 0.5 - cx) * d;
          for (const T of [T0, T1]) {
            const a = cov(X - d / 2, X + d / 2, T - 1.55, T + 1.55);
            if (a <= 0) continue;
            const lx = Math.abs(X - T);
            const mi = (Math.min(r, mirrorH - 1) * W + x) * 3;
            MR[0] = mirror[mi]; MR[1] = mirror[mi + 1]; MR[2] = mirror[mi + 2];
            const inner = lx < RAIL;                                     // the slab between the rails: dark, solid, wet
            let sc = inner ? mix(S[1], I[1], 0.3 + 0.08 * hash(Math.floor(z / 3), T > 0 ? 1 : 2, 4))
              : mix(mix(S[1], S[2], 0.45 + 0.4 * hash(Math.floor(z / 3), T > 0 ? 1 : 2, 4)), MR, 0.06);   // solid embedded-track concrete
            const joint = pcov(z - dz0(y) / 2, z + dz0(y) / 2, 3, 0, 0.06);
            sc = mix(sc, inner ? I[1] : S[1], joint * 0.8);
            const groove = Math.abs(lx - RAIL) < 0.09 && lx < RAIL ? 1 : 0;
            if (groove) sc = mix(sc, I[1], 0.7);
            if (lx > 1.3) sc = mix(sc, G[5], 0.6);                        // snow ridge at the edge
            c[0] += (sc[0] - c[0]) * a; c[1] += (sc[1] - c[1]) * a; c[2] += (sc[2] - c[2]) * a;
            if (lx < 1.3 && !groove && a > 0.99) wet.push(y * W + x, (0.35 + 0.45 * (1 - Math.exp(-z / 15))) * (1 - joint * 0.6), z);
          }
        }
        if (shadow > 0) { const sc = G[1]; c[0] += (sc[0] - c[0]) * shadow; c[1] += (sc[1] - c[1]) * shadow; c[2] += (sc[2] - c[2]) * shadow; }
        const o = (y * W + x) * 3; buf.rgb[o] = c[0]; buf.rgb[o + 1] = c[1]; buf.rgb[o + 2] = c[2]; buf.a[y * W + x] = 1;
      }
    }
  }

  // ── far: the Northdale student towers and the cranes that never leave — a dense, hazy mid-value
  //    city behind campus (telephoto like the skyline, so it reads from the first stop) ──
  {
    const items = [];
    for (let i = -22; i <= 22; i++) {
      const X = i * 11 + (hash(i, 0, 41) - 0.5) * 8;
      if (Math.abs(X) < 9 || hash(i, 5, 41) < 0.15) continue;
      const dz = 170 + hash(i, 1, 41) * 150;
      const core = Math.abs(X) < 140;
      const tall = core && hash(i, 6, 41) < 0.55;
      const h = tall ? 30 + hash(i, 2, 41) * 34 : 14 + hash(i, 2, 41) * 18;
      const w = tall ? 12 + hash(i, 3, 41) * 8 : 16 + hash(i, 3, 41) * 20;
      items.push({ X, dz, h, w, i, tall });
    }
    items.sort((a, b) => b.dz - a.dz);
    for (const t of items) {
      const z = zEff(zb, t.dz, 0.34);
      if (sx(t.X + t.w, z) < -2 || sx(t.X, z) > W + 2) continue;
      zH = zb + t.dz + 500;
      const base = [...mix(SK[3], SK[4], 0.35 + 0.4 * hash(t.i, 7, 41))];
      const lit = 0.12 + 0.14 * hash(t.i, 8, 41);
      front(t.X, t.X + t.w, 0, t.h, z, (u, v, du, dv, x, y, zz) => {
        if (t.tall && v > t.h - 2.5) return mix(base, SK[2], 0.35);
        if (t.tall && (v % 3) < 0.5 && dv < 1.2) return mix(base, SK[2], 0.25);            // balcony lines
        return windowGrid(u, v, du, dv, x, y, zz, { u0: t.X + 0.6, v0: 0.5, bay: 2.4, floor: 3, wx: 0.55, wy: 0.5, sill: 0.25, lit, seed: 900 + t.i,
          wall: () => base, glass: () => mix(base, SK[2], 0.4) });
      }, 0.5);
      zH = 0;
    }
  }
  // ── tree belts (bare crowns, spruces) at several depths ──
  function treeBelt(z, Hmin, Hmax, seed, darkK, gapX = 0) {
    const d = z / f;
    for (let x = 0; x < W; x++) {
      const X = (x + 0.5 - cx) * d;
      if (Math.abs(X) < gapX) continue;
      const n = fbm(X / 9, seed, 4, seed);
      const n2 = fbm(X / 2.2, seed + 5, 3, seed + 1);
      const hgt = Hmin + (Hmax - Hmin) * sm(clamp(n * 1.4 - 0.2, 0, 1)) + n2 * 2.5;
      const yTop = sy(hgt, z), yBot = sy(0, z);
      for (let y = Math.max(0, Math.floor(yTop)); y < Math.min(H, Math.ceil(yBot)); y++) {
        const v = CAM_H - (y + 0.5 - vy) * d;
        const edge = (hgt - v) / hgt;
        const lace = fbm(X / 0.9, v / 0.9, 3, seed + 9);
        if (edge < 0.25 && lace < 0.45 + edge) continue;           // lacy crowns: sky shows through
        let col = mix(P[1], P[2], 0.4 + 0.4 * (1 - edge));
        if (winter && fbm(X / 1.3, v / 0.5, 2, seed + 3) > 0.62) col = mix(col, G[4], 0.6);
        if (edge < 0.08) col = mix(col, SK[7], 0.5 * glowCol(x));
        finish(x, y, mix(col, SK[4], darkK), z);
      }
    }
  }
  treeBelt(zb + 360, 10, 18, 3, 0.35);
  treeBelt(zb + 330, 9, 16, 7, 0.2);
  // the neighbourhood at the sides (fixed distance: always the backdrop behind the corridor)
  treeBelt(420, 11, 19, 13, 0.3);
  // ── the route's backdrop, by the stop the ride has reached (beside the corridor, never over the
  //    campus in the middle): Kitchener suburbs → downtown Kitchener mid-rises (City Hall's clock
  //    tower, Station Park towers, cranes) → Grand River Hospital → Uptown Waterloo (string lights,
  //    the Public Square rink) → Waterloo Park and Laurier's brick ──
  const band = Math.floor(pOfZb(zb) * 12 + 1e-6);
  const kind = band <= 3 ? 'suburb' : band <= 7 ? 'downtown' : band === 8 ? 'hospital' : band <= 10 ? 'uptown' : band === 11 ? 'park' : 'campus';
  const gap = 0.24;                                         // inner edge: this fraction of f from the centre
  const xIn = (z) => gap * z * W / f * (W > H ? 0.75 : 1);
  function midrise(X0, X1, h, z, seed, o = {}) {
    if (sx(X1, z) < -2 || sx(X0, z) > W + 2) return;
    const brick = o.brick ?? hash(seed, 1, 7) < 0.55;
    const wallC = o.wall || (brick ? mix(B[1], B[2], hash(seed, 2, 7) * 0.6) : mix(S[2], S[3], hash(seed, 2, 7)));
    const lit = o.lit ?? 0.35 + 0.25 * hash(seed, 3, 7);
    front(X0, X1, 0, h, z, (u, v, du, dv, x, y, zz) => {
      if (v > h - 0.7) return mix(wallC, CL[2], 0.25);                                          // cornice
      if (o.sign && v > o.sign[1] && v < o.sign[2] && Math.abs(u - (X0 + X1) / 2) < o.sign[0]) return o.sign[3];
      if (v < 3.6 && o.shops) {                                                                 // lit storefronts
        const k = pcov(u - du / 2, u + du / 2, 4, 0.5, 3.4) * (v > 0.4 && v < 3 ? 1 : 0);
        return mix(I[2], sample(GL, 0.35 + 0.3 * hash(Math.floor(u / 4), seed, 5)), k);
      }
      return windowGrid(u, v, du, dv, x, y, zz, { u0: X0 + 0.4, v0: o.shops ? 3.6 : 0.5, bay: o.bay || 2.4, floor: 3.1, wx: 0.5, wy: 0.5, sill: 0.3, lit, seed: 1200 + seed,
        wall: () => wallC, glass: () => mix(I[2], GS[0], 0.5) });
    }, 0.6);
    if (o.roof && h > 8) front(X0 + (X1 - X0) * 0.2, X0 + (X1 - X0) * 0.45, h, h + 2, z + 4, () => mix(S[2], SHADOW, 0.3), 0.6);
  }
  function crane(X, z, h, dir) {
    if (sx(X, z) < -20 || sx(X, z) > W + 20) return;
    front(X - 0.6, X + 0.6, 0, h, z, (u, v) => ((Math.floor(v / 1.6) + (u > X ? 1 : 0)) & 1) ? null : mix(S[2], SK[3], 0.5), 0);
    const jl = 34, X0 = dir > 0 ? X - 9 : X - jl, X1 = dir > 0 ? X + jl : X + 9;
    front(X0, X1, h - 0.9, h, z, (u) => (Math.floor(u / 1.4) & 1) && Math.abs(u - X) > 1 ? mix(S[2], SK[3], 0.5) : mix(S[3], CL[2], 0.3), 0.5);
    front(X - 0.4, X + 0.4, h, h + 4, z, () => mix(S[2], SK[3], 0.5), 0);
    lamps.push({ x: sx(X, z), y: sy(h + 4, z), s: 0, z, X, red: true });
  }
  if (kind === 'suburb') {
    treeBelt(300, 7, 13, 17, 0.35);
    const hs = [];
    for (let i = -60; i <= 60; i++) {
      const X = i * 11 + (hash(i, 0, 61) - 0.5) * 5;
      if (hash(i, 1, 61) < 0.25) continue;
      const z = 230 + hash(i, 2, 61) * 120;
      if (Math.abs(X) < xIn(z) * 0.8) continue;
      hs.push({ X, z, w: 7 + hash(i, 3, 61) * 5, h: 4.5 + hash(i, 4, 61) * 3, i, wh: hash(i, 5, 61) < 0.25 });
    }
    hs.sort((a, b) => b.z - a.z);
    for (const o of hs) {
      if (sx(o.X + o.w, o.z) < -2 || sx(o.X, o.z) > W + 2) continue;
      if (o.wh) { midrise(o.X, o.X + o.w * 2.6, o.h + 1.5, o.z, o.i, { wall: mix(S[2], S[3], 0.5), lit: 0.15, bay: 4 }); continue; }   // low warehouse
      const roofH = o.w * 0.38, mid = o.X + o.w / 2;
      front(o.X, o.X + o.w, 0, o.h + roofH, o.z, (u, v, du, dv, x, y, z) => {
        if (v > o.h) {
          const lim = o.h + roofH * (1 - Math.abs(u - mid) / (o.w / 2));
          if (v > lim) return null;
          if (!winter) return v > lim - dv * 1.5 ? B[3] : B[1];
          return v > lim - dv * 1.5 ? G[7] : mix(G[4], G[5], (u - mid) < 0 ? 0.7 : 0.2);
        }
        return windowGrid(u, v, du, dv, x, y, z, { u0: o.X + 0.8, v0: 0.6, bay: 2.6, floor: 2.6, wx: 0.45, wy: 0.45, sill: 0.3, lit: 0.5, seed: 700 + o.i,
          wall: () => mix(hash(o.i, 9, 3) < 0.5 ? B[1] : S[2], SK[4], 0.25), glass: () => I[2] });
      }, 0);
    }
  } else if (kind !== 'campus') {
    // mid-rise street walls on both sides, far → near
    const blocks = [];
    const dense = kind === 'downtown' ? 1 : kind === 'uptown' ? 0.85 : kind === 'hospital' ? 0.6 : 0.35;
    for (const sd of [-1, 1]) for (let i = 0; i < 26; i++) {
      if (hash(i, sd, 81) > dense) continue;
      const z = 140 + hash(i, sd, 82) * 170;
      const w = 12 + hash(i, sd, 83) * 16;
      const X0 = sd > 0 ? xIn(z) + i * 9 + hash(i, sd, 84) * 6 : -(xIn(z) + i * 9 + hash(i, sd, 84) * 6) - w;
      const tall = kind === 'downtown' && hash(i, sd, 85) < 0.18;
      const h = tall ? 38 + hash(i, sd, 86) * 26 : (kind === 'park' ? 8 : 9) + hash(i, sd, 86) * (kind === 'downtown' ? 18 : 12);
      blocks.push({ z, X0, X1: X0 + w, h, seed: i * 3 + (sd > 0 ? 1 : 0), shops: kind !== 'park' && h < 30 && hash(i, sd, 87) < 0.6, tall });
    }
    // the landmark of the stop
    if (band === 6) blocks.push({ z: 175, X0: -xIn(175) - 9, X1: -xIn(175), h: 44, seed: 99, clock: true });
    if (band === 8) blocks.push({ z: 160, X0: -xIn(160) - 46, X1: -xIn(160) - 2, h: 24, seed: 98, hospital: true });
    if (band === 11) blocks.push({ z: 150, X0: xIn(150) + 2, X1: xIn(150) + 34, h: 13, seed: 97, laurier: true });
    blocks.sort((a, b) => b.z - a.z);
    if (kind === 'park') treeBelt(260, 10, 17, 23, 0.25);
    for (const k of blocks) {
      if (k.clock) {
        // Kitchener City Hall's clock tower: a slender shaft, a lit clock face, a copper cap
        front(k.X0, k.X1, 0, k.h, k.z, (u, v, du, dv) => {
          const cu = (k.X0 + k.X1) / 2;
          if (v > k.h - 3.5) return Math.abs(u - cu) < (k.h - v) * 1.2 ? mix(GS[2], CL[2], 0.3) : null;
          const cf = Math.hypot(u - cu, v - (k.h - 7)) / 2.6;
          if (cf < 1) return cf > 0.8 ? M[2] : (Math.abs(u - cu) < du && v > k.h - 7 && v < k.h - 5.2) || (Math.abs(v - (k.h - 7)) < dv * 0.7 && u > cu && u < cu + 1.6) ? I[1] : GL[4];
          const slit = pcov(u - du / 2, u + du / 2, 3, 1.2, 1.8) * (v > 6 && v < k.h - 10 ? 1 : 0);
          return mix(mix(S[3], SHADOW, 0.3), GL[2], slit * 0.8);
        }, 1);
        continue;
      }
      if (k.hospital) { midrise(k.X0, k.X1, k.h, k.z, k.seed, { wall: mix(S[4], S[3], 0.4), lit: 0.6, bay: 2, roof: true, sign: [1.4, k.h - 5, k.h - 2.2, TR[2]] }); continue; }
      if (k.laurier) { midrise(k.X0, k.X1, k.h, k.z, k.seed, { brick: true, lit: 0.55, sign: [3, k.h - 3.2, k.h - 1.4, pal.signal[3]] }); continue; }
      midrise(k.X0, k.X1, k.h, k.z, k.seed, { shops: k.shops, roof: true, lit: k.tall ? 0.45 : undefined, wall: k.tall ? mix(GS[0], S[2], 0.5) : undefined });
    }
    if (kind === 'downtown') { crane(-xIn(260) - 30, 260, 52, 1); crane(xIn(240) + 40, 240, 48, -1); }
    if (kind === 'uptown') { crane(xIn(250) + 26, 250, 50, -1); }
    // string lights over the Uptown streets: warm dots sagging between poles
    if (kind === 'uptown') for (const sd of [-1, 1]) {
      const z = 135;
      const xa = sd * xIn(z), xb = sd * (xIn(z) + 60);
      for (let q = 0; q < 6; q++) {
        const X0 = xa + (xb - xa) * q / 6, X1 = xa + (xb - xa) * (q + 1) / 6;
        for (let k = 0; k <= 12; k++) {
          const u = k / 12, X = X0 + (X1 - X0) * u, Y = 6.5 - 1.2 * Math.sin(Math.PI * u);
          const x = Math.round(sx(X, z)), y = Math.round(sy(Y, z));
          if (k % 2 === 0) { putO(x, y, GL[4]); stringLights.push(x, y); } else putO(x, y, I[2]);
        }
      }
    }
    if (band === 10) {
      // Waterloo Public Square: the rink, lit, with string lights and a crowd of tiny skaters
      const z0 = 118, z1 = 132, Xa = xIn(118) + 2, Xb = Xa + 22;
      top(Xa, Xb, z0, z1, 0.05, (X, z) => {
        const ex = (X - (Xa + Xb) / 2) / ((Xb - Xa) / 2), ez = (z - (z0 + z1) / 2) / ((z1 - z0) / 2);
        if (ex * ex + ez * ez > 1) return null;
        return ex * ex + ez * ez > 0.8 ? G[7] : mix(pal.water[4], GL[4], 0.25);
      });
      for (let k = 0; k < 7; k++) { const X = Xa + 4 + hash(k, 1, 5) * 14, z = z0 + 3 + hash(k, 2, 5) * 8; skaters.push({ X, z }); }
    }
  }

  const people = [];

  const boxes = [];
  const add = (o) => boxes.push(o);
  // the campus tree line along the foot of the skyline (dark spruce and bare crowns, gap at the track)
  add({ z: zb + 14, draw: () => { zH = zb + 40; treeBelt(zEff(zb, 14, 0.3), 5, 11, 29, 0.05, 9); zH = 0; } });

  // generic filler buildings out to the sides (wide screens)
  for (const sd of [-1, 1]) {
    let X = sd < 0 ? -52 : 40;
    for (let i = 0; i < 18; i++) {
      const w = 14 + hash(i, sd, 51) * 22, h = 9 + hash(i, sd, 52) * 22;
      const z0 = zb + 60 + hash(i, sd, 53) * 220;
      const X0 = sd < 0 ? X - w : X;
      const brick = hash(i, sd, 55) < 0.45;
      const seed = 300 + i * 7 + (sd > 0 ? 1 : 0);
      add({ z: z0, draw: () => box(X0, X0 + w, 0, h, z0, z0 + 25, generic(seed, brick), generic(seed + 50, brick, true)) });
      X += sd * (w + 4 + hash(i, sd, 54) * 20);
    }
  }
  function generic(seed, brick, isSide) {
    const wallBase = brick ? B[1] : S[3];
    return (u, v, du, dv, x, y, z) => windowGrid(u, v, du, dv, x, y, z, {
      id: 'g' + seed, u0: 0, v0: 0.6, bay: 2.6, floor: 3.4, wx: 0.55, wy: 0.5, sill: 0.3, lit: 0.3, seed,
      wall: () => isSide ? mix(wallBase, brick ? B[3] : S[5], 0.35 * glowCol(x)) : wallBase,
      glass: () => GS[0],
    });
  }

  // ── the skyline: painted at a "telephoto" distance zEff (big from the first stop, growing
  //    steadily), backlit — faces toward us in cool shadow, warm rims toward the glow, lit windows
  //    the brightest pixels ──
  const skyZ = (dz, c = 0.3) => zEff(zb, dz, c);
  const skyItem = (dz, c, fn) => add({ z: zb + dz, draw: () => { zH = zb + dz; fn(skyZ(dz, c)); zH = 0; } });

  // QNC (far right): honeycomb glazing, a step darker so the cells read in silhouette
  skyItem(70, 0.3, (z0) => {
    box(64, 86, 0, 15, z0, z0 + 24, (u, v, du, dv, x, y) => {
      if (v > 14.2) return mix(S[3], CL[3], 0.5);
      const hx = u / 1.7, hy = v / 1.5 + (Math.floor(u / 1.7) & 1) * 0.5;
      const fx = hx - Math.floor(hx), fy = hy - Math.floor(hy);
      const edge = Math.min(fx, 1 - fx, fy * 1.3, (1 - fy) * 1.3);
      const ci = Math.floor(hx), cj = Math.floor(hy);
      const lit = hash(ci, cj, 77) < 0.32;
      if (du > 0.6) return lit && hash(x, y, 3) < 0.4 ? GL[2] : mix(S[2], GS[0], 0.5);
      if (edge < 0.13) return mix(S[3], SHADOW, 0.35);
      return lit ? sample(GL, 0.3 + hash(ci, cj, 78) * 0.3) : mix(GS[0], SK[3], 0.3);
    }, () => mix(S[3], GS[1], 0.4));
  });

  // the brick smokestack: the tallest vertical on campus, rim-lit on the side toward the glow
  skyItem(STACK.dz, STACK.c, (z) => {
    front(STACK.X - STACK.R * 1.25, STACK.X + STACK.R * 1.25, 0, 3, z, () => mix(S[2], SHADOW, 0.4), 0.5);
    front(STACK.X - STACK.R, STACK.X + STACK.R, 3, STACK.H, z, (u, v, du) => {
      const r = (u - STACK.X) / STACK.R;
      const taper = 1 - 0.12 * (v / STACK.H);
      if (Math.abs(r) > taper + du / STACK.R) return null;
      const lightSide = clamp(0.5 + r * 0.5, 0, 1);
      let col = sample(B, 0.06 + 0.42 * lightSide * lightSide);
      if (r > taper - 0.28) col = mix(col, GL[1], 0.75);
      else if (r < -0.5) col = mix(col, SHADOW, 0.35);
      const band = (v > STACK.H - 2.4 && v < STACK.H - 1.2) || (v > 32 && v < 33.1) || (v > 16 && v < 16.8);
      if (band) col = mix(col, S[4], 0.5);
      if (v > STACK.H - 1.2) col = mix(B[0], I[1], 0.5);
      const courses = Math.floor(v / 0.7);
      if (du < 0.4 && hash(courses, Math.floor(u / 0.8), 12) < 0.16) col = mix(col, B[0], 0.4);
      return col;
    }, 1);
  });

  // MC: the long, low, heavy brutalist slab
  skyItem(58, 0.3, (z0) => {
    const X0 = -62, X1 = -34;
    front(-58, -46, 17, 20.5, z0 + 8, () => mix(S[2], SHADOW, 0.3), 1);
    box(X0, X1, 0, 17, z0, z0 + 36, (u, v, du, dv, x, y, z) => {
      if (v > 16.2) return mix(S[3], S[2], 0.3);
      if (v < 2.8) return windowGrid(u, v, du, dv, x, y, z, { u0: 0, v0: 0.3, bay: 3, floor: 2.8, wx: 0.8, wy: 0.75, sill: 0.1, lit: 0.55, seed: 33,
        wall: () => I[2], glass: () => I[1] });
      const fv = (v - 2.8) % 3.5;
      if (fv > 2.15 && fv < 2.5 && dv < 0.5) return mix(I[1], SHADOW, 0.5);
      return windowGrid(u, v, du, dv, x, y, z, {
        u0: 0, v0: 2.8, bay: 2.4, floor: 3.5, wx: 0.86, wy: 0.4, sill: 0.22, lit: 0.36, seed: 31,
        wall: () => mix(S[3], S[4], 0.25 + 0.15 * hash(Math.floor(u / 2.4), 0, 5)), glass: () => mix(I[2], GS[0], 0.4),
      });
    }, (u, v, du, dv, x, y, z) => windowGrid(u, v, du, dv, x, y, z, {
      u0: 0, v0: 2.8, bay: 2.4, floor: 3.5, wx: 0.86, wy: 0.4, sill: 0.22, lit: 0.3, seed: 32,
      wall: () => mix(S[3], CL[2], 0.3 * glowCol(x)), glass: () => I[2],
    }), 1);
  });

  // Dana Porter: a ribbed near-cube of white precast fins with dark slot windows, on a wider,
  // lower podium with a dark recessed band. December: whole floors lit (exam season).
  skyItem(32, 0.3, (z0) => {
    box(-31, 1, 0, 5.4, z0 - 4, z0 + 30, (u, v, du, dv, x, y, z) => {
      if (v > 4.8) return mix(S[4], S[3], 0.3);
      return windowGrid(u, v, du, dv, x, y, z, { u0: 0, v0: 0.4, bay: 3, floor: 4.6, wx: 0.85, wy: 0.62, sill: 0.15, lit: 0.6, seed: 91,
        wall: () => S[3], glass: () => mix(GS[0], I[2], 0.4) });
    }, (u, v, du, dv, x) => mix(S[3], CL[2], 0.25 * glowCol(x)), 1);
    front(-27.5, -2.5, 5.4, 6.7, z0 + 1, () => I[1], 0);
    const litRows = winter ? [1, 4, 5] : [2];
    box(-27, -3, 6.7, 28.6, z0, z0 + 24, (u, v, du, dv, x, y) => {
      if (v > 27.3) return v > 28.1 ? mix(S[6], CL[3], 0.3) : mix(S[6], SHADOW, 0.3);          // crown band
      const fl = Math.floor((v - 6.7) / 3.4);
      const bay = Math.floor((u + 27) / 1.6), fu = (u + 27) / 1.6 - bay;
      const lit = litRows.includes(fl) ? hash(bay, fl, 23) < 0.92 : hash(bay, fl, 21) < 0.07;
      const finC = mix(S[6], SHADOW, 0.32);                                                     // white precast, in shade
      const slotC = lit ? sample(GL, 0.4 + hash(bay, fl, 22) * 0.3) : mix(I[1], GS[0], 0.4);
      if (du > 0.9) return mix(finC, slotC, lit ? 0.7 : 0.45);
      const fin = pcov(u - du / 2, u + du / 2, 1.6, 0, 0.62);
      const slab = dv < 0.5 ? pcov(v - dv / 2, v + dv / 2, 3.4, 6.7 % 3.4, 6.7 % 3.4 + 0.22) : 0;
      const open = (1 - fin) * (1 - slab * 0.8);
      if (open > 0.5 && du < 0.6) noteWindow('dp:' + bay + ':' + fl, x, y, lit, 0.5);
      let fc = finC;
      if (du < 0.45 && fu > 0.62 - du * 1.6 && fu < 0.62) fc = mix(finC, CL[3], 0.35);       // fin edge toward the glow
      return mix(fc, slotC, open);
    }, (u, v, du) => {
      const fin = pcov(u - du / 2, u + du / 2, 1.6, 0, 0.62);
      return mix(mix(S[6], CL[2], 0.3), mix(I[1], GS[0], 0.4), du > 0.6 ? 0.4 : 1 - fin);
    }, 1);
  });

  // DC: a long glass barrel vault seen three-quarter — ribbed flank receding toward the glow,
  // an arched glass end gable, warm interior light and the coloured ducts showing through
  skyItem(48, 0.3, (z0) => {
    const X0 = 36, X1 = 60, Yb = 9.5, Xc = (X0 + X1) / 2, rr = (X1 - X0) / 2 - 0.5;
    box(X0, X1, 0, Yb, z0, z0 + 34, (u, v, du, dv, x, y, z) => windowGrid(u, v, du, dv, x, y, z, {
      u0: 0, v0: 0.5, bay: 1.6, floor: 3.4, wx: 0.8, wy: 0.6, sill: 0.15, lit: 0.5, seed: 61,
      wall: () => mix(S[3], GS[0], 0.35), glass: () => GS[1] }),
    (u, v, du, dv, x, y, z) => windowGrid(u, v, du, dv, x, y, z, {
      u0: 0, v0: 0.5, bay: 1.6, floor: 3.4, wx: 0.8, wy: 0.6, sill: 0.15, lit: 0.4, seed: 62,
      wall: () => mix(S[3], CL[2], 0.3 * glowCol(x)), glass: (u2, v2, x2, y2) => reflectSide(x2, y2, 0.5) }), 1);
    const vault = (k, zk) => front(X0, X1, Yb, Yb + rr + 0.2, zk, (u, v, du) => {
      const dx = (u - Xc) / rr, dy = (v - Yb) / rr, d = dx * dx + dy * dy;
      if (d > 1) return null;
      if (k > 0) return d > 0.9 && k % 3 === 0 ? mix(M[1], CL[2], 0.3) : k % 3 === 0 ? M[0] : mix(GS[1], SHADOW, 0.3);   // the flank's ribs
      if (d > 0.9) return mix(M[1], CL[3], 0.45);
      const mull = pcov(u - du / 2, u + du / 2, 1.5, 0, 0.14) + (Math.abs(Math.sqrt(d) - 0.55) < 0.05 ? 1 : 0);
      let c0 = mix(mix(GS[1], SHADOW, 0.2), sample(GL, 0.2 + 0.3 * (1 - dy)), 0.25 + 0.5 * (1 - dy));
      if (dy < 0.3) {
        const duct = [[-0.62, pal.signal[0]], [-0.2, GL[3]], [0.3, pal.signal[2]]];
        for (const [o, dc] of duct) if (Math.abs(dx - o) < 0.07) c0 = dc;
      }
      return mix(c0, M[0], Math.min(1, mull) * 0.8);
    }, 0);
    for (let k = 10; k >= 0; k--) vault(k, z0 + k * 3);
  });

  // ── E7 (Pearl Sullivan Engineering): tall glass ──
  skyItem(34, 0.3, (z0) => {
    box(5, 34, 0, 33, z0, z0 + 30, (u, v, du, dv, x, y, z) => {
      if (v > 31.6) return mix(S[2], S[4], 0.3);
      return windowGrid(u, v, du, dv, x, y, z, {
        id: 'e7', u0: 0, v0: 0.4, bay: 1.5, floor: 3.9, wx: 0.9, wy: 0.8, sill: 0.1, lit: 0.26, seed: 71,
        wall: () => mix(GS[0], M[0], 0.5), glass: (uu, vv, xx, yy, zz, k) => mix(reflectFront(vv, zz, k), GS[1], 0.45 + 0.2 * (Math.floor(uu / 4.5 + Math.floor(vv / 3.9) * 0.5) & 1)),
      });
    }, (u, v, du, dv, x, y, z) => windowGrid(u, v, du, dv, x, y, z, {
      id: 'e7s', u0: 0, v0: 0.4, bay: 1.5, floor: 3.9, wx: 0.88, wy: 0.72, sill: 0.14, lit: 0.22, seed: 72,
      wall: () => mix(S[4], GL[3], 0.3 * glowCol(x)), glass: (uu, vv, xx, yy, zz, k) => reflectSide(xx, yy, k),
    }), 1);
  });

  // ── E3 (left of the bridge): brick, ribbon windows ──
  add({ z: zb - 4, draw: () => {
    const z0 = zb - 4;
    box(-42, BRIDGE.X0, 0, 15, z0, z0 + 30, (u, v, du, dv, x, y, z) => windowGrid(u, v, du, dv, x, y, z, {
      id: 'e3', u0: 0, v0: 0.4, bay: 2.0, floor: 3.6, wx: 0.84, wy: 0.42, sill: 0.35, lit: 0.4, seed: 81,
      wall: () => mix(B[1], B[2], hash(Math.floor(v / 0.25), Math.floor(u / 0.6), 3) * 0.35), glass: () => mix(I[2], GS[0], 0.5),
    }), (u, v, du, dv, x, y, z) => windowGrid(u, v, du, dv, x, y, z, {
      id: 'e3s', u0: 0, v0: 0.4, bay: 2.0, floor: 3.6, wx: 0.84, wy: 0.42, sill: 0.35, lit: 0.38, seed: 82,
      wall: () => mix(B[2], B[4], 0.25 + 0.5 * glowCol(x) * Math.min(1, (z - z0) / 30)), glass: (uu, vv, xx, yy) => reflectSide(xx, yy, 0.6),
    }));
  } });

  // ── E5 (right of the bridge): glass and white spandrels ──
  add({ z: zb - 8, draw: () => {
    const z0 = zb - 8;
    box(BRIDGE.X1, 40, 0, 24, z0, z0 + 38, (u, v, du, dv, x, y, z) => {
      if (v > 22.8) return mix(S[3], S[4], 0.4);
      return windowGrid(u, v, du, dv, x, y, z, {
        id: 'e5', u0: 0, v0: 0.3, bay: 1.6, floor: 3.4, wx: 0.9, wy: 0.78, sill: 0.12, lit: 0.42, seed: 51,
        wall: () => S[2], glass: (uu, vv, xx, yy, zz, k) => reflectFront(vv, zz, k),
      });
    }, (u, v, du, dv, x, y, z) => windowGrid(u, v, du, dv, x, y, z, {
      id: 'e5s', u0: 0, v0: 0.3, bay: 1.6, floor: 3.4, wx: 0.9, wy: 0.8, sill: 0.1, lit: 0.22, seed: 52,
      wall: () => mix(S[2], S[4], 0.3 + 0.4 * glowCol(x)), glass: (uu, vv, xx, yy, zz, k) => reflectSide(xx, yy, k),
    }), 1);
  } });

  // ── the E5–E3 bridge over the tracks ──
  add({ z: zb, draw: () => {
    const { X0, X1, Y0, Y1 } = BRIDGE;
    const z = zb;
    // underside, seen from below
    {
      const ya = Math.round(sy(Y0, z + BRIDGE.depth)), yb = Math.round(sy(Y0, z));
      for (let y = Math.max(0, ya); y < Math.min(H, yb); y++) for (let x = Math.max(0, Math.round(sx(X0, z))); x < Math.min(W, Math.round(sx(X1, z))); x++) finish(x, y, mix(S[1], GL[1], 0.12), z);
    }
    front(X0, X1, Y0, Y1, z, (u, v, du, dv, x, y) => {
      if (v < 7.5) return mix(S[2], S[3], 0.5);                         // deck slab
      if (v > 10.3) return mix(S[3], M[2], 0.3);                         // roof fascia
      const mull = pcov(u - du / 2, u + du / 2, 1.3, 0, 0.14);
      const rail = pcov(v - dv / 2, v + dv / 2, 10, 8.45, 8.6);
      const lights = pcov(u - du / 2, u + du / 2, 2.6, 0.4, 1.4) * (v > 9.85 && v < 10.1 ? 1 : 0);
      const fv = (v - 7.5) / 2.8;
      // the far glazing shows the sunset through the bridge; the ceiling glows; the floor is warm
      let col = fv > 0.85 ? GL[3] : fv < 0.18 ? mix(B[3], GL[1], 0.5) : sample(GL, 0.3 + 0.35 * glowCol(x) + 0.15 * fv);
      if (lights > 0.4) col = GL[5];
      col = mix(col, I[2], Math.min(1, mull * 0.95 + rail * 0.8));
      return col;
    }, 1);
  } });

  boxes.sort((a, b) => b.z - a.z);
  for (const b of boxes) b.draw();

  // glow halos of the warm bridge and the platform lamps (baked light)
  {
    const bxs = sx(-1, zb), bys = sy(8.8, zb), s = f / zb;
    glow(buf, bxs, bys, clamp(14 * s, 6, 48), GL[2], 0.18);
  }

  // wet slab mirrors the campus: the glowing bridge, lit windows, the sunset (with a ripple)
  {
    const src = new Float32Array(buf.rgb);
    // Only the lights near the horizon (the glowing bridge, lamps, the sunset gap) reflect, as short
    // vertical warm streaks in the far part of the slab; nearer, the slab stays clean and dark.
    const reach = Math.max(8, Math.round((L.dashTop - vy) * 0.6));
    for (let i = 0; i < wet.length; i += 3) {
      const k = wet[i], a = wet[i + 1];
      const y = (k / W) | 0, x = k - y * W;
      const dyv = y - vy;
      if (dyv > reach) continue;
      const my = 2 * vy - y;
      if (my < 2) continue;
      let r0 = 0, g0 = 0, b0 = 0;
      for (let q = 0; q < 3; q++) { const j = ((my - q) * W + x) * 3; r0 += src[j]; g0 += src[j + 1]; b0 += src[j + 2]; }
      const lum = (r0 * 0.3 + g0 * 0.59 + b0 * 0.11) / 3;
      if (lum < 150) continue;
      // streak columns: thin, isolated, broken into short dashes that fade with distance from the horizon
      if (hash(x, 0, 18) > 0.45 || hash(x - 1, 0, 18) <= 0.45) continue;
      const len = 2 + Math.round(3 * hash(x, 1, 18));
      const seg = Math.floor((dyv + Math.floor(hash(x, 2, 18) * 6)) / (len + 2));
      if ((dyv + Math.floor(hash(x, 2, 18) * 6)) % (len + 2) >= len || hash(x, seg, 19) > 0.7 - 0.5 * dyv / reach) continue;
      if (glints.length < 1200 && hash(x, y, 17) < 0.5) glints.push(x, y);
      const hot = lum > 200 && dyv < reach * 0.4;
      const col = hot ? GL[4] : GL[2];
      const o = k * 3, k2 = Math.min(1, a + 0.35);
      buf.rgb[o] += (col[0] - buf.rgb[o]) * k2; buf.rgb[o + 1] += (col[1] - buf.rgb[o + 1]) * k2; buf.rgb[o + 2] += (col[2] - buf.rgb[o + 2]) * k2;
    }
  }

  // ── station: platforms, shelter, lamps, waiting passengers ──
  const platTop = (P0, isRight) => (X, z, d, dz, x, y) => {
    const edge = isRight ? X - P0.X0 : P0.X1 - X;
    let col = mix(S[4], S[5], 0.3 + 0.2 * hash(Math.floor(X / 0.6), Math.floor(z / 0.6), 9));
    if (edge < 0.6) col = mix(GL[3], GL[2], 0.3);                        // yellow tactile strip
    if (edge < 0.08) col = S[6];
    if (winter && fbm(X / 1.4, z / 3, 3, 41) > 0.62 && edge > 0.9) col = mix(col, G[6], 0.6);
    const lamp = pcov(z - dz / 2, z + dz / 2, 7.5, 0, 0.3) * (edge < 0.25 && edge > 0.08 ? 1 : 0);
    if (lamp > 0.3) col = pal.signal[2];
    return col;
  };
  for (const [P0, isRight] of [[PLAT_L, false], [PLAT_R, true]]) {
    const z0 = zb - PLAT_LEN, z1 = zb + BRIDGE.depth;
    // edge face toward the track
    const Xe = isRight ? P0.X0 : P0.X1;
    side(Xe, 0, PLAT_Y, Math.max(0.6, z0), z1, () => S[1], 0);
    top(P0.X0, P0.X1, Math.max(0.6, z0), z1, PLAT_Y, platTop(P0, isRight));
  }
  // shelters (glass box, lit), lamp posts, passengers — far to near
  const props = [];
  for (const [P0, isRight] of [[PLAT_L, false], [PLAT_R, true]]) {
    const sxs = isRight ? 1 : -1;
    const shX0 = isRight ? 4.6 : -9.6, shX1 = shX0 + 2.6;
    for (const dz of [-27, -14]) props.push({ z: zb + dz, kind: 'shelter', X0: shX0, X1: shX1, isRight });
    for (let k = 0; k < 5; k++) props.push({ z: zb - 31 + k * 7.5, kind: 'lamp', X: isRight ? 6.4 : -9.5, sxs });
    const nP = isRight ? 5 : 3;
    for (let k = 0; k < nP; k++) {
      const pz = zb - 31 + hash(k, isRight ? 1 : 2, 61) * 27;
      const px = isRight ? 3.0 + hash(k, 3, 61) * 2.8 : -8.8 + hash(k, 4, 61) * 2.6;
      props.push({ z: pz, kind: 'person', X: px, seed: k * 7 + (isRight ? 1 : 2) });
    }
  }
  // trees and spruces around the station (the streaming corridor trees hand over to these)
  if (kit) {
    for (let j = 0; j < 22; j++) for (const sd of [-1, 1]) {
      if (hash(j, sd, 201) < 0.3) continue;
      const z = zb - PLAT_LEN + 2 + j * 1.6 + hash(j, sd, 202) * 1.2;
      if (z > zb - 10 || z < 2) continue;
      const X = sd > 0 ? 10.5 + hash(j, sd, 203) * 18 : -(12 + hash(j, sd, 203) * 18);
      const v = hash(j, sd, 204) < 0.55 ? 5 + Math.floor(hash(j, sd, 205) * 4) : Math.floor(hash(j, sd, 205) * 5);
      props.push({ z, kind: 'tree', X, v, sd });
    }
  }
  props.sort((a, b) => b.z - a.z);
  const minZ = { shelter: 9, lamp: 5, person: 5, tree: 6 };
  for (const p of props) {
    if (p.z < minZ[p.kind]) continue;
    if (p.kind === 'shelter') {
      const z0 = p.z, z1 = p.z + 7;
      // ION-style shelter: dark frame, see-through glass with a few glints, a lit ad panel, a bench
      const glint = (a, b) => Math.abs(((a * 0.8 + b) % 1.6) - 0.2) < 0.05;
      const glassSh = (u, v, du, dv, x, y) => {
        const frame = pcov(u - du / 2, u + du / 2, 1.3, 0, 0.08) + (v > 2.75 ? 1 : 0) + (v < PLAT_Y + 0.12 ? 1 : 0);
        if (frame > 0.5) return M[0];
        const ad = p.isRight ? u > p.X1 - 1.1 : u < p.X0 + 1.1;
        if (ad && v > PLAT_Y + 0.5 && v < 2.3) return v > 2.15 || v < PLAT_Y + 0.62 ? M[0] : sample(GL, 0.55 + 0.3 * (v - 0.8) / 1.5);
        if (v < PLAT_Y + 0.72 && v > PLAT_Y + 0.52) return B[2];                     // bench
        if (v > 2.5) return GL[4];                                                    // ceiling light
        if (glint(u, v) && du < 0.05) return GS[4];
        return (x + y) % 3 === 0 && du < 0.08 ? GS[2] : null;                         // faint tint
      };
      const sideSh = (u, v, du, dv, x, y) => {
        const frame = pcov(u - du / 2, u + du / 2, 1.75, 0, 0.08) + (v > 2.75 ? 1 : 0) + (v < PLAT_Y + 0.12 ? 1 : 0);
        if (frame > 0.5) return M[0];
        if (v > 2.5) return GL[3];
        if (glint(u * 0.5, v) && du < 0.3) return GS[4];
        return (x + y) % 2 === 0 ? mix(reflectSide(x, y, 0.4), GS[1], 0.4) : null;
      };
      const Xs = p.isRight ? p.X0 : p.X1;
      side(Xs, PLAT_Y, 2.9, z0, z1, sideSh, 0);
      front(p.X0, p.X1, PLAT_Y, 2.9, z0, glassSh, 0);
      front(p.X0 - 0.3, p.X1 + 0.3, 2.9, 3.15, z0 - 0.3, () => winter ? G[7] : S[5], 1);
    } else if (p.kind === 'lamp') {
      const s = f / p.z;
      if (s < 0.6) continue;
      front(p.X - 0.06, p.X + 0.06, PLAT_Y, 4.6, p.z, () => I[2], 0);
      front(p.X - 0.06 - (p.sxs > 0 ? 0.8 : -0.05), p.X + 0.06 + (p.sxs > 0 ? 0.05 : 0.8), 4.5, 4.62, p.z, () => I[2], 0);
      const lx = p.X - p.sxs * 0.7;
      lamps.push({ x: sx(lx, p.z), y: sy(4.45, p.z), s, z: p.z, X: lx });
    } else if (p.kind === 'person') {
      drawPerson(p);
    } else if (p.kind === 'tree') {
      const s = f / p.z;
      const b = Math.round(Math.log(s) / Math.log(1.08));
      const t = kit.treeData(p.v, b, p.sd, p.z);
      const bx = Math.round(sx(p.X, p.z)) - t.ox, by = Math.round(sy(0, p.z)) - t.oy;
      if (bx > W || bx + t.w < 0) continue;
      const d = t.data;
      for (let yy = 0; yy < t.h; yy++) for (let xx = 0; xx < t.w; xx++) {
        const k = (yy * t.w + xx) * 4;
        if (d[k + 3] < 128) continue;
        c[0] = d[k]; c[1] = d[k + 1]; c[2] = d[k + 2];
        putO(bx + xx, by + yy, c);
      }
    }
  }
  function drawPerson(p) {
    const s = f / p.z;
    if (s < 1.2) return;
    const coats = [pal.signal[0], GS[2], TR[2], GL[1], B[3], pal.signal[3]];
    const coat = coats[Math.floor(hash(p.seed, 0, 5) * coats.length)];
    const scarf = [GL[3], pal.signal[0], S[6], GS[3]][Math.floor(hash(p.seed, 3, 5) * 4)];
    const hat = [GL[3], pal.signal[0], S[6], TR[1], B[3]][Math.floor(hash(p.seed, 1, 5) * 5)];
    const hgt = 1.55 + hash(p.seed, 2, 5) * 0.3, y0 = PLAT_Y;
    const rimLeft = p.X > 0;                                   // the glow is toward the centre
    const hw = (t) => t < 0.3 ? 0.15 : t < 0.8 ? (winter ? 0.21 : 0.17) + 0.03 * Math.sin((t - 0.47) / 0.33 * Math.PI) : 0.2 - (t - 0.8) * 1.2;
    front(p.X - 0.3, p.X + 0.3, y0, y0 + hgt * 1.04, p.z, (u, v, du) => {
      const t = (v - y0) / hgt, dx = u - p.X, adx = Math.abs(dx);
      const head = Math.hypot(dx, (t - 0.9) * hgt) < 0.115;
      const pom = winter && Math.hypot(dx, (t - 1.0) * hgt) < 0.05;
      if (pom) return S[7];
      if (head) {
        if (t > 0.9) return winter ? hat : I[1];                     // toque, or just hair in summer
        return mix(B[4], S[6], 0.3);
      }
      if (t > 0.86) return null;
      // summer: a co-op suitcase beside one rider, a backpack on another
      if (!winter && p.seed % 3 === 0 && dx > 0.24 && dx < 0.52 && t < 0.33) return dx > 0.5 || t > 0.3 ? M[0] : GS[2];
      if (!winter && p.seed % 3 === 1 && (rimLeft ? dx > 0.12 : dx < -0.12) && adx < hw(t) + 0.1 && t > 0.5 && t < 0.78) return B[1];
      if (adx > hw(t) + du * 0.3) return null;
      if (t < 0.3) {                                             // legs: boots under a parka, or shorts
        if (adx < 0.035 && du < 0.05) return null;
        if (!winter) return t < 0.05 ? S[6] : t < 0.19 ? mix(B[4], S[6], 0.2) : TR[0];
        return t < 0.07 ? I[0] : I[1];
      }
      if (t > 0.79) return winter ? scarf : mix(B[4], S[6], 0.3);
      if (!winter && adx > hw(t) - 0.05 && t > 0.55 && t < 0.72) return mix(B[4], S[6], 0.2);   // bare arms
      const edge = rimLeft ? dx < -hw(t) + Math.max(du, 0.04) : dx > hw(t) - Math.max(du, 0.04);
      if (edge) return mix(coat, GL[3], 0.6);
      return mix(coat, I[1], (rimLeft ? dx > 0.05 : dx < -0.05) ? 0.4 : 0.05);
    }, 0);
  }
  for (const l of lamps) if (!l.red) glow(buf, l.x, l.y, clamp(l.s * 1.6, 3, 16), GL[3], 0.6);

  // ── quantize ──
  let colors = COLORS.get(pal);
  if (!colors) { colors = [...SK, ...S, ...B, ...GS, ...GL, ...M, ...I, ...G, ...P, ...TR, ...pal.signal]; COLORS.set(pal, colors); }
  const pixels = quantizeData(buf, pal, { colors, dither: 12 });

  // windows from the surviving window pixels: a plain rect when the opening is whole, else the
  // horizontal runs (x, y, len) of what is still visible around whatever covers it
  {
    const all = [...winMap.values()];
    const runs = all.map(() => []);
    for (let y = 0; y < H; y++) {
      let x = 0;
      while (x < W) {
        const id = winPix[y * W + x];
        if (id < 0) { x++; continue; }
        let e = x + 1;
        while (e < W && winPix[y * W + e] === id) e++;
        runs[id].push(x, y, e - x);
        x = e;
      }
    }
    for (let i = 0; i < all.length; i++) {
      const r = runs[i];
      if (!r.length) continue;
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0;
      for (let j = 0; j < r.length; j += 3) { x0 = Math.min(x0, r[j]); x1 = Math.max(x1, r[j] + r[j + 2] - 1); y0 = Math.min(y0, r[j + 1]); y1 = Math.max(y1, r[j + 1]); n += r[j + 2]; }
      const w = x1 - x0 + 1, h = y1 - y0 + 1;
      windows.push({ x: x0, y: y0, w, h, n, lit: all[i].lit, warm: all[i].warm, runs: n === w * h ? null : Int16Array.from(r) });
    }
  }
  void bayer; void RAIL; void PZ; void people; void sm;
  return { pixels, w: W, h: H, windows, lamps, glints, stringLights, skaters };
}
