// Ride view — background painter. Paints the corridor ground phases and the campus layer off the
// main thread (both are pure float-buffer painting + quantizeData) and posts packed pixels back.
import { palette } from './core.js';
import { createGroundPainter } from './ride-ground.js';
import { paintCampus } from './ride-campus.js';
import { createSpriteKit } from './ride-sprites.js';

let st = null;

self.onmessage = (e) => {
  const m = e.data;
  try {
    if (m.type === 'init') {
      const pal = palette(m.season);
      const winter = m.season !== 'summer';
      const { L, sky, skyH } = m;
      const skyAt = (x, y) => {
        x = Math.max(0, Math.min(L.W - 1, x | 0)); y = Math.max(0, Math.min(skyH - 1, y | 0));
        const i = (y * L.W + x) * 3;
        return [sky[i], sky[i + 1], sky[i + 2]];
      };
      const hz4 = pal.sky[3];
      const hazeCol = (side) => { const c = skyAt(Math.round(L.cx + side * L.W * 0.3), L.vy - Math.round(L.f * 0.05)); return [c[0] + (hz4[0] - c[0]) * 0.68, c[1] + (hz4[1] - c[1]) * 0.68, c[2] + (hz4[2] - c[2]) * 0.68]; };
      const gp = createGroundPainter(pal, winter, L, skyAt);
      const kit = createSpriteKit(pal, winter, hazeCol);
      st = { gen: m.gen, pal, winter, L, skyAt, gp, kit };
      return;
    }
    if (!st || m.gen !== st.gen) return;
    if (m.type === 'phase') {
      const r = st.gp.renderPhase(m.k);
      self.postMessage({ type: 'phase', gen: st.gen, k: m.k, w: r.w, h: r.h, ground: r.ground, fence: r.fence }, [r.ground.buffer, r.fence.buffer]);
    } else if (m.type === 'campus') {
      if (!st.gp.float0) st.gp.renderPhase(0);
      const c = paintCampus({ pal: st.pal, L: st.L, zb: m.zb, skyAt: st.skyAt, winter: st.winter, ground0: st.gp.float0, kit: st.kit, mirror: st.gp.mirror });
      self.postMessage({ type: 'campus', gen: st.gen, zb: m.zb, w: c.w, h: c.h, pixels: c.pixels, windows: c.windows, lamps: c.lamps, glints: c.glints, stringLights: c.stringLights, skaters: c.skaters }, [c.pixels.buffer]);
    }
  } catch (err) {
    self.postMessage({ type: 'error', message: String(err && err.stack || err) });
  }
};
