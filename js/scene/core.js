// Waterillion scene core — the shared "paint in full colour, finish as pixel art" pipeline.
//
// Views paint into float RGB buffers (0–255 per channel, any value in between), using gradients,
// noise, lighting and glow freely. `quantize()` then snaps every pixel to the curated palette with
// ordered dithering, which is what makes the result read as hand-placed pixel art instead of a blur.
// Static layers are quantized once and cached as canvases; only what moves is redrawn per frame.
//
// One logical pixel is shown as PIXEL (2) CSS pixels. All drawing uses logical, integer coordinates.

export const PIXEL = 2;

// ── Palette ──────────────────────────────────────────────────────────────────────────────────────
// Golden-hour dusk. Warm sky against cool blue-violet shadows; amber windows; teal as the accent.
// Every colour that reaches the screen comes from here (per season). Ramps are ordered dark → light.
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const ramp = (...list) => list.map(hex);

const SHARED = {
  ink:    ramp('#0e0b18', '#17121f', '#221a30', '#2e2540'),
  sky:    ramp('#141433', '#1e1e4a', '#2b2862', '#42327a', '#643c8a', '#8f458c', '#bd527d', '#e2666b', '#f6875c', '#ffab5a', '#ffcf78', '#ffedaa', '#fffbe0'),
  cloud:  ramp('#4a3470', '#7a4484', '#b4557f', '#ee7b62', '#ffa860', '#ffd28a'),
  stone:  ramp('#1c1830', '#2c2644', '#40395c', '#5a5278', '#7a7196', '#a198b6', '#c9c0d6', '#ebe2ea'),
  brick:  ramp('#3a1c2e', '#5c2836', '#84383c', '#ad5040', '#d1744c'),
  glass:  ramp('#132a3c', '#1d4b5c', '#2a7a86', '#4fb3b0', '#9be3d3'),
  glow:   ramp('#c2562f', '#ff8a3d', '#ffb238', '#ffd54f', '#fff1a8', '#fffbe0'),
  metal:  ramp('#33365a', '#5c6185', '#8f95b5', '#c4c9e2', '#eef1ff'),
  tram:   ramp('#1c2140', '#1c3f8f', '#2a62c9', '#7fa8ee', '#c5c8dc', '#f4f4fa'),
  goose:  ramp('#15110f', '#2b241f', '#6b5a48', '#a58f73', '#ece3d0'),
  signal: ramp('#d93a4a', '#3ad98a', '#5fd4e8', '#b79bff'),
};
const WINTER = {
  ground: ramp('#272b63', '#3a408c', '#535bb0', '#757fd0', '#9da6e6', '#c6caf3', '#f1d9dc', '#ffe9cf', '#fff8ea'), // snow: blue shadow → peach light
  plant:  ramp('#141226', '#211c38', '#342a4c', '#4b3b5e', '#6a5474'),                                           // bare wood and dark spruce
  water:  ramp('#1a2350', '#2a3f7c', '#3f68a6', '#6fa3c8', '#b7dcdc', '#f3e6d0'),                                  // ice
};
const SUMMER = {
  ground: ramp('#12262c', '#1a3a36', '#245240', '#35744a', '#55994f', '#8dbf58', '#c9dc74', '#f3e592', '#fff6c4'), // grass: teal shadow → sunlit
  plant:  ramp('#0f1f26', '#16332f', '#1f4a3a', '#2f6e48', '#4e9a51', '#8cc65a'),
  water:  ramp('#132a4a', '#1d4b6c', '#2a7a8c', '#4fb3b0', '#ffab5a', '#ffe0a0'),
};

/** `palette('winter' | 'summer')` → { name: [[r,g,b], …] ramps, all: flat list of every colour }. */
export function palette(season = 'winter') {
  const p = { ...SHARED, ...(season === 'summer' ? SUMMER : WINTER) };
  const seen = new Set();
  p.all = [];
  for (const key of Object.keys(p)) {
    if (key === 'all') continue;
    for (const c of p[key]) { const k = c.join(); if (!seen.has(k)) { seen.add(k); p.all.push(c); } }
  }
  return p;
}
export const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
export const pack = (c) => (255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0];   // → Uint32 for ImageData (little-endian RGBA)
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Sample a ramp at t ∈ [0,1] with smooth interpolation (for painting into float buffers). */
export function sample(rampColors, t) {
  const x = Math.max(0, Math.min(1, t)) * (rampColors.length - 1);
  const i = Math.min(rampColors.length - 2, Math.floor(x));
  return mix(rampColors[i], rampColors[i + 1], x - i);
}

// ── Deterministic noise (never Math.random for anything that must look the same every frame) ─────
export function hash(x, y = 0, seed = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const smooth = (t) => t * t * (3 - 2 * t);
export function vnoise(x, y, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi);
  const a = hash(xi, yi, seed), b = hash(xi + 1, yi, seed), c = hash(xi, yi + 1, seed), d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, octaves = 4, seed = 0) {
  let sum = 0, amp = 0.5, norm = 0;
  for (let i = 0; i < octaves; i++) { sum += amp * vnoise(x, y, seed + i * 17); norm += amp; x *= 2.03; y *= 2.03; amp *= 0.5; }
  return sum / norm;
}
export function rng(seed = 1) {   // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ── Float paint buffers ──────────────────────────────────────────────────────────────────────────
/** A w×h float image: `rgb` (3 floats per pixel, 0–255) and `a` (coverage 0–1, for cut-out layers). */
export function createBuffer(w, h) {
  w = Math.max(1, w | 0); h = Math.max(1, h | 0);
  return { w, h, rgb: new Float32Array(w * h * 3), a: new Float32Array(w * h) };
}
/** Blend colour c over (x, y) with opacity `alpha`; `add` = additive light instead of cover. */
export function put(buf, x, y, c, alpha = 1, add = false) {
  x |= 0; y |= 0;
  if (x < 0 || y < 0 || x >= buf.w || y >= buf.h || alpha <= 0) return;
  const i = (y * buf.w + x) * 3, k = y * buf.w + x;
  if (add) { buf.rgb[i] += c[0] * alpha; buf.rgb[i + 1] += c[1] * alpha; buf.rgb[i + 2] += c[2] * alpha; if (buf.a[k] < alpha) buf.a[k] = Math.min(1, alpha); return; }
  const inv = 1 - alpha;
  buf.rgb[i] = buf.rgb[i] * inv + c[0] * alpha; buf.rgb[i + 1] = buf.rgb[i + 1] * inv + c[1] * alpha; buf.rgb[i + 2] = buf.rgb[i + 2] * inv + c[2] * alpha;
  buf.a[k] = buf.a[k] * inv + alpha;
}
export function rect(buf, x, y, w, h, c, alpha = 1) {
  for (let yy = Math.max(0, y | 0); yy < Math.min(buf.h, (y + h) | 0); yy++) for (let xx = Math.max(0, x | 0); xx < Math.min(buf.w, (x + w) | 0); xx++) put(buf, xx, yy, c, alpha);
}
/** Soft additive glow (window light, lamps, sun halo): radial falloff, baked before quantizing. */
export function glow(buf, cx, cy, radius, c, strength = 1) {
  const r2 = radius * radius;
  for (let y = Math.max(0, Math.floor(cy - radius)); y <= Math.min(buf.h - 1, Math.ceil(cy + radius)); y++) {
    for (let x = Math.max(0, Math.floor(cx - radius)); x <= Math.min(buf.w - 1, Math.ceil(cx + radius)); x++) {
      const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d2 < r2) { const f = 1 - d2 / r2; put(buf, x, y, c, strength * f * f, true); }
    }
  }
}

// ── Quantize: float buffer → palette pixels with ordered dithering ───────────────────────────────
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
const lutCache = new WeakMap();
function lutFor(colors) {       // 32³ lookup: nearest palette index for a 5-bit-per-channel colour
  let lut = lutCache.get(colors);
  if (lut) return lut;
  lut = new Uint8Array(32768);
  for (let r = 0; r < 32; r++) for (let g = 0; g < 32; g++) for (let b = 0; b < 32; b++) {
    const R = r * 8 + 4, G = g * 8 + 4, B = b * 8 + 4;
    let best = 0, bestD = Infinity;
    for (let i = 0; i < colors.length; i++) {
      const c = colors[i], dr = R - c[0], dg = G - c[1], db = B - c[2];
      const d = dr * dr * 0.30 + dg * dg * 0.59 + db * db * 0.11 + (dr - dg) * (dr - dg) * 0.12 + (dg - db) * (dg - db) * 0.12;  // luma-weighted, hue-aware
      if (d < bestD) { bestD = d; best = i; }
    }
    lut[(r << 10) | (g << 5) | b] = best;
  }
  lutCache.set(colors, lut);
  return lut;
}
/**
 * Snap a float buffer to `colors` (default: every palette colour) and return a canvas.
 * `dither` is the ordered-dither spread in 0–255 units (≈ 22 gives classic pixel-art banding;
 * 0 = hard posterise). Pixels with coverage `a` < 0.5 become transparent (cut-out layers).
 */
export function quantize(buf, pal, { colors = pal.all, dither = 22, opaque = false } = {}) {
  const lut = lutFor(colors);
  const packed = colors.map(pack);
  const canvas = makeCanvas(buf.w, buf.h);
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(buf.w, buf.h);
  const out = new Uint32Array(img.data.buffer);
  const { rgb, a, w, h } = buf;
  for (let y = 0, k = 0; y < h; y++) {
    for (let x = 0; x < w; x++, k++) {
      if (!opaque && a[k] < 0.5) { out[k] = 0; continue; }
      const d = BAYER[((y & 3) << 2) | (x & 3)] * dither, i = k * 3;
      const r = Math.max(0, Math.min(255, rgb[i] + d)) >> 3, g = Math.max(0, Math.min(255, rgb[i + 1] + d)) >> 3, b = Math.max(0, Math.min(255, rgb[i + 2] + d)) >> 3;
      out[k] = packed[lut[(r << 10) | (g << 5) | b]];
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}
export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0);
  return c;
}
/** Bayer threshold at (x, y) in [-0.5, 0.5): for hand-dithering sprites drawn straight in palette colours. */
export const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];

// ── Additions (ride view) ────────────────────────────────────────────────────────────────────────
/**
 * DOM-free `quantize`: same palette snapping and ordered dithering, but returns the packed pixels
 * (Uint32Array, little-endian RGBA, 0 = transparent) instead of a canvas — usable inside a Worker.
 */
export function quantizeData(buf, pal, { colors = pal.all, dither = 22, opaque = false } = {}) {
  const lut = lutFor(colors);
  const packed = colors.map(pack);
  const { rgb, a, w, h } = buf;
  const out = new Uint32Array(w * h);
  for (let y = 0, k = 0; y < h; y++) {
    for (let x = 0; x < w; x++, k++) {
      if (!opaque && a[k] < 0.5) continue;
      const d = BAYER[((y & 3) << 2) | (x & 3)] * dither, i = k * 3;
      const r = Math.max(0, Math.min(255, rgb[i] + d)) >> 3, g = Math.max(0, Math.min(255, rgb[i + 1] + d)) >> 3, b = Math.max(0, Math.min(255, rgb[i + 2] + d)) >> 3;
      out[k] = packed[lut[(r << 10) | (g << 5) | b]];
    }
  }
  return out;
}
/** Packed pixels (from quantizeData) → canvas. */
export function pixelsToCanvas(px, w, h) {
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  new Uint32Array(img.data.buffer).set(px);
  ctx.putImageData(img, 0, 0);
  return canvas;
}
