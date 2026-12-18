// Ride view — the ION stop the player has reached: after each progress change settles, that stop's
// platform drifts past on the right, with a blue ION name board facing the cab. Drawn per frame,
// procedurally in perspective, straight in palette colours (cheap: a few hundred fillRects).
import { hash, bayer } from './core.js';
import { STATIONS } from '../config.js';
import { textWidth, drawText } from './ride-sprites.js';
import { clamp } from './ride-util.js';
import { CAM_H } from './ride-ground.js';

export const STOP_PX0 = 1.95, STOP_PX1 = 5.35, STOP_LEN = 26, STOP_Y = 0.35;
/** The tram dwells with the name board this far ahead; boards are sized so their lettering fits at
 *  scale 1 here (text pixels don't scale with the lens, so this holds on every screen). */
export const DWELL_Z = 17.5;
const BOARD_X0 = 1.95, BOARD_Y0 = 2.05;
// Board-only short forms, used only when the full name can't fit beside the cab on a narrow screen.
const SHORT = { 'Waterloo Public Square': ['WATERLOO', 'PUBLIC SQ'], 'Laurier–Waterloo Park': ['LAURIER-', 'WATERLOO PK'],
  'Grand River Hospital': ['GRAND RIVER', 'HOSP'], 'Kitchener Market': ['KITCHENER', 'MKT'] };
const R = Math.round;

/** Name board text: one line if short, else split at the space/hyphen that balances the two lines. */
export function boardLines(name) {
  const s = name.toUpperCase().replace(/[–—]/g, '-').replace('UNIVERSITY OF WATERLOO', 'UNIVERSITY OF WATERLOO');
  if (s.length <= 9) return [s];
  let best = [s], bw = 1e9;
  for (let i = 1; i < s.length - 1; i++) {
    if (s[i] !== ' ' && s[i] !== '-') continue;
    const a = s[i] === '-' ? s.slice(0, i + 1) : s.slice(0, i), b = s.slice(i + 1).trim();
    const w = Math.max(textWidth(a), textWidth(b));
    if (w < bw) { bw = w; best = [a, b]; }
  }
  return best;
}
export const stopName = (idx) => (STATIONS[idx] ? STATIONS[idx].name : '');

/**
 * The name board for stop idx on this layout: its lines (short forms only if the full name would
 * run off a narrow screen at the dwell depth) and world size, sized from the text at scale 1.
 */
const geomCache = new Map();
export function boardGeom(L, idx) {
  const key = idx + ':' + L.W + ':' + L.f;
  let g = geomCache.get(key);
  if (g) return g;
  const name = stopName(idx);
  const room = L.W - Math.max(3, Math.round(L.W * 0.022)) - 4 - (L.cx + BOARD_X0 * L.f / DWELL_Z);   // A-pillar + margin
  let lines = boardLines(name);
  const tw0 = Math.max(...lines.map((l) => textWidth(l)));
  if (tw0 + 6 > room && SHORT[name]) lines = SHORT[name];
  const tw = Math.max(...lines.map((l) => textWidth(l)));
  const th = lines.length * 5 + (lines.length - 1) * 2;
  const two = lines.length > 1;
  const X1 = BOARD_X0 + Math.max(2.95, (tw + 6) * DWELL_Z / L.f);
  const Y1 = BOARD_Y0 + Math.max(two ? 1.15 : 0.75, (th + 5) * DWELL_Z / L.f);
  g = { lines, tw, th, X1, Y1 };
  if (geomCache.size > 64) geomCache.clear();
  geomCache.set(key, g);
  return g;
}

/**
 * Draw the platform whose near end is `zp` metres ahead. env = { L, sx, sy, cs, pal, winter,
 * drawLamp, drawPerson, halos }.
 */
export function drawStop(ctx, env, zp, idx, t) {
  const { L, sx, sy, cs, pal, winter } = env;
  const { W, vy, f, cx, dashTop } = L;
  const S = pal.stone, G = pal.ground, GL = pal.glow, I = pal.ink, M = pal.metal, TR = pal.tram, GS = pal.glass, B = pal.brick;
  const zn = Math.max(0.9, zp), zf = zp + STOP_LEN;
  if (zf < 1) return;
  // edge face toward the track (vertical plane X = PX0): column → depth
  {
    const xa = Math.max(0, Math.floor(sx(STOP_PX0, zf))), xb = Math.min(W - 1, Math.ceil(sx(STOP_PX0, zn)));
    for (let x = xa; x <= xb; x++) {
      const dx = x + 0.5 - cx;
      if (dx <= 0) continue;
      const z = STOP_PX0 * f / dx;
      if (z < zn || z > zf) continue;
      const y0 = R(sy(STOP_Y, z)), y1 = Math.min(dashTop, R(sy(0, z)));
      ctx.fillStyle = cs(S[1]); ctx.fillRect(x, y0, 1, Math.max(1, y1 - y0));
      if (y1 - y0 > 3) { ctx.fillStyle = cs(S[2]); ctx.fillRect(x, y0, 1, 1); }
    }
  }
  // top surface: swept concrete, the yellow tactile strip at the edge, snow along the back, warm pools
  const lampsZ = [zp + 5, zp + 18];
  {
    const ya = Math.max(vy + 1, Math.floor(sy(STOP_Y, zf))), yb = Math.min(dashTop, Math.ceil(sy(STOP_Y, zn)));
    for (let y = ya; y < yb; y++) {
      const z = (CAM_H - STOP_Y) * f / (y + 0.5 - vy);
      if (z < zn || z > zf) continue;
      const s = f / z;
      const x0 = R(sx(STOP_PX0, z)), x1 = Math.min(W, R(sx(STOP_PX1, z)));
      if (x0 >= W) continue;
      const dzRow = (CAM_H - STOP_Y) * f / Math.max(0.5, y - vy) - z;
      const joint = ((z - zp) % 1.8) < Math.max(0.12, dzRow);
      let pool = 0;
      for (const lz of lampsZ) pool = Math.max(pool, 1 - Math.abs(z - lz) / 4);
      const base = winter ? (pool > 0.3 ? G[7] : joint ? G[4] : G[5]) : (pool > 0.3 ? S[6] : joint ? S[3] : S[4]);
      ctx.fillStyle = cs(base); ctx.fillRect(x0, y, Math.max(1, x1 - x0), 1);
      // lip + tactile strip
      const xl = R(sx(STOP_PX0 + 0.12, z)), xt = R(sx(STOP_PX0 + 0.62, z));
      ctx.fillStyle = cs(S[6]); ctx.fillRect(x0, y, Math.max(1, xl - x0), 1);
      ctx.fillStyle = cs(pool > 0.2 ? GL[3] : GL[2]); ctx.fillRect(xl, y, Math.max(1, xt - xl), 1);
      if (s > 9 && (y & 1)) { ctx.fillStyle = cs(GL[1]); for (let x = xl + 1; x < xt; x += 2) ctx.fillRect(x, y, 1, 1); }
      // drifted snow along the back fence, sparkling
      if (winter) {
        const xd = R(sx(STOP_PX1 - 0.7 - 0.3 * Math.sin(z * 0.9), z));
        if (xd < x1) { ctx.fillStyle = cs(G[7]); ctx.fillRect(xd, y, x1 - xd, 1); if (hash(y, R(z * 3), 7) < 0.3) { ctx.fillStyle = cs(G[8]); ctx.fillRect(xd + 1, y, 1, 1); } }
      }
    }
  }
  // near end face
  if (zp > 1) {
    const x0 = R(sx(STOP_PX0, zp)), x1 = Math.min(W, R(sx(STOP_PX1, zp))), y0 = R(sy(STOP_Y, zp)), y1 = Math.min(dashTop, R(sy(0, zp)));
    if (x0 < W && y1 > y0) { ctx.fillStyle = cs(S[2]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.fillStyle = cs(winter ? G[7] : S[5]); ctx.fillRect(x0, y0, x1 - x0, 1); }
  }
  // far to near: shelter, lamps, riders, board
  const items = [];
  items.push({ z: zp + 11, k: 'shelter' });
  for (const lz of lampsZ) items.push({ z: lz, k: 'lamp' });
  const nP = 2 + Math.floor(hash(idx, 1, 9) * 3);
  for (let i = 0; i < nP; i++) items.push({ z: zp + 6 + hash(idx, i, 11) * 14, k: 'person', X: 2.9 + hash(idx, i, 12) * 1.7, seed: idx * 7 + i });
  items.push({ z: zp + 2.5, k: 'board' });
  items.sort((a, b) => b.z - a.z);
  for (const it of items) {
    if (it.z < 1.2) continue;
    if (it.k === 'lamp') { if (sx(5.0, it.z) < W + 4) env.drawLamp(ctx, 5.0, it.z, env.halos, STOP_Y); }
    else if (it.k === 'person') env.drawPerson(ctx, it.X, it.z, 0, it.seed, false, STOP_Y);
    else if (it.k === 'shelter') shelter(it.z);
    else board(it.z);
  }

  function shelter(z0) {
    const z1 = z0 + 5, X0 = 3.95, X1 = 5.25, Y0 = STOP_Y, Y1 = 2.75;
    if (sx(X0, z1) > W) return;
    // side face toward the track (X = X0): see-through glass, lit ceiling strip, frame posts
    const xa = Math.max(0, Math.floor(sx(X0, z1))), xb = Math.min(W - 1, Math.ceil(sx(X0, Math.max(1, z0))));
    for (let x = xa; x <= xb; x++) {
      const dx = x + 0.5 - cx; if (dx <= 0) continue;
      const z = X0 * f / dx; if (z < z0 || z > z1) continue;
      const yt = R(sy(Y1, z)), yb = R(sy(Y0, z));
      const post = ((z - z0) % 2.5) < 0.25 * z / f * 6;
      for (let y = yt; y < yb; y++) {
        const v = (yb - y) / Math.max(1, yb - yt);
        if (post || y === yt || y === yt + 1) { ctx.fillStyle = cs(y === yt && winter ? G[7] : M[0]); ctx.fillRect(x, y, 1, 1); continue; }
        if (v > 0.86) { ctx.fillStyle = cs(GL[4]); ctx.fillRect(x, y, 1, 1); continue; }
        if (bayer(x, y) + 0.5 < 0.28) { ctx.fillStyle = cs(GS[2]); ctx.fillRect(x, y, 1, 1); }
      }
    }
    // front face: frame, glass, ad panel, bench
    const x0 = R(sx(X0, z0)), x1 = R(sx(X1, z0)), y0 = R(sy(Y1, z0)), y1 = R(sy(Y0, z0));
    if (x0 >= W || x1 - x0 < 2) return;
    ctx.fillStyle = cs(M[0]); ctx.fillRect(x0, y0, x1 - x0, 2); ctx.fillRect(x0, y0, 1, y1 - y0); ctx.fillRect(x1 - 1, y0, 1, y1 - y0);
    if (winter) { ctx.fillStyle = cs(G[7]); ctx.fillRect(x0 - 1, y0 - 1, x1 - x0 + 2, 1); }
    ctx.fillStyle = cs(GL[4]); ctx.fillRect(x0 + 1, y0 + 2, x1 - x0 - 2, 1);
    const ah = R((y1 - y0) * 0.45), ax = R(x0 + (x1 - x0) * 0.55);
    ctx.fillStyle = cs(GL[3]); ctx.fillRect(ax, R(y0 + (y1 - y0) * 0.3), Math.max(1, x1 - 1 - ax), ah);          // lit ad panel
    ctx.fillStyle = cs(B[2]); ctx.fillRect(x0 + 1, R(sy(STOP_Y + 0.5, z0)), Math.max(1, ax - x0 - 1), Math.max(1, R(0.08 * f / z0)));
  }

  function board(zb) {
    const { lines, X1, Y1, tw, th } = boardGeom(L, idx);
    const X0 = BOARD_X0, Y0 = BOARD_Y0;
    let x0 = R(sx(X0, zb)), x1 = R(sx(X1, zb)), y0 = R(sy(Y1, zb));
    const y1 = R(sy(Y0, zb));
    // in the last stretch of the approach the board holds the size its lettering needs (a gentle
    // cheat of perspective, ≤ 1.4×) so the name reads early instead of garbling
    const needW = tw + 4, needH = th + 3;
    if (x1 - x0 < needW && x1 - x0 >= needW / 1.4) x1 = x0 + needW;
    if (y1 - y0 < needH && x1 - x0 >= needW) y0 = y1 - needH;
    const w = x1 - x0, h = y1 - y0;
    if (x0 >= W || w < 3) return;
    env.board = { x0, x1, y0: y0 - 1, y1, z: zb };
    // posts
    const pw = Math.max(1, R(0.1 * f / zb));
    ctx.fillStyle = cs(I[1]);
    for (const xp of [x0 + R(0.45 * f / zb), x1 - R(0.5 * f / zb)]) ctx.fillRect(xp, y1, pw, Math.max(1, R(sy(STOP_Y, zb)) - y1));
    ctx.fillStyle = cs(TR[1]); ctx.fillRect(x0, y0, w, h);
    if (h >= 4) { ctx.fillStyle = cs(TR[2]); ctx.fillRect(x0, y0, w, 1); ctx.fillStyle = cs(TR[0]); ctx.fillRect(x0, y1 - 1, w, 1); }
    if (winter && w > 6) { ctx.fillStyle = cs(G[7]); ctx.fillRect(x0 + 1, y0 - 1, w - 2, 1); }
    // the lettering: the biggest scale that fits; only a board too small for scale 1 shows a pale
    // suggestion of it (far away, early in the approach)
    const ink = cs(TR[5]);
    for (const sc of [3, 2, 1]) {
      const ths = th * sc;
      if (tw * sc + 4 <= w && ths + 3 <= h) {
        let yy = R(y0 + (h - ths) / 2);
        for (const l of lines) { drawText(ctx, l, R(x0 + (w - textWidth(l) * sc) / 2), yy, ink, sc); yy += 7 * sc; }
        return;
      }
    }
    if (w >= 8 && h >= 3) {
      ctx.fillStyle = cs(TR[3]);
      for (let k = 0; k < lines.length; k++) { const yy = R(y0 + h * (k + 1) / (lines.length + 1)); for (let x = x0 + 2; x < x1 - 2; x++) if (hash(x, k, 3) < 0.7) ctx.fillRect(x, yy, 1, 1); }
    }
  }
  void clamp; void TR;
}
