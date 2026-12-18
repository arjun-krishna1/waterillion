// Category pips: a small pixel glyph per question category (building, bowl, scroll, backpack,
// tram), used for the home "Today" teaser, Past rides tiles and the Lore Book chapters.

import { CATEGORIES } from '../config.js';
import { h, icon } from '../ui.js';

export const CAT_STYLE = {
  campus: { glyph: 'catCampus', color: '#6fe0d0', short: 'campus' },
  food:   { glyph: 'catFood',   color: '#ff9a7a', short: 'food' },
  lore:   { glyph: 'catLore',   color: '#c4adff', short: 'lore' },
  life:   { glyph: 'catLife',   color: '#ffd54f', short: 'life' },
  city:   { glyph: 'catCity',   color: '#7fd8f0', short: 'city' },
};
const FALLBACK = { glyph: 'catLore', color: '#b9aecb', short: 'other' };

export const catStyle = (cat) => CAT_STYLE[cat] || FALLBACK;
export const catLabel = (cat) => (CATEGORIES[cat] ? CATEGORIES[cat].label : String(cat || ''));

/** One category glyph in its colour. `px` = bitmap pixel size (1 → 9 px, 2 → 18 px). */
export function catIcon(cat, { px = 1, cls = '' } = {}) {
  const st = catStyle(cat);
  const el = icon(st.glyph, { px, cls: `cat-ico ${cls}`.trim() });
  el.style.color = st.color;
  return el;
}

/** A square pip holding a category glyph (decorative; callers provide the text). */
export function catPip(cat, { px = 1, cls = '' } = {}) {
  return h('span', { class: `cat-pip ${cls}`.trim(), style: { '--c': catStyle(cat).color }, 'aria-hidden': 'true' }, catIcon(cat, { px }));
}

/** Categories of a ride's prompts (never anything else from them), or [] if unavailable. */
export function rideCats(engine, dateKey) {
  try {
    const set = engine && typeof engine.setFor === 'function' ? engine.setFor(dateKey) : null;
    return Array.isArray(set) ? set.map((p) => (p && typeof p.cat === 'string' ? p.cat : null)) : [];
  } catch { return []; }
}

/** "2 campus · 1 food · 3 lore · 1 life" (in CATEGORIES order). */
export function catCountsText(cats) {
  const n = new Map();
  for (const c of cats) if (c) n.set(c, (n.get(c) || 0) + 1);
  const order = [...Object.keys(CATEGORIES), ...[...n.keys()].filter((c) => !CATEGORIES[c])];
  return order.filter((c) => n.get(c)).map((c) => `${n.get(c)} ${catStyle(c).short}`).join(' · ');
}
