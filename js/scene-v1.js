// Waterillion — procedural pixel-art scene (no image files, no dependencies).
// Everything is drawn into a low-res Uint32 pixel buffer with integer coordinates, then blitted
// to the visible canvas at an integer scale with smoothing off.
//
//   const scene = createScene(canvas, { season: 'auto' });
//   scene.setView('home' | 'ride' | 'results'); scene.setProgress(p, { animate });
//   scene.celebrate(tier); scene.miss(); scene.setReducedMotion(b); scene.start(); scene.stop(); scene.resize();

// ───────────────────────────── utilities ─────────────────────────────
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
function C(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
}
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(x, y = 0, s = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const R = Math.round;

class Raster {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  clear() { this.d.fill(0); }
  px(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
  }
  get(x, y) { return (x >= 0 && y >= 0 && x < this.w && y < this.h) ? this.d[y * this.w + x] : 0; }
  rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    let x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(this.w, x + w), y1 = Math.min(this.h, y + h);
    if (x1 <= x0 || y1 <= y0) return;
    for (let j = y0; j < y1; j++) this.d.fill(c, j * this.w + x0, j * this.w + x1);
  }
  hline(x0, x1, y, c) { if (x1 < x0) [x0, x1] = [x1, x0]; this.rect(x0, y, x1 - x0 + 1, 1, c); }
  line(x0, y0, x1, y1, c) {
    x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, n = 0;
    for (;;) {
      this.px(x0, y0, c);
      if ((x0 === x1 && y0 === y1) || ++n > 4000) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  // Scanline polygon fill (even-odd), sampling pixel centres.
  poly(pts, c) {
    let ymin = Infinity, ymax = -Infinity;
    for (const p of pts) { if (p[1] < ymin) ymin = p[1]; if (p[1] > ymax) ymax = p[1]; }
    const y0 = Math.max(0, Math.ceil(ymin - 0.5)), y1 = Math.min(this.h - 1, Math.floor(ymax - 0.5));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.5;
      xs.length = 0;
      for (let i = 0, n = pts.length; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(this.w - 1, Math.floor(xs[k + 1] - 0.5));
        if (xb >= xa) this.d.fill(c, y * this.w + xa, y * this.w + xb + 1);
      }
    }
  }
  disc(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) this.px(cx + x, cy + y, c);
  }
  // copy non-transparent pixels of src (same size) onto this
  over(src) {
    const s = src.d, d = this.d;
    for (let i = 0, n = s.length; i < n; i++) { const v = s[i]; if (v) d[i] = v; }
  }
  sprite(spr, x, y, flip = false) {
    x = R(x); y = R(y);
    for (let j = 0; j < spr.h; j++) {
      const yy = y + j; if (yy < 0 || yy >= this.h) continue;
      for (let i = 0; i < spr.w; i++) {
        const v = spr.d[j * spr.w + (flip ? spr.w - 1 - i : i)];
        if (!v) continue;
        const xx = x + i; if (xx < 0 || xx >= this.w) continue;
        this.d[yy * this.w + xx] = v;
      }
    }
  }
}

// ───────────────────────────── palette ─────────────────────────────
// Dusk sky ramp, deep violet (top) → rose → amber → pale peach (horizon).
const SKY = ['#160d2c', '#1d1137', '#261543', '#311a50', '#3f1f5b', '#512565', '#672b6d', '#7f3272',
  '#993a74', '#b44574', '#cc5473', '#e06870', '#ef826b', '#f89e6b', '#ffbb78', '#ffd594'].map(C);
const BASE = {
  star: C('#fff1d6'), star2: C('#c8b4ff'),
  sun0: C('#fff3c8'), sun1: C('#ffdf9e'),
  cl0: C('#5a2a68'), cl1: C('#86386f'), cl2: C('#c25279'), cl3: C('#f07c78'), cl4: C('#ffb184'), cl5: C('#ffd9a6'),
  hz0: C('#4a2660'), hz1: C('#5c2f6c'), hz2: C('#713a76'), hzw: C('#c98488'), hzw2: C('#a96a83'),
  ink0: C('#120c1e'), ink1: C('#1b1429'), ink2: C('#261c38'), ink3: C('#352849'), ink4: C('#47375c'),
  con0: C('#4d3e63'), con1: C('#64527a'), con2: C('#7f6c92'), con3: C('#a28fac'), con4: C('#d6b4b4'),
  gl0: C('#28224c'), gl1: C('#3a3268'), gl2: C('#544684'), gl3: C('#7d5f9c'), gl4: C('#c27f9e'),
  w0: C('#fff0b0'), w1: C('#ffd07a'), w2: C('#f4a25c'), w3: C('#c06f4c'), wOff: C('#2a2040'),
  br0: C('#3e1d2c'), br1: C('#5f2c35'), br2: C('#86413d'), br3: C('#b8644c'),
  teal: C('#3db8ad'), teal0: C('#26777c'), pink: C('#ea6aa0'), pink0: C('#9a3d6c'),
  steam0: C('#e6cde0'), steam1: C('#b89ac0'),
  trW: C('#f3eef8'), trW1: C('#d3c9e3'), trW2: C('#9d90b8'), trBlue: C('#2f6ad8'), trBlue0: C('#1d3f8f'),
  trGlass: C('#221a36'), trLit: C('#ffd27e'), trLit1: C('#e99a5a'), head: C('#fffbe6'), tail: C('#ff4b5c'),
  gK: C('#120d16'), gB: C('#5e4838'), gB1: C('#7a634c'), gB0: C('#3a2c25'), gW: C('#efe6de'),
  rail: C('#d8cce8'), railHi: C('#f6f0ff'), railSh: C('#5e5079'), sleeper: C('#3c2c44'),
  dash0: C('#0d0915'), dash1: C('#191326'), dash2: C('#271e3a'), dash3: C('#3d3157'), dash4: C('#5a4a7a'),
  ledG: C('#62e39a'), ledA: C('#ffb347'), ledR: C('#ff5a6a'), ledB: C('#5fd4e8'),
  gold: C('#ffd54f'), gold1: C('#ffb52e'), spark: C('#fff8e0'), pinkSpark: C('#ffb3d0'),
  signBlue: C('#1f4fa8'), signBlue0: C('#163a7c'), white: C('#f8f4ff'),
  plum: C('#17121f'),
};
const WINTER = Object.assign({}, BASE, {
  winter: true,
  tr0: C('#150f24'), tr1: C('#1e1630'), tr2: C('#2b2042'), tr3: C('#3d2e55'),
  sn0: C('#fbf4ff'), sn1: C('#e2d8f4'), sn2: C('#c2b4e2'), sn3: C('#9b8bc6'), sn4: C('#6e5ea0'), sn5: C('#4a3d74'),
  snW: C('#ffe2cf'), snW2: C('#f2b9b7'),
  bal0: C('#3a2f4e'), bal1: C('#51446a'),
});
const SUMMER = Object.assign({}, BASE, {
  winter: false,
  tr0: C('#0f1a1c'), tr1: C('#15292a'), tr2: C('#1f3b36'), tr3: C('#2e5444'), tr4: C('#4f7448'), trHi: C('#a3a457'),
  sn0: C('#c9cf74'), sn1: C('#8ea45a'), sn2: C('#5f8448'), sn3: C('#3f633f'), sn4: C('#2a4836'), sn5: C('#1b3029'),
  snW: C('#e8c77a'), snW2: C('#b8a15e'),
  bal0: C('#3a2f42'), bal1: C('#574a5c'),
  wat0: C('#1d1838'), reed: C('#16231f'), cat: C('#4a2e24'),
});

// ───────────────────────────── sprites ─────────────────────────────
function spriteFrom(rows, map) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length));
  const s = new Raster(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < rows[y].length; x++) {
    const ch = rows[y][x];
    if (ch !== '.' && map[ch] !== undefined) s.d[y * w + x] = map[ch];
  }
  return s;
}
function makeSprites(P) {
  const m = { k: P.gK, b: P.gB, B: P.gB1, d: P.gB0, w: P.gW };
  const S = {};
  // flying goose heading left, 2 frames
  S.fly = [
    spriteFrom(['...dd...', '....dd..', 'kkwbbbd.', '..bbb...'], m),
    spriteFrom(['........', 'kkwbbbd.', '..bbbb..', '...dd...', '....d...'], m),
  ];
  // standing goose facing right, head up / pecking
  S.stand = [
    spriteFrom([
      '.....kk.',
      '.....kwk',
      '.....k..',
      '.....k..',
      '..BBBk..',
      '.bbbbbw.',
      'dbbbbbb.',
      '.ddbbd..',
      '...k.k..',
    ], m),
    spriteFrom([
      '........',
      '........',
      '........',
      '........',
      '..BBBB..',
      '.bbbbbkk',
      'dbbbbbbk',
      '.ddbbdwk',
      '...k.k..',
    ], m),
  ];
  // goose plush on the dashboard (chubby, facing right)
  S.plush = spriteFrom([
    '........kkk...',
    '.......kkkkk..',
    '.......kwwkkkk',
    '.......kwwk...',
    '........kk....',
    '........kk....',
    '...BBBBBkk....',
    '..BBbbbbBBw...',
    '.Bbbbbbbbbww..',
    'dbbBBBbbbbbw..',
    'dbbbbbbbbbbw..',
    '.dbbbbbbbbd...',
    '..dddddddd....',
  ], m);
  return S;
}

const FONT = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'], E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
  I: ['###', '.#.', '.#.', '.#.', '###'], L: ['#..', '#..', '#..', '#..', '###'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
  O: ['.#.', '#.#', '#.#', '#.#', '.#.'], R: ['##.', '#.#', '##.', '#.#', '#.#'], S: ['.##', '#..', '.#.', '..#', '##.'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'], U: ['#.#', '#.#', '#.#', '#.#', '###'], V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  W: ['#...#', '#...#', '#.#.#', '#.#.#', '.#.#.'], Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], ' ': ['.', '.', '.', '.', '.'],
};
const textWidth = s => [...s].reduce((a, ch) => a + (FONT[ch] || FONT[' '])[0].length + 1, -1);
function drawText(r, s, x, y, c) {
  for (const ch of s) {
    const g = FONT[ch] || FONT[' '];
    for (let j = 0; j < 5; j++) for (let i = 0; i < g[j].length; i++) if (g[j][i] === '#') r.px(x + i, y + j, c);
    x += g[0].length + 1;
  }
}

// ───────────────────────────── sky ─────────────────────────────
// Banded + Bayer-dithered gradient. horizon: y of the glow line. gx: x of glow centre.
function paintSky(r, horizon, gx, P, sunR) {
  const n = SKY.length - 1, W = r.w;
  const spread = Math.max(90, W * 0.55);
  for (let y = 0; y < r.h; y++) {
    const t = clamp(y / horizon, 0, 1.15);
    const base = Math.pow(Math.min(t, 1), 1.55) * (n - 2.2);
    for (let x = 0; x < W; x++) {
      const dx = (x - gx) / spread;
      const g = Math.max(0, 1 - dx * dx) * Math.pow(Math.min(t, 1), 4) * 2.4 + Math.max(0, t - 1) * 6;
      let v = clamp(base + g, 0, n);
      const i0 = Math.floor(v);
      let f = v - i0;
      f = clamp((f - 0.5) * 2.2 + 0.5, 0, 1); // bands with dithered seams
      const i = f > bayer(x, y) ? Math.min(n, i0 + 1) : i0;
      r.d[y * W + x] = SKY[i];
    }
  }
  if (sunR > 0) {
    const sy = horizon - 2, sx = gx;
    r.disc(sx, sy, sunR + 2, SKY[n]);
    r.disc(sx, sy, sunR, P.sun1);
    r.disc(sx - 1, sy - 1, sunR - 2, P.sun0);
    // horizontal cloud bands across the sun
    for (let k = 0; k < 3; k++) {
      const yy = sy - 2 + k * 3;
      for (let x = sx - sunR - 3; x <= sx + sunR + 3; x++) if (r.get(x, yy) === P.sun0 || r.get(x, yy) === P.sun1) r.px(x, yy, SKY[n - 1]);
    }
  }
}
function makeStars(W, H, seed) {
  const g = rng(seed), out = [];
  const n = Math.round(W * H / 1500);
  for (let i = 0; i < n; i++) {
    const y = Math.floor(Math.pow(g(), 1.6) * H * 0.34);
    out.push({ x: Math.floor(g() * W), y, big: g() < 0.12, ph: g() * 6.28, sp: 0.6 + g() * 1.8 });
  }
  return out;
}
function drawStars(r, stars, t, P) {
  for (const s of stars) {
    const tw = Math.sin(t * s.sp + s.ph);
    if (tw < -0.75) continue;
    const c = tw > 0.6 ? P.star : P.star2;
    r.px(s.x, s.y, c);
    if (s.big && tw > 0.3) { r.px(s.x - 1, s.y, P.star2); r.px(s.x + 1, s.y, P.star2); r.px(s.x, s.y - 1, P.star2); r.px(s.x, s.y + 1, P.star2); }
  }
}
// Cloud sprite: a flat-bottomed bank of bumps, lit from below by the sunset.
function makeCloud(seed, w, h, P, thin) {
  const g = rng(seed);
  const s = new Raster(w, h);
  const mask = new Uint8Array(w * h);
  const bumps = [];
  const nb = thin ? 3 : 6 + Math.floor(g() * 5);
  for (let k = 0; k < nb; k++) bumps.push({ c: w * (0.1 + 0.8 * (k + 0.2 + g() * 0.6) / nb), r: w * (thin ? 0.3 : 0.06 + g() * 0.08), a: (thin ? 0.7 : 0.3 + g() * 0.45) });
  // one dominant tower
  if (!thin) bumps.push({ c: w * (0.3 + g() * 0.3), r: w * 0.1, a: 1 });
  const bottomOff = new Array(w).fill(0).map((_, x) => Math.floor(hash(x >> 2, 1, seed) * 2));
  for (let x = 0; x < w; x++) {
    let top = 0;
    for (const b of bumps) { const d = (x + 0.5 - b.c) / b.r; if (Math.abs(d) < 1) top = Math.max(top, b.a * Math.sqrt(1 - d * d)); }
    // taper the ends
    const e = Math.min(x + 1, w - x) / (w * 0.12);
    const hh = Math.round(top * h * Math.min(1, e));
    const bot = h - 1 - bottomOff[x] - (e < 1 ? Math.round((1 - e) * 2) : 0);
    for (let y = bot - hh + 1; y <= bot; y++) if (y >= 0) mask[y * w + x] = 1;
  }
  const ramp = [P.cl5, P.cl4, P.cl3, P.cl3, P.cl2, P.cl2, P.cl1, P.cl1, P.cl1, P.cl0, P.cl0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!mask[y * w + x]) continue;
    let d = 0;
    while (y + d + 1 < h && mask[(y + d + 1) * w + x]) d++;
    const v = d * (thin ? 1.5 : 1) + (bayer(x, y) - 0.5) * 1.5 + (x / w - 0.5) * 1.2;
    let c = ramp[clamp(Math.floor(v), 0, ramp.length - 1)];
    const topEdge = y === 0 || !mask[(y - 1) * w + x];
    if (topEdge && d > 3) c = (x / w < 0.4) ? P.cl2 : P.cl1; // warm rim on the sun side
    s.d[y * w + x] = c;
  }
  return s;
}

// ───────────────────────────── facades ─────────────────────────────
// All facade painters take an integer rect and record lit/unlit windows in `wins` for animation.
function addWin(wins, x, y, w, h, lit, c) { if (wins) wins.push({ x, y, w, h, lit, c }); }
function litColor(hv, P) { return hv < 0.5 ? P.w1 : hv < 0.8 ? P.w2 : P.w0; }

function roofSnow(r, x, y, w, P) {
  if (!P.winter || w < 2) return;
  r.rect(x, y - 1, w, 1, P.sn1);
  for (let i = 0; i < w; i++) if (hash(x + i, y, 7) < 0.35) r.px(x + i, y - 2, P.sn2);
  r.px(x - 1, y, P.sn2); r.px(x + w, y, P.sn2);
}

// Dana Porter: pale concrete cube of 10 storeys of narrow vertical slits.
function facadeDP(r, x, y, w, h, P, wins, seed) {
  r.rect(x, y, w, h, P.con1);
  const storeys = 10;
  const sh = h / (storeys + 0.6);
  const top = y + Math.max(1, R(sh * 0.6));
  r.rect(x, y, w, top - y, P.con2); // roof parapet
  r.rect(x, y, w, 1, P.con4);
  if (w >= 6) { r.rect(x, y, 1, h, P.con2); r.rect(x + w - 1, y, 1, h, P.con0); }
  if (sh >= 2.5) {
    const cols = Math.max(3, Math.floor((w - 2) / 3));
    const pitch = (w - 2) / cols;
    for (let s = 0; s < storeys; s++) {
      const fy = top + R(s * sh);
      const fh = Math.max(1, R(sh) - 1);
      // horizontal floor slab line
      r.rect(x + 1, fy + fh, w - 2, 1, P.con2);
      for (let c = 0; c < cols; c++) {
        const wx = x + 1 + R(c * pitch + pitch / 2 - 0.5);
        const hv = hash(c, s, seed);
        const lit = hv < 0.36;
        const col = lit ? litColor(hv / 0.36, P) : P.wOff;
        r.rect(wx, fy, 1, fh, col);
        addWin(wins, wx, fy, 1, fh, lit, col);
      }
    }
  } else {
    for (let yy = top; yy < y + h; yy++) for (let xx = x + 1; xx < x + w - 1; xx++) {
      if ((xx - x) % 2 === 1) r.px(xx, yy, hash(xx, yy, seed) < 0.25 ? P.w2 : P.wOff);
    }
  }
}
// MC: heavy brutalist block with horizontal window bands.
function facadeMC(r, x, y, w, h, P, wins, seed) {
  r.rect(x, y, w, h, P.con0);
  const n = 6, sh = h / (n + 0.5);
  r.rect(x, y, w, Math.max(1, R(sh * 0.5)), P.con1);
  r.rect(x, y, w, 1, P.con3);
  for (let s = 0; s < n; s++) {
    const by = y + R(sh * 0.5 + s * sh);
    const bh = Math.max(1, R(sh * 0.45));
    r.rect(x + 1, by, w - 2, bh, P.ink2);
    r.rect(x + 1, by + bh, w - 2, 1, P.con1); // sill
    const segW = Math.max(2, R(sh * 0.9));
    for (let xx = x + 1; xx < x + w - 1; xx += segW + 1) {
      const hv = hash(xx - x, s, seed);
      const ww = Math.min(segW, x + w - 1 - xx);
      if (hv < 0.3) {
        const col = litColor(hv / 0.3, P);
        r.rect(xx, by, ww, bh, col); addWin(wins, xx, by, ww, bh, true, col);
      } else addWin(wins, xx, by, ww, bh, false, P.ink2);
      if (bh >= 2) r.rect(xx + ww, by, 1, bh, P.con0); // mullion
    }
  }
  if (w > 6) r.rect(x + w - 1, y, 1, h, P.ink3);
}
// Glass curtain wall (E5 style).
function facadeGlass(r, x, y, w, h, P, wins, seed, floors = 6) {
  r.rect(x, y, w, h, P.gl1);
  const sh = h / floors;
  const slab = sh >= 9 ? 2 : 1;
  for (let s = 0; s < floors; s++) {
    const fy = y + R(s * sh), fh = Math.max(1, R((s + 1) * sh) - R(s * sh));
    const gy = fy + (fh > 2 ? slab : 0), gh = fh - (fh > 2 ? slab : 0);
    const pane = Math.max(2, R(sh * (sh >= 9 ? 0.32 : 0.45)));
    for (let xx = x; xx < x + w; xx += pane) {
      const hv = hash(Math.floor((xx - x) / pane / 2), s, seed);
      const pw = Math.min(pane - (gh > 2 ? 1 : 0), x + w - xx);
      const lit = hv < 0.42;
      if (lit) {
        const col = litColor(hv / 0.42, P);
        r.rect(xx, gy, pw, gh, col);
        if (gh >= 6) { r.rect(xx, gy, pw, 1, P.w0); r.rect(xx, gy + gh - Math.max(1, R(gh * 0.3)), pw, Math.max(1, R(gh * 0.3)), col === P.w0 ? P.w1 : P.w2); }
        addWin(wins, xx, gy, pw, gh, true, col);
      } else {
        // reflection: dithered from pink (top of pane) to violet
        for (let yy = 0; yy < gh; yy++) for (let k = 0; k < pw; k++) {
          const tt = (yy / Math.max(1, gh)) + (s / floors) * 1.4;
          r.px(xx + k, gy + yy, tt + (bayer(xx + k, gy + yy) - 0.5) * 0.5 < 0.45 ? P.gl3 : tt < 1.1 ? P.gl2 : P.gl1);
        }
        addWin(wins, xx, gy, pw, gh, false, P.gl2);
      }
      if (gh > 2) r.rect(xx + pw, gy, 1, gh, P.ink3); // mullion
    }
    if (fh > 2) r.rect(x, fy, w, slab, P.ink3); // floor slab
  }
  r.rect(x, y, w, 1, P.con3);
  r.rect(x + w - 1, y, 1, h, P.ink3);
}
// E7: pale panelled facade with a diagonal pattern and strip windows.
function facadeE7(r, x, y, w, h, P, wins, seed, floors = 7) {
  r.rect(x, y, w, h, P.con2);
  for (let yy = y + 1; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
    const k = ((xx - x) + (yy - y)) % 6;
    if (k === 0) r.px(xx, yy, P.con3);
    else if (k === 3 && ((xx - x) - (yy - y)) % 12 === 0) r.px(xx, yy, P.con1);
  }
  const sh = h / floors;
  for (let s = 0; s < floors; s++) {
    const fy = y + R(s * sh + sh * 0.35), fh = Math.max(1, R(sh * 0.4));
    let xx = x + 1;
    while (xx < x + w - 2) {
      const hv = hash(xx - x, s, seed);
      const ww = Math.min(x + w - 1 - xx, 2 + Math.floor(hv * 4));
      if (hv < 0.45) { const col = litColor(hv / 0.45, P); r.rect(xx, fy, ww, fh, col); addWin(wins, xx, fy, ww, fh, true, col); }
      else { r.rect(xx, fy, ww, fh, P.gl1); addWin(wins, xx, fy, ww, fh, false, P.gl1); }
      xx += ww + 1 + Math.floor(hash(s, xx, seed) * 2);
    }
  }
  r.rect(x, y, w, 1, P.con4);
  r.rect(x + w - 1, y, 1, h, P.con0);
  r.rect(x, y, 1, h, P.con3);
}
// Davis Centre: long, low, glassy, exposed teal/pink services.
function facadeDC(r, x, y, w, h, P, wins, seed) {
  r.rect(x, y, w, h, P.gl1);
  const floors = 2, sh = h / floors;
  for (let s = 0; s < floors; s++) {
    const fy = y + R(s * sh);
    r.rect(x, fy, w, 1, P.con1);
    const pane = Math.max(2, R(sh * 0.5));
    for (let xx = x + 1; xx < x + w - 1; xx += pane + 1) {
      const hv = hash(xx - x, s, seed);
      const fh = Math.max(1, R(sh) - 2);
      const lit = hv < 0.5;
      const col = lit ? litColor(hv * 2, P) : (s === 0 ? P.gl2 : P.gl1);
      r.rect(xx, fy + 1, Math.min(pane, x + w - 1 - xx), fh, col);
      addWin(wins, xx, fy + 1, Math.min(pane, x + w - 1 - xx), fh, lit, col);
    }
  }
  // exposed ducts
  const dy = y + Math.max(1, R(h * 0.08));
  r.rect(x, dy, w, Math.max(1, R(h * 0.07)), P.pink0);
  r.rect(x, dy, w, 1, P.pink);
  const step = Math.max(6, R(w / 7));
  for (let xx = x + 3; xx < x + w - 2; xx += step) {
    r.rect(xx, y, Math.max(1, R(h * 0.06)), h, P.teal0);
    r.rect(xx, y, 1, h, P.teal);
  }
  r.rect(x, y, w, 1, P.con3);
  r.rect(x, y + h - 1, w, 1, P.ink2);
}
// DC's glazed vault, drawn above the roof between x..x+w, peak height vh.
function vault(r, x, y, w, vh, P) {
  for (let i = 0; i < w; i++) {
    const t = (i + 0.5) / w * 2 - 1;
    const hh = Math.round(vh * Math.sqrt(Math.max(0, 1 - t * t)));
    for (let k = 0; k < hh; k++) {
      const yy = y - 1 - k;
      const rib = (i % 4 === 0) || k === hh - 1;
      r.px(x + i, yy, rib ? (k === hh - 1 ? P.con4 : P.con1) : (hash(i, k, 3) < 0.45 ? P.w1 : P.gl2));
    }
    if (P.winter && hh > 0) r.px(x + i, y - 1 - hh, P.sn1);
  }
}
// QNC: low block with hex facade.
function facadeQNC(r, x, y, w, h, P, wins, seed) {
  r.rect(x, y, w, h, P.gl0);
  for (let yy = y + 1; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
    const lx = (xx - x), ly = (yy - y);
    const row = Math.floor(ly / 3), off = (row & 1) * 3;
    const cx = (lx + off) % 6, cy = ly % 3;
    let on = false;
    if (cy === 0) on = cx === 1 || cx === 2;
    else on = cx === 0 || cx === 3;
    if (on) r.px(xx, yy, P.con3);
    else if (hash(Math.floor((lx + off) / 6), row, seed) < 0.3 && cy !== 0 && (cx === 1 || cx === 2)) r.px(xx, yy, P.w1);
  }
  r.rect(x, y, w, 1, P.con4);
  r.rect(x + w - 1, y, 1, h, P.ink3);
}
function facadeGeneric(r, x, y, w, h, P, wins, seed) {
  const g = rng(seed);
  const body = [P.con0, P.con1, P.ink4, P.br1][Math.floor(g() * 4)];
  r.rect(x, y, w, h, body);
  r.rect(x, y, w, 1, P.con3);
  const fh = 4 + Math.floor(g() * 2);
  for (let yy = y + 2; yy + 2 < y + h; yy += fh) {
    for (let xx = x + 2; xx + 1 < x + w - 1; xx += 3) {
      const hv = hash(xx, yy, seed);
      const lit = hv < 0.28;
      const col = lit ? litColor(hv / 0.28, P) : P.wOff;
      r.rect(xx, yy, 2, 2, col); addWin(wins, xx, yy, 2, 2, lit, col);
    }
  }
  r.rect(x + w - 1, y, 1, h, P.ink3);
}
function smokestack(r, x, yTop, w, h, P) {
  for (let yy = 0; yy < h; yy++) {
    const ww = w + (yy > h * 0.7 ? 1 : 0);
    for (let i = 0; i < ww; i++) {
      const c = i === 0 ? P.br3 : i === ww - 1 ? P.br0 : ((yy + (i & 1)) % 4 === 0 ? P.br1 : P.br2);
      r.px(x + i - (ww > w ? 0 : 0), yTop + yy, c);
    }
  }
  r.rect(x - 1, yTop, w + 2, 2, P.ink3);
  r.rect(x - 1, yTop, w + 2, 1, P.con3);
  r.rect(x, yTop + R(h * 0.12), w, 1, P.con2);
  r.px(x + 1, yTop + 4, P.ledR); // aviation light
}

// Trees ------------------------------------------------------------
function bareTree(r, x, yBase, h, P, seed) {
  const g = rng(seed);
  const col = P.tr2;
  function br(x0, y0, ang, len, d) {
    const x1 = x0 + Math.cos(ang) * len, y1 = y0 - Math.sin(ang) * len;
    r.line(x0, y0, x1, y1, d < 2 ? P.tr0 : col);
    if (P.winter && d >= 2 && len > 2) r.px(R((x0 + x1) / 2), R(Math.min(y0, y1)) - 0, P.sn3);
    if (d >= 4 || len < 1.5) return;
    const n = 2 + (g() < 0.4 ? 1 : 0);
    for (let i = 0; i < n; i++) br(x1, y1, ang + (g() - 0.5) * 1.3 + (i - (n - 1) / 2) * 0.55, len * (0.62 + g() * 0.12), d + 1);
  }
  r.rect(x, yBase - R(h * 0.35), 1, R(h * 0.35) + 1, P.tr0);
  br(x, yBase - R(h * 0.3), Math.PI / 2 + (g() - 0.5) * 0.3, h * 0.32, 0);
}
function spruce(r, x, yBase, h, P, seed) {
  const w = Math.max(3, h * 0.46);
  const tierH = Math.max(3, R(h / 6));
  for (let k = 0; k < h; k++) {
    const t = (k + 1) / h; // 0 top → 1 bottom
    const local = (k % tierH) / tierH;
    let hw = (t * 0.8 + 0.12) * (w / 2) * (0.5 + 0.55 * local);
    if (hash(k, seed, 1) > 0.65) hw += 0.7;
    const hwi = Math.max(0, R(hw));
    const yy = yBase - h + k;
    for (let dx = -hwi; dx <= hwi; dx++) {
      let c = dx < -hwi * 0.2 ? P.tr2 : P.tr1;
      if (local > 0.8 && h > 12) c = P.tr0;
      if (P.winter && local < 0.45 && dx <= 0 && Math.abs(dx) >= hwi * 0.35 && hwi > 0) c = local < 0.2 ? P.sn2 : P.sn3;
      if (!P.winter && local < 0.3 && dx < -hwi * 0.4) c = P.tr3;
      r.px(x + dx, yy, c);
    }
  }
  r.px(x, yBase - h - 1, P.winter ? P.sn2 : P.tr2);
  r.rect(x, yBase - 1, 1, 2, P.tr0);
}
function roundTree(r, x, yBase, h, P, seed) {
  const g = rng(seed);
  const rw = Math.max(2, R(h * 0.45)), rh = Math.max(2, R(h * 0.38));
  const cy = yBase - h + rh;
  r.rect(x, cy, 1, yBase - cy + 1, P.tr0);
  const lobes = 3 + Math.floor(g() * 2);
  for (let k = 0; k < lobes; k++) {
    const lx = x + R((g() - 0.5) * rw * 1.1), ly = cy + R((g() - 0.3) * rh * 0.8), lr = Math.max(2, R(rw * (0.55 + g() * 0.3)));
    for (let yy = -lr; yy <= lr; yy++) for (let xx = -lr; xx <= lr; xx++) {
      const d = xx * xx + yy * yy;
      if (d > lr * lr) continue;
      let c = P.tr1;
      const l = (-xx * 0.4 - yy) / lr; // lit from top (sky glow)
      if (l > 0.55) c = P.tr3; else if (l > 0.15) c = P.tr2;
      if (l > 0.82 && hash(lx + xx, ly + yy, 5) < 0.5) c = P.tr4 || P.tr3;
      if (yy > lr * 0.4 && hash(xx, yy, 9) < 0.5) c = P.tr0;
      r.px(lx + xx, ly + yy, c);
    }
  }
}

// ───────────────────────────── home: static layers ─────────────────────────────
function homeLayout(W, H) {
  const yb = R(H * 0.705);      // campus base (behind trees)
  const yr = R(H * 0.772);      // rail top
  const ax = R(W / 2) + 8;      // anchor x (right edge of DP-ish)
  return { yb, yr, ax, horizon: R(H * 0.66), wireY: yr - 26 };
}

function buildHomeCampus(W, H, P) {
  const L = homeLayout(W, H);
  const r = new Raster(W, H);
  const wins = [];
  const { yb, ax } = L;
  const g = rng(1234);
  // far Northdale towers — hazy, low contrast
  const towerSlots = [];
  for (let dx = -W; dx < W; dx += 7 + Math.floor(g() * 14)) towerSlots.push(dx);
  for (const dx of towerSlots) {
    const x = ax + dx;
    if (x < -14 || x > W + 2) continue;
    if (x + 12 > ax - 10 && x < ax + 20) continue; // keep the setting sun clear
    const near = Math.abs(dx + 20) < 60;
    const tw = 6 + Math.floor(hash(dx, 1, 2) * 7);
    const th = R((near ? 52 : 30) + hash(dx, 2, 2) * (near ? 34 : 34));
    const top = yb - th;
    r.rect(x, top, tw, th + 4, P.hz1);
    r.rect(x, top, 1, th + 4, P.hz2);
    r.rect(x, top, tw, 1, P.hz2);
    if (hash(dx, 3, 2) < 0.5) r.rect(x + 2, top - 3, 1, 3, P.hz1); // antenna
    for (let yy = top + 3; yy < yb - 2; yy += 3) for (let xx = x + 2; xx < x + tw - 1; xx += 2) {
      if (hash(xx, yy, 11) < 0.12) r.px(xx, yy, hash(xx, yy, 12) < 0.5 ? P.hzw : P.hzw2);
    }
  }
  // haze band at the bottom of the far layer
  for (let yy = yb - 10; yy < yb + 4; yy++) for (let x = 0; x < W; x++) if (r.d[yy * W + x] && bayer(x, yy) < (yy - (yb - 10)) / 14) r.d[yy * W + x] = P.hz0;

  // extra generic campus blocks out to the edges
  for (let side = -1; side <= 1; side += 2) {
    let dx = side < 0 ? -176 : 166;
    let i = 0;
    while (side < 0 ? ax + dx > -40 : ax + dx < W + 40) {
      const bw = 18 + Math.floor(hash(i, side, 41) * 26);
      const bh = 14 + Math.floor(hash(i, side, 42) * 26);
      const x = side < 0 ? ax + dx - bw : ax + dx;
      facadeGeneric(r, x, yb - bh, bw, bh + 2, P, wins, 500 + i * 7 + side);
      roofSnow(r, x, yb - bh, bw, P);
      dx += side * (bw + 4 + Math.floor(hash(i, side, 43) * 14));
      i++;
    }
  }
  // QNC
  facadeQNC(r, ax - 176, yb - 26, 44, 28, P, wins, 31); roofSnow(r, ax - 176, yb - 26, 44, P);
  // MC
  const mcx = ax - 130, mcw = 72, mch = 44;
  r.rect(mcx + 10, yb - mch - 5, 16, 5, P.con0); r.rect(mcx + 10, yb - mch - 5, 16, 1, P.con2); // rooftop penthouse
  roofSnow(r, mcx + 10, yb - mch - 5, 16, P);
  facadeMC(r, mcx, yb - mch, mcw, mch + 2, P, wins, 21); roofSnow(r, mcx, yb - mch, mcw, P);
  // DP podium + tower
  const dpx = ax - 58, dpw = 52, dph = 74;
  r.rect(dpx - 6, yb - 11, dpw + 14, 13, P.con0);
  r.rect(dpx - 6, yb - 11, dpw + 14, 1, P.con3);
  for (let xx = dpx - 4; xx < dpx + dpw + 6; xx += 3) { const hv = hash(xx, 1, 77); r.rect(xx, yb - 8, 2, 3, hv < 0.5 ? P.w1 : P.wOff); }
  roofSnow(r, dpx - 6, yb - 11, dpw + 14, P);
  facadeDP(r, dpx, yb - 11 - dph, dpw, dph, P, wins, 11); roofSnow(r, dpx, yb - 11 - dph, dpw, P);
  // smokestack
  smokestack(r, ax + 1, yb - 100, 5, 100, P);
  // E7 (behind E5's bridge level)
  const e7x = ax + 44, e7w = 28, e7h = 60;
  facadeE7(r, e7x, yb - e7h, e7w, e7h + 2, P, wins, 71); roofSnow(r, e7x, yb - e7h, e7w, P);
  r.rect(e7x + 4, yb - e7h - 4, 8, 4, P.con1); r.rect(e7x + 4, yb - e7h - 4, 8, 1, P.con3); roofSnow(r, e7x + 4, yb - e7h - 4, 8, P);
  // E5
  const e5x = ax + 12, e5w = 26, e5h = 50;
  facadeGlass(r, e5x, yb - e5h, e5w, e5h + 2, P, wins, 51, 6); roofSnow(r, e5x, yb - e5h, e5w, P);
  // glass bridge from E5 west to the main campus (over the line)
  const bry = yb - 30;
  r.rect(dpx + dpw - 2, bry, e5x - (dpx + dpw - 2), 7, P.ink3);
  r.rect(dpx + dpw - 2, bry, e5x - (dpx + dpw - 2), 1, P.con3);
  for (let xx = dpx + dpw; xx < e5x; xx += 3) { r.rect(xx, bry + 2, 2, 3, hash(xx, 9, 5) < 0.7 ? P.w1 : P.w2); }
  roofSnow(r, dpx + dpw - 2, bry, e5x - (dpx + dpw - 2), P);
  // DC with vault
  const dcx = ax + 78, dcw = 84, dch = 22;
  facadeDC(r, dcx, yb - dch, dcw, dch + 2, P, wins, 61);
  roofSnow(r, dcx, yb - dch, dcw, P);
  vault(r, dcx + 30, yb - dch, 24, 9, P);

  // tree line in front of the buildings
  const tg = rng(99);
  for (let x = -6; x < W + 6; x += 4 + Math.floor(tg() * 7)) {
    const hh = 6 + Math.floor(tg() * 14);
    if (P.winter) { if (tg() < 0.35) spruce(r, x, yb + 4, hh + 4, P, x * 13); else bareTree(r, x, yb + 4, hh + 6, P, x * 7); }
    else { if (tg() < 0.25) spruce(r, x, yb + 4, hh + 4, P, x * 13); else roundTree(r, x, yb + 4, hh + 6, P, x * 7); }
  }
  // low hedge mass so the line is continuous
  for (let x = 0; x < W; x++) {
    const hh = 3 + R(2 * Math.sin(x * 0.37) + 2 * Math.sin(x * 0.11 + 1) + hash(x, 0, 3) * 2);
    r.rect(x, yb + 4 - hh, 1, hh + 1, P.tr1);
    if (P.winter && hash(x, 1, 3) < 0.6) r.px(x, yb + 4 - hh, P.sn4);
  }
  return { r, wins, L };
}

function buildHomeGround(W, H, P) {
  const L = homeLayout(W, H);
  const r = new Raster(W, H);
  const front = new Raster(W, H);
  const { yb, yr } = L;
  // middle field between tree line and embankment
  for (let y = yb + 2; y < yr + 4; y++) {
    const t = (y - (yb + 2)) / (yr - yb);
    for (let x = 0; x < W; x++) {
      let c;
      if (P.winter) c = t + (bayer(x, y) - 0.5) * 0.5 < 0.45 ? P.sn4 : P.sn3;
      else c = t + (bayer(x, y) - 0.5) * 0.5 < 0.45 ? P.sn5 : P.sn4;
      r.d[y * W + x] = c;
    }
  }
  // embankment top + ballast
  r.rect(0, yr - 1, W, 6, P.bal0);
  for (let x = 0; x < W; x++) if (hash(x, 2, 4) < 0.4) r.px(x, yr + 2 + (x % 2), P.bal1);
  if (P.winter) for (let x = 0; x < W; x++) if (hash(x, 5, 4) < 0.5) r.px(x, yr + 4, P.sn3);
  // sleepers peeking
  for (let x = 0; x < W; x += 3) r.px(x, yr + 1, P.sleeper);
  // rail
  r.rect(0, yr - 1, W, 1, P.rail);
  r.rect(0, yr, W, 1, P.railSh);
  // catenary poles (behind the train) and wires
  const wy = L.wireY;
  for (let x = ((W / 2) | 0) % 46 - 46; x < W + 46; x += 46) {
    r.rect(x, wy - 6, 2, yr - wy + 6, P.ink2);
    r.rect(x, wy - 6, 1, yr - wy + 6, P.ink4);
    r.rect(x - 1, wy - 7, 4, 1, P.ink3);
    r.line(x + 2, wy - 5, x + 12, wy - 1, P.ink3); // cantilever
    r.rect(x + 2, wy - 1, 12, 1, P.ink3);
  }
  // messenger (sagging) + contact wire + droppers
  for (let x = 0; x < W; x++) {
    const ph = ((x - (((W / 2) | 0) % 46)) % 46 + 46) % 46;
    const sag = R(3 * Math.sin(Math.PI * ph / 46));
    r.px(x, wy - 5 + sag, P.ink3);
    r.px(x, wy, P.ink2);
    if (ph % 9 === 4) for (let yy = wy - 4 + sag; yy < wy; yy++) r.px(x, yy, P.ink3);
  }
  // foreground field
  for (let y = yr + 5; y < H; y++) {
    const t = (y - (yr + 5)) / (H - yr - 5);
    for (let x = 0; x < W; x++) {
      const b = bayer(x, y) - 0.5;
      let c;
      if (P.winter) {
        const v = t * 3.2 + b * 0.8 + 0.25 * Math.sin(x * 0.05 + y * 0.02);
        c = v < 0.35 ? P.snW2 : v < 0.95 ? P.sn2 : v < 2.1 ? P.sn3 : P.sn4;
      } else {
        const v = t * 3.2 + b * 0.8;
        c = v < 0.4 ? P.sn3 : v < 1.2 ? P.sn4 : P.sn5;
      }
      r.d[y * W + x] = c;
    }
  }
  if (P.winter) {
    // drifts: lit crests + soft shadows
    const drifts = [[0.80, 0.045, 0.7, 5], [0.86, 0.03, 2.1, 7], [0.93, 0.05, 4.0, 6]];
    for (const [fy, fr, ph, amp] of drifts) {
      for (let x = 0; x < W; x++) {
        const y0 = R(H * fy + amp * Math.sin(x * fr + ph) + 2 * Math.sin(x * fr * 2.7 + ph));
        r.px(x, y0, P.sn1);
        if (hash(x, y0, 1) < 0.5) r.px(x, y0 - 1, P.sn2);
        for (let k = 1; k < 5; k++) if (bayer(x, y0 + k) < 0.6 - k * 0.12) r.px(x, y0 + k, P.sn4);
      }
    }
    // fence posts along a gentle line
    for (let x = 4; x < W; x += 13) {
      const y0 = R(H * 0.815 + 3 * Math.sin(x * 0.03));
      r.rect(x, y0 - 6, 1, 7, P.ink3);
      r.px(x, y0 - 7, P.sn1);
      if (x + 13 < W) { r.line(x, y0 - 5, x + 13, R(H * 0.815 + 3 * Math.sin((x + 13) * 0.03)) - 5, P.ink4); }
    }
  } else {
    // grass tufts on the near bank
    for (let x = 0; x < W; x++) {
      if (hash(x, 3, 8) < 0.35) { const y0 = yr + 6 + Math.floor(hash(x, 4, 8) * 14); r.px(x, y0, P.sn2); r.px(x, y0 - 1, P.sn1); }
    }
    // pond (Laurel Creek): reflects the sky
    const py = R(H * 0.84);
    const n = SKY.length - 1;
    for (let y = py; y < H; y++) {
      const t = 1 - (y - py) / (H - py) * 0.75;
      for (let x = 0; x < W; x++) {
        const v = clamp(Math.pow(t, 1.55) * (n - 2.2) - 3.2, 0, n);
        const i0 = Math.floor(v);
        let f = clamp((v - i0 - 0.5) * 2 + 0.5, 0, 1);
        let c = f > bayer(x, y) ? SKY[Math.min(n, i0 + 1)] : SKY[i0];
        const row = y - py;
        if (row % 3 === 1 && hash(x >> 3, y, 6) < 0.45) c = SKY[Math.max(0, i0 - 2)];
        // sun path
        const sw = 5 + row * 0.25;
        if (Math.abs(x - (L.ax + 4)) < sw && row % 2 === 0 && hash(x >> 1, y, 3) < 0.7 - row / (H - py)) c = row < 6 ? P.sun0 : SKY[13];
        r.d[y * W + x] = c;
      }
    }
    // shore
    for (let x = 0; x < W; x++) { r.px(x, py, P.sn5); if (hash(x, 1, 2) < 0.5) r.px(x, py + 1, P.sn5); }
    for (let x = 2; x < W; x += 3 + Math.floor(hash(x, 7, 7) * 6)) {
      const hh = 4 + Math.floor(hash(x, 8, 7) * 7);
      front.rect(x, py + 1 - hh, 1, hh, P.reed);
      if (hash(x, 9, 7) < 0.45) front.rect(x, py + 1 - hh, 1, 2, P.cat);
    }
  }
  // lamp post (Ring Road style) in the foreground
  const lx = R(W / 2) - 42, ly = P.winter ? R(H * 0.89) : R(H * 0.835);
  front.rect(lx, ly - 52, 2, 52, P.ink1);
  front.rect(lx, ly - 52, 1, 52, P.ink3);
  front.rect(lx - 1, ly - 2, 4, 2, P.ink1);
  front.rect(lx + 1, ly - 52, 7, 2, P.ink1);
  front.rect(lx + 6, ly - 51, 4, 2, P.ink2);
  front.rect(lx + 6, ly - 49, 4, 1, P.w0);
  // light pool on the ground
  for (let y = ly - 6; y < ly + 6; y++) for (let x = lx - 16; x < lx + 26; x++) {
    const dx = (x - (lx + 8)) / 18, dy = (y - ly) / 5;
    const d = dx * dx + dy * dy;
    if (d < 1 && bayer(x, y) > d * 0.95) {
      const c = r.get(x, y);
      if (c === P.sn2 || c === P.sn3 || c === P.sn4) r.px(x, y, d < 0.35 ? P.snW : P.snW2);
      else if (!P.winter && c) r.px(x, y, d < 0.35 ? P.snW : P.snW2);
    }
  }
  return { r, front, L };
}

// ION train (side view), facing right. Returns {spr, panX} (pantograph base x within sprite).
function buildTrain(P) {
  const segs = [26, 20, 22, 20, 26];
  const L = segs.reduce((a, b) => a + b, 0) + segs.length - 1;
  const H = 17;
  const s = new Raster(L, H);
  let x0 = 0;
  const panX = segs[0] + segs[1] + 2 + 8;
  for (let si = 0; si < segs.length; si++) {
    const w = segs[si];
    for (let i = 0; i < w; i++) {
      const x = x0 + i;
      // nose shaping (front at right of last seg, rear at left of first seg)
      let cut = 0, isNose = false, nosePos = 0;
      if (si === segs.length - 1 && i >= w - 8) { nosePos = i - (w - 8); isNose = true; }
      if (si === 0 && i < 8) { nosePos = 7 - i; isNose = true; }
      if (isNose) cut = [0, 0, 0, 1, 1, 2, 3, 5][nosePos];
      for (let y = cut; y < H; y++) {
        let c;
        if (y === cut) c = P.trW1;
        else if (y <= 2) c = P.trW;
        else if (y <= 8) {
          // window band
          c = P.trGlass;
          if (!isNose) {
            const pane = (i % 6);
            if (pane === 0) c = P.trW1;
            else if (y >= 4 && y <= 7) c = hash(x, 3, 1) < 0.75 ? P.trLit : P.trLit1;
            if (y === 3 && pane !== 0) c = P.trLit1;
          } else {
            c = (nosePos + y) % 5 === 0 ? P.gl3 : P.trGlass; // windscreen glint
            if (y === 8) c = P.trW1;
          }
        } else if (y === 9) c = P.trW;
        else if (y === 10 || y === 11) c = y === 10 ? P.trBlue : P.trBlue0;
        else if (y === 12) c = P.trW1;
        else if (y === 13) c = P.trW2;
        else c = (i % 7 === 2 || i % 7 === 3) && !isNose ? P.ink0 : P.ink2;
        if (isNose && y >= 14) c = nosePos > 5 ? 0 : P.ink2;
        if (c) s.px(x, y, c);
      }
      // headlight / taillight
      if (si === segs.length - 1 && nosePos === 7) { s.px(x, 11, P.head); s.px(x - 1, 11, P.head); }
      if (si === 0 && nosePos === 7) { s.px(x, 11, P.tail); s.px(x + 1, 11, P.tail); }
      if (si === segs.length - 1 && nosePos === 4) s.px(x, 6, P.gl4);
    }
    // doors (one per middle segment, two on end segments)
    const doors = (si === 0 || si === segs.length - 1) ? [11] : [Math.floor(w / 2) - 2];
    for (const d of doors) {
      const dx = x0 + (si === 0 ? d + 2 : d);
      for (let y = 3; y <= 12; y++) for (let k = 0; k < 5; k++) {
        let c = (k === 0 || k === 4) ? P.trW2 : (y <= 8 ? (k === 2 ? P.trW2 : P.trLit1) : (y === 10 || y === 11 ? (y === 10 ? P.trBlue : P.trBlue0) : P.trW1));
        s.px(dx + k, y, c);
      }
    }
    // passengers
    const g = rng(si * 31 + 5);
    for (let k = 0; k < 2; k++) {
      const px = x0 + 2 + Math.floor(g() * (w - 6));
      if (s.get(px, 6) === P.trLit || s.get(px, 6) === P.trLit1) { s.px(px, 6, P.ink3); s.px(px, 7, P.ink3); s.px(px + 1, 7, P.ink3); s.px(px - 1, 7, P.ink3); s.px(px, 5, P.ink3); }
    }
    if (P.winter) for (let i = 1; i < w - 1; i++) if (hash(x0 + i, 0, 9) < 0.55) s.px(x0 + i, 0, P.sn1);
    x0 += w;
    if (si < segs.length - 1) {
      for (let y = 2; y < 14; y++) s.px(x0, y, y % 2 ? P.ink2 : P.trW2);
      x0 += 1;
    }
  }
  // "ION" hint: small blue roof fairing on the middle segment
  return { spr: s, L, panX };
}

// ───────────────────────────── ride view geometry ─────────────────────────────
function rideLayout(W, H) {
  const vy = R(H * 0.52);
  const dashTop = R(H * 0.865);
  const K = dashTop - vy;    // ground y = vy + K / z  (camera height 1)
  return { vy, dashTop, K, cx: R(W / 2) };
}
const campusZ = p => lerp(42, 7.5, p); // distance to the bridge

// Draw the campus (and far stuff) as seen from the cab, at bridge distance zc.
function buildRideCampus(W, H, P, zc) {
  const r = new Raster(W, H);
  const sr = new Raster(W, H); // station sign, drawn in front of the wires
  const wins = [];
  const { vy, K, cx } = rideLayout(W, H);
  const pr = (X, Y, z) => [cx + X * K / z, vy + (1 - Y) * K / z];
  const sc = z => K / z;
  // Northdale towers far behind
  for (let i = -18; i <= 18; i++) {
    const X = i * 4.2 + (hash(i, 0, 3) - 0.5) * 3, z = zc + 70 + hash(i, 1, 3) * 30;
    if (Math.abs(i) < 2) continue;
    const hgt = 14 + hash(i, 2, 3) * 18, wdt = 1.6 + hash(i, 3, 3) * 1.4;
    const [x0, y0] = pr(X, hgt, z), [x1, y1] = pr(X + wdt, 0, z);
    const xa = R(x0), xb = R(x1), ya = R(y0), yb2 = R(y1);
    if (xb < -2 || xa > W + 2) continue;
    r.rect(xa, ya, Math.max(1, xb - xa), yb2 - ya, P.hz1);
    r.rect(xa, ya, 1, yb2 - ya, P.hz2);
    for (let yy = ya + 2; yy < yb2 - 1; yy += 2) for (let xx = xa + 1; xx < xb - 1; xx += 2) if (hash(xx, yy, i) < 0.1) r.px(xx, yy, P.hzw);
  }
  // horizon tree band
  {
    const z = zc + 14;
    const yG = R(vy + K / z);
    for (let x = 0; x < W; x++) {
      const X = (x - cx) * z / K;
      const hh = 1.2 + 0.5 * Math.sin(X * 1.7) + 0.4 * Math.sin(X * 4.1 + 1) + hash(R(X * 3), 1, 1) * 0.5;
      const top = R(vy + (1 - hh) * K / z);
      r.rect(x, top, 1, yG - top + 1, P.tr1);
      if (P.winter && hash(x, top, 2) < 0.5) r.px(x, top, P.tr3);
    }
  }
  // generic box helpers ------------------------------------------------
  const front = (X0, X1, Y0, Y1, z) => {
    const [xa, ya] = pr(X0, Y1, z), [xb, yb] = pr(X1, Y0, z);
    return { x: R(xa), y: R(ya), w: Math.max(1, R(xb) - R(xa)), h: Math.max(1, R(yb) - R(ya)) };
  };
  const sideFace = (X, Y0, Y1, z0, z1, c) => {
    const a = pr(X, Y1, z0), b = pr(X, Y1, z1), d = pr(X, Y0, z1), e = pr(X, Y0, z0);
    r.poly([a, b, d, e], c);
    return [a, b, d, e];
  };
  const sideWindows = (X, Y0, Y1, z0, z1, floors, cols, seed, litC, offC) => {
    for (let f = 0; f < floors; f++) {
      const ya = Y0 + (f + 0.3) / floors * (Y1 - Y0), yb = Y0 + (f + 0.75) / floors * (Y1 - Y0);
      for (let c = 0; c < cols; c++) {
        const za = z0 + (c + 0.2) / cols * (z1 - z0), zb = z0 + (c + 0.8) / cols * (z1 - z0);
        const hv = hash(c, f, seed);
        const col = hv < 0.45 ? litC(hv) : offC;
        r.poly([pr(X, yb, za), pr(X, yb, zb), pr(X, ya, zb), pr(X, ya, za)], col);
      }
    }
  };
  const roofTop = (X0, X1, Y, z0, z1) => {
    if (!P.winter) return;
    const a = pr(X0, Y, z0), b = pr(X1, Y, z0);
    r.rect(R(a[0]), R(a[1]) - 1, R(b[0]) - R(a[0]), 1, P.sn1);
  };
  // MC (back left)
  {
    const z = zc + 24, f = front(-15, -5.5, 0, 7, z);
    facadeMC(r, f.x, f.y, f.w, f.h, P, wins, 21); roofTop(-15, -5.5, 7, z);
  }
  // DP (back, left of centre) with podium
  {
    const z = zc + 20;
    const pod = front(-6.6, 1.2, 0, 1.4, z);
    r.rect(pod.x, pod.y, pod.w, pod.h, P.con0); r.rect(pod.x, pod.y, pod.w, 1, P.con3);
    roofTop(-6.6, 1.2, 1.4, z);
    const f = front(-5.6, 0.2, 1.4, 11.5, z);
    facadeDP(r, f.x, f.y, f.w, f.h, P, wins, 11); roofTop(-5.6, 0.2, 11.5, z);
  }
  // smokestack
  {
    const z = zc + 26, f = front(2.2, 2.75, 0, 17, z);
    smokestack(r, f.x, f.y, Math.max(2, f.w), f.h, P);
  }
  // extra campus blocks out to the sides (wide screens)
  {
    const list = [];
    for (const side of [-1, 1]) {
      let X = side < 0 ? -15.5 : 9.8;
      for (let i = 0; i < 14; i++) {
        const w = 3 + hash(i, side, 51) * 4.5, h = 2 + hash(i, side, 52) * 4.5;
        const z = zc + 2 + hash(i, side, 53) * 14;
        const X0 = side < 0 ? X - w : X;
        list.push({ X0, X1: X0 + w, h, z, seed: 300 + i * 9 + side });
        X += side * (w + 0.6 + hash(i, side, 54) * 2.5);
      }
    }
    list.sort((a, b) => b.z - a.z);
    for (const o of list) {
      const f = front(o.X0, o.X1, 0, o.h, o.z);
      if (f.x > W + 2 || f.x + f.w < -2) continue;
      facadeGeneric(r, f.x, f.y, f.w, f.h, P, wins, o.seed); roofTop(o.X0, o.X1, o.h, o.z);
    }
  }
  // QNC right back
  {
    const z = zc + 18, f = front(3, 9, 0, 3.4, z);
    facadeQNC(r, f.x, f.y, f.w, f.h, P, wins, 31); roofTop(3, 9, 3.4, z);
  }
  // DC (left, mid) — front + side
  {
    const z0 = zc + 6, z1 = zc + 14;
    sideFace(-3.6, 0, 3.2, z0, z1, P.gl1);
    sideWindows(-3.6, 0.2, 3.0, z0, z1, 2, 9, 61, hv => litColor(hv * 2, P), P.gl2);
    const f = front(-12, -3.6, 0, 3.2, z0);
    facadeDC(r, f.x, f.y, f.w, f.h, P, wins, 61); roofTop(-12, -3.6, 3.2, z0);
    vault(r, f.x + R(f.w * 0.35), f.y, Math.max(3, R(f.w * 0.3)), Math.max(1, R(f.h * 0.4)), P);
  }
  // E7 (right, behind E5)
  {
    const z0 = zc + 7.5, z1 = zc + 14;
    sideFace(2.6, 0, 8, z0, z1, P.con1);
    sideWindows(2.6, 0, 8, z0, z1, 7, 6, 71, hv => litColor(hv * 2, P), P.gl1);
    const f = front(2.6, 9, 0, 8, z0);
    facadeE7(r, f.x, f.y, f.w, f.h, P, wins, 71, 7); roofTop(2.6, 9, 8, z0);
  }
  // E3 (left end of bridge)
  {
    const z0 = zc - 0.6, z1 = zc + 4.5;
    sideFace(-4.1, 0, 4.6, z0, z1, P.con1);
    sideWindows(-4.1, 0.2, 4.4, z0, z1, 4, 7, 33, hv => litColor(hv * 2, P), P.ink3);
    const f = front(-11, -4.1, 0, 4.6, z0);
    facadeGeneric(r, f.x, f.y, f.w, f.h, P, wins, 33); roofTop(-11, -4.1, 4.6, z0);
  }
  // E5 (right end of bridge)
  {
    const z0 = zc - 0.6, z1 = zc + 5.5;
    sideFace(2.4, 0, 6.4, z0, z1, P.gl1);
    sideWindows(2.4, 0, 6.4, z0, z1, 6, 6, 51, hv => litColor(hv * 2, P), P.gl2);
    const f = front(2.4, 9.5, 0, 6.4, z0);
    facadeGlass(r, f.x, f.y, f.w, f.h, P, wins, 51, 6); roofTop(2.4, 9.5, 6.4, z0);
  }
  // the E5–E3 bridge spanning the tracks
  {
    const z0 = zc, z1 = zc + 0.9, Yb = 2.3, Yt = 3.5;
    // underside
    r.poly([pr(-4.1, Yb, z0), pr(2.4, Yb, z0), pr(2.4, Yb, z1), pr(-4.1, Yb, z1)], P.ink1);
    const f = front(-4.1, 2.4, Yb, Yt, z0);
    r.rect(f.x, f.y, f.w, f.h, P.ink2);
    const s = sc(z0);
    const fr = Math.max(1, R(0.12 * s));
    r.rect(f.x, f.y, f.w, fr, P.con2);
    r.rect(f.x, f.y + f.h - fr, f.w, fr, P.con1);
    const gy0 = f.y + fr, gh = f.h - 2 * fr;
    const pane = Math.max(2, R(0.55 * s));
    for (let xx = f.x + 1; xx < f.x + f.w - 1; xx += pane) {
      const pw = Math.min(pane - 1, f.x + f.w - 1 - xx);
      const hv = hash(xx - f.x, 0, 7);
      const col = hv < 0.7 ? P.w1 : P.w2;
      r.rect(xx, gy0, pw, gh, col);
      // reflection streak at top of glass
      r.rect(xx, gy0, pw, Math.max(1, R(gh * 0.2)), P.gl4);
      addWin(wins, xx, gy0, pw, gh, true, col);
      // people walking across
      if (gh >= 6 && hv < 0.18) { const ph = Math.max(2, R(gh * 0.55)); r.rect(xx + R(pw / 2), gy0 + gh - ph, 1, ph, P.ink3); r.px(xx + R(pw / 2), gy0 + gh - ph - 1, P.ink3); }
    }
    if (P.winter) r.rect(f.x, f.y - 1, f.w, 1, P.sn1);
  }
  // centre island platform + sign (near the bridge)
  {
    const zA = zc - 6.5, zB = zc - 0.2, Y = 0.3;
    if (zA > 0.5) {
      r.poly([pr(-2.35, Y, zA), pr(-2.35, Y, zB), pr(-0.85, Y, zB), pr(-0.85, Y, zA)], P.winter ? P.sn2 : P.con1);
      r.poly([pr(-0.85, Y, zA), pr(-0.85, Y, zB), pr(-0.85, 0, zB), pr(-0.85, 0, zA)], P.con0);
      const e = front(-2.35, -0.85, 0, Y, zA);
      r.rect(e.x, e.y, e.w, e.h, P.con1);
      { const a = pr(-0.9, Y, zA), b = pr(-0.9, Y, zB); r.line(a[0], a[1], b[0], b[1], P.gold); }
      // canopy posts
      const cA = Math.max(zA, zc - 4.2);
      for (let z = cA + 0.3; z < zB; z += 1.3) {
        const a = pr(-1.6, 2.0, z), b = pr(-1.6, Y, z);
        r.rect(R(a[0]), R(a[1]), Math.max(1, R(0.1 * sc(z))), R(b[1] - a[1]), P.ink3);
      }
      const ca = pr(-2.5, 2.0, cA), cb = pr(-0.7, 2.0, cA), cc = pr(-0.7, 2.0, zB), cd = pr(-2.5, 2.0, zB);
      r.poly([ca, cd, cc, cb], P.ink3);
      for (let z = cA + 0.5; z < zB; z += 0.9) { const q = pr(-1.6, 2.0, z); r.rect(R(q[0]) - 1, R(q[1]), 2, 1, P.w0); }
      const th = Math.max(1, R(0.14 * sc(cA)));
      r.rect(R(ca[0]), R(ca[1]) - th, R(cb[0] - ca[0]), th, P.con2);
      r.rect(R(ca[0]), R(ca[1]) - th, R(cb[0] - ca[0]), 1, P.con3);
      if (P.winter) r.rect(R(ca[0]), R(ca[1]) - th - 1, R(cb[0] - ca[0]), 1, P.sn1);
      // station sign
      const zs = zc - 1.8, s = sc(zs);
      const lines = ['UNIVERSITY', 'OF WATERLOO'];
      if (s >= 11) {
        const tw = Math.max(...lines.map(textWidth));
        const bw = tw + 4, bh = 15;
        const [sx, sy] = pr(-1.6, 1.25, zs);
        const bx = R(sx - bw / 2), by = R(sy - bh);
        sr.rect(bx, by, bw, bh, P.signBlue);
        sr.rect(bx, by, bw, 1, P.ledB);
        sr.rect(bx, by + bh - 1, bw, 1, P.signBlue0);
        drawText(sr, lines[0], bx + 2 + R((tw - textWidth(lines[0])) / 2), by + 2, P.white);
        drawText(sr, lines[1], bx + 2 + R((tw - textWidth(lines[1])) / 2), by + 8, P.white);
        const [, gy] = pr(-1.6, Y, zs);
        sr.rect(bx + 3, by + bh, 1, R(gy) - by - bh, P.ink3);
        sr.rect(bx + bw - 4, by + bh, 1, R(gy) - by - bh, P.ink3);
      } else if (s >= 4) {
        const [sx, sy] = pr(-1.6, 1.4, zs);
        const bw = Math.max(2, R(1.2 * s)), bh = Math.max(1, R(0.4 * s));
        sr.rect(R(sx - bw / 2), R(sy), bw, bh, P.signBlue);
        sr.rect(R(sx - bw / 2), R(sy), bw, 1, P.ledB);
      }
    }
  }
  return { r, wins, sign: sr };
}

// ───────────────────────────── the scene ─────────────────────────────
export function createScene(canvas, { season = 'auto' } = {}) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const low = document.createElement('canvas');
  const lctx = low.getContext('2d');
  if (season === 'auto') { const m = new Date().getMonth(); season = (m === 11 || m <= 2) ? 'winter' : 'summer'; }
  const P = season === 'summer' ? SUMMER : WINTER;
  const SPR = makeSprites(P);
  const TRAIN = buildTrain(P);

  let W = 0, H = 0, scale = 1, devW = 0, devH = 0;
  let fb = null, img = null;
  let view = 'home';
  let prog = 0, progFrom = 0, progTo = 0, progT0 = 0, progDur = 0;
  let reduced = false;
  let running = false, raf = 0;
  let t0 = performance.now(), lastDraw = 0;
  let travel = 0, lastT = 0;
  let cele = null, missT = -1e9;
  const cache = { key: '', sky: null, stars: [], clouds: [], campus: null, ground: null, rideKey: '', ride: null, rideSky: null, rideSkyKey: '' };

  try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) reduced = true; } catch (e) { /* ignore */ }

  function now() { return (performance.now() - t0) / 1000; }

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const cw = canvas.clientWidth || window.innerWidth, ch = canvas.clientHeight || window.innerHeight;
    devW = Math.max(1, R(cw * dpr)); devH = Math.max(1, R(ch * dpr));
    scale = Math.max(1, R(devH / 270));
    const nW = Math.ceil(devW / scale), nH = Math.ceil(devH / scale);
    if (canvas.width !== devW) canvas.width = devW;
    if (canvas.height !== devH) canvas.height = devH;
    if (nW !== W || nH !== H) {
      W = nW; H = nH;
      low.width = W; low.height = H;
      fb = new Raster(W, H);
      img = new ImageData(new Uint8ClampedArray(fb.d.buffer), W, H);
      cache.key = ''; cache.rideKey = ''; cache.rideSkyKey = '';
    }
    draw(true);
  }

  function ensureHome() {
    const key = `${W}x${H}`;
    if (cache.key === key) return;
    cache.key = key;
    const L = homeLayout(W, H);
    cache.sky = new Raster(W, H);
    paintSky(cache.sky, L.horizon, L.ax + 3, P, 0);
    // sun low behind the campus, between the stack and E5
    const sunX = L.ax + 4, sunY = L.yb - 40;
    for (let y = sunY - 24; y <= sunY + 24; y++) for (let x = sunX - 24; x <= sunX + 24; x++) {
      const d = Math.hypot(x - sunX, y - sunY) / 24;
      if (d < 1 && bayer(x, y) > d * 1.1) cache.sky.px(x, y, d < 0.75 ? SKY[15] : SKY[14]);
    }
    cache.sky.disc(sunX, sunY, 14, P.sun1);
    cache.sky.disc(sunX, sunY, 11, P.sun0);
    for (const dy of [4, 8, 11]) for (let x = sunX - 15; x <= sunX + 15; x++) { const c = cache.sky.get(x, sunY + dy); if (c === P.sun0 || c === P.sun1) cache.sky.px(x, sunY + dy, SKY[14]); }
    cache.stars = makeStars(W, H, 7);
    cache.clouds = makeCloudSet(W, H, L.horizon);
    cache.campus = buildHomeCampus(W, H, P);
    cache.ground = buildHomeGround(W, H, P);
  }
  function makeCloudSet(W, H, horizon) {
    const out = [];
    const g = rng(4242);
    const n = Math.max(3, Math.round(W / 110));
    for (let i = 0; i < n; i++) {
      const big = i % 3 !== 2;
      const w = big ? 56 + Math.floor(g() * 50) : 60 + Math.floor(g() * 70);
      const h = big ? 11 + Math.floor(g() * 6) : 4 + Math.floor(g() * 3);
      out.push({
        spr: makeCloud(900 + i * 17, w, h, P, !big),
        x0: g() * (W + w), y: big ? R(H * (0.08 + g() * 0.2)) : R(horizon - H * (0.08 + g() * 0.14)),
        v: (big ? 1.2 : 0.6) + g() * 0.8,
      });
    }
    out.sort((a, b) => a.v - b.v);
    return out;
  }
  function ensureRide() {
    const L = rideLayout(W, H);
    const skyKey = `${W}x${H}`;
    if (cache.rideSkyKey !== skyKey) {
      cache.rideSkyKey = skyKey;
      cache.rideSky = new Raster(W, H);
      paintSky(cache.rideSky, L.vy + 6, L.cx + 10, P, 0);
      const sx = L.cx + R(Math.min(W * 0.3, 70)), sy = L.vy - 4;
      cache.rideSky.disc(sx, sy, 13, SKY[15]);
      cache.rideSky.disc(sx, sy, 10, P.sun1);
      cache.rideSky.disc(sx, sy, 7, P.sun0);
      cache.rideStars = makeStars(W, H, 9);
      cache.rideClouds = makeCloudSet(W, H, L.vy);
    }
    const zc = campusZ(prog);
    const key = `${W}x${H}:${zc.toFixed(2)}`;
    if (cache.rideKey !== key) { cache.rideKey = key; cache.ride = buildRideCampus(W, H, P, zc); cache.rideZ = zc; }
  }

  // ── per-frame drawing helpers ──
  function drawClouds(set, t) {
    for (const c of set) {
      const span = W + c.spr.w;
      const x = ((c.x0 + t * c.v) % span + span) % span - c.spr.w;
      fb.sprite(c.spr, R(x), c.y);
    }
  }
  function drawGeeseV(t, yBase, period = 16) {
    const cyc = t % period, dur = 9;
    if (cyc > dur) return;
    const u = cyc / dur;
    const lead = W + 20 - u * (W + 80);
    const n = 6;
    for (let i = 0; i < n; i++) {
      const k = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
      const x = lead + k * 7, y = yBase + side * k * 3 + R(Math.sin(t * 1.3 + i) * 0.6);
      const fr = Math.floor(t * 4 + i * 0.7) % 2;
      fb.sprite(SPR.fly[fr], R(x), R(y));
    }
  }
  function drawSteam(x, y, t, k = 1) {
    for (let i = 0; i < 9; i++) {
      const life = ((t * 0.18 + i / 9) % 1);
      const px = x + 1 + R((life * 18 + Math.sin(life * 5 + i * 1.7) * 1.5) * k);
      const py = y - R(life * 20 * k);
      const rad = R((life < 0.2 ? 1 : life < 0.55 ? 2 : 3) * k);
      const c = life < 0.45 ? P.steam0 : P.steam1;
      for (let b = -rad; b <= rad; b++) for (let a = -rad; a <= rad; a++) {
        if (a * a + b * b > rad * rad + 0.5) continue;
        if (life < 0.7 || bayer(px + a, py + b) < (1 - life) * 2.5) fb.px(px + a, py + b, b < 0 && life < 0.6 ? P.steam0 : c);
      }
    }
  }
  function drawSnow(t, layer, n, speed, color, ride) {
    const g = rng(layer * 977);
    for (let i = 0; i < n; i++) {
      const x0 = g() * W, y0 = g() * H, ph = g() * 6.28, sp = speed * (0.7 + g() * 0.6);
      let y = (y0 + t * sp) % H;
      let x = x0 + Math.sin(t * 0.9 + ph) * 3 + t * sp * 0.25;
      if (ride) {
        const L = rideLayout(W, H);
        const dx = x0 - L.cx;
        x = x0 + dx * ((t * 0.12 + ph) % 1) * 0.6;
      }
      x = ((x % W) + W) % W;
      fb.px(R(x), R(y), color);
      if (ride && layer === 2) fb.px(R(x), R(y) - 1, color);
    }
  }
  function drawWindowsFx(wins, t, ox = 0, oy = 0) {
    // gentle life: a few windows switch every couple of seconds
    const bucket = Math.floor(t / 2.3);
    const n = wins.length;
    if (!n) return;
    for (let k = 0; k < 4; k++) {
      const w = wins[Math.floor(hash(bucket, k, 3) * n)];
      if (w.w * w.h > 40) continue;
      fb.rect(w.x + ox, w.y + oy, w.w, w.h, w.lit ? P.wOff : P.w1);
    }
    if (!cele) return;
    const ct = t - cele.t;
    const cx = cele.cx, cy = cele.cy;
    const R0 = ct * (cele.tier >= 4 ? 260 : 180);
    const allOn = cele.tier >= 5 && ct < 1.1;
    for (const w of wins) {
      if (w.lit && !allOn) continue;
      const d = Math.hypot(w.x - cx, w.y - cy);
      if (allOn || (d < R0 && d > R0 - 60 - cele.tier * 20)) {
        fb.rect(w.x + ox, w.y + oy, w.w, w.h, allOn ? (hash(w.x, w.y, 1) < 0.5 ? P.w0 : P.w1) : P.w0);
      }
    }
  }
  function drawSparkles(t) {
    if (!cele || cele.tier < 4) return;
    const ct = t - cele.t;
    if (ct > 1.8) return;
    const n = cele.tier === 5 ? 26 : 14;
    const cA = cele.tier === 5 ? P.gold : P.pinkSpark, cB = cele.tier === 5 ? P.gold1 : P.spark;
    for (let i = 0; i < n; i++) {
      const st = hash(i, 1, cele.seed) * 0.8;
      const lt = (ct - st) / 0.9;
      if (lt < 0 || lt > 1) continue;
      const x = R(hash(i, 2, cele.seed) * W), y = R(H * (0.22 + hash(i, 3, cele.seed) * 0.42) - lt * 6);
      const sz = lt < 0.25 || lt > 0.75 ? 1 : 2;
      fb.px(x, y, P.spark);
      for (let k = 1; k <= sz; k++) { fb.px(x - k, y, cA); fb.px(x + k, y, cA); fb.px(x, y - k, cA); fb.px(x, y + k, cA); }
      if (sz > 1) { fb.px(x - 1, y - 1, cB); fb.px(x + 1, y + 1, cB); fb.px(x + 1, y - 1, cB); fb.px(x - 1, y + 1, cB); }
    }
  }
  function drawSwoop(t) {
    if (!cele || cele.tier < 4) return;
    const ct = t - cele.t;
    if (ct > 2.2) return;
    const u = ct / 2.2;
    for (let i = 0; i < 7; i++) {
      const k = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
      const x = -30 + u * (W + 80) - k * 8;
      const y = H * 0.42 - Math.sin(u * Math.PI) * H * 0.18 + side * k * 4;
      fb.sprite(SPR.fly[Math.floor(t * 8 + i) % 2], R(x), R(y), true);
    }
  }
  function darken(f) { // multiply by f (0..1)
    const d = fb.d, m = R(f * 256);
    for (let i = 0, n = d.length; i < n; i++) {
      const v = d[i];
      d[i] = (0xff000000 | ((((v >>> 16) & 0xff) * m >> 8) << 16) | ((((v >>> 8) & 0xff) * m >> 8) << 8) | (((v & 0xff) * m) >> 8)) >>> 0;
    }
  }
  function towardPlum(a) {
    const d = fb.d, k = R(a * 256), ik = 256 - k;
    const pr = 0x17 * k, pg = 0x12 * k, pb = 0x1f * k;
    for (let i = 0, n = d.length; i < n; i++) {
      const v = d[i];
      const r = ((v & 0xff) * ik + pr) >> 8, g = (((v >>> 8) & 0xff) * ik + pg) >> 8, b = (((v >>> 16) & 0xff) * ik + pb) >> 8;
      d[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
    }
  }

  // ── home frame ──
  function frameHome(t) {
    ensureHome();
    const L = cache.campus.L;
    fb.d.set(cache.sky.d);
    drawStars(fb, cache.stars, t, P);
    drawClouds(cache.clouds, reduced ? 0 : t);
    if (!reduced) drawGeeseV(t + 6, R(H * 0.36));
    fb.over(cache.campus.r);
    drawWindowsFx(cache.campus.wins, t);
    drawSteam(L.ax + 3, L.yb - 101, reduced ? 1.3 : t);
    fb.over(cache.ground.r);
    // train
    const sp = 30, Ltr = TRAIN.L;
    const period = (W + Ltr) / sp + 7;
    let cyc = reduced ? 0 : (t + 4) % period;
    let tx = reduced ? R(W / 2 - Ltr / 2) : R(-Ltr + cyc * sp);
    if (cyc * sp < W + Ltr + 2) {
      const ty = L.yr - 1 - TRAIN.spr.h + 0;
      // pantograph
      const px = tx + TRAIN.panX, wy = L.wireY;
      fb.line(px, ty, px + 3, ty - 4, P.ink3); fb.line(px + 3, ty - 4, px, wy + 1, P.ink3);
      fb.rect(px - 2, wy + 1, 6, 1, P.ink2);
      fb.rect(px - 1, ty, 4, 1, P.ink3);
      fb.sprite(TRAIN.spr, tx, ty);
      // headlight beam on the rail
      for (let k = 1; k < 14; k++) if (bayer(tx + Ltr + k, L.yr - 1) < 1 - k / 14) fb.px(tx + Ltr + k, L.yr - 1, P.head);
      for (let k = 1; k < 6; k++) if (bayer(tx + Ltr + k, ty + 11) < 0.5 - k / 12) fb.px(tx + Ltr + k, ty + 11, P.sun0);
    }
    fb.over(cache.ground.front);
    // standing geese
    const gy = R(H * 0.845);
    const gx = R(W / 2) + 4;
    const geese = [[0, 0, false], [13, 2, true], [24, -1, false], [-30, 5, true]];
    geese.forEach(([dx, dy, flip], i) => {
      const peck = !reduced && ((t * 0.5 + i * 0.37) % 1 < (i === 1 ? 0.35 : 0.12));
      fb.sprite(SPR.stand[peck ? 1 : 0], gx + dx, gy + dy - 9, flip);
      if (P.winter) { fb.px(gx + dx + 2, gy + dy, P.sn4); fb.px(gx + dx + 5, gy + dy, P.sn4); }
    });
    if (!P.winter && !reduced) {
      // glints on the pond
      const py = R(H * 0.84);
      for (let i = 0; i < Math.max(6, W / 18); i++) {
        const ph = (t * 0.7 + hash(i, 1, 4)) % 1;
        if (ph > 0.55) continue;
        const x = R(hash(i, 2, 4) * W), y = py + 2 + R(hash(i, 3, 4) * (H - py - 4));
        const len = ph < 0.15 || ph > 0.4 ? 1 : 3;
        fb.rect(x, y, len, 1, ph < 0.3 ? P.sun0 : P.cl4);
      }
    }
    if (P.winter && !reduced) {
      drawSnow(t, 1, R(W * H / 650), 7, P.sn2, false);
      drawSnow(t, 2, R(W * H / 1400), 16, P.sn0, false);
    }
    drawSparkles(t); drawSwoop(t);
  }

  // ── ride frame ──
  function frameRide(t, quiet) {
    ensureRide();
    const L = rideLayout(W, H);
    const { vy, K, cx, dashTop } = L;
    const zc = cache.rideZ;
    fb.d.set(cache.rideSky.d);
    drawStars(fb, cache.rideStars, t, P);
    drawClouds(cache.rideClouds, reduced || quiet ? 0 : t);
    if (!reduced && !quiet) drawGeeseV(t + 3, R(H * 0.33), 19);
    // ground: per-pixel world lookup below the horizon
    const tr = travel;
    const SPC = 0.3;
    const tracks = [0, -3.2];
    const d = fb.d;
    for (let y = vy + 1; y < H; y++) {
      const z = K / (y - vy + 0.5);
      const rowSpan = K / (y - vy) - K / (y - vy + 1); // world z per row
      const zw = z + tr;
      const sleeperOK = rowSpan < SPC * 0.45;
      const slp = (((zw / SPC) % 1) + 1) % 1 < 0.38;
      const haze = clamp((z - 2) / (zc + 6), 0, 1);
      for (let x = 0; x < W; x++) {
        const X = (x - cx) * z / K;
        let c;
        let inT = -1;
        for (let k = 0; k < 2; k++) if (Math.abs(X - tracks[k]) < 0.62) inT = k;
        const b = bayer(x, y);
        if (inT >= 0 && z < zc + 30) {
          const lx = Math.abs(X - tracks[inT]);
          const fz = (((zw / SPC) % 1) + 1) % 1;
          if (lx < 0.5 && sleeperOK && fz < 0.36) c = P.winter ? (fz < 0.1 ? P.sn3 : P.sleeper) : (fz < 0.12 ? P.con4 : P.con2);
          else if (lx < 0.5 && !sleeperOK) c = b < 0.1 ? (P.winter ? P.sn3 : P.con1) : (P.winter ? P.sn2 : P.bal0);
          else if (lx >= 0.5) {
            const nz = hash(R(X * 20), R(zw * 20), 1);
            c = P.winter ? (nz < 0.25 ? P.sn3 : P.sn2) : (nz < 0.35 ? P.bal1 : P.bal0);
          } else {
            const nz = hash(R(X * 20), R(zw * 20), 1);
            c = P.winter ? (nz < 0.07 ? P.sn2 : P.sn1) : (nz < 0.3 ? P.bal1 : P.bal0);
          }
        } else {
          const ax = Math.abs(X - (-1.6));
          if (P.winter) {
            const v = haze * 2.2 + (b - 0.5) * 0.6 + (Math.abs(X) > 5 ? 0.5 : 0);
            c = v < 0.5 ? P.sn3 : v < 1.2 ? P.sn2 : v < 1.8 ? P.snW2 : P.snW;
            if (z > 1.5 && z < 7 && hash(R(X * 24), R(zw * 24), 2) < 0.01) c = P.sn0;
            if (z < zc - 0.5) {
              for (const [bc, dir] of [[2.15, 1], [-5.0, -1]]) {
                const dd = (X - bc) * dir;
                if (Math.abs(dd) < 0.07 * Math.max(1, z * 0.25)) c = P.sn0;
                else if (dd > -0.5 && dd < 0) c = v < 1.2 ? P.sn1 : P.snW;
                else if (dd > 0 && dd < 0.35) c = b < 0.6 ? P.sn3 : P.sn2;
              }
            }
          } else {
            const v = haze * 2.2 + (b - 0.5) * 0.6;
            c = v < 0.6 ? P.sn4 : v < 1.3 ? P.sn3 : v < 1.85 ? P.sn2 : P.snW2;
            if (hash(R(X * 30), R(zw * 30), 2) < 0.08 && z < 8) c = P.sn5;
            if (z < zc - 0.5) for (const bc of [2.15, -5.0]) if (Math.abs(X - bc) < 0.25) c = (X - bc) * Math.sign(bc) < 0 ? P.sn2 : P.sn4;
          }
        }
        d[y * W + x] = c;
      }
    }
    // rails: bright head, dark web/shadow
    for (let y = vy + 1; y < H; y++) {
      const z = K / (y - vy + 0.5);
      if (z > zc + 30) continue;
      for (const tc of tracks) for (const sd of [-0.36, 0.36]) {
        const xr = cx + (tc + sd) * K / z;
        const w = Math.max(1, R(0.06 * K / z));
        const x0 = R(xr - w / 2);
        if (w >= 3) { fb.rect(x0 - 1, y, w + 2, 1, P.railSh); fb.rect(x0, y, w - 1, 1, P.rail); fb.px(x0 + (sd < 0 ? w - 1 : 0), y, P.railHi); }
        else if (w === 2) { fb.px(x0 - 1, y, P.railSh); fb.rect(x0, y, 2, 1, P.rail); fb.px(x0 + 2, y, P.railSh); }
        else fb.px(x0, y, z > zc * 0.6 ? P.railSh : P.rail);
      }
    }
    // campus
    fb.over(cache.ride.r);
    drawWindowsFx(cache.ride.wins, t);
    {
      const sz = zc + 26;
      const [sx, sy] = [cx + 2.45 * K / sz, vy + (1 - 17) * K / sz];
      if (K / sz > 3) drawSteam(R(sx), R(sy) - 1, reduced ? 1.3 : t, clamp(K / sz / 6, 0.35, 1));
    }
    // corridor objects: trees + poles, far → near
    const objs = [];
    const PS = 5.5;
    const zMax = zc - 1.2;
    const base = Math.floor(tr / PS);
    for (let j = base + 1; ; j++) {
      const z = j * PS - tr;
      if (z > zMax) break;
      if (z < 0.35) continue;
      objs.push({ z, kind: 'pole', X: 1.35 });
      objs.push({ z, kind: 'pole', X: -4.6, left: true });
    }
    const TS = 1.7;
    const tb = Math.floor(tr / TS);
    for (let j = tb + 1; ; j++) {
      const z = j * TS - tr;
      if (z > zc - 3.2) break;
      if (z < 0.5) continue;
      for (const side of [-1, 1]) {
        const hv = hash(j, side, 77);
        if (hv < 0.25) continue;
        const X = side > 0 ? 3.0 + hash(j, side, 78) * 2.5 : -6.0 - hash(j, side, 78) * 2.5;
        objs.push({ z, kind: 'tree', X, j, side, h: 2.2 + hash(j, side, 79) * 2.2, spruce: hash(j, side, 80) < (P.winter ? 0.55 : 0.4) });
        // outer rows (only matter on wide screens)
        for (let row = 1; row <= 3; row++) {
          if (hash(j, side * 7 + row, 81) < 0.45) continue;
          const Xo = side > 0 ? 3.0 + row * 4.5 + hash(j, row, 82) * 3.5 : -6.0 - row * 4.5 - hash(j, row, 82) * 3.5;
          if (Math.abs(cx + Xo * K / z - cx) > W * 0.6 + 40) continue;
          objs.push({ z: z + hash(j, row, 83) * 0.8, kind: 'tree', X: Xo, j: j * 5 + row, side, h: 2.4 + hash(j, row, 84) * 2.6, spruce: hash(j, row, 85) < (P.winter ? 0.6 : 0.45) });
        }
      }
    }
    objs.sort((a, b) => b.z - a.z);
    for (const o of objs) {
      const s = K / o.z;
      const x = cx + o.X * s, yG = vy + s;
      if (o.kind === 'tree') {
        const hpx = Math.max(2, R(o.h * s));
        if (x < -hpx || x > W + hpx) continue;
        if (o.spruce) spruce(fb, R(x), R(yG), hpx, P, o.j * 3 + o.side);
        else if (P.winter) bareTreeFast(R(x), R(yG), hpx, o.j * 7 + o.side);
        else roundTree(fb, R(x), R(yG), hpx, P, o.j * 7 + o.side);
        if (P.winter) { const bw = Math.max(2, R(0.6 * s)); fb.rect(R(x - bw / 2), R(yG), bw, Math.max(1, R(0.08 * s)), P.sn1); }
      } else {
        const top = vy + (1 - 2.9) * s;
        const pw = Math.max(1, R(0.09 * s));
        fb.rect(R(x - pw / 2), R(top), pw, R(yG - top), P.ink2);
        if (pw >= 2) fb.rect(R(x - pw / 2), R(top), 1, R(yG - top), P.ink4);
        // cantilever arm over the track
        const armY = vy + (1 - 2.55) * s;
        const tx = cx + (o.left ? -3.2 : 0) * s;
        fb.line(R(x), R(armY), R(tx), R(armY), P.ink2);
        if (pw >= 2) fb.line(R(x), R(armY) + 1, R(tx), R(armY) + 1, P.ink2);
        fb.line(R(x), R(top + 0.15 * s), R(tx), R(armY), P.ink3);
      }
    }
    // overhead wires: zig-zag stagger between poles, converging on the vanishing point
    for (const tc of [0, -3.2]) {
      for (const [Y, c, st] of [[2.15, P.ink2, 0.28], [2.55, P.ink3, 0]]) {
        let prev = null;
        const j0 = Math.floor(tr / PS);
        for (let j = j0; ; j++) {
          let z = j * PS - tr;
          const stag = (j & 1 ? st : -st);
          if (z < 0.3) { // clamp the near end on the segment toward the next pole
            const z2 = (j + 1) * PS - tr, s2 = (j & 1 ? -st : st);
            const u = (0.3 - z) / (z2 - z);
            const X = lerp(tc + stag, tc + s2, u);
            prev = [cx + X * K / 0.3, vy + (1 - Y) * K / 0.3];
            continue;
          }
          if (z > zc + 2) z = zc + 2;
          const pt = [cx + (tc + stag) * K / z, vy + (1 - Y) * K / z];
          if (prev) fb.line(prev[0], prev[1], pt[0], pt[1], c);
          prev = pt;
          if (z >= zc + 2) break;
        }
      }
    }
    fb.over(cache.ride.sign);
    // dashboard / windscreen frame
    const bob = reduced || quiet ? 0 : ((Math.floor(tr / 0.9) & 1));
    drawDash(dashTop + bob, t, quiet);
    // speed lines (celebrate)
    if (cele && !reduced) {
      const ct = t - cele.t;
      if (ct < 0.9) {
        const n = 10 + cele.tier * 5;
        for (let i = 0; i < n; i++) {
          const ang = hash(i, 0, cele.seed) * Math.PI * 2;
          const r0 = 20 + ((ct * 2.2 + hash(i, 1, cele.seed)) % 1) * Math.max(W, H) * 0.7;
          const len = 6 + cele.tier * 3;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          for (let k = 0; k < len; k += 1) if ((k & 1) === 0 || cele.tier >= 3) fb.px(R(cx + ca * (r0 + k)), R(vy + sa * (r0 + k) * 0.8), k < 2 ? P.spark : P.sn1);
        }
      }
    }
    if (P.winter && !reduced) {
      drawSnow(t, 1, R(W * H / (quiet ? 2000 : 700)), quiet ? 4 : 8, P.sn2, true);
      if (!quiet) drawSnow(t, 2, R(W * H / 1500), 22, P.sn0, true);
    }
    drawSparkles(t); drawSwoop(t);
  }
  function bareTreeFast(x, yG, h, seed) {
    bareTree(fb, x, yG, h, P, seed);
    if (h > 10) fb.rect(x, yG - R(h * 0.35), Math.max(1, R(h / 14)), R(h * 0.35), P.tr0);
  }
  function drawDash(top, t, quiet) {
    // windscreen pillars + header
    const pil = Math.max(2, R(W * 0.022));
    for (let y = 0; y < top; y++) {
      const slant = R((top - y) * 0.035);
      fb.rect(0, y, pil + slant, 1, P.dash1);
      fb.px(pil + slant, y, P.dash3);
      fb.rect(W - pil - slant, y, pil + slant, 1, P.dash1);
      fb.px(W - pil - slant - 1, y, P.dash3);
    }
    fb.rect(0, 0, W, 4, P.dash1); fb.rect(0, 4, W, 1, P.dash3);
    const cx = R(W / 2);
    // ledge
    fb.rect(0, top, W, H - top, P.dash0);
    fb.rect(0, top, W, 1, P.dash4);
    fb.rect(0, top + 1, W, 2, P.dash2);
    fb.rect(0, top + 3, W, 1, P.dash1);
    // central binnacle
    const bw = 44, bh = 7;
    for (let y = 0; y < bh; y++) {
      const inset = y === 0 ? 3 : y === 1 ? 1 : 0;
      fb.rect(cx - bw / 2 + inset, top - bh + y, bw - inset * 2, 1, y === 0 ? P.dash4 : P.dash2);
    }
    fb.rect(cx - bw / 2, top - 1, bw, 1, P.dash1);
    // screen with the route: 13 stations, lit up to progress
    const sx = cx - 18, sy = top - bh + 2;
    fb.rect(sx, sy, 22, 4, P.gl0);
    fb.rect(sx + 1, sy + 2, 20, 1, P.dash3);
    const stations = 13;
    const lit = Math.round(prog * (stations - 1));
    for (let i = 0; i < stations; i++) {
      const x = sx + 1 + R(i * 19 / (stations - 1));
      fb.px(x, sy + 2, i <= lit ? P.ledB : P.dash4);
    }
    const blink = quiet || reduced || Math.floor(t * 2.5) % 2 === 0;
    fb.px(sx + 1 + R(lit * 19 / (stations - 1)), sy + 1, blink ? P.gold : P.gl0);
    const leds = [P.ledG, P.ledA, P.ledG, P.ledR];
    leds.forEach((c, i) => {
      const on = quiet || reduced || i !== 3 || (Math.floor(t * 1.5) % 2 === 0);
      fb.px(cx + 8 + i * 3, top - 4, on ? c : P.dash3);
    });
    // panel buttons on the lower console
    for (let i = 0; i < 5; i++) { fb.px(cx - 34 + i * 3, top + 6, P.dash3); fb.px(cx + 22 + i * 3, top + 6, P.dash3); }
    fb.px(cx - 34, top + 6, P.ledA); fb.px(cx + 34, top + 6, P.ledG);
    fb.rect(cx - 6, top + 8, 12, 1, P.dash2);
    // the goose plush, sitting on the dash
    const px = cx + Math.min(36, R(W * 0.26)) - 6;
    fb.sprite(SPR.plush, px, top - SPR.plush.h + 1);
  }

  // ── main draw ──
  function draw(force) {
    if (!fb || W < 2 || H < 2) return;
    const t = now();
    // progress tween
    if (progDur > 0) {
      const u = clamp((performance.now() - progT0) / progDur, 0, 1);
      prog = lerp(progFrom, progTo, easeInOut(u));
      if (u >= 1) progDur = 0;
    }
    const dt = Math.min(0.1, Math.max(0, t - lastT)); lastT = t;
    if (view === 'ride' && !reduced) travel += dt * (2.6 + (cele && t - cele.t < 0.9 ? 5 : 0));
    if (view === 'home') frameHome(t);
    else frameRide(t, view === 'results');
    if (view === 'results') towardPlum(0.65);
    const mt = t - missT;
    if (mt >= 0 && mt < 0.3) darken(0.9);
    if (cele && t - cele.t > 3) cele = null;
    lctx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(low, 0, 0, W * scale, H * scale);
    void force;
  }

  function loop() {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    if (document.hidden) return;
    const n = performance.now();
    const minGap = view === 'results' ? 95 : 32; // ~30fps (10fps on results)
    const animating = !reduced || progDur > 0 || cele || (now() - missT) < 0.4;
    if (!animating && n - lastDraw < 500) return;
    if (n - lastDraw < minGap) return;
    lastDraw = n;
    draw(false);
  }

  let ro = null;
  try { ro = new ResizeObserver(() => resize()); ro.observe(canvas); } catch (e) { window.addEventListener('resize', resize); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { lastT = now(); draw(true); } });

  const api = {
    setView(v) { if (v !== 'home' && v !== 'ride' && v !== 'results') return; view = v; draw(true); },
    setProgress(p, { animate = true } = {}) {
      p = clamp(+p || 0, 0, 1);
      if (!animate || reduced) { prog = progTo = p; progDur = 0; }
      else { progFrom = prog; progTo = p; progT0 = performance.now(); progDur = 1200; }
      draw(true);
    },
    celebrate(tier = 1) {
      tier = clamp(tier | 0, 1, 5);
      const t = now();
      let cx = W / 2, cy = H * 0.45;
      cele = { tier, t, cx, cy, seed: (Math.random() * 1e6) | 0 };
      draw(true);
    },
    miss() { missT = now(); draw(true); },
    setReducedMotion(b) { reduced = !!b; draw(true); },
    start() { if (running) return; running = true; lastT = now(); raf = requestAnimationFrame(loop); },
    stop() { running = false; cancelAnimationFrame(raf); },
    resize,
    get view() { return view; },
    get progress() { return prog; },
  };
  resize();
  return api;
}
