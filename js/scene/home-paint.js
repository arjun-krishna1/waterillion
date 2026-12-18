// Shared painting helpers for the home view (float-buffer side of the core.js pipeline).
import { createBuffer, put, makeCanvas, bayer, pack } from './core.js';

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const R = Math.round;
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const tint = (a, b) => [a[0] * b[0] / 255, a[1] * b[1] / 255, a[2] * b[2] / 255];

/** A running opaque composite (what is already "behind"), used to blend glows and sample reflections. */
export function createComp(w, h) { return createBuffer(w, h); }

/** New cut-out layer painted on top of the composite: starts with the composite's colours, coverage 0. */
export function layerOver(comp) {
  const b = createBuffer(comp.w, comp.h);
  b.rgb.set(comp.rgb);
  return b;
}
/** Fold a finished layer into the composite (coverage ≥ 0.5 wins, matching quantize's cut-out). */
export function commit(comp, buf) {
  const { rgb, a } = buf;
  for (let k = 0, n = a.length; k < n; k++) {
    if (a[k] >= 0.5) { const i = k * 3; comp.rgb[i] = rgb[i]; comp.rgb[i + 1] = rgb[i + 1]; comp.rgb[i + 2] = rgb[i + 2]; }
  }
}
export function getRGB(buf, x, y) {
  x = clamp(x | 0, 0, buf.w - 1); y = clamp(y | 0, 0, buf.h - 1);
  const i = (y * buf.w + x) * 3;
  return [buf.rgb[i], buf.rgb[i + 1], buf.rgb[i + 2]];
}
export function covered(buf, x, y) {
  if (x < 0 || y < 0 || x >= buf.w || y >= buf.h) return false;
  return buf.a[(y | 0) * buf.w + (x | 0)] >= 0.5;
}
export function line(buf, x0, y0, x1, y1, c, a = 1) {
  x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let n = 0; n < 4000; n++) {
    put(buf, x0, y0, c, a);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}
/** Fill a rectangle through a shader fn(x, y, u, v) → colour | null (u, v ∈ [0,1) local coords). */
export function shade(buf, x0, y0, w, h, fn, alpha = 1) {
  x0 = R(x0); y0 = R(y0); w = R(w); h = R(h);
  for (let y = Math.max(0, y0); y < Math.min(buf.h, y0 + h); y++) {
    for (let x = Math.max(0, x0); x < Math.min(buf.w, x0 + w); x++) {
      const c = fn(x, y, (x - x0) / w, (y - y0) / h, x - x0, y - y0);
      if (c) put(buf, x, y, c, alpha);
    }
  }
}
/** Elliptical additive glow. */
export function glowE(buf, cx, cy, rx, ry, c, strength = 1, pow = 2) {
  for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(buf.h - 1, Math.ceil(cy + ry)); y++) {
    for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(buf.w - 1, Math.ceil(cx + rx)); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy;
      if (d < 1) put(buf, x, y, c, strength * Math.pow(1 - d, pow), true);
    }
  }
}

/**
 * Hand-dithered sprite straight in palette colours: fn(x, y) → [colour, coverage 0..1] | null.
 * A pixel is drawn when coverage beats the Bayer threshold — soft things (halos, steam, beams).
 */
export function ditherCanvas(w, h, fn) {
  const cv = makeCanvas(w, h), ctx = cv.getContext('2d');
  const img = ctx.createImageData(cv.width, cv.height), out = new Uint32Array(img.data.buffer);
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
    const r = fn(x, y);
    if (r && r[1] > bayer(x, y) + 0.5) out[y * cv.width + x] = pack(r[0]);
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}
/** Pixel-map sprite: rows of chars, map char → colour (missing/space = transparent). */
export function spriteCanvas(rows, map, flip = false) {
  const h = rows.length, w = Math.max(...rows.map((r) => r.length));
  const cv = makeCanvas(w, h), ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h), out = new Uint32Array(img.data.buffer);
  rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const c = map[row[x]]; if (c) out[y * w + (flip ? w - 1 - x : x)] = pack(c); } });
  ctx.putImageData(img, 0, 0);
  return cv;
}

// Periodic value noise / fbm (tileable horizontally with period P cells) — for drifting cloud bands.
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
export function pfbm(x, y, P, oct = 4, s = 0) {
  let sum = 0, amp = 0.5, norm = 0, f = 1;
  for (let i = 0; i < oct; i++) { sum += amp * pvnoise(x * f, y * f, P * f, s + i * 31); norm += amp; f *= 2; amp *= 0.5; }
  return sum / norm;
}
