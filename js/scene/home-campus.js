// Home view — the campus skyline (the star of the show), BACKLIT: the sun has just set behind
// campus, so every face toward the viewer is dark and cool, roof lips and sun-side corners carry a
// thin warm rim, and lit windows are the brightest pixels on the buildings.
//   back row : MC (long brutalist slab, the Pink Tie hanging down its face), wide-screen fillers
//   mid row  : Dana Porter's ribbed sugar cube on its podium, central plant + brick smokestack, E7
//   front row: DC (glazed barrel vault, teal + pink ducts), E5 + the glass bridge, QNC's honeycomb
// A warm ground mist at the building feet separates the skyline from the dark tree band in front.
import { sample, mix, hash, rng, put, quantize } from './core.js';
import { clamp, lerp, R, layerOver, commit, getRGB, glowE } from './home-paint.js';
import { skyColour } from './home-sky.js';

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
/** In-family pink ramp for the Pink Tie and DC's pink duct (between sky[5] magenta and cloud[3]). */
export const PINK = ['#4e1a3e', '#8e2a63', '#d0478a', '#f77fb4', '#ffc2dc'].map(hex);

/** Horizontal spread of the landmark cluster (1 on phones; wider screens open the gaps a little). */
export const spreadFor = (W, k) => clamp((W / k) / 300, 1, 1.4);

export function paintCampus(comp, L, pal, season) {
  const { W, B, k, cx, sx } = L;
  const winter = season !== 'summer';
  const sp = spreadFor(W, k);
  const buf = layerOver(comp);
  const wins = [];            // windows that may flicker: {x, y, w, h, lit, on, off}
  const spill = [];           // low lit windows that throw light onto the snow
  const KL = k * 1.22;                                                     // landmarks are drawn a size up
  const S = (v) => Math.max(1, R(v * KL));
  const XC = (xw) => cx + R(xw * KL * sp);                                  // a landmark's centre
  const near = (x) => Math.exp(-Math.pow((x - sx) / (70 * k + 20), 2));    // 0..1 closeness to the glow
  const P = (x, y, c, a = 1) => put(buf, x, y, c, a);
  const ST = pal.stone, GL = pal.glass, GW = pal.glow, CL = pal.cloud, MT = pal.metal, BR = pal.brick, SN = pal.ground, IN = pal.ink, SK = pal.sky;
  // backlit wall ramp: ink → cool violet stone (faces toward the viewer only see the dark east sky + snow bounce)
  const WALL = [IN[0], IN[1], IN[2], ST[1], ST[2], ST[3], ST[4], ST[5]];
  const wall = (t) => mix(sample(WALL, t), SK[3], 0.12);
  const warmWin = (h) => (h < 0.34 ? GW[2] : h < 0.6 ? GW[3] : h < 0.78 ? GW[1] : h < 0.9 ? GW[4] : mix(GW[2], CL[4], 0.5));
  const darkWin = (x, y) => mix(GL[0], SK[2], 0.25 + hash(x >> 2, y >> 2, 3) * 0.2);
  const haze = (c, x, y, f) => (f > 0 ? mix(c, getRGB(comp, x, y), f) : c);
  const rimC = (x) => mix(CL[4], GW[4], 0.25 + near(x) * 0.6);

  function roofLip(x0, x1, y, hz = 0) {
    // the roof edge: snow (winter) or a metal coping (summer) catching the glow from behind
    for (let x = x0; x < x1; x++) {
      const n = near(x);
      if (winter) {
        P(x, y - 1, haze(mix(SN[7], GW[4], 0.3 + n * 0.5), x, y - 1, hz));
        if (hash(x >> 1, y, 7) < 0.4) P(x, y - 2, haze(mix(SN[6], GW[4], n * 0.6), x, y - 2, hz));
        P(x, y, haze(mix(SN[3], SN[4], 0.5), x, y, hz));
      } else P(x, y, haze(rimC(x), x, y, hz));
    }
  }
  function rimV(x, y0, y1, strength = 1, c = null) {      // vertical rim on a sun-side corner, fading down
    for (let y = y0; y < y1; y++) P(x, y, c || rimC(x), clamp(strength * (1 - (y - y0) / Math.max(1, y1 - y0) * 0.75)));
  }
  function addWin(x, y, w, h, lit, onC, offC) {
    wins.push({ x, y, w, h, lit, on: onC, off: offC });
    if (lit && y + h > B - S(12)) spill.push({ x: x + w / 2, w, c: onC });
  }
  /** A narrow side face turned toward the centre (and so toward the glow): raking warm light. */
  function sideFace(x0, x1, top, bottom, hz = 0, ribs = 2) {
    for (let y = top; y < bottom; y++) for (let x = x0; x < x1; x++) {
      const v = (y - top) / (bottom - top);
      let c = mix(wall(0.55), CL[3], 0.42 * (1 - v * 0.7) + near(x) * 0.15);
      if ((x - x0) % ribs === 1) c = mix(c, wall(0.3), 0.4);
      P(x, y, haze(c, x, y, hz));
    }
  }

  // ── MC: the long, heavy brutalist slab (back row) + the Pink Tie ────────────────────────────────
  function mc(x0, x1, h, hz, tieX) {
    const top = B - h;
    const fascia = Math.max(3, S(5)), per = Math.max(6, S(9)), gnd = Math.max(4, S(7));
    const bands = Math.floor((h - fascia - gnd) / per), wb = KL >= 1 ? 3 : 2;
    for (let y = top; y < B; y++) {
      const yy = y - top;
      for (let x = x0; x < x1; x++) {
        let c = wall(0.42 - yy / h * 0.06);
        if (yy < fascia) c = wall(0.5 - yy * 0.02);                         // heavy roof fascia
        else if (y >= B - gnd) {                                             // recessed, dark ground floor on piers
          c = (x - x0) % S(12) < 2 ? wall(0.36) : wall(0.1);
          if (y >= B - gnd + 2 && (x - x0) % S(12) >= 3 && hash((x - x0) / S(12) | 0, 4, 77) < 0.5) c = mix(GW[1], GW[2], 0.5);
        } else {
          const ry = (yy - fascia) % per, bi = Math.floor((yy - fascia) / per);
          if (bi >= bands) c = wall(0.38);
          else if (ry === 0) c = wall(0.06);                                  // deep reveal shadow under the lip
          else if (ry <= wb) {                                                // the window band, deep in its reveal
            const seg = Math.floor((x - x0) / S(5)), run = Math.floor((x - x0) / S(17));
            const lit = hash(run, bi, 41) < 0.6 && hash(seg, bi, 43) < 0.85;
            c = lit ? (ry === 1 ? GW[3] : mix(GW[1], GW[2], 0.6)) : darkWin(x, y);
            if ((x - x0) % S(5) === 0) c = wall(0.2);
          } else {
            c = wall(0.42 + (ry === wb + 1 ? 0.1 : 0));                       // precast spandrel, lit lip on top
            if ((x - x0) % S(13) === 0) c = wall(0.22);                       // panel joints
          }
        }
        P(x, y, haze(c, x, y, hz));
      }
    }
    // record a few window runs for flicker
    for (let bi = 0; bi < bands; bi++) for (let run = 0; run * S(17) < x1 - x0; run += 2) {
      const wx = x0 + run * S(17) + 1, wy = top + fascia + bi * per + 1;
      if (wx + S(10) < x1) addWin(wx, wy, S(10), 1, hash(run, bi, 41) < 0.6, GW[3], GL[0]);
    }
    // a blank rooftop mechanical box and a smaller one, a mast
    const boxes = [[0.12, 24, 9], [0.66, 12, 5]];
    for (const [f, bw, bh] of boxes) {
      const bx = R(lerp(x0, x1, f)), w = S(bw), hh = S(bh);
      for (let y = top - hh; y < top; y++) for (let x = bx; x < bx + w; x++) P(x, y, haze(wall(0.38), x, y, hz));
      roofLip(bx, bx + w, top - hh, hz);
      rimV(bx > sx ? bx : bx + w - 1, top - hh, top, 0.7);
    }
    roofLip(x0, x1, top, hz);
    rimV(x0 > sx ? x0 : x1 - 1, top, B, 0.8);
    // the Pink Tie: knot at the fascia, blade hanging down the face, catching the rim light
    if (tieX != null) {
      // row widths: knot, pinch, then the blade widening to a pointed tip
      const rows = k < 0.8 ? [3, 3, 1, 2, 3, 3, 3, 4, 4, 4, 3, 1] : [3, 4, 3, 1, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 5, 4, 3, 1];
      const sunL = tieX > sx, ty = top + fascia - 1, knotH = k < 0.8 ? 2 : 3;
      rows.forEach((w, i) => {
        const y = ty + i, x0 = tieX - (w >> 1);
        for (let j = 0; j < w; j++) {
          const x = x0 + j, u = w === 1 ? 0.5 : j / (w - 1), lead = sunL ? u : 1 - u;   // lead 0 = sun side
          let c = lead < 0.2 ? PINK[3] : lead < 0.75 ? PINK[2] : PINK[1];
          if (i < knotH) c = lead < 0.3 ? PINK[2] : PINK[1];
          if (i === rows.length - 1 || (i >= knotH + 1 && w > 2 && lead < 0.2 && i < knotH + 3)) c = PINK[3];
          P(x, y, c);
        }
        if (i >= knotH) { const shx = sunL ? x0 + w : x0 - 1; P(shx, y + 1, wall(0.1), 0.85); }          // cast shadow on the concrete
        if (i >= knotH + 1 && i < rows.length - 2) P(sunL ? x0 : x0 + w - 1, y, PINK[4], 0.9);            // rim light
      });
      P(tieX, ty - 1, PINK[3]);
    }
    return { top };
  }

  // ── Dana Porter Library: the ribbed sugar cube on a wider podium ────────────────────────────────
  function dp(cxp, cw, ch, pw, ph) {
    const podTop = B - ph, recess = Math.max(2, S(2)), cubeBot = podTop - recess, top = cubeBot - ch;
    const tx0 = cxp - (cw >> 1), tx1 = tx0 + cw, px0 = cxp - (pw >> 1), px1 = px0 + pw;
    const crown = Math.max(3, S(4)), per = k < 0.8 ? 2 : 3;
    const floors = Math.max(6, Math.round((ch - crown - 1) / Math.max(3, 3.8 * k)));
    const fh = (ch - crown - 1) / floors;
    const sunRight = tx1 < sx;
    // exam season: whole floors lit late ("Dana Porter open till 2 a.m."); summer: a few
    const litRows = new Set(winter ? [1, 2, floors - 4, floors - 2] : [2, floors - 3]);
    const slotLit = (sx2, fl) => litRows.has(fl) ? hash(sx2, fl, 8) < 0.92 : hash(sx2, fl, 5) < (winter ? 0.07 : 0.05);
    for (let y = top; y < cubeBot; y++) {
      const v = (y - top) / ch;
      for (let x = tx0; x < tx1; x++) {
        const col = (x - tx0) % per, slot = Math.floor((x - tx0) / per);
        let c;
        if (y < top + crown) {                                                // solid precast crown
          c = wall(0.66 - (y - top) * 0.03);
          if (y === top + crown - 1) c = wall(0.3);
        } else if (col === 0) c = wall(0.8 - v * 0.08);                       // white precast fin (pale, but backlit)
        else if (col === per - 1 || per === 2) {                              // slot window
          const fy = y - (top + crown), fl = Math.floor(fy / fh), inF = fy - fl * fh;
          if (inF < 1) c = wall(0.42);                                        // spandrel
          else if (slotLit(slot, fl)) c = inF < 2 ? GW[4] : warmWin(hash(slot, fl, 6) * 0.6);
          else c = darkWin(x, y);
        } else c = wall(0.58 - v * 0.06);                                     // fin's shadow side
        P(x, y, c);
      }
    }
    for (let slot = 0; slot * per < cw; slot++) for (let fl = 0; fl < floors; fl++) {
      const x = tx0 + slot * per + per - 1, y = R(top + crown + fl * fh + 1), h = Math.max(1, R(fh - 1));
      if (x < tx1) wins.push({ x, y, w: 1, h, lit: slotLit(slot, fl), on: GW[3], off: GL[0] });
    }
    // the all-nighter: one slot on a dark floor that keeps flicking on and off (drawn per frame)
    const anFl = [...Array(floors).keys()].find((f) => !litRows.has(f) && f > 1) ?? 0;
    const allNighter = { x: tx0 + per * 3 + per - 1, y: R(top + crown + anFl * fh + 1), w: 1, h: Math.max(1, R(fh - 1)) };
    // the side face toward the glow
    const sw = Math.max(2, S(4));
    const fx0 = sunRight ? tx1 : tx0 - sw;
    sideFace(fx0, fx0 + sw, top, cubeBot, 0, 2);
    rimV(sunRight ? tx1 + sw - 1 : tx0 - sw, top, cubeBot, 1);
    rimV(sunRight ? tx1 - 1 : tx0, top, top + crown, 0.6);
    // the dark recessed band between cube and podium
    for (let y = cubeBot; y < podTop; y++) for (let x = tx0 - (sunRight ? 0 : sw); x < tx1 + (sunRight ? sw : 0); x++) P(x, y, y === cubeBot ? IN[0] : mix(IN[1], GW[1], 0.18));
    // rooftop penthouse + antenna
    const pwid = S(12), ph2 = S(4), pxs = tx0 + R(cw * 0.4);
    for (let y = top - ph2; y < top; y++) for (let x = pxs; x < pxs + pwid; x++) P(x, y, wall(0.45));
    roofLip(pxs, pxs + pwid, top - ph2);
    for (let y = top - ph2 - S(9); y < top - ph2; y++) P(pxs + 2, y, wall(0.3));
    P(pxs + 2, top - ph2 - S(9), rimC(pxs));
    roofLip(tx0 - (sunRight ? 0 : sw), tx1 + (sunRight ? sw : 0), top);
    // podium: concrete fascia over two floors of warm library glazing
    for (let y = podTop; y < B; y++) {
      const yy = y - podTop;
      for (let x = px0; x < px1; x++) {
        let c;
        if (yy < Math.max(2, S(3))) c = wall(0.55 - yy * 0.05);
        else if (yy === Math.max(2, S(3))) c = IN[1];
        else {
          const fl = yy < ph * 0.6 ? 0 : 1;
          c = mix(GW[1], GW[2], 0.4 + hash((x - px0) >> 2, fl, 3) * 0.5);
          if (hash((x - px0) >> 2, fl, 4) < 0.2) c = darkWin(x, y);
          if ((x - px0) % S(4) === 0) c = wall(0.25);
          if (yy === R(ph * 0.6)) c = wall(0.4);
        }
        P(x, y, c);
      }
    }
    rimV(sunRight ? px1 - 1 : px0, podTop, B, 0.7);
    for (let x = px0 + 2; x < px1 - 2; x += S(6)) spill.push({ x, w: S(5), c: GW[2] });
    roofLip(px0, px1, podTop);
    return { top, allNighter };
  }

  // ── Central plant + brick smokestack ────────────────────────────────────────────────────────────
  function plant(x0, w, h) {
    const top = B - h;
    for (let y = top; y < B; y++) for (let x = x0; x < x0 + w; x++) {
      const v = (y - top) / h;
      let c = mix(sample(BR, 0.2 + v * 0.08), wall(0.3), 0.35);
      if ((y + ((x >> 2) & 1)) % 3 === 0) c = mix(c, BR[0], 0.3);
      const wx = (x - x0) % S(7), wy = y - top;
      if (wy > S(4) && wy < h - S(3) && wx >= 2 && wx < 2 + S(3)) c = hash((x - x0) / S(7) | 0, 1, 8) < 0.6 ? mix(GW[1], GW[2], wy / h) : darkWin(x, y);
      P(x, y, c);
    }
    rimV(x0 + w - 1, top, B, 0.6); rimV(x0, top, B, 0.4);
    roofLip(x0, x0 + w, top);
  }
  function stack(xc, hgt) {
    const top = B - hgt, wb = S(11), wt = S(7);
    for (let y = top; y < B; y++) {
      const v = (y - top) / hgt, w = R(lerp(wt, wb, v)), x0 = xc - (w >> 1);
      const band = ((y - top) % S(26)) < 2 && y > top + 4;
      for (let x = x0; x < x0 + w; x++) {
        const u = (x - x0) / Math.max(1, w - 1);
        let c = sample(BR, 0.34 - Math.abs(u - 0.5) * 0.4 - v * 0.1);
        if (((y >> 1) + ((x + (y >> 1)) & 1)) % 2 === 0) c = mix(c, BR[0], 0.2);   // brick courses
        if (band) c = (y - top) % S(26) === 0 ? wall(0.55) : wall(0.3);
        if (y < top + 3) c = y === top ? rimC(x) : IN[2];                          // cap
        P(x, y, c);
      }
      // both edges rim-lit by the glow right behind
      const n = clamp(0.45 + v * 0.55);
      P(x0, y, mix(BR[4], GW[4], 0.45), n);
      P(x0 + w - 1, y, mix(BR[4], GW[4], 0.6), n);
      if (w > 7) P(x0 + w - 2, y, BR[3], n * 0.5);
      if (y > top + 6 && (y & 1)) P(x0 + 2, y, BR[0], 0.7);                       // service ladder
    }
    return { x: xc, y: top };
  }

  // ── Glass curtain walls: dark glass mirroring the dark east sky behind the viewer ───────────────
  function glassWall(x0, x1, top, bottom, o) {
    const mul = o.mull || S(4), fh = o.floor || S(5), litP = o.lit ?? 0.25, seed = o.seed || 1;
    for (let y = top; y < bottom; y++) {
      const v = (y - top) / (bottom - top);
      for (let x = x0; x < x1; x++) {
        const cxi = Math.floor((x - x0) / mul), fl = Math.floor((y - top) / fh);
        const ix = (x - x0) % mul, iy = (y - top) % fh;
        // staggered panel shades (each row offset) instead of a glare streak
        const pane = hash(cxi + (fl & 1) * 7, fl, seed + 9);
        let c = mix(o.tint || GL[1], SK[2], 0.3 + pane * 0.25 - v * 0.15);
        if (o.teal) c = mix(c, GL[2], pane < 0.3 ? 0.35 : 0.1);
        const lit = hash(cxi, fl, seed) < litP;
        if (lit && iy > 0 && ix > 0) c = iy === 1 ? mix(warmWin(hash(cxi, fl, seed + 1)), GW[4], 0.35) : warmWin(hash(cxi, fl, seed + 1));
        if (iy === 0) c = mix(c, IN[1], 0.6);
        else if (ix === 0) c = mix(c, IN[1], 0.4);
        P(x, y, c);
      }
    }
    for (let cxi = 0; cxi * mul < x1 - x0; cxi++) for (let fl = 0; fl * fh < bottom - top; fl++) {
      const lit = hash(cxi, fl, seed) < litP;
      if (!lit && hash(cxi, fl, 5) < 0.6) continue;
      const wx = x0 + cxi * mul + 1, wy = top + fl * fh + 1;
      if (wx + mul - 1 <= x1 && wy + fh - 1 <= bottom) addWin(wx, wy, mul - 1, fh - 1, lit, warmWin(hash(cxi, fl, seed + 1)), mix(o.tint || GL[1], SK[2], 0.4));
    }
  }
  function capBand(x0, x1, y0, h) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x1; x++) P(x, y, wall(0.5 - (y - y0) * 0.06)); }
  function e5(x0, w, h) {
    const top = B - h, sw = Math.max(2, S(3)), cap = Math.max(2, S(3));
    glassWall(x0, x0 + w, top + cap, B, { tint: GL[0], seed: 51, lit: 0.3, mull: S(4), floor: S(5) });
    capBand(x0, x0 + w, top, cap);
    sideFace(x0 - sw, x0, top, B, 0, 3);
    rimV(x0 - sw, top, B, 1);
    roofLip(x0 - sw, x0 + w, top);
    const ux = x0 + R(w * 0.45);
    for (let y = top - S(4); y < top; y++) for (let x = ux; x < ux + S(8); x++) P(x, y, wall(0.4 + ((y & 1) ? 0.06 : 0)));
    roofLip(ux, ux + S(8), top - S(4));
    return { top };
  }
  function e7(x0, w, h) {
    // Pearl Sullivan Engineering (E7): taller teal glass, set-back upper floors, staggered panels
    const top = B - h, step = S(7), setH = S(22), sw = Math.max(2, S(4)), cap = Math.max(2, S(2));
    glassWall(x0 + step, x0 + w, top + cap, top + setH, { tint: GL[1], teal: true, seed: 71, lit: 0.2, mull: S(5), floor: S(5) });
    glassWall(x0, x0 + w, top + setH + 2, B, { tint: GL[1], teal: true, seed: 72, lit: 0.24, mull: S(5), floor: S(5) });
    capBand(x0 + step, x0 + w, top, cap);
    capBand(x0, x0 + w, top + setH, 2);
    sideFace(x0 + step - sw, x0 + step, top, top + setH, 0, 3);
    sideFace(x0 - sw, x0, top + setH, B, 0, 3);
    rimV(x0 + step - sw, top, top + setH, 1);
    rimV(x0 - sw, top + setH, B, 0.9);
    roofLip(x0 + step - sw, x0 + w, top);
    roofLip(x0 - sw, x0 + step - sw, top + setH);
    return { top };
  }
  function bridge(x0, x1, yb, hh) {
    // the glass pedestrian bridge between E5 and E7: lit, the brightest strip in the right half
    for (let y = yb - hh; y <= yb; y++) for (let x = x0; x < x1; x++) {
      let c;
      if (y === yb - hh) c = rimC(x);
      else if (y >= yb - 1) c = y === yb ? IN[1] : wall(0.4);
      else {
        c = mix(GW[2], GW[3], (y - (yb - hh)) / hh * 0.7);
        if ((x - x0) % S(4) === 0) c = wall(0.3);
        if (y === yb - hh + 1) c = mix(c, GW[4], 0.5);
      }
      P(x, y, c);
    }
    if (winter) for (let x = x0; x < x1; x++) P(x, yb - hh - 1, SN[7]);
    for (let x = x0; x < x1; x++) if ((x - x0) % 6 < 3) P(x, yb + 1 + ((x - x0) % 6 === 1 ? 1 : 0), IN[1]);
    glowE(buf, (x0 + x1) / 2, yb + 3, (x1 - x0) * 0.9, S(4), GW[2], 0.2, 2);
  }

  // ── DC (Davis Centre): long glazed barrel vault seen three-quarter, teal + pink ducts ────────────
  function dc(x0, x1, h, vaultX0, vaultX1, vh, gw) {
    const top = B - h;
    // the long low body: dark concrete, two ribbon windows, lit labs
    for (let y = top; y < B; y++) for (let x = x0; x < x1; x++) {
      const yy = y - top;
      let c = wall(0.4 - yy / h * 0.05);
      const r1 = yy >= S(4) && yy < S(4) + Math.max(2, S(3)), r2 = yy >= S(9) && yy < S(9) + Math.max(2, S(3));
      if (r1 || r2) {
        const seg = Math.floor((x - x0) / S(6));
        c = hash(seg, r1 ? 1 : 2, 91) < 0.6 ? (yy === S(4) || yy === S(9) ? GW[3] : GW[2]) : darkWin(x, y);
        if ((x - x0) % S(6) === 0) c = wall(0.22);
      }
      P(x, y, c);
    }
    for (let x = x0; x < x1; x += S(6)) if (hash(Math.floor((x - x0) / S(6)), 2, 91) < 0.6) spill.push({ x: x + 2, w: S(5), c: GW[2] });
    // teal supply duct running the length under the roof, pink duct climbing the right end
    const dy = top + 1;
    for (let x = x0 + 1; x < x1 - 1; x++) { P(x, dy, GL[4]); P(x, dy + 1, GL[3]); P(x, dy + 2, GL[2]); if ((x - x0) % S(14) === 0) { P(x, dy - 1, GL[2]); P(x, dy + 3, GL[1]); } }
    const pdx = x1 - S(6);
    for (let y = top - S(4); y < B - S(2); y++) { P(pdx, y, PINK[3]); P(pdx + 1, y, PINK[2]); P(pdx + 2, y, PINK[1]); }
    for (let x = pdx - S(5); x < pdx + 3; x++) { P(x, top - S(4), PINK[3]); P(x, top - S(4) + 1, PINK[2]); P(x, top - S(4) + 2, PINK[1]); }
    roofLip(x0, x1, top);
    rimV(x1 - 1, top, B, 0.8);
    // the vault: long side from vaultX0 to the gable, ribs leaning with the three-quarter view
    const gx0 = vaultX1, gx1 = vaultX1 + gw, gc = (gx0 + gx1 - 1) / 2;
    const ridge = top - vh;
    for (let x = vaultX0; x < gx0; x++) {
      const u = (x - vaultX0) / (gx0 - vaultX0);
      const rt = ridge + R((1 - Math.sqrt(clamp(u * 6))) * vh * 0.4);       // the far end curves down
      for (let y = rt; y < top; y++) {
        const t = (y - ridge) / vh;                                          // 0 ridge → 1 eave
        let c = t < 0.4 ? mix(GL[1], SK[3], 0.4 + t) : mix(mix(GW[1], GW[2], t), GL[1], 0.25);    // cool sky reflection over warm interior
        const lean = R((y - ridge) * 0.6);
        if ((x - vaultX0 + lean) % S(5) === 0) c = mix(c, wall(0.25), 0.8);  // ribs
        if ((y - ridge) % S(4) === 3) c = mix(c, wall(0.3), 0.4);            // purlins
        if (y === rt) c = rimC(x);
        if (y === rt + 1 && winter && hash(x, 3, 3) < 0.5) c = SN[6];
        P(x, y, c);
      }
    }
    // the arched end gable: glazed, the hall's warm light pouring out, ducts glimpsed inside
    const ah = vh + 1;
    for (let x = gx0; x < gx1; x++) {
      const dx = (x - gc) / (gw / 2), hgt = R(ah * Math.sqrt(Math.max(0, 1 - dx * dx)));
      for (let i = 0; i <= hgt; i++) {
        const y = top - i;
        let c = mix(GW[3], GW[2], i / (ah + 1) * 0.6);
        if (Math.abs(dx) < 0.5 && i < ah * 0.5) c = mix(c, GW[4], 0.5);
        if ((x - gx0) % 3 === 0) c = mix(c, wall(0.3), 0.7);                 // mullions
        if (i === R(ah * 0.45)) c = wall(0.3);                               // transom
        if (i === hgt) c = rimC(x);
        else if (i === hgt - 1) c = wall(0.2);                               // arch frame
        P(x, y, c);
      }
    }
    // ducts seen through the gable glass (red / yellow / blue)
    P(R(gc) - 2, top - S(3), pal.signal[0]); P(R(gc) - 1, top - S(3), pal.signal[0]);
    P(R(gc) + 1, top - S(5), GW[3]); P(R(gc) + 2, top - S(5), GW[3]);
    P(R(gc), top - S(2), pal.tram[2]); P(R(gc) + 1, top - S(2), pal.tram[2]);
    glowE(buf, gc, top - vh * 0.4, gw * 1.2, vh * 1.1, GW[2], 0.22, 2);
    return { top: ridge };
  }

  // ── QNC: the honeycomb (frames read as a lattice in silhouette; cells dark glass) ───────────────
  function qnc(x0, w, h) {
    const top = B - h;
    for (let y = top; y < B; y++) for (let x = x0; x < x0 + w; x++) {
      const cw = Math.max(5, S(7)), chh = Math.max(4, S(6));
      const row = Math.floor((y - top) / chh), ry = (y - top) % chh;
      const off = (row & 1) ? cw >> 1 : 0;
      const rx = ((x - x0 + off) % cw + cw) % cw;
      const slope = Math.abs(rx - cw / 2) * 2 / cw;
      const edge = ry === 0 || (ry < 2 && slope > 0.6) || rx === 0;
      let c;
      if (edge) c = mix(wall(0.5), CL[2], 0.12 + near(x) * 0.25);
      else if (hash(Math.floor((x - x0 + off) / cw), row, 61) < 0.28) c = ry === 1 ? GW[3] : warmWin(hash(x >> 3, row, 62));
      else c = mix(GL[0], SK[2], 0.3);
      P(x, y, c);
    }
    roofLip(x0, x0 + w, top);
    rimV(x0, top, B, 0.8);
  }
  // ── Generic campus fillers (wide screens): brick, concrete, glass, all backlit ──────────────────
  function generic(x0, w, h, kind, seed, hz) {
    const top = B - h, g = rng(seed);
    const lp = 0.22 + g() * 0.25;
    if (kind === 'glass') glassWall(x0, x0 + w, top, B, { tint: GL[0], seed, lit: lp, mull: S(4 + (g() * 3 | 0)), floor: S(5 + (g() * 2 | 0)) });
    else {
      const wx = S(5 + (g() * 3 | 0)), wy = S(6 + (g() * 2 | 0));
      for (let y = top; y < B; y++) for (let x = x0; x < x0 + w; x++) {
        let c = kind === 'brick' ? mix(sample(BR, 0.18), wall(0.3), 0.4) : wall(0.38);
        const ix = (x - x0 - 2) % wx, iy = (y - top - 3) % wy;
        if (x - x0 >= 2 && x < x0 + w - 2 && y - top >= 3 && ix < Math.max(2, wx - 3) && iy < Math.max(2, wy - 3)) {
          const hv = hash(Math.floor((x - x0 - 2) / wx), Math.floor((y - top - 3) / wy), seed);
          c = hv < lp ? (iy === 0 ? GW[3] : warmWin(hash(x >> 2, y >> 2, seed + 1))) : darkWin(x, y);
        }
        P(x, y, haze(c, x, y, hz));
      }
    }
    roofLip(x0, x0 + w, top, hz);
    rimV(x0 + (x0 > sx ? 0 : w - 1), top, B, 0.7);
  }

  // ── Compose, back to front ──────────────────────────────────────────────────────────────────────
  const g = rng(1201);
  const reach = 150 * sp * 1.22;
  for (let xw = reach - 20; cx + R(xw * k) < W + 20; xw += 30 + g() * 30) generic(cx + R(xw * k), S(26 + g() * 30), S(22 + g() * 24), g() < 0.5 ? 'brick' : 'concrete', 300 + xw | 0, 0.32);
  for (let xw = -reach + 20; cx + R(xw * k) > -60; xw -= 30 + g() * 30) generic(cx + R(xw * k) - S(40), S(26 + g() * 30), S(22 + g() * 24), g() < 0.5 ? 'brick' : 'concrete', 500 - xw | 0, 0.32);
  const mcX0 = XC(-38), mcX1 = XC(36);
  const tieX = XC(6);
  mc(mcX0, mcX1, S(42), 0.1, tieX);
  for (let xw = reach + 18; cx + R(xw * k) < W + 10; xw += 40 + g() * 34) generic(cx + R(xw * k), S(28 + g() * 30), S(26 + g() * 26), ['brick', 'concrete', 'glass'][g() * 3 | 0], 700 + xw | 0, 0.1);
  for (let xw = -reach - 18; cx + R(xw * k) > -80; xw -= 40 + g() * 34) generic(cx + R(xw * k) - S(40), S(28 + g() * 30), S(26 + g() * 26), ['brick', 'concrete', 'glass'][g() * 3 | 0], 900 - xw | 0, 0.1);
  const dpOut = dp(XC(-52), S(36), S(38), S(54), S(12));
  plant(XC(-28), S(22), S(15));
  const stk = stack(XC(-17), Math.max(1, R(122 * k)));
  const e7X = XC(80) - S(19);
  e7(e7X, S(38), S(78));
  const e5X = XC(33) - S(10), e5W = S(20);
  e5(e5X, e5W, S(56));
  const br = { x0: e5X + e5W, x1: e7X - S(4), y: B - S(26) };
  bridge(br.x0, br.x1, br.y, S(7));
  qnc(XC(128) - S(24), S(48), S(44));
  dc(XC(-104) - S(36), XC(-104) + S(26), S(15), XC(-104) - S(30), XC(-104) + S(6), S(11), S(16));

  // ground mist at the building feet, lit by the glow behind: lifts the skyline base off the dark trees
  const mistH = S(14);
  for (let y = B - mistH; y < B; y++) {
    const f = Math.pow((y - (B - mistH)) / mistH, 1.6) * 0.5;
    for (let x = 0; x < W; x++) {
      const k2 = (y * W + x);
      if (buf.a[k2] < 0.5) continue;
      const mc2 = mix(skyColour(pal, 0.97, 0.5 + near(x) * 0.6), GW[2], 0.15 + near(x) * 0.3);
      const i = k2 * 3, lum = buf.rgb[i] * 0.3 + buf.rgb[i + 1] * 0.59 + buf.rgb[i + 2] * 0.11;
      const ff = f * (lum > 170 ? 0.3 : 1);                                  // lit windows burn through
      buf.rgb[i] = lerp(buf.rgb[i], mc2[0], ff); buf.rgb[i + 1] = lerp(buf.rgb[i + 1], mc2[1], ff); buf.rgb[i + 2] = lerp(buf.rgb[i + 2], mc2[2], ff);
    }
  }

  const colors = [...pal.stone, ...pal.brick, ...pal.glass, ...pal.glow, ...pal.metal, ...pal.ink, ...pal.cloud,
    ...pal.ground.slice(3), ...pal.sky.slice(2, 11), ...PINK, pal.signal[0], pal.tram[2]];
  const canvas = quantize(buf, pal, { colors, dither: 6 });
  commit(comp, buf);
  return {
    canvas, wins: wins.filter((w) => w.x >= 0 && w.x < W), spill,
    stackTop: stk, bridge: { x0: br.x0, x1: br.x1, y: br.y - 1 },
    dpTop: dpOut.top, allNighter: dpOut.allNighter, tie: { x: tieX, y: B - S(42) }, kl: KL,
  };
}
