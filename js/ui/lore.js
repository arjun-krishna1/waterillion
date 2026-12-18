// Lore Book (#lore): every rare answer (tier ≥ RARE_TIER) in the game, as chapters by category.
// Leads with chapter tiles (glyph, found/total, progress) and a separate Mr. Goose count, so the
// denominator never reads as a wall. Inside a chapter: one group per prompt, found answers as
// cards, unfound ones collapsed to a few "???" slots plus "+12 more". Chapters render lazily.

import { TIERS, RARE_TIER, GAME } from '../config.js';
import { normalize } from '../engine.js';
import { h, icon, clear, openDialog } from '../ui.js';
import { tierIcon } from './icons.js';
import { catIcon, catStyle } from './cats.js';

const SLOTS_SHOWN = 3;

export function openLore(ctx, { onClose } = {}) {
  let book = null;
  try { book = ctx.engine?.lorebook?.() ?? null; } catch { book = null; }

  return openDialog({
    label: 'Lore Book',
    cls: 'dlg-lore',
    onClose,
    build: (close) => {
      const head = h('div', { class: 'dlg-headrow' },
        h('h2', { class: 'dlg-title' }, icon('book', { px: 2 }), ' Lore Book'),
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close', 'data-autofocus': true, on: { click: () => close() } }, icon('close', { px: 2 })));
      if (!book || !book.total) {
        return [head, h('p', { class: 'dlg-text', text: 'The Lore Book is still at the printer. Check back after your next ride.' })];
      }
      return [head, ...content(ctx, book, close)];
    },
  });
}

/** When each rare answer was found, read (never written) from the engine's saved store. */
function findTimes(ctx) {
  try {
    const raw = ctx.storage && typeof ctx.storage.get === 'function' ? ctx.storage.get(GAME.storageKey) : null;
    const lore = raw ? JSON.parse(raw).lore : null;
    return lore && typeof lore === 'object' ? lore : {};
  } catch { return {}; }
}

/** Chapters ordered by how close they are to done (share found, then count), empty ones last. */
function byProgress(chapters) {
  return [...chapters].sort((a, b) => (b.found / b.total) - (a.found / a.total) || b.found - a.found);
}

/** The page (prompt) of a chapter with the most found, ties to the one with fewest left. */
function bestPage(c) {
  const pages = new Map();
  for (const x of c.items) {
    if (!pages.has(x.promptId)) pages.set(x.promptId, { prompt: x.prompt, found: 0, total: 0 });
    const p = pages.get(x.promptId); p.total++; if (x.found) p.found++;
  }
  return [...pages.values()].filter((p) => p.found).sort((a, b) => (b.found / b.total) - (a.found / a.total) || (a.total - a.found) - (b.total - b.found))[0] || null;
}

function content(ctx, book, close) {
  const rareNames = TIERS.filter((t) => t && t.id >= RARE_TIER).map((t) => t.name).join(' and ');
  const all = book.cats.flatMap((c) => c.items);
  const goose = { found: all.filter((x) => x.t === 5 && x.found).length, total: all.filter((x) => x.t === 5).length };
  const tool = { found: all.filter((x) => x.t === 4 && x.found).length, total: all.filter((x) => x.t === 4).length };
  const chapters = byProgress(book.cats.filter((c) => c.total));
  let focusChapter = null; // set below; opens a chapter from the lead card

  // The whole-book count is the small print, not the headline.
  const fine = h('p', { class: 'lore-fine' },
    h('span', { text: `${book.found} of ${book.total} across the book` }),
    h('span', { class: 'lore-tally', style: { '--c': TIERS[5].color } }, tierIcon(5, { size: 16 }), ` ${goose.found}/${goose.total}`),
    tool.total ? h('span', { class: 'lore-tally', style: { '--c': TIERS[4].color } }, tierIcon(4, { size: 16 }), ` ${tool.found}/${tool.total}`) : null);

  let summary;
  if (book.found) {
    const lead = chapters[0];
    const st = catStyle(lead.cat);
    const page = bestPage(lead);
    const cpct = Math.round((lead.found / lead.total) * 100);
    const times = findTimes(ctx);
    const keyOf = (x) => `${x.promptId}|${normalize(x.a)}`;
    const recent = all.filter((x) => x.found)
      .map((x) => ({ x, at: Number(times[keyOf(x)]) || 0 }))
      .sort((a, b) => b.at - a.at)
      .slice(0, 3)
      .map(({ x }) => x);
    summary = h('div', { class: 'lore-sum' },
      h('div', { class: 'lore-lead', style: { '--c': st.color } },
        h('p', { class: 'kicker lore-lead-k', text: 'Closest to done' }),
        h('p', { class: 'lore-lead-name' }, catIcon(lead.cat, { px: 2 }), h('span', { text: lead.label })),
        h('p', { class: 'lore-lead-n' }, h('strong', { text: String(lead.found) }), ` found · ${lead.total - lead.found} still out there`),
        h('div', { class: 'meter', role: 'progressbar', 'aria-label': `${lead.label} progress`, 'aria-valuemin': '0', 'aria-valuemax': String(lead.total), 'aria-valuenow': String(lead.found) },
          h('span', { class: 'meter-fill', style: { width: `${Math.max(3, cpct)}%`, background: 'var(--c)' } })),
        page ? h('p', { class: 'lore-lead-page' },
          h('span', { class: 'lore-lead-pk', text: 'Best page ' }),
          h('span', { text: `“${page.prompt}” ` }),
          h('span', { class: 'lore-lead-pn', text: `${page.found}/${page.total}` })) : null,
        h('button', { class: 'btn btn-link lore-lead-go', type: 'button', text: `Open ${lead.label} →`, on: { click: () => focusChapter && focusChapter(lead.cat) } })),
      recent.length ? h('div', { class: 'lore-recent' },
        h('h3', { class: 'kicker lore-k', text: recent.length === 1 ? 'Latest find' : 'Latest finds' }),
        h('ul', { class: 'lore-cards lore-recent-list' }, ...recent.map((x) => card(x, { prompt: true })))) : null,
      fine);
  } else {
    summary = h('div', { class: 'lore-sum lore-empty-state' },
      h('p', { class: 'lore-count', text: 'Blank pages, for now.' }),
      h('p', { class: 'lore-hint', text: `Give a ${rareNames} answer in any daily or practice ride and it gets pressed in here, fact and all. Five chapters, one find at a time.` }),
      h('button', { class: 'btn btn-gold btn-sm lore-go', type: 'button', text: 'Start one on a practice ride →', on: { click: () => { close(); setTimeout(() => ctx.practice(), 0); } } }));
  }

  // Chapters as tiles (they double as the category filter).
  let chapter = 'all';
  let foundOnly = false;
  const tiles = chapters.map((c) => {
    const st = catStyle(c.cat);
    const cpct = c.total ? Math.round((c.found / c.total) * 100) : 0;
    return h('button', {
      class: 'chap', type: 'button', 'aria-pressed': 'false', dataset: { k: c.cat }, style: { '--c': st.color },
      'aria-label': `${c.label}: ${c.found} of ${c.total} found`,
    },
    h('span', { class: 'chap-top' }, catIcon(c.cat, { px: 2 }), h('span', { class: 'chap-name', text: c.label })),
    h('span', { class: 'chap-n' }, h('strong', { text: String(c.found) }), h('span', { class: 'chap-of', text: ` of ${c.total}` })),
    h('span', { class: 'meter meter-sm', 'aria-hidden': 'true' }, h('span', { class: 'meter-fill', style: { width: `${Math.max(c.found ? 4 : 0, cpct)}%` } })));
  });
  const tileGrid = h('div', { class: 'chaps', role: 'group', 'aria-label': 'Chapters' }, ...tiles);

  const allChip = h('button', { class: 'fchip is-on', type: 'button', 'aria-pressed': 'true', text: 'All chapters' });
  const foundChip = h('button', { class: 'fchip', type: 'button', 'aria-pressed': 'false', text: `Found only · ${book.found}`, disabled: !book.found });
  const chipRow = h('div', { class: 'fchips', role: 'group', 'aria-label': 'Show' }, allChip, foundChip);

  const sections = chapters.map((c) => section(c));
  const list = h('div', { class: 'lore-cats' }, ...sections.map((x) => x.el));
  const empty = h('p', { class: 'lore-empty', hidden: true, text: 'Nothing found in this chapter yet. The ??? slots show where to dig.' });

  const apply = () => {
    tiles.forEach((t) => { const on = t.dataset.k === chapter; t.classList.toggle('is-on', on); t.setAttribute('aria-pressed', String(on)); });
    allChip.classList.toggle('is-on', chapter === 'all'); allChip.setAttribute('aria-pressed', String(chapter === 'all'));
    foundChip.classList.toggle('is-on', foundOnly); foundChip.setAttribute('aria-pressed', String(foundOnly));
    let shown = 0;
    sections.forEach((x) => {
      const visible = (chapter === 'all' || x.cat.cat === chapter) && (!foundOnly || x.cat.found > 0);
      x.el.hidden = !visible;
      x.setFoundOnly(foundOnly);
      if (visible) { shown++; if (chapter !== 'all' || foundOnly) x.open(); }
    });
    empty.hidden = shown > 0;
  };
  tileGrid.addEventListener('click', (e) => {
    const b = e.target.closest('.chap');
    if (!b) return;
    chapter = chapter === b.dataset.k ? 'all' : b.dataset.k;
    apply();
  });
  allChip.addEventListener('click', () => { chapter = 'all'; apply(); });
  foundChip.addEventListener('click', () => { foundOnly = !foundOnly; apply(); });

  focusChapter = (cat) => {
    chapter = cat;
    apply();
    const sec = sections.find((x) => x.cat.cat === cat);
    if (sec) requestAnimationFrame(() => sec.el.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  };

  // Chapters are already ordered closest-to-done first: open that one so there's something to read.
  const first = sections.find((x) => x.cat.found) || sections[0];
  if (first) first.open();
  apply();

  return [summary, h('h3', { class: 'kicker lore-k', text: 'Chapters' }), tileGrid, chipRow, list, empty];
}

/** One chapter: <details> with lazily built prompt groups. */
function section(c) {
  const grid = h('ul', { class: 'lore-groups' });
  let built = false;
  let foundOnly = false;
  const details = h('details', { class: 'lore-cat', style: { '--c': catStyle(c.cat).color } },
    h('summary', { class: 'lore-cat-sum' },
      catIcon(c.cat, { px: 1 }),
      h('span', { class: 'lore-cat-name', text: c.label }),
      h('span', { class: 'lore-cat-n', text: `${c.found}/${c.total}` }),
      h('span', { class: 'caret', 'aria-hidden': 'true' })),
    grid);
  const build = () => {
    clear(grid);
    // Group by prompt (engine order is rarest-first within the category).
    const groups = new Map();
    for (const x of c.items) {
      if (!groups.has(x.promptId)) groups.set(x.promptId, { prompt: x.prompt, items: [] });
      groups.get(x.promptId).items.push(x);
    }
    // Prompts with finds first, so progress is what you see.
    const ordered = [...groups.values()].sort((a, b) => (b.items.some((x) => x.found) ? 1 : 0) - (a.items.some((x) => x.found) ? 1 : 0));
    const blocks = [];
    for (const g of ordered) {
      const found = g.items.filter((x) => x.found);
      if (foundOnly && !found.length) continue;
      const left = g.items.filter((x) => !x.found);
      blocks.push(h('li', { class: 'lgroup' },
        h('p', { class: 'lgroup-head' },
          h('span', { class: 'lgroup-q', text: g.prompt }),
          h('span', { class: 'lgroup-n', text: `${found.length}/${g.items.length}` })),
        found.length ? h('ul', { class: 'lore-cards' }, ...found.map(card)) : null,
        !foundOnly && left.length ? slots(left) : null));
    }
    grid.append(...blocks);
    built = true;
  };
  details.addEventListener('toggle', () => { if (details.open && !built) build(); });
  return {
    el: details, cat: c,
    open() { if (!details.open) details.open = true; if (!built) build(); },
    setFoundOnly(v) { if (v !== foundOnly) { foundOnly = v; if (built) build(); } },
  };
}

/** A few "???" slots (rarest first) and a "+N more" button that reveals the rest. */
function slots(left) {
  const ul = h('ul', { class: 'slots', 'aria-label': `${left.length} still to find` }, ...left.slice(0, SLOTS_SHOWN).map(slot));
  if (left.length > SLOTS_SHOWN) {
    const more = h('li', {}, h('button', {
      class: 'slot-more', type: 'button', text: `+${left.length - SLOTS_SHOWN} more`,
      'aria-label': `Show ${left.length - SLOTS_SHOWN} more unfound answers`,
      on: { click: () => { more.remove(); ul.append(...left.slice(SLOTS_SHOWN).map(slot)); } },
    }));
    ul.append(more);
  }
  return ul;
}

/** An empty album slot: the tier (icon + name for screen readers), never the answer. */
function slot(x) {
  const t = TIERS[x.t] || TIERS[TIERS.length - 1];
  return h('li', { class: 'slot', style: { '--c': t.color }, title: `A ${t.name} answer` },
    tierIcon(x.t, { size: 16, cls: 'is-silhouette' }),
    h('span', { 'aria-hidden': 'true', text: '???' }),
    h('span', { class: 'sr-only', text: `${t.name} answer, not found yet` }));
}

function card(x, { prompt = false } = {}) {
  const t = TIERS[x.t] || TIERS[TIERS.length - 1];
  return h('li', { class: 'lcard', style: { '--c': t.color } },
    h('p', { class: 'lcard-tier' }, tierIcon(x.t, { size: 16 }), h('span', { text: t.name })),
    h('p', { class: 'lcard-name', text: x.a }),
    prompt && x.prompt ? h('p', { class: 'lcard-prompt', text: x.prompt }) : null,
    x.f ? h('p', { class: 'lcard-fact', text: x.f }) : null);
}
