// Home view — the mid plane (mist-lit snow at the building feet, the dark tree band the lit ION
// glides against, the far-side station with its riders, lamps, catenary poles and wire) and the
// foreground (embankment, bank with fence and reeds, frozen Laurel Lake, snowbanks, props).
import { sample, mix, hash, rng, fbm, put, quantize, bayer } from './core.js';
import { clamp, lerp, sstep, R, layerOver, commit, getRGB, glowE, line, covered } from './home-paint.js';
import { skyColour } from './home-sky.js';
import { PINK } from './home-campus.js';

// ── trees (backlit: dark masses, a warm rim on the glow side, cool snow loads on the boughs) ──────
function bareTree(buf, x, yb, h, pal, winter, seed, sunX, rimK = 1) {
  const g = rng(seed);
  const wood = pal.plant[0], woodLit = mix(pal.plant[3], pal.cloud[3], 0.45);
  const sun = x < sunX ? 1 : -1;
  const branch = (x0, y0, ang, len, depth) => {
    const x1 = x0 + Math.cos(ang) * len, y1 = y0 - Math.sin(ang) * len;
    const n = Math.max(1, Math.ceil(len * 1.2));
    for (let i = 0; i <= n; i++) {
      const px = R(lerp(x0, x1, i / n)), py = R(lerp(y0, y1, i / n));
      if (depth >= 3) { put(buf, px, py, mix(pal.plant[1], getRGB(buf, px, py), depth >= 4 ? 0.55 : 0.3), 1); continue; }
      put(buf, px, py, wood, 1);
      if (depth === 0 && h > 20) put(buf, px - sun, py, wood, 1);
      if (depth <= 1 && rimK > 0 && hash(px, py, 3) < 0.45) put(buf, px + sun, py, woodLit, 1);
    }
    if (depth >= 4 || len < 2.2) return;
    const kids = depth === 0 ? 3 : 2;
    for (let i = 0; i < kids; i++) {
      const t = depth === 0 ? 0.5 + i * 0.2 + g() * 0.08 : 0.6 + g() * 0.4;
      const bx = lerp(x0, x1, t), by = lerp(y0, y1, t);
      let a2 = ang + (i - (kids - 1) / 2) * (0.5 + g() * 0.3) + (g() - 0.5) * 0.2;
      a2 = lerp(a2, Math.PI / 2, 0.25);
      branch(bx, by, a2, len * (0.66 + g() * 0.14), depth + 1);
      if (winter && depth <= 1 && g() < 0.7) put(buf, R(bx), R(by) - 1, pal.ground[4], 1);
    }
  };
  branch(x, yb, Math.PI / 2 + (g() - 0.5) * 0.14, h * 0.36, 0);
}
/** A spruce with its own silhouette: uneven tiers, a slight lean, snow clumped on each tier's top. */
function spruce(buf, x, yb, h, pal, winter, seed, sunX, o = {}) {
  const g = rng(seed);
  const sunSide = x < sunX ? 1 : -1;
  const top = yb - h;
  const tiers = 4 + (g() * 4 | 0), lean = (g() - 0.5) * 0.12, maxHW = h * (0.24 + g() * 0.08);
  const dark = o.dark || pal.plant[0], mid = o.mid || pal.plant[1];
  const rim = mix(pal.plant[3], pal.cloud[3], 0.5);
  const tierOff = [...Array(tiers)].map(() => g());
  for (let y = top; y < yb - 1; y++) {
    const v = (y - top) / h;
    const ti = Math.min(tiers - 1, Math.floor(v * tiers)), tf = v * tiers - ti;
    let hw = maxHW * ((ti + 1) / tiers) * (0.35 + 0.65 * Math.pow(tf, 0.7)) + 0.4;
    hw *= 0.85 + tierOff[ti] * 0.3;
    const xc = x + R((yb - y) * lean);
    const l = R(hw + (hash(y, seed, 1) - 0.5) * 1.4), r = R(hw + (hash(y, seed, 2) - 0.5) * 1.4);
    for (let dx = -l; dx <= r; dx++) {
      const edge = dx * sunSide;
      let c = edge > hw * 0.3 ? mid : dark;
      if (winter && tf < 0.22 && dx * sunSide > -hw * 0.6 && hash((xc + dx) >> 1, y, seed) < 0.7) c = tf < 0.1 ? pal.ground[3] : pal.ground[2];   // snow load on the tier top
      else if (winter && tf > 0.85 && Math.abs(dx) < hw * 0.6) c = mix(dark, pal.ink[0], 0.5);                 // dark under-bough
      if ((dx === r && sunSide > 0) || (dx === -l && sunSide < 0)) c = winter && tf < 0.3 ? mix(pal.ground[6], pal.cloud[4], 0.4) : rim;  // warm rim
      put(buf, xc + dx, y, c, 1);
    }
  }
  put(buf, x + R(h * lean), top - 1, winter ? pal.ground[5] : rim, 1);
  for (let y = yb - 2; y < yb; y++) put(buf, x, y, pal.ink[0], 1);
}
function roundTree(buf, x, yb, h, pal, seed, sunX) {
  // summer deciduous crown, backlit: dark body, warm-lit fringe on the glow side
  const cr = h * 0.42, cy = yb - h + cr;
  for (let y = R(cy - cr); y < R(cy + cr); y++) for (let dx = -R(cr * 1.1); dx <= R(cr * 1.1); dx++) {
    const nx = dx / (cr * 1.1), ny = (y - cy) / cr;
    const n = fbm((x + dx) / 4, y / 4, 3, seed);
    const d = nx * nx + ny * ny - (0.55 + n * 0.6);
    if (d > 0) continue;
    const side = (x + dx < sunX ? 1 : -1) * nx;
    let l = clamp(0.18 + side * 0.25 - ny * 0.15 + (n - 0.5) * 0.5);
    if (d > -0.12 && (side > 0.1 || ny < -0.4)) l = 0.75;                                      // rim
    put(buf, x + dx, y, sample(pal.plant, l * 0.8), 1);
  }
  for (let y = R(cy + cr * 0.6); y < yb; y++) put(buf, x, y, pal.plant[0], 1);
}

export function paintMid(comp, L, pal, season, campus) {
  const { W, B, k, cx, sx } = L;
  const Rl = L.R;
  const winter = season !== 'summer';
  const buf = layerOver(comp);
  const S = (v) => Math.max(1, R(v * k));
  const GN = pal.ground, PL = pal.plant;
  const near = (x) => Math.exp(-Math.pow((x - sx) / (90 * k + 30), 2));
  const mist = (x) => mix(skyColour(pal, 0.97, 0.4 + near(x) * 0.6), pal.glow[2], 0.1 + near(x) * 0.3);
  // mist-lit snow (or lawn) at the building feet
  for (let y = B; y <= Rl; y++) for (let x = 0; x < W; x++) {
    const v = (y - B) / (Rl - B);
    const n = fbm(x / 26, y / 3, 3, 5);
    let c = winter ? sample(GN, 0.5 - v * 0.2 + (n - 0.5) * 0.1) : sample(GN, 0.3 - v * 0.1 + (n - 0.5) * 0.14);
    c = mix(c, mist(x), clamp(0.42 - v * 1.2));
    if (y === B) c = mix(c, pal.ink[2], 0.4);
    put(buf, x, y, c, 1);
  }
  for (const s of campus.spill) glowE(buf, s.x, B + 2, s.w + S(4), S(3), s.c, 0.45, 1.5);

  // far tree mass: a continuous wood, hazed by the mist at its crown, darkening toward the track
  const bandBot = Rl - S(3);
  const g = rng(31);
  const massTop = new Int16Array(W);
  for (let x = 0; x < W; x++) {
    const n = fbm(x / (16 * k), 0.5, 3, 44), n2 = fbm(x / (4 * k), 2.5, 2, 45);
    massTop[x] = R(B + S(13) - n * S(12) - n2 * S(5));
  }
  // spruce spires breaking the canopy line
  for (let x = R(g() * 6); x < W; x += R((5 + g() * 11) * k)) {
    const hh = S(5 + g() * 9), w2 = hh * (0.22 + g() * 0.1);
    for (let dx = -R(w2); dx <= R(w2); dx++) {
      const xx = x + dx; if (xx < 0 || xx >= W) continue;
      massTop[xx] = Math.min(massTop[xx], R(massTop[x] - hh * (1 - Math.abs(dx) / (w2 + 0.5)) + (hash(xx, 1, 4) < 0.5 ? 1 : 0)));
    }
  }
  for (let x = 0; x < W; x++) for (let y = massTop[x]; y < bandBot; y++) {
    const v = (y - massTop[x]) / Math.max(1, bandBot - massTop[x]);
    let c = mix(mix(PL[1], PL[2], 0.5), mist(x), clamp(0.3 - v * 1.0));
    c = mix(c, PL[0], clamp(v * 1.1 - 0.1));
    if (y === massTop[x] && hash(x >> 1, 7, 8) < 0.35 + near(x) * 0.6) c = mix(PL[3], pal.cloud[3], 0.2 + near(x) * 0.5);   // warm rim on the canopy line
    if (winter && y > massTop[x] + 1 && fbm(x / 5, y / 1.2, 2, 9) > 0.7 && v < 0.5) c = mix(GN[2], c, 0.3);                 // snow lying in the crowns
    put(buf, x, y, c, 1);
  }
  // bare deciduous trees reaching above the wood (fine twigs against the mist) — kept low in front of landmarks
  const lowZone = (x) => { const d = Math.abs(x - cx) / k; return d < 70 ? 0.55 : d < 110 ? 0.8 : 1; };
  const trees = [];
  for (let x = -6 + R(g() * 8); x < W + 10; x += R((13 + g() * 14) * k)) {
    const kind = g();
    trees.push({ x, yb: bandBot - S(2) - R(g() * S(4)), h: Math.max(8, R((26 + g() * 22) * k * lowZone(x))), spruce: kind < 0.45, seed: 100 + x * 7 });
  }
  trees.sort((a, b) => a.yb - b.yb);
  for (const t of trees) {
    if (t.spruce) spruce(buf, t.x, t.yb, R(t.h * 0.8), pal, winter, t.seed, sx);
    else if (winter) bareTree(buf, t.x, t.yb, t.h, pal, winter, t.seed, sx);
    else roundTree(buf, t.x, t.yb, R(t.h * 0.85), pal, t.seed, sx);
  }

  // the ION station on the far side of the track, centred where the tram stops
  const stopX = cx + S(4);                                   // tram centre when it dwells
  const px0 = stopX - S(72), px1 = stopX + S(62);
  const pTop = Rl - S(4), cTop = Rl - S(17);
  for (let y = pTop; y < Rl; y++) for (let x = px0; x < px1; x++) {
    let c = y === pTop ? pal.stone[4] : y === pTop + 1 ? pal.glow[3] : pal.stone[1];                  // tactile edge strip
    if (y === pTop + 1 && (x & 1)) c = pal.glow[2];
    put(buf, x, y, c, 1);
  }
  // shelters: glass boxes lit from inside, a bench
  for (const f of [0.2, 0.62]) {
    const shx = px0 + R((px1 - px0) * f), shw = S(16);
    for (let y = cTop + S(5); y < pTop; y++) for (let x = shx; x < shx + shw; x++) {
      const c = x === shx || x === shx + shw - 1 ? pal.metal[1] : mix(getRGB(buf, x, y), pal.glass[3], 0.3);
      put(buf, x, y, c, 1);
    }
    for (let x = shx + 2; x < shx + shw - 2; x++) put(buf, x, pTop - S(4), pal.metal[1], 1);
  }
  glowE(buf, (px0 + px1) / 2, pTop - S(4), (px1 - px0) * 0.55, S(10), pal.glow[2], 0.35, 1.5);
  // canopy on posts with downlights
  for (let x = px0 + 2; x < px1; x += S(22)) for (let y = cTop + 2; y < pTop; y++) put(buf, x, y, pal.ink[1], 1);
  for (let x = px0 - 2; x < px1 + 2; x++) {
    put(buf, x, cTop, winter ? mix(GN[5], pal.cloud[4], near(x) * 0.5) : pal.metal[3], 1);
    put(buf, x, cTop + 1, pal.metal[1], 1);
    put(buf, x, cTop + 2, pal.ink[1], 1);
    if ((x - px0) % S(8) === 3 && x < px1 - 1) { put(buf, x, cTop + 3, pal.glow[5], 1); glowE(buf, x, cTop + 5, S(3), S(5), pal.glow[3], 0.14, 2); }
  }
  if (winter) for (let x = px0 - 2; x < px1 + 2; x++) if (hash(x, 5, 5) < 0.5) put(buf, x, cTop - 1, GN[6], 1);
  // the blue ION sign pillar with its white "i"
  const sgx = px1 - S(6);
  for (let y = cTop - S(4); y < pTop; y++) { put(buf, sgx, y, pal.tram[2], 1); put(buf, sgx + 1, y, pal.tram[1], 1); }
  for (let y = cTop - S(4); y < cTop + S(3); y++) for (let x = sgx - 2; x < sgx + 3; x++) put(buf, x, y, x === sgx - 2 ? pal.tram[3] : pal.tram[2], 1);
  const iy = cTop - S(4) + 1;
  put(buf, sgx, iy, pal.tram[5], 1); for (let y = iy + 2; y < cTop + S(3) - 1; y++) put(buf, sgx, y, pal.tram[5], 1);
  // riders (seen when the tram is away): toques, a co-op suitcase, a Tim Hortons cup, a backpack
  const riders = [[0.1, 7, 'cup'], [0.16, 6, 'toque'], [0.34, 7, 'case'], [0.46, 6, 'pack'], [0.52, 7, 'plain'], [0.82, 6, 'toque2'], [0.9, 7, 'plain']];
  const inkB = pal.ink[1], lit = (x, y) => mix(pal.ink[3], pal.glow[2], 0.4);
  for (const [f, hh0, kind] of riders) {
    const x = px0 + R((px1 - px0) * f), hh = Math.max(6, S(hh0));
    for (let y = pTop - hh; y < pTop; y++) {
      const yy = y - (pTop - hh);
      if (yy < 2) {
        const hat = kind === 'toque' ? pal.signal[0] : kind === 'toque2' ? pal.glow[2] : inkB;
        put(buf, x, y, yy === 0 ? hat : inkB, 1); put(buf, x + 1, y, yy === 0 ? hat : inkB, 1);
        continue;
      }
      const body = yy > 2 && yy < hh - 2;
      put(buf, x - (body ? 1 : 0), y, inkB, 1); put(buf, x, y, inkB, 1); put(buf, x + 1, y, lit(x, y), 1);
      if (kind === 'pack' && yy > 2 && yy < 5) put(buf, x - 2, y, pal.glass[2], 1);
    }
    if (kind === 'case') {                                    // rolling suitcase + handle
      const bx = x + 3;
      for (let y = pTop - S(4); y < pTop; y++) for (let xx = bx; xx < bx + Math.max(2, S(3)); xx++) put(buf, xx, y, y === pTop - S(4) ? pal.tram[3] : pal.tram[1], 1);
      put(buf, bx, pTop - S(4) - 1, pal.metal[2], 1); put(buf, x + 2, pTop - S(4), pal.metal[2], 1);
    }
    if (kind === 'cup') { put(buf, x + 2, pTop - hh + 4, pal.brick[3], 1); put(buf, x + 2, pTop - hh + 3, pal.ground[7], 1); }
  }
  // lamp posts on the far side of the track: warm halos on the dark wood and pools on the snow
  const lamps = [];
  for (let xw = 30; xw < 500; xw += 52) for (const sgn of [1, -1]) {
    const x = stopX + sgn * R((xw + 50) * k);
    if (x > -4 && x < W + 4) lamps.push(x);
  }
  const lampTop = pTop - S(14);
  for (const x of lamps) {
    glowE(buf, x, lampTop + 1, S(8), S(7), pal.glow[2], 0.35, 2);
    glowE(buf, x, lampTop + 1, S(3), S(3), pal.glow[4], 0.45, 1.5);
    glowE(buf, x, pTop + 1, S(10), S(2.5), pal.glow[3], 0.55, 1.2);
    for (let y = lampTop + 1; y < pTop + 1; y++) put(buf, x, y, pal.ink[1], 1);
    put(buf, x - 1, lampTop, pal.ink[2], 1); put(buf, x, lampTop, pal.ink[2], 1); put(buf, x + 1, lampTop, pal.ink[2], 1);
    put(buf, x - 1, lampTop + 1, pal.glow[4], 1); put(buf, x, lampTop + 1, pal.glow[5], 1); put(buf, x + 1, lampTop + 1, pal.glow[4], 1);
    if (winter) put(buf, x, lampTop - 1, GN[5], 1);
  }
  // overhead contact system: thin poles BEHIND the tram, messenger + contact wire in dark sky tones
  const cw = Rl - S(29), mw = Rl - S(33), span = S(76);
  const poleX = [];
  for (let x = ((stopX - S(48)) % span) - span; x < W + span; x += span) poleX.push(x);
  for (const x of poleX) {
    const top = mw - S(3);
    for (let y = top; y < Rl; y++) put(buf, x, y, y < massTop[clamp(x, 0, W - 1)] ? pal.ink[2] : pal.ink[0], 1);
    for (let i = 0; i <= S(7); i++) put(buf, x + i, top + 1, pal.ink[2], 1);
    line(buf, x, top + S(5), x + S(7), top + 1, pal.ink[1], 1);
    put(buf, x, top - 1, winter ? GN[5] : pal.ink[3], 1);
  }
  for (let i = 0; i < poleX.length - 1; i++) {
    const a = poleX[i] + S(7), b = poleX[i + 1] + S(7);
    for (let x = a; x < b; x++) {
      const u = (x - a) / (b - a), sag = R(4 * k * u * (1 - u) * 2);
      const behind = getRGB(buf, x, mw + sag);
      put(buf, x, mw + sag, mix(pal.ink[2], behind, 0.35), 1);
      put(buf, x, cw, near(x) > 0.5 && hash(x >> 2, 1, 2) < 0.25 ? mix(pal.ink[3], pal.cloud[3], 0.5) : mix(pal.ink[1], getRGB(buf, x, cw), 0.45), 1);
      if ((x - a) % S(10) === S(5)) for (let y = mw + sag + 1; y < cw; y++) put(buf, x, y, mix(pal.ink[3], getRGB(buf, x, y), 0.5), 1);
    }
  }
  const colors = [...pal.ground, ...pal.plant, ...pal.ink, ...pal.glow, ...pal.stone.slice(1, 6), ...pal.cloud.slice(1, 5), ...pal.brick.slice(2), ...pal.sky.slice(4, 11), ...pal.metal.slice(0, 4), ...pal.tram, pal.signal[0], ...pal.glass.slice(2, 4)];
  const canvas = quantize(buf, pal, { colors, dither: 12 });
  commit(comp, buf);
  return { canvas, lamps, lampTop, wireY: cw, poles: [], stopX, platform: { x0: px0, x1: px1, y: pTop } };
}

export function paintFore(comp, L, pal, season, mid) {
  const { W, H, k, cx, sx } = L;
  const Rl = L.R;
  const winter = season !== 'summer';
  const buf = layerOver(comp);
  const S = (v) => Math.max(1, R(v * k));
  const GN = pal.ground, WA = pal.water, IN = pal.ink, GW = pal.glow;
  const near = (x) => Math.exp(-Math.pow((x - sx) / (90 * k + 40), 2));
  const slopeB = Rl + S(8), pt = L.pondTop, pb = L.pondBot;
  const P = (x, y, c, a = 1) => put(buf, x, y, c, a);
  // ── rails, ballast, embankment ──
  for (let y = Rl - 1; y < slopeB; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y === Rl - 1) c = hash(x >> 1, 0, 4) < 0.2 + near(x) * 0.7 ? mix(pal.metal[3], GW[3], near(x) * 0.6) : pal.metal[2];   // railhead catching the glow
    else if (y === Rl) c = IN[1];
    else if (y < Rl + 3) c = x % 5 < 3 ? IN[2] : pal.stone[1];                                         // sleepers in ballast
    else {
      const v = (y - Rl - 3) / (slopeB - Rl - 3), n = fbm(x / 14, y / 3, 3, 8);
      c = winter ? sample(GN, 0.24 + v * 0.16 + (n - 0.5) * 0.12) : sample(GN, 0.16 + v * 0.16 + (n - 0.5) * 0.16);
      if (y === Rl + 3) c = winter ? mix(GN[5], GN[6], near(x)) : GN[3];
      if (!winter && hash(x, y, 5) < 0.18 && v < 0.4) c = pal.stone[2 + (hash(x, y, 6) * 2 | 0)];
    }
    P(x, y, c);
  }
  // ── the bank between the track and the lake: snow (or lawn), a half-buried split-rail fence ──
  for (let y = slopeB; y < pt; y++) for (let x = 0; x < W; x++) {
    const v = (y - slopeB) / (pt - slopeB), n = fbm(x / 22, y / 4, 3, 12);
    let c = winter ? sample(GN, 0.42 + (n - 0.5) * 0.12 + near(x) * 0.1 - v * 0.08) : sample(GN, 0.3 + (n - 0.5) * 0.16 + near(x) * 0.08 - v * 0.06);
    if (y === slopeB) c = winter ? GN[3] : GN[1];
    P(x, y, c);
  }
  const fy = R(lerp(slopeB, pt, 0.45)), fenceStep = S(22);
  for (let x = (cx % fenceStep) - fenceStep; x < W; x += fenceStep) {
    const ph = S(5) + (hash(x, 2, 7) < 0.4 ? 1 : 0);
    for (let y = fy - ph; y <= fy; y++) { P(x, y, pal.plant[1]); P(x + 1, y, x < sx ? mix(pal.plant[4], pal.cloud[2], 0.3) : pal.plant[2]); }
    if (winter) { P(x, fy - ph - 1, GN[6]); P(x + 1, fy - ph - 1, GN[5]); }
    if (hash(x, 3, 7) < 0.55) for (let i = 2; i < fenceStep; i++) {
      const yy = fy - S(3) + (i > fenceStep * 0.6 && hash(x, 4, 7) < 0.4 ? 1 : 0);
      P(x + i, yy, mix(pal.plant[2], pal.brick[1], 0.3));
      if (winter && hash(x + i, 1, 9) < 0.7) P(x + i, yy - 1, GN[6]);
    }
    if (winter) for (let dx = -1; dx <= 2; dx++) P(x + dx, fy + 1, GN[3]);
  }
  // ── the near shore line ──
  const shore = new Int16Array(W);
  for (let x = 0; x < W; x++) {
    const side = Math.max(0, Math.abs(x - cx) - 190 * k);
    shore[x] = Math.max(pt + S(6), R(pb + Math.sin(x / (38 * k) + 1.3) * 2 * k + (fbm(x / 50, 3, 2, 31) - 0.5) * 6 * k - Math.pow(side, 1.2) * 0.05));
  }
  // ── Laurel Lake: frozen in winter (clean sheen, scoured snow, long glints), open water in summer ──
  const axis = pt - 1;
  const ICE = [WA[0], WA[1], WA[2], WA[3], WA[4]];
  const ICEW = [pal.sky[3], pal.sky[5], pal.cloud[2], pal.cloud[3], pal.cloud[4], GW[3], GW[4]];
  const WATER = [pal.ink[1], WA[0], WA[1], WA[2], WA[3]];
  const streaks = [];
  { const g = rng(71); for (let i = 0; i < 3; i++) streaks.push({ y: R(lerp(pt + 2, pb - 3, 0.18 + i * 0.3 + g() * 0.1)), x0: R(sx - (30 + g() * 70) * k * (1 + i * 0.5)), len: R((60 + g() * 90) * k * (1 + i * 0.4)) }); }
  for (let y = pt; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (y >= shore[x]) continue;
      const v = (y - pt) / (pb - pt);
      // the mirror: what stands above the far shore, flipped, softened
      const sy = L.B + S(3) - (y - pt) * 2.4;
      const wob = winter ? 0 : R(Math.sin(y * 1.7) * 1.6 + (fbm(x / 7, y, 2, 25) - 0.5) * 3);
      const r0 = getRGB(comp, x + wob, sy), r1 = getRGB(comp, x + wob - 1, sy), r2 = getRGB(comp, x + wob + 1, sy);
      const refl = [(r0[0] * 2 + r1[0] + r2[0]) / 4, (r0[1] * 2 + r1[1] + r2[1]) / 4, (r0[2] * 2 + r1[2] + r2[2]) / 4];
      let c;
      if (winter) {
        // value from the mirrored scene (silhouettes read as darker bands), hue from two curated ramps:
        // cool ice everywhere, the sunset's colours where the glow is mirrored (clustered boundary, no mud)
        const lum = (refl[0] * 0.3 + refl[1] * 0.59 + refl[2] * 0.11) / 255;
        const b = clamp(0.18 + lum * 0.55 + (1 - v) * 0.12 + (fbm(x / 80, y / 3, 2, 28) - 0.5) * 0.06);
        const w = Math.pow(near(x), 0.8) * clamp(1.1 - v * 1.1) * clamp(lum * 1.6 - 0.3);
        c = w > 0.45 + bayer(x >> 2, y >> 1) * 0.16 ? sample(ICEW, b) : sample(ICE, 0.1 + b * 0.75);
        // wind-scoured snow lying on the ice: flat patches, lit lip on top, shadow under
        const sn = fbm(x / (44 * k), y / (3.6 * k), 3, 22);
        if (sn > 0.585) {
          const above = fbm(x / (44 * k), (y - 1) / (3.6 * k), 3, 22) <= 0.585;
          const below = fbm(x / (44 * k), (y + 1) / (3.6 * k), 3, 22) <= 0.585;
          c = above ? mix(GN[6], GN[7], near(x)) : below ? GN[3] : sn > 0.65 ? GN[5] : GN[4];
        }
        if (Math.abs(fbm(x / 34, y / 7, 2, 24) - 0.5) < 0.005 && sn < 0.56) c = mix(c, WA[4], 0.6);  // pale cracks
        for (const s of streaks) if ((y === s.y || (y === s.y + 1 && Math.abs(x - s.x0 - s.len / 2) < s.len * 0.25)) && x >= s.x0 && x < s.x0 + s.len && hash(x >> 3, y, 3) < 0.9) {
          const f = 1 - Math.abs((x - s.x0) / s.len - 0.5) * 2;
          c = f > 0.6 ? GW[4] : f > 0.3 ? WA[5] : WA[4];
        }
        if (shore[x] - y <= 1) c = mix(c, GN[2], 0.6);
      } else {
        // open water: the skyline mirrored, a step darker, broken into horizontal ripples; warm glints
        // under every lit window and a long glint column under the sunset gap
        const lum = (refl[0] * 0.3 + refl[1] * 0.59 + refl[2] * 0.11) / 255;
        const rip = fbm(x / 16, y / 0.8, 2, 26);
        const b = clamp(0.1 + lum * 0.62 + (rip - 0.5) * 0.35 - v * 0.08);
        const w = Math.pow(near(x), 0.8) * clamp(1.1 - v) * clamp(lum * 1.6 - 0.3) + (lum > 0.72 ? 0.5 : 0);
        c = w > 0.45 + bayer(x >> 2, y >> 1) * 0.16 ? sample(ICEW, b * 0.9) : sample(WATER, b * 0.85);
        if (near(x) > 0.5 && rip > 0.6 && (y % 2 === 0) && hash(x >> 2, y, 8) < near(x) * 0.7) c = GW[4];
        if (shore[x] - y <= 1) c = WA[0];
      }
      P(x, y, c);
    }
  }
  // lake rim: snow lip / grass edge, reeds and cattails
  for (let x = 0; x < W; x++) {
    const lip = R(1 + fbm(x / 9, 1, 2, 26) * 2);
    for (let i = 0; i < lip; i++) P(x, pt + i - 1, winter ? (i === 0 ? GN[6] : GN[4]) : GN[2]);
  }
  const g = rng(53);
  const reeds = (x0, yb, n) => {
    for (let j = 0; j < n; j++) {
      const rx = x0 + j * 2 + (g() < 0.3 ? 1 : 0), hh = S(5 + g() * 9), lean = g() < 0.5 ? 0 : (g() < 0.5 ? 1 : -1);
      for (let i = 0; i < hh; i++) P(rx + (i > hh * 0.6 ? lean : 0), yb - i, i > hh - 3 && g() < 0.5 ? pal.brick[1] : (j % 2 ? pal.plant[1] : pal.plant[2]));
      if (g() < 0.45) { P(rx + lean, yb - hh + 1, pal.brick[1]); P(rx + lean, yb - hh + 2, pal.brick[0]); if (winter) P(rx + lean, yb - hh, GN[6]); }
    }
  };
  for (let x = R(g() * 6); x < W; x += R((22 + g() * 34) * k)) reeds(x, pt + 1, 1 + (g() * 3 | 0));
  // ── near snow (or lawn): two broad swells, crests rim-lit by the glow behind, cool faces toward us ──
  const crests = [0, 22].map((o, i) => ({ o: o * k, a: (2 + i * 3) * k, l: (46 + i * 30) * k, p: i * 2.3 }));
  for (let x = 0; x < W; x++) {
    const cy = crests.map((cr) => shore[x] + cr.o + Math.sin(x / cr.l + cr.p) * cr.a + (fbm(x / 50, cr.p, 2, 33) - 0.5) * 5 * k);
    for (let y = shore[x]; y < H; y++) {
      let i = 0;
      for (let j = 1; j < cy.length; j++) if (y >= cy[j]) i = j;
      const dy = y - Math.max(shore[x], cy[i]);
      const v = (y - pb) / Math.max(1, H - pb), n = fbm(x / 40, y / 10, 2, 27);
      let c;
      if (winter) {
        c = sample(GN, 0.44 - Math.min(dy, 30) * 0.005 - v * 0.14 + (n - 0.5) * 0.06 + near(x) * 0.04);
        if (dy === 0) c = i === 0 ? GN[5] : mix(GN[6], GN[7], near(x));
        else if (dy === 1 && i > 0) c = GN[5];
        if (hash(x, y, 41) < 0.006 && v < 0.6) c = GN[7];
        const wl = fbm(x / 60, y / 1.6, 2, 35);
        if (dy > 2 && Math.abs(wl - 0.5) < 0.006 && fbm(x / 90, y / 20, 2, 36) > 0.55) c = mix(c, GN[5], 0.7);   // wind-carved ripples
      } else {
        // backlit swells: a warm sunset-facing highlight on each crest, cool dark green in the troughs
        c = sample(GN, 0.3 - Math.min(dy, 24) * 0.009 - v * 0.14 + (n - 0.5) * 0.05);
        if (dy === 0) c = mix(GN[6], GN[7], near(x));
        else if (dy === 1) c = GN[5];
        else if (dy === 2) c = GN[4];
        else if (dy < 5) c = GN[3];
        const tuft = hash(x, (y / 3) | 0, 40);
        if (dy > 4 && tuft < 0.035) c = GN[3];                                                       // grass tufts
      }
      P(x, y, c);
    }
  }
  // ── the desire path: trampled diagonally from the bottom left toward the station, boot prints ──
  const path = (u) => [R(cx - 120 * k + u * 90 * k + Math.sin(u * 4) * 10 * k), R(H + 2 - u * (H + 2 - (pb - S(2))))];
  if (winter) {
    for (let i = 0; i <= 140; i++) {
      const u = i / 140, [x, y] = path(u);
      if (y < shore[clamp(x, 0, W - 1)] - 1) break;
      const hw = R(lerp(4, 1.5, u) * k);
      for (let dx = -hw; dx <= hw; dx++) P(x + dx, y, Math.abs(dx) === hw ? GN[2] : mix(GN[2], GN[3], 0.5));
      if (i % 4 === 0) P(x + ((i >> 2) & 1 ? 1 : -1) * Math.max(1, hw - 1), y, GN[2]);
    }
    // the trail goes on across the ice and up the bank toward the platform
    const [ex] = path(1);
    for (let i = 0; i < 40; i++) {
      const u = i / 40, x = R(lerp(ex, mid.stopX - S(30), u) + (i & 1)), y = R(lerp(pb - S(3), slopeB + 1, u));
      if (i % 2 === 0) P(x, y, GN[3]);
    }
  }
  // ── wide screens: props in the near snow, outside the UI column ──
  const props = [];
  if (W > 420) {
    const yAt = (x, d) => shore[clamp(x, 0, W - 1)] + S(d);
    // a bench and a tall lamp, with the lamp's long cool shadow toward us and its warm pool
    const bx = cx - R(250 * k), lx = cx - R(214 * k);
    if (bx > 10) {
      const by = yAt(bx, 30), bw = S(28);
      for (let x = bx - 2; x < bx + bw + 6; x++) P(x, by + 1, GN[2]);
      for (let x = bx; x < bx + bw; x++) {
        P(x, by - S(9), pal.brick[1]); P(x, by - S(7), pal.brick[1]);
        P(x, by - S(4), pal.brick[2]); P(x, by - S(3), pal.brick[0]);
        if (winter) { P(x, by - S(5), GN[6]); P(x, by - S(10), GN[6 + (hash(x, 1, 1) < 0.5 ? 1 : 0)]); }
      }
      for (const lx2 of [bx + 1, bx + bw - 2]) for (let y = by - S(9); y <= by; y++) P(lx2, y, IN[2]);
    }
    if (lx > 6) {
      const ly = yAt(lx, 40), top = ly - S(46);
      // shadow: cast by the afterglow behind, falling toward the viewer and away from the sun
      for (let i = 0; i < S(70); i++) { const x = lx + 1 + R(i * 0.35 * Math.sign(lx - sx)), y = ly + 1 + R(i * 0.5); P(x, y, GN[2], 0.9); P(x + 1, y, GN[3], 0.6); }
      glowE(buf, lx + 1, top + 3, S(30), S(26), GW[2], 0.42, 2.2);
      glowE(buf, lx + 1, top + 3, S(10), S(9), GW[4], 0.6, 1.6);
      glowE(buf, lx + 1, ly, S(34), S(7), GW[3], 0.55, 1.3);
      for (let y = top + 4; y <= ly; y++) { P(lx, y, IN[1]); P(lx + 1, y, IN[2]); P(lx + 2, y, mix(IN[3], GW[2], 0.3)); }
      for (let x = lx - 3; x <= lx + 5; x++) { P(x, top + 2, IN[2]); P(x, top + 3, x > lx - 2 && x < lx + 4 ? GW[5] : IN[2]); }
      for (let x = lx - 2; x <= lx + 4; x++) P(x, top + 1, winter ? GN[6] : IN[3]);
    }
    // ring-road bollards, a snow-buried bike rack, and (winter) a snowman in a Warriors toque
    const rx = cx + R(160 * k);
    if (rx < W - 20) {
      const ry = yAt(rx, 22);
      for (let i = 0; i < 6; i++) {                                                          // bike rack hoops + buried bikes
        const x = rx + i * S(6);
        for (let y = ry - S(6); y <= ry; y++) { P(x, y, pal.metal[1]); if (y === ry - S(6)) for (let d = 0; d < S(4); d++) P(x + d, y, pal.metal[1]); P(x + S(4), y, pal.metal[0]); }
        if (winter) for (let d = -1; d < S(5); d++) P(x + d, ry - S(6) - 1, GN[6]);
        if (winter && i % 2 === 0) { P(x + 1, ry - S(3), pal.signal[0]); P(x + 2, ry - S(3), pal.signal[0]); P(x + 2, ry - S(2), IN[2]); }   // a red bike frame poking out
        if (!winter && i % 2 === 0) {                                                       // summer: bikes locked to the rack
          const fc = [pal.signal[0], pal.signal[2], GW[2]][(i / 2) % 3];
          for (const wx of [x - 1, x + S(4)]) for (let a2 = 0; a2 < 8; a2++) P(wx + R(Math.cos(a2 * 0.785) * 1.6), ry - 2 + R(Math.sin(a2 * 0.785) * 1.6), IN[1]);
          line(buf, x - 1, ry - 2, x + 1, ry - 4, fc, 1); line(buf, x + 1, ry - 4, x + S(4), ry - 2, fc, 1); line(buf, x + 1, ry - 4, x + 3, ry - 4, fc, 1);
        }
      }
      if (winter) for (let x = rx - S(3); x < rx + S(40); x++) {                                // the drift burying it
        const hgt = R(S(4) * Math.sin(clamp((x - rx + S(3)) / S(43)) * Math.PI));
        for (let y = ry - hgt; y <= ry + 1; y++) P(x, y, y === ry - hgt ? GN[7] : GN[5]);
      }
      for (let i = 0; i < 5; i++) {                                                          // bollards along the ring road
        const x = cx + R(150 * k) + i * S(18), y = yAt(x, 44);
        if (x > W - 4) break;
        for (let yy = y - S(6); yy <= y; yy++) { P(x, yy, IN[2]); P(x + 1, yy, IN[3]); P(x + 2, yy, IN[1]); }
        P(x, y - S(4), GW[3]); P(x + 1, y - S(4), GW[4]);                                     // reflector band
        if (winter) { P(x, y - S(6) - 1, GN[7]); P(x + 1, y - S(6) - 1, GN[6]); }
        for (let d = 0; d < S(9); d++) P(x + 1 + R(d * 0.3), y + 1 + d, GN[3], 0.8);
      }
    }
    if (!winter) {                                                                         // nesting season: the goose-crossing sign
      const sx2 = cx + R(285 * k), sy2 = shore[clamp(sx2, 0, W - 1)] + S(10);
      if (sx2 < W - 8) {
        for (let y = sy2 - S(16); y <= sy2; y++) P(sx2, y, IN[2]);
        const r2 = Math.max(4, S(5)), cy2 = sy2 - S(16) - r2;
        for (let dy = -r2; dy <= r2; dy++) for (let dx = -r2; dx <= r2; dx++) {
          const d = Math.abs(dx) + Math.abs(dy);
          if (d <= r2) P(sx2 + dx, cy2 + dy, d === r2 ? IN[1] : GW[3]);
        }
        P(sx2 + 1, cy2 - 2, IN[0]); P(sx2 + 1, cy2 - 1, IN[0]); P(sx2, cy2, IN[0]); P(sx2 - 1, cy2 + 1, IN[0]); P(sx2, cy2 + 1, IN[0]); P(sx2 + 1, cy2 + 1, IN[0]); P(sx2 - 2, cy2 + 1, IN[0]);   // goose glyph
      }
    }
    if (winter) {
      const mx = cx - R(160 * k), my = yAt(mx, 52);
      if (mx > 10) {
        const balls = [[0, S(7)], [S(11), S(5)], [S(19), S(4)]];
        for (let d = 0; d < S(16); d++) P(mx + R(d * 0.3) * Math.sign(mx - sx), my + 1 + R(d * 0.5), GN[2]);   // shadow toward us
        for (const [up, r] of balls) {
          const cyb = my - up - r;
          for (let y = cyb - r; y <= cyb + r; y++) for (let x = mx - r; x <= mx + r; x++) {
            const dx = (x - mx) / r, dy = (y - cyb) / r, d = dx * dx + dy * dy;
            if (d > 1) continue;
            const lit = -dy * 0.5 + (mx < sx ? dx : -dx) * 0.4;                                 // rim from the glow, cool face
            P(x, y, d > 0.7 && lit > 0.2 ? GN[7] : lit > 0.25 ? GN[6] : dy > 0.4 ? GN[3] : GN[4]);
          }
        }
        const hy = my - S(19) - 2 * S(4);
        for (let x = mx - S(3); x <= mx + S(3); x++) { P(x, hy, IN[1]); P(x, hy + 1, GW[3]); }      // black-and-gold Warriors toque
        for (let x = mx - S(2); x <= mx + S(2); x++) P(x, hy - 1, GW[3]);
        P(mx, hy - 2, IN[1]);
        P(mx - 1, my - S(19) - S(4), IN[0]); P(mx + 1, my - S(19) - S(4), IN[0]);                 // coal eyes
        P(mx + (mx < sx ? 1 : -1) * 2, my - S(19) - S(3) + 1, pal.brick[4]);                      // carrot
        for (let x = mx - S(4); x <= mx + S(4); x++) P(x, my - S(11) - S(5) * 2 + 1, PINK[2]);    // a scarf
        P(mx + S(3), my - S(11) - S(5) * 2 + 2, PINK[1]); P(mx + S(3), my - S(11) - S(5) * 2 + 3, PINK[1]);
        line(buf, mx - S(5), my - S(14), mx - S(10), my - S(19), pal.plant[1], 1);               // stick arms
        line(buf, mx + S(5), my - S(14), mx + S(10), my - S(18), pal.plant[1], 1);
      }
    }
    props.push({ heroX: cx + R(232 * k), heroY: yAt(cx + R(232 * k), 36) });
  }
  const colors = [...pal.ground, ...pal.water, ...pal.plant, ...pal.ink, ...pal.stone.slice(1, 5), ...pal.metal.slice(0, 4), ...pal.brick, ...pal.glow.slice(1), ...pal.sky.slice(3, 12), ...pal.cloud, ...pal.glass.slice(0, 3), pal.signal[0], ...PINK.slice(1, 3), ...pal.tram.slice(1, 4)];
  const canvas = quantize(buf, pal, { colors, dither: 5 });
  commit(comp, buf);
  return { canvas, slopeB, fenceY: fy, hero: props[0] || null, shore };
}
