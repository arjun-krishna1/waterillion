// Ride view — sprites: trackside trees painted per scale bucket (crisp at every size), lamp halos and
// snow pools, hand-pixelled geese, and the tiny station-sign font.
import { createBuffer, put, sample, hash, rng, quantizeData, pixelsToCanvas, makeCanvas, bayer } from './core.js';
const RING = Array.from({ length: 32 }, () => [0, 0, 0]);
let ri = 0;
function mix(a, b, t) { const o = RING[ri = (ri + 1) & 31]; o[0] = a[0] + (b[0] - a[0]) * t; o[1] = a[1] + (b[1] - a[1]) * t; o[2] = a[2] + (b[2] - a[2]) * t; return o; }
import { clamp } from './ride-util.js';

export const BUCKET = 1.1;
export const MAX_TREE_S = 18;
export const bucketOf = (s) => Math.round(Math.log(s) / Math.log(BUCKET));
export const scaleOf = (b) => Math.pow(BUCKET, b);

// ── tree structures (world metres; y up) ──
function bareTree(seed) {
  const r = rng(seed * 977 + 13);
  const segs = [];
  const H = 7 + r() * 5;
  const lean = (r() - 0.5) * 0.15;
  function grow(x, y, ang, len, w, depth) {
    const x1 = x + Math.sin(ang) * len, y1 = y + Math.cos(ang) * len;
    segs.push({ x0: x, y0: y, x1, y1, w0: w, w1: w * 0.72, d: depth });
    if (depth >= 6 || len < 0.25) return;
    const n = depth < 2 ? 2 + (r() < 0.5 ? 1 : 0) : 2;
    for (let i = 0; i < n; i++) {
      const spread = 0.35 + r() * 0.45;
      const a = ang + (i === 0 ? -spread : i === 1 ? spread : (r() - 0.5) * 0.3) + (r() - 0.5) * 0.2;
      grow(x1, y1, a * 0.92, len * (0.62 + r() * 0.18), w * 0.66, depth + 1);
    }
  }
  const trunk = H * 0.32;
  segs.push({ x0: 0, y0: 0, x1: lean * trunk, y1: trunk, w0: 0.42, w1: 0.34, d: 0 });
  grow(lean * trunk, trunk, lean, H * 0.3, 0.3, 1);
  return { segs, H, kind: 'bare' };
}
function spruce(seed) {
  const r = rng(seed * 733 + 5);
  const H = 6 + r() * 7;
  const tiers = [];
  const n = 6 + Math.floor(r() * 6);
  const lean = (r() - 0.5) * 0.5, slim = 0.26 + r() * 0.12;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const y = H * (0.12 + 0.86 * t) + (r() - 0.5) * H * 0.04;
    const w = (1 - t) * H * slim + 0.25;
    // each tree its own silhouette: a lean, ragged tier widths, the odd gap where a bough is missing
    tiers.push({ y, w: w * (0.7 + r() * 0.5) * (r() < 0.12 ? 0.55 : 1), droop: 0.25 + r() * 0.35, off: (r() - 0.5) * 0.3 + lean * t * H * 0.12 });
  }
  return { tiers, H, kind: 'spruce' };
}

export function createSpriteKit(pal, winter, hazeCol) {
  const P = pal.plant, G = pal.ground, GL = pal.glow, I = pal.ink, SK = pal.sky;
  const trees = [];
  for (let i = 0; i < 5; i++) trees.push(bareTree(i + 1));
  for (let i = 0; i < 4; i++) trees.push(spruce(i + 11));
  const cache = new Map();
  const treeColors = [...P, ...G, ...I, ...GL.slice(1, 5), ...SK.slice(3, 10)];

  /** Tree sprite at bucket b, rim on the `side` facing the glow (side = +1 tree right of centre). */
  const cvCache = new Map();
  let budget = 0;
  /** Per-frame painting budget (ms) for new tree sprites on the main thread. */
  let painted = 0;
  function frameBudget(ms) { budget = performance.now() + ms; painted = 0; }
  /** Tree canvas for bucket b, or (out of budget) the nearest cached bucket with a scale factor. */
  function treeNear(variant, b, side, z) {
    const key = variant + ':' + b + ':' + side;
    let c = cvCache.get(key);
    if (c) return { spr: c, k: 1 };
    // at most one new sprite per frame, within the budget; otherwise scale the nearest cached one
    if (painted === 0 && performance.now() < budget) { painted++; return { spr: tree(variant, b, side, z), k: 1 }; }
    for (let d = 1; d < 8; d++) for (const bb of [b - d, b + d]) {
      const cc = cvCache.get(variant + ':' + bb + ':' + side);
      if (cc) return { spr: cc, k: Math.pow(BUCKET, b - bb) };
    }
    return null;
  }
  function tree(variant, b, side, z) {
    const key = variant + ':' + b + ':' + side;
    let c = cvCache.get(key);
    if (c) return c;
    const r = treeRaw(variant, b, side, z);
    c = { cv: pixelsToCanvas(r.px, r.w, r.h), ox: r.ox, oy: r.oy };
    cvCache.set(key, c);
    if (cvCache.size > 1500) cvCache.delete(cvCache.keys().next().value);
    return c;
  }
  function treeRaw(variant, b, side, z) {
    const key = variant + ':' + b + ':' + side;
    let spr = cache.get(key);
    if (spr) return spr;
    const s = scaleOf(b);
    const T = trees[variant];
    const wM = T.kind === 'bare' ? T.H * (winter ? 0.9 : 1.25) : T.H * 0.75;
    const w = Math.max(3, Math.ceil(wM * s) + 4), h = Math.max(3, Math.ceil(T.H * s * (winter ? 1.05 : 1.18)) + 3);
    const buf = createBuffer(w, h);
    const ox = w / 2, oy = h - 1;
    const occ = new Float32Array(w * h);
    let spruceKind = null;
    let leafy = null;
    if (T.kind === 'bare' && !winter) {
      // summer crowns: clumps of leaves around the outer twigs
      leafy = new Uint8Array(w * h);
      for (const sg of T.segs) {
        if (sg.d < 3) continue;
        const X = ox + sg.x1 * s, Y = oy - sg.y1 * s;
        const rad = Math.max(0.8, (0.55 + 0.35 * hash(Math.round(sg.x1 * 10), Math.round(sg.y1 * 10), 4)) * s);
        for (let yy = Math.floor(Y - rad); yy <= Math.ceil(Y + rad); yy++) for (let xx = Math.floor(X - rad); xx <= Math.ceil(X + rad); xx++) {
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const dd = ((xx + 0.5 - X) ** 2 + (yy + 0.5 - Y) ** 2) / (rad * rad);
          if (dd > 1 || (dd > 0.6 && hash(xx, yy, 77) < 0.5)) continue;
          occ[yy * w + xx] = 2;
          leafy[yy * w + xx] = 1 + (yy < Y - rad * 0.3 ? 1 : 0);
        }
      }
    }
    if (T.kind === 'bare') {
      for (const sg of T.segs) {
        const len = Math.hypot(sg.x1 - sg.x0, sg.y1 - sg.y0) * s;
        const n = Math.max(2, Math.ceil(len * 1.2));
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          const X = ox + (sg.x0 + (sg.x1 - sg.x0) * t) * s, Y = oy - (sg.y0 + (sg.y1 - sg.y0) * t) * s;
          const rad = (sg.w0 + (sg.w1 - sg.w0) * t) * s / 2;
          if (rad < 0.5) {
            // sub-pixel twig: deposit coverage (lacy crowns emerge from many twigs)
            const xi = Math.floor(X), yi = Math.floor(Y);
            if (xi >= 0 && yi >= 0 && xi < w && yi < h) occ[yi * w + xi] += rad * 2 * (1 / Math.max(1, len / n)) * 0.9 + 0.12;
          } else {
            for (let yy = Math.floor(Y - rad); yy <= Math.ceil(Y + rad); yy++) for (let xx = Math.floor(X - rad); xx <= Math.ceil(X + rad); xx++) {
              if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
              if ((xx + 0.5 - X) ** 2 + (yy + 0.5 - Y) ** 2 <= rad * rad + 0.25) occ[yy * w + xx] = 2;
            }
          }
        }
      }
    } else {
      // tiers bottom → top; each tier is a drooping skirt: snow on its upper surface, needles below,
      // darkest at the hem where the next tier down is shadowed
      const kindA = new Uint8Array(w * h);           // 1..3 needle shade, 4 snow
      const nT = T.tiers.length;
      for (let ti = 0; ti < nT; ti++) {
        const tr = T.tiers[ti];
        const yc = oy - tr.y * s, half = tr.w * s;
        const gap = (ti + 1 < nT ? T.tiers[ti + 1].y - tr.y : T.H * 0.1) * s;
        const thickC = Math.max(1.5, gap * 1.45);
        for (let xx = Math.floor(ox - half - 1); xx <= Math.ceil(ox + half + 1); xx++) {
          const u = (xx + 0.5 - ox - tr.off * s) / Math.max(0.5, half);
          if (Math.abs(u) > 1) continue;
          const au = Math.abs(u);
          const xr = (xx - ox) / Math.max(1, s * (0.3 + 0.15 * hash(ti, 1, 9)));               // needle clumps ~0.35 m wide
          const clump = Math.abs(((xr % 1) + 1) % 1 - 0.5) * 2;      // 0 at clump centres → 1 between
          const yTop = yc + Math.pow(au, 1.5) * tr.droop * s * 1.1 + (hash(Math.floor(xr), ti, 5) - 0.5) * Math.min(1.5, s * 0.1);
          const thick = thickC * (0.55 + 0.45 * (1 - au)) * (1 - 0.12 * clump) + (hash(Math.floor(xr), ti, 6) - 0.4) * Math.min(1.5, s * 0.1);
          const snowT = winter ? Math.max(1, thick * (0.26 + 0.14 * Math.sin(xr * 1.3 + ti * 2.1) + 0.05 * (1 - clump) + 0.08 * (hash(Math.floor(xr), ti, 8) - 0.5))) : 0;
          for (let yy = Math.floor(yTop); yy <= Math.ceil(yTop + thick); yy++) {
            if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
            const d = (yy - yTop) / Math.max(1, thick);
            const k = yy * w + xx;
            occ[k] = 2;
            kindA[k] = (yy - yTop) < snowT && au < 0.97 ? 4 : d > 0.72 ? 1 : d > 0.4 ? 2 : 3;
          }
        }
      }
      // trunk stub
      for (let yy = Math.floor(oy - T.H * s * 0.12); yy <= oy; yy++) for (let xx = Math.floor(ox - 0.15 * s); xx <= Math.ceil(ox + 0.15 * s); xx++) if (xx >= 0 && xx < w && yy >= 0 && !occ[yy * w + xx]) { occ[yy * w + xx] = 2; kindA[yy * w + xx] = 1; }
      spruceKind = kindA;
    }
    // shade: dark cool silhouette, warm rim toward the glow, snow on upward-facing edges
    const hz0 = Math.min(1, Math.max(0, (z - 45) / 110));
    const haze = 0.12 * (1 - Math.exp(-z / 80)) + 0.82 * hz0 * hz0;
    const hc = hazeCol(side);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = occ[y * w + x];
      if (o <= 0) continue;
      const solid = o >= 2;
      if (!solid && o < 0.5 + bayer(x, y) * 0.9) continue;
      const up = y > 0 ? occ[(y - 1) * w + x] : 0;
      const gx = x - side, glowSide = gx >= 0 && gx < w ? occ[y * w + gx] : 0;
      let col;
      if (spruceKind) {
        const kd = spruceKind[y * w + x];
        if (kd === 4) col = glowSide < 1 ? G[7] : (hash(x, y, 32) < 0.6 ? G[6] : G[5]);
        else col = kd === 1 ? P[0] : kd === 2 ? mix(P[0], P[1], 0.6) : mix(P[1], P[2], 0.5 + 0.3 * hash(x, y, 9));
        if (kd !== 4 && glowSide < 1) col = mix(col, GL[1], 0.5);
      } else if (leafy && leafy[y * w + x]) {
        const lf = leafy[y * w + x];
        col = lf === 2 ? mix(P[3], P[4], hash(x, y, 8)) : mix(P[1], P[2], 0.3 + 0.5 * hash(x, y, 8));
        if (glowSide < 1 || up < 1) col = mix(col, GL[3], 0.45);
      } else {
        col = solid ? mix(P[1], P[2], 0.3) : mix(P[2], P[3], 0.5);
        if (glowSide < 1 && solid) col = mix(col, GL[2], 0.55);
        if (winter && solid && up < 1 && hash(x, y, 31) < 0.55) col = glowSide < 1 ? G[7] : (hash(x, y, 32) < 0.5 ? G[5] : G[6]);
      }
      put(buf, x, y, mix(col, hc, haze), 1);
    }
    const px = quantizeData(buf, pal, { colors: treeColors, dither: 10 });
    spr = { px, w, h, ox: Math.round(ox), oy };
    cache.set(key, spr);
    if (cache.size > 1500) cache.delete(cache.keys().next().value);
    return spr;
  }

  /** Dithered warm halo (lamps) — radius r px. */
  const haloCache = new Map();
  function halo(r) {
    r = Math.max(2, Math.round(r));
    let h = haloCache.get(r);
    if (h) return h;
    const n = r * 2 + 1;
    const cv = makeCanvas(n, n), ctx = cv.getContext('2d');
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const d = Math.hypot(x - r, y - r) / r;
      if (d > 1) continue;
      const k = Math.pow(1 - d, 2.4);
      if (k < 0.05 + (bayer(x, y) + 0.5) * 0.5) continue;
      const c = k > 0.55 ? GL[5] : k > 0.3 ? GL[4] : GL[3];
      ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; ctx.fillRect(x, y, 1, 1);
    }
    h = { cv, r };
    haloCache.set(r, h);
    return h;
  }
  /** Warm pool of light on the snow: ellipse rx × ry, dithered. */
  const poolCache = new Map();
  function pool(rx, ry) {
    rx = Math.max(2, Math.round(rx)); ry = Math.max(1, Math.round(ry));
    const key = rx + 'x' + ry;
    let p = poolCache.get(key);
    if (p) return p;
    const cv = makeCanvas(rx * 2 + 1, ry * 2 + 1), ctx = cv.getContext('2d');
    for (let y = 0; y <= ry * 2; y++) for (let x = 0; x <= rx * 2; x++) {
      const d = Math.hypot((x - rx) / rx, (y - ry) / ry);
      if (d > 1) continue;
      const k = 1 - d;
      if (k < 0.15 + (bayer(x, y) + 0.5) * 0.45) continue;
      const c = winter ? (k > 0.55 ? G[8] : G[7]) : (k > 0.55 ? pal.ground[7] : pal.ground[6]);
      ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; ctx.fillRect(x, y, 1, 1);
    }
    p = { cv, rx, ry };
    poolCache.set(key, p);
    return p;
  }

  function treeData(variant, b, side, z) {
    const r = treeRaw(variant, b, side, z);
    return { data: new Uint8ClampedArray(r.px.buffer), w: r.w, h: r.h, ox: r.ox, oy: r.oy };
  }
  return { tree, treeNear, frameBudget, treeData, halo, pool, nTrees: trees.length, isSpruce: (v) => trees[v].kind === 'spruce', treeH: (v) => trees[v].H };
}

// ── pixel sprites from strings ──
export function spriteFrom(rows, map, outline) {
  if (outline) {
    // 1 px dark outline around the silhouette (except underneath, where it sits)
    const h0 = rows.length, w0 = rows[0].length;
    const grid = rows.map((r) => '.' + r + '.');
    grid.unshift('.'.repeat(w0 + 2));
    const solid = (x, y) => y >= 0 && y < grid.length && x >= 0 && x < w0 + 2 && grid[y][x] !== '.' && grid[y][x] !== 'O';
    rows = grid.map((r, y) => r.split('').map((ch, x) => ch !== '.' ? ch : (solid(x - 1, y) || solid(x + 1, y) || solid(x, y + 1)) && y < h0 ? 'O' : '.').join(''));
    map = { ...map, O: outline };
  }
  const h = rows.length, w = rows[0].length;
  const cv = makeCanvas(w, h), ctx = cv.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = map[rows[y][x]];
    if (!c) continue;
    ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; ctx.fillRect(x, y, 1, 1);
  }
  return { cv, w, h };
}
export function flipX(spr) {
  const cv = makeCanvas(spr.w, spr.h), ctx = cv.getContext('2d');
  ctx.translate(spr.w, 0); ctx.scale(-1, 1); ctx.drawImage(spr.cv, 0, 0);
  return { cv, w: spr.w, h: spr.h };
}

export function gooseSprites(pal) {
  const g = pal.goose, GL = pal.glow;
  const map = { k: g[0], K: g[1], d: g[2], b: g[3], c: g[4], w: [250, 248, 240], o: GL[0], r: GL[3], R: pal.cloud[4] };
  // plush goose on the dash, facing left (toward the centre), chubby, warm rim on its back
  const plush = [
    '.....kkk.........',
    '....kkkkr........',
    '..kkkkwwk........',
    '.kk..kwwk........',
    '......wwk........',
    '.......kk........',
    '.......kk........',
    '.......kkr.......',
    '.......kkKrrrr...',
    '......ckkbbbbbrr.',
    '.....cccbbbbbbbkr',
    '....ccccbdbbdbbkk',
    '....cccccbddbbkk.',
    '.....cccccbbbkk..',
    '......ccccccc....',
  ];
  const plushSlump = [
    '.................',
    '.................',
    '.................',
    '.................',
    '.................',
    '.................',
    '........kkk......',
    '.......kkkkr.....',
    '.....kkkwwkKrrr..',
    '....kk.ckwwbbbbrr',
    '.....cccbwbbbbbkr',
    '....ccccbdbbdbbkk',
    '....cccccbddbbkk.',
    '.....cccccbbbkk..',
    '......ccccccc....',
  ];
  const fly0 = [
    '....dd...',
    '.....dd..',
    'kkwkbbbbd',
    '.........',
  ];
  const fly1 = [
    '.........',
    'kkwkbbbbd',
    '.....dd..',
    '....dd...',
  ];
  // standing goose facing right (on a snowbank)
  const stand = [
    '....kk.',
    '....kkk',
    '...wk..',
    '....k..',
    '....k..',
    'dbbbbk.',
    'cbbdbb.',
    '.ccbb..',
    '..o.o..',
  ];
  const peck = [
    '.......',
    '.......',
    '.......',
    '.......',
    '.......',
    'dbbbbk.',
    'cbbdbbkk',
    '.ccbb.kw',
    '..o.o...',
  ].map((r) => r.slice(0, 8).padEnd(8, '.'));
  const standW = stand.map((r) => r.padEnd(8, '.'));
  return {
    plush: spriteFrom(plush, map, pal.ink[0]), plushSlump: spriteFrom(plushSlump, map, pal.ink[0]),
    fly: [spriteFrom(fly0, map), spriteFrom(fly1, map)],
    stand: spriteFrom(standW, map), peck: spriteFrom(peck, map),
  };
}

// ── tiny variable-width capitals (5 px tall) for the station sign ──
const GLYPHS = {
  A: ['.X.', 'X.X', 'XXX', 'X.X', 'X.X'],
  B: ['XX.', 'X.X', 'XX.', 'X.X', 'XX.'],
  C: ['.XX', 'X..', 'X..', 'X..', '.XX'],
  D: ['XX.', 'X.X', 'X.X', 'X.X', 'XX.'],
  G: ['.XX', 'X..', 'X.X', 'X.X', '.XX'],
  H: ['X.X', 'X.X', 'XXX', 'X.X', 'X.X'],
  K: ['X.X', 'XX.', 'X..', 'XX.', 'X.X'],
  M: ['X...X', 'XX.XX', 'X.X.X', 'X...X', 'X...X'],
  P: ['XX.', 'X.X', 'XX.', 'X..', 'X..'],
  Q: ['.X.', 'X.X', 'X.X', 'X.X', '.XX'],
  '-': ['..', '..', 'XX', '..', '..'],
  '.': ['.', '.', '.', '.', 'X'],
  E: ['XXX', 'X..', 'XX.', 'X..', 'XXX'],
  F: ['XXX', 'X..', 'XX.', 'X..', 'X..'],
  I: ['XXX', '.X.', '.X.', '.X.', 'XXX'],
  L: ['X..', 'X..', 'X..', 'X..', 'XXX'],
  N: ['X..X', 'XX.X', 'X.XX', 'X..X', 'X..X'],
  O: ['.X.', 'X.X', 'X.X', 'X.X', '.X.'],
  R: ['XX.', 'X.X', 'XX.', 'X.X', 'X.X'],
  S: ['.XX', 'X..', '.X.', '..X', 'XX.'],
  T: ['XXX', '.X.', '.X.', '.X.', '.X.'],
  U: ['X.X', 'X.X', 'X.X', 'X.X', 'XXX'],
  V: ['X.X', 'X.X', 'X.X', 'X.X', '.X.'],
  W: ['X...X', 'X...X', 'X.X.X', 'X.X.X', '.X.X.'],
  Y: ['X.X', 'X.X', '.X.', '.X.', '.X.'],
  ' ': ['..', '..', '..', '..', '..'],
};
export function textWidth(str, scale = 1) {
  let w = 0;
  for (const ch of str) w += ((GLYPHS[ch] || GLYPHS[' '])[0].length + 1) * scale;
  return w - scale;
}
export function drawText(ctx, str, x, y, color, scale = 1) {
  ctx.fillStyle = color;
  for (const ch of str) {
    const g = GLYPHS[ch] || GLYPHS[' '];
    for (let r = 0; r < 5; r++) for (let c = 0; c < g[r].length; c++) if (g[r][c] === 'X') ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
    x += (g[0].length + 1) * scale;
  }
}
void clamp; void sample; void hash;
