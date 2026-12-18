// Waterillion — multi-colour pixel art for the UI: the five tier icons, the "doors closed" miss
// icon and the reactive goose's poses. Each sprite is a list of rows; one character = one pixel,
// looked up in a palette ('.' = transparent). Rows become SVG <rect> runs with crisp edges, so the
// art stays sharp at any integer scale and never needs an image file.

import { s } from '../ui.js';

// Shared palette. Keep it small: these sit on dark plum panels, so every sprite has a dark outline
// (k) and bright fills; the goose head uses a cream rim (o) so a black head still reads on ink.
const PAL = {
  k: '#120c1c', // outline
  o: '#f3e6c4', // light rim (goose icon)
  w: '#fff4dc', // cream white
  W: '#ffffff',
  s: '#c9c0d4', // steam / pale grey
  r: '#e0393f', // Tims red
  R: '#9e1f2a',
  b: '#5a3a26', // lid brown
  B: '#8a5c3a',
  g: '#a9b4c6', // plane shade
  c: '#5fd4e8', // cali cyan
  C: '#2e8fa3',
  p: '#eab56a', // pita
  P: '#b9823c',
  f: '#d2d6df', // foil
  F: '#8d94a3',
  l: '#6cc94f', // lettuce
  t: '#e5483d', // tomato
  m: '#8a4a2a', // shawarma
  S: '#c7cbd6', // steel
  D: '#7d8394', // steel dark
  h: '#c8343a', // wrench handle
  H: '#7f1d26',
  n: '#2c2832', // goose black
  N: '#4a4453', // goose black highlight
  e: '#e9e3f0', // eye glint
  y: '#ffd54f', // gold
  Y: '#c08a12',
  d: '#f7a8b8', // miss pink
  E: '#7b4a5a', // miss dark
  // goose body
  u: '#8b7864', // back / wing
  U: '#6a5848', // wing dark
  L: '#b4a18a', // wing edge light
  q: '#e3d8c3', // breast
  Q: '#c4b79f', // breast shade
  v: '#f4efe4', // undertail white
  x: '#3a3440', // legs
};

// ───────────────────────── tier icons (16×16) ─────────────────────────

const TIER_ART = {
  // 1 · Tims Line: a double-double in a red cup, steam included.
  1: [
    '......s...s.....',
    '.....s...s......',
    '.....s...s......',
    '................',
    '...kkkkkkkkkk...',
    '..kBBBBBBBkBBk..',
    '..kbbbbbbbbbbk..',
    '..kkkkkkkkkkkk..',
    '...krrrrrrrRk...',
    '...krrrrrrrRk...',
    '...kwwwwwwwwk...',
    '...kwRwRRwRwk...',
    '....kwwwwwwk....',
    '....krrrrrRk....',
    '....krrrrrRk....',
    '.....kkkkkk.....',
  ],
  // 2 · Cali or Bust: an airliner heading out for a co-op term.
  2: [
    '.......kk.......',
    '......kcck......',
    '......kwgk......',
    '......kwgk......',
    '.....kkwgkk.....',
    '....kwwwgggk....',
    '..kkwwwwggggkk..',
    '.kwwwwwwggggggk.',
    'kcwwwkkwgkkgggck',
    'kkkkk.kwgk.kkkkk',
    '......kwgk......',
    '......kwgk......',
    '.....kkwgkk.....',
    '....kcwwggck....',
    '....kkkkkkkk....',
    '................',
  ],
  // 3 · Lazeez Lifer: a shawarma wrap in foil, on the rocks.
  3: [
    '................',
    '.....k.kk.k.....',
    '....klkttklk....',
    '...kltwlmwtlk...',
    '...kwmltwlmwk...',
    '...kppppppppk...',
    '...kpPppppPpk...',
    '...kpppPpppPk...',
    '...kffffffffk...',
    '...kfFfffFffk...',
    '...kffFfffFfk...',
    '....kfffFffk....',
    '....kffFfffk....',
    '.....kfffFk.....',
    '......kkkk......',
    '................',
  ],
  // 4 · Tool Bearer: a pipe wrench, the TOOL's little cousin — open hook jaw top right, a gold
  // knurled adjustment collar, red handle. Diagonal like the emoji so it reads as "wrench" at 16 px.
  4: [
    '..........kkk...',
    '.........kSSDk..',
    '.........kSDk...',
    '........kSSk..kk',
    '........kSDk.kSk',
    '.......kSSSkkSDk',
    '.......kSSSSSSk.',
    '......kyYySSDk..',
    '.....kyYyYkkk...',
    '....khYyYk......',
    '...khhHkk.......',
    '..khhHk.........',
    '.khhHk..........',
    'khhHk...........',
    'khHk............',
    'kkk.............',
  ],
  // 5 · Mr. Goose: a gold medal with a Canada goose head in profile (black head, white
  // chinstrap, beak pointing right). Reads as "goose" at 16 px; the gold says "top tier".
  5: [
    '....YYYYYYYY....',
    '..YYyyyyyyyyYY..',
    '.Yyyyykkkkyyyyy.',
    '.Yyyykknnnkkyyy.',
    'Yyyykwnnnnnnkyyy',
    'Yyykwwnnnennnkky',
    'Yyykwwwnnnnnnnnk',
    'Yyykwwwnnnkkkkky',
    'Yyyykwwnnkyyyyyy',
    'Yyyyyknnnkyyyyyy',
    'Yyyyyknnnkyyyyyy',
    '.Yyyykknnnkyyyy.',
    '.Yyykqqknnnkyyy.',
    '..YYkqqqqnnnkY..',
    '....YkkkkkkkY...',
    '................',
  ],
  // 0 · missed: the doors closed.
  0: [
    '................',
    '..kkkkkkkkkkkk..',
    '..kEEEEEkkEEEEk.',
    '..kEddEdkkdEddk.',
    '..kEddEdkkdEddk.',
    '..kEddEdkkdEddk.',
    '..kEEEEdkkdEEEk.',
    '..kddddEkkEdddk.',
    '..kddddEkkEdddk.',
    '..kddddEkkEdddk.',
    '..kddddEkkEdddk.',
    '..kddddEkkEdddk.',
    '..kddddEkkEdddk.',
    '..kkkkkkkkkkkkk.',
    '................',
    '................',
  ],
};

/** Turns rows into <rect> runs (horizontal runs of one colour merged). */
function rects(rows, extra = {}) {
  const out = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') { x++; continue; }
      let end = x;
      while (end < row.length && row[end] === ch) end++;
      const fill = PAL[ch] || '#ff00ff';
      const props = { x, y, width: end - x, height: 1, fill };
      if (extra[ch]) props.class = extra[ch];
      out.push(s('rect', props));
      x = end;
    }
  });
  return out;
}

/**
 * Pixel tier icon (tier 1–5; 0 = missed). Decorative by default — the tier's name is always
 * written next to it. `size` is the rendered width in CSS px (16 = 1:1, 32 = 2×).
 */
export function tierIcon(tier, { size = 16, cls = '', label = null } = {}) {
  const rows = TIER_ART[tier] || TIER_ART[0];
  const w = rows[0].length;
  return s('svg', {
    class: `tier-ico tier-ico-${tier} ${cls}`.trim(),
    viewBox: `0 0 ${w} ${rows.length}`,
    width: size, height: size,
    'shape-rendering': 'crispEdges',
    'aria-hidden': label ? null : 'true',
    role: label ? 'img' : null,
    'aria-label': label,
    focusable: 'false',
  }, ...rects(rows));
}

// ───────────────────────── the reactive goose (24×24, faces right) ─────────────────────────
// Drawn at exactly 2× (48 px) so every pixel stays crisp: black head and neck, white chinstrap,
// tan breast, brown back, white undertail. Each pose has its own silhouette so it reads at a glance.
// Poses are separate <g> groups in one SVG; CSS shows one at a time from the wrapper's data-pose.

const GOOSE = {
  idle: [
    '........................',
    '........................',
    '........................',
    '................kkkk....',
    '...............knnnnk...',
    '..............knnnennkk.',
    '..............kvvnnnnnnk',
    '..............kvvvnnkkk.',
    '...............kvvnk....',
    '...............knnnk....',
    '...............knnk.....',
    '...............knnk.....',
    '...............knnk.....',
    '..............knnnk.....',
    '.kk..........knnqqk.....',
    'knnkkkkkkkkkkkuqqqqk....',
    'knnuuuLLuuuLLuuqqqqqk...',
    '.knuUUuLLUUuLLuuqqqqk...',
    '.kvUUUUUUUUUUUuQqqqqk...',
    '..kvvUUUUUUUUQQQqqqk....',
    '...kkvvvvvvvQQQQqkk.....',
    '.....kkkkkkkkkkkkk......',
    '.........kx...kx........',
    '........kxxk.kxxk.......',
  ],
  crane: [
    '.................kkkk...',
    '................knnnnk..',
    '...............knnnennkk',
    '...............kvvnnnnnk',
    '...............kvvvnkkk.',
    '................kvvnk...',
    '................knnk....',
    '................knnk....',
    '...............knnk.....',
    '...............knnk.....',
    '...............knnk.....',
    '...............knnk.....',
    '...............knnk.....',
    '..............knnnk.....',
    '.kk..........knnqqk.....',
    'knnkkkkkkkkkkkuqqqqk....',
    'knnuuuLLuuuLLuuqqqqqk...',
    '.knuUUuLLUUuLLuuqqqqk...',
    '.kvUUUUUUUUUUUuQqqqqk...',
    '..kvvUUUUUUUUQQQqqqk....',
    '...kkvvvvvvvQQQQqkk.....',
    '.....kkkkkkkkkkkkk......',
    '.........kx...kx........',
    '........kxxk.kxxk.......',
  ],
  hiss: [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '....kkk.................',
    '...kLLLk................',
    '..kLUUULk...............',
    '..kLUUUULk..........kkk.',
    '.kLUUUUUULk........knnnk',
    '.kLUUUUUUUUk......knennk',
    '.kkkUUUUUUUUk....kvvnkdk',
    '.kk.kkUUUUUUUk..kvvnkddk',
    'knnkkkkkkkkkkkkknnnk.kkk',
    'knnuuuLLuuuLLuuqqqk.....',
    '.knuUUuLLUUuLLuuqqqk....',
    '.kvUUUUUUUUUUUuQqqqqk...',
    '..kvvUUUUUUUUQQQqqqk....',
    '...kkvvvvvvvQQQQqkk.....',
    '.....kkkkkkkkkkkkk......',
    '.........kx...kx........',
    '........kxxk.kxxk.......',
    '.......kxxk.kxxk........',
  ],
  flap: [
    '.kk.............kkkk....',
    'kLLk...........knnnnk...',
    'kLULk.........knnnennkk.',
    '.kLULk........kvvnnnnnnk',
    '.kLUULk.......kvvvnnkkk.',
    '..kLUULk.kkk...kvvnk....',
    '..kLUUULkLLLk..knnnk....',
    '...kLUUUULUULk.knnk.....',
    '...kLUUUUUUUULkknnk.....',
    '....kLUUUUUUUUkknnk.....',
    '.....kkLUUUUUUkknnk.....',
    '......kkkkkkkkknnnk.....',
    '.kk..........knnqqk.....',
    'knnkkkkkkkkkkkuqqqqk....',
    'knnuuuuuuuuuuuuqqqqqk...',
    '.knuuuuuuuuuuuuuqqqqk...',
    '.kvuuuuuuuuuuuuQqqqqk...',
    '..kvvuuuuuuuuQQQqqqk....',
    '...kkvvvvvvvQQQQqkk.....',
    '.....kkkkkkkkkkkkk......',
    '......kx......kx........',
    '.....kxk......kxk.......',
    '....kx..........xk......',
    '........................',
  ],
  slump: [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '.kk.....................',
    'knnkkkkkkkkkkkkkkk......',
    'knnuuuLLuuuLLuuuqqk.....',
    '.knuUUuLLUUuLLuuqqqk....',
    '.kvUUUUUUUUUUUuQqqqqk...',
    '..kvvUUUUUUUUQQQqqqnnk..',
    '...kkvvvvvvvQQQQqknnnk..',
    '.....kkkkkkkkkkkkknnnk..',
    '..................knnk..',
    '................kknvvnk.',
    '...............knnnvvnk.',
    '..............knnnnnkkk.',
    '.........kx.kx.kkkkkk...',
    '........kxxkkxxk........',
  ],
};

/** The goose SVG with every pose; the wrapper's [data-pose] picks one (see .goose in style.css). */
export function gooseSprite({ size = 48 } = {}) {
  const w = 24;
  const ht = 24;
  const groups = Object.entries(GOOSE).map(([pose, rows]) =>
    s('g', { class: `gp gp-${pose}` }, ...rects(rows, { e: 'g-eye' })));
  return s('svg', {
    class: 'goose-svg', viewBox: `0 0 ${w} ${ht}`, width: size, height: Math.round((size * ht) / w),
    'shape-rendering': 'crispEdges', 'aria-hidden': 'true', focusable: 'false',
  }, ...groups);
}

export const GOOSE_POSES = Object.keys(GOOSE);
