// Home view — moving things: the ION tram (baked once into a sprite), Canada geese, light sprites.
import { mix, hash, createBuffer, put, quantize } from './core.js';
import { R, ditherCanvas, spriteCanvas, clamp } from './home-paint.js';

/**
 * ION Flexity tram, side-on, heading right: five articulated low-floor sections, white with the blue
 * band, dark tinted windows lit warm with passenger silhouettes, doors, rounded cab ends, pantograph
 * (reaching `wireGap` px above the roof), headlight and tail lights.
 */
export function buildTram(k, pal, wireGap) {
  const S = (v) => Math.max(1, R(v * k));
  const segs = [S(34), S(14), S(30), S(14), S(34)];
  const gap = 1;
  const len = segs.reduce((a, b) => a + b, 0) + gap * (segs.length - 1);
  const bh = Math.max(11, S(18));
  const top = wireGap + 1;                 // body top row inside the sprite
  const h = top + bh;
  const buf = createBuffer(len + 2, h);
  const T = pal.tram, IN = pal.ink, GW = pal.glow, MT = pal.metal;
  const P = (x, y, c) => put(buf, x, y, c, 1);
  // vertical structure (rows relative to body top)
  const rWin0 = Math.max(2, R(bh * 0.16)), rWin1 = R(bh * 0.6);       // window band
  const rBand0 = R(bh * 0.66), rBand1 = R(bh * 0.8);                 // blue band
  const windows = [];
  let x0 = 0;
  segs.forEach((sw, si) => {
    const isCab = si === 0 || si === segs.length - 1, front = si === segs.length - 1;
    for (let x = x0; x < x0 + sw; x++) {
      const u = x - x0;
      for (let r = 0; r < bh; r++) {
        // rounded cab noses
        if (isCab) {
          const e = front ? x0 + sw - 1 - x : u;              // distance from the nose
          if (r < 3 && e < 3 - r) continue;
          if (r > bh - 3 && e < r - (bh - 3)) continue;
        }
        let c = r < 2 ? T[5] : mix(T[4], T[5], 0.5 - r / bh * 0.5);
        if (r === 0) c = hash(x, 0, 1) < 0.35 ? mix(T[5], GW[4], 0.5) : T[3];        // roof edge: cool, a few glints of the glow
        if (r >= rBand0 && r < rBand1) c = r === rBand0 ? T[3] : r < rBand1 - 1 ? T[2] : T[1];
        if (r >= rBand1) c = mix(T[4], T[3], 0.35);
        if (r === bh - 1) c = IN[1];
        if (r >= rWin0 && r < rWin1) {
          // windows: dark tint, warm interior; 1 px white pillars
          const pitch = S(7);
          const wu = (u + 2) % pitch;
          let inWin = wu !== 0;
          if (isCab) { const e = front ? x0 + sw - 1 - x : u; if (e < S(5)) inWin = e > 0 && r < rWin1 - 1; }
          if (inWin) {
            const wr = r - rWin0, wh = rWin1 - rWin0;
            // tinted glass: cool sky reflection at the top, warm cabin light below
            c = wr < 2 ? mix(T[0], T[3], wr === 0 ? 0.4 : 0.15) : wr === wh - 1 ? mix(T[0], GW[0], 0.5) : (wr === 2 ? GW[3] : GW[2]);
            // passengers: heads and shoulders against the light
            const seat = Math.floor((u + 2) / pitch) * 13 + si * 101;
            if (hash(seat, 1, 7) < 0.7 && !(isCab && (front ? x0 + sw - 1 - x : u) < S(5))) {
              const px = (seat * 7) % Math.max(2, pitch - 3) + 1, d = wu - px;
              if (wr >= wh - 3 && Math.abs(d) <= 1) c = IN[2];
              if (wr >= 2 && wr < wh - 3 && (d === 0 || d === 1) && wr >= wh - 5) c = IN[2];
            }
            if (isCab && (front ? x0 + sw - 1 - x : u) < S(5)) c = mix(T[0], T[3], (r - rWin0) % 3 === 0 ? 0.4 : 0.1);   // windshield
          }
        }
        P(x, top + r, c);
      }
    }
    // doors (two per long section, one per short)
    const doorW = S(5);
    const doorXs = sw > S(20) ? [x0 + R(sw * 0.33) - (doorW >> 1), x0 + R(sw * 0.72) - (doorW >> 1)] : [x0 + R(sw / 2) - (doorW >> 1)];
    if (isCab) doorXs.splice(front ? 1 : 0, 1);
    for (const dx of doorXs) {
      for (let r = rWin0 - 1; r < bh - 1; r++) {
        for (let x = dx; x < dx + doorW; x++) {
          const edge = x === dx || x === dx + doorW - 1;
          let c = edge ? T[4] : (r < rWin1 ? (r < rWin0 + 1 ? mix(T[0], T[3], 0.3) : mix(GW[1], T[0], 0.35)) : mix(T[4], T[3], 0.3));
          if (x === dx + (doorW >> 1)) c = r < rWin1 ? IN[1] : T[3];
          if (r >= rBand0 && r < rBand1 && !edge) c = T[2];
          P(x, top + r, c);
        }
      }
      P(dx + 1, top + rWin0 - 2, GW[3]);                       // door indicator light
    }
    // underframe skirt / bogie hint
    for (let x = x0 + 2; x < x0 + sw - 2; x++) if ((x - x0) % S(14) < S(5)) P(x, top + bh - 1, IN[0]);
    // roof equipment
    if (si === 2 || isCab) {
      const ex = x0 + R(sw * (si === 2 ? 0.15 : 0.3)), ew = S(si === 2 ? 9 : 10);
      for (let x = ex; x < ex + ew; x++) { P(x, top - 1, MT[1]); P(x, top - 2, x === ex ? MT[0] : MT[2]); }
    }
    windows.push({ x0, w: sw });
    x0 += sw + gap;
    if (si < segs.length - 1) for (let r = 1; r < bh - 1; r++) P(x0 - 1, top + r, r >= rWin0 && r < rWin1 ? IN[2] : r >= rBand0 && r < rBand1 ? T[1] : T[3]);  // bellows
  });
  // lights
  const hy = top + rBand1 + 1;
  P(len - 2, hy, GW[5]); P(len - 3, hy, GW[4]); P(len - 2, hy - 1, GW[4]);
  P(0 + 1, hy, pal.signal[0]); P(0 + 2, hy, pal.signal[0]);
  P(len - 2, top + 3, GW[4]);                                   // destination sign glow
  for (let x = len - S(10); x < len - S(3); x++) P(x, top + 1, mix(GW[2], T[0], 0.4));
  // pantograph on the centre section: Z-arm up to the contact wire
  const pc = segs[0] + segs[1] + 2 + R(segs[2] * 0.55);
  const pb = top - 1;
  for (let x = pc - 2; x <= pc + 2; x++) P(x, pb, IN[2]);
  const midY = R((pb + 1) / 2), arm = S(5);
  for (let i = 0; i <= pb - midY; i++) P(pc - R(arm * i / Math.max(1, pb - midY)), pb - i, MT[1]);
  for (let i = 0; i <= midY - 1; i++) P(pc - arm + R(arm * 0.8 * i / Math.max(1, midY - 1)), midY - i, MT[2]);
  P(pc - arm, midY, MT[3]);
  for (let x = pc - arm - 2; x <= pc + 1; x++) P(x, 0, x === pc - arm ? GW[4] : MT[2]);
  P(pc - arm - 2, 0, MT[3]);
  const colors = [...T, ...IN, ...GW, ...MT, pal.signal[0]];
  const canvas = quantize(buf, pal, { colors, dither: 10 });
  // window light thrown onto the snow below (slides with the tram)
  const lh = Math.max(3, S(5));
  const light = ditherCanvas(len + 6, lh, (x, y) => {
    const u = x - 3;
    let a = 0;
    for (const s of windows) if (u >= s.x0 + 2 && u < s.x0 + s.w - 2) a = 0.34;
    if (!a) return null;
    return [y < 1 ? pal.ground[7] : pal.ground[6], a * (1 - y / lh) * (x % 7 < 5 ? 1 : 0.4)];
  });
  // headlight beam: a thin wedge of light along the rails, bright at the lamp, fading in flat steps
  const bl = S(54), bhh = Math.max(5, S(7));
  const beam = ditherCanvas(bl, bhh, (x, y) => {
    const u = x / bl, rr = y / (bhh - 1);                     // rr 0 = lamp height, 1 = railhead
    const reach = 0.25 + 0.75 * Math.pow(rr, 0.8);              // the beam spreads as it drops to the rails
    if (u > reach || (y < 1 && u > 0.12)) return null;
    const f = 1 - u / reach;
    const c = f > 0.75 ? GW[5] : f > 0.45 ? GW[4] : GW[3];
    return [c, f > 0.25 ? 1 : f * 3.2];
  });
  return { canvas, len, h, bodyH: bh, top, light, beam, hy };
}

// ── Canada geese ─────────────────────────────────────────────────────────────────────────────────
export function buildGeese(pal) {
  const G = pal.goose;
  const map = { K: G[0], D: G[1], B: G[2], T: G[3], W: G[4], L: G[0], E: mix(G[3], G[4], 0.5).map(Math.round) };
  // E is not in the palette as a mix → use W/T alternation instead
  map.E = G[4];
  // Canada geese at ~12 px: the read is a black neck + white chinstrap on a grey-brown body, a pale
  // breast, a black tail with a white undertail. Facing right; flipped for the other way.
  const stand = [            // neck-up sentinel
    '         KK ',
    '         KKK',
    '        WWK ',
    '         K  ',
    '         K  ',
    '    BBDDDK  ',
    '  KBBBBDDTT ',
    ' KKBBBBBTTT ',
    '  WBBDBTTTT ',
    '   WWTTTTT  ',
    '    K   K   ',
  ];
  const honk = [             // stretched up, bill open
    '         KK K',
    '         KKK ',
    '        WWKKK',
    '         K   ',
    '         K   ',
    '    BBDDDK   ',
    '  KBBBBDDTT  ',
    ' KKBBBBBTTT  ',
    '  WBBDBTTTT  ',
    '   WWTTTTT   ',
    '    K   K    ',
  ];
  const peck = [             // head down, grazing
    '            ',
    '            ',
    '            ',
    '            ',
    '   BBBDD    ',
    ' KBBBBBDDK  ',
    'KKBBBBBBTK  ',
    ' WBBDBBTTTK ',
    '  WWTTTTT KK',
    '          WK',
    '    K   K   ',
  ];
  const walkA = [
    '         KK ',
    '         KKK',
    '        WWK ',
    '        K   ',
    '        K   ',
    '    BBDDK   ',
    '  KBBBBDDTT ',
    ' KKBBBBBTTT ',
    '  WBBDBTTTT ',
    '   WWTTTTT  ',
    '   K     K  ',
  ];
  const walkB = [
    '            ',
    '         KK ',
    '         KKK',
    '        WWK ',
    '        K   ',
    '    BBDDK   ',
    '  KBBBBDDTT ',
    ' KKBBBBBTTT ',
    '  WBBDBTTTT ',
    '   WWTTTTT  ',
    '     KK     ',
  ];
  // flying, heading left (for the V): wings up / level / down
  const fly = [
    ['    DD   ', '   DDD   ', 'KKBBBBWK ', ' W       '],
    ['         ', '  DDDDD  ', 'KKBBBBWK ', ' W       '],
    ['         ', '         ', 'KKBBBBWK ', ' W DDD   ', '   DD    '],
  ];
  // the hero goose: big, near, unimpressed (wide screens only)
  const hero = [
    '    KKK             ',
    '   KKKKK            ',
    '  KKKWWK            ',
    '   KKWWW            ',
    '     KWW            ',
    '     KK             ',
    '     KK             ',
    '     KKK            ',
    '      KK            ',
    '      KK            ',
    '      KWBBB         ',
    '     WWBBDDBBR      ',
    '    WWWTBDDDBBBR    ',
    '    WWWTTBDDDDBBRK  ',
    '     WWTTTBBDDDBBKK ',
    '      WTTTTTBBBBWWK ',
    '        TTTTTTTWW   ',
    '          L   L     ',
    '          L   L     ',
    '         LL  LL     ',
  ];
  const heroMap = { ...map, R: pal.cloud[4] };
  const sp = (rows, flip) => spriteCanvas(rows, map, flip);
  return {
    stand: [sp(stand), sp(stand, true)], peck: [sp(peck), sp(peck, true)], honk: [sp(honk), sp(honk, true)],
    // silhouettes in headlight colour, drawn 1 px offset behind a goose to rim-light it
    rim: Object.fromEntries([['stand', stand], ['honk', honk]].map(([n, rows]) => [n, spriteCanvas(rows, Object.fromEntries('KDBTWL'.split('').map((ch) => [ch, pal.glow[3]])), true)])),
    walk: [[sp(walkA), sp(walkB)], [sp(walkA, true), sp(walkB, true)]],
    fly: fly.map((f) => sp(f)),
    hero: spriteCanvas(hero, heroMap), heroH: hero.length,
    w: 12, h: 11,
  };
}

/** Lamp-style soft glow sprite (for celebrate sparkles etc.). */
export function sparkle(pal) {
  return ditherCanvas(7, 7, (x, y) => {
    const d = Math.abs(x - 3) + Math.abs(y - 3);
    if (x !== 3 && y !== 3) return d <= 1 ? [pal.glow[4], 0.8] : null;
    return [d === 0 ? pal.glow[5] : d === 1 ? pal.glow[4] : pal.glow[3], clamp(1.2 - d * 0.25)];
  });
}
