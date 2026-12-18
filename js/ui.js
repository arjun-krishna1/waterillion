// Waterillion — UI kit: DOM builders, pixel icons, formatting, live announcements, in-page dialogs.
// Screen modules live in js/ui/*.js and build on these helpers. Nothing here touches game state.
//
// Safety rule for the whole UI: question data (prompts, answers, facts) is only ever placed with
// textContent / text nodes — never innerHTML. `h()` turns string children into text nodes.

import { TIERS, MISS } from './config.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

// ───────────────────────────────────────── DOM builders ─────────────────────────────────────────

/**
 * Builds an HTML element. `props`: `class`, `text`, `style` (object or string), `dataset` (object),
 * `on` (event → handler), boolean/attribute values (false/null skip), and DOM properties for
 * `value`, `checked`, `disabled`, `hidden`. Children may be nodes, strings, numbers, arrays or null.
 */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  applyProps(el, props);
  append(el, children);
  return el;
}

/** Same as h() for SVG elements. */
export function s(tag, props = {}, ...children) {
  const el = document.createElementNS(SVG_NS, tag);
  applyProps(el, props);
  append(el, children);
  return el;
}

function applyProps(el, props) {
  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') el.setAttribute('class', value);
    else if (key === 'text') el.textContent = String(value);
    else if (key === 'style') {
      if (typeof value === 'string') el.setAttribute('style', value);
      else for (const [k, v] of Object.entries(value)) {
        if (k.startsWith('--')) el.style.setProperty(k, v);
        else el.style[k] = v;
      }
    } else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (key === 'on') for (const [ev, fn] of Object.entries(value)) el.addEventListener(ev, fn);
    else if (key === 'value' || key === 'checked' || key === 'disabled' || key === 'hidden') el[key] = value;
    else el.setAttribute(key, value === true ? '' : String(value));
  }
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

/** Appends children like h() does (null/false skipped, strings → text nodes). Returns `el`. */
export function put(el, ...children) {
  append(el, children);
  return el;
}

/** Removes every child of `el`. */
export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

// ───────────────────────────────────────── Pixel icons ──────────────────────────────────────────
// Each icon is a little bitmap ('#' = filled). It becomes one SVG <path> of unit squares, drawn in
// currentColor with crisp edges, so it matches the pixel scene and inherits text colour.

const BITMAPS = {
  tram: [
    '......###......',
    '.......#.......',
    '.#############.',
    '##..##...##..##',
    '##..##...##..##',
    '###############',
    '#.#.#.#.#.#.#.#',
    '###############',
    '.##.........##.',
  ],
  soundOn: [
    '....#.........',
    '...##......#..',
    '..#.#...#...#.',
    '###.#....#..#.',
    '#...#.#..#...#',
    '#...#.#..#...#',
    '###.#....#..#.',
    '..#.#...#...#.',
    '...##......#..',
    '....#.........',
  ],
  soundOff: [
    '....#.........',
    '...##.........',
    '..#.#.........',
    '###.#..#...#..',
    '#...#...#.#...',
    '#...#....#....',
    '###.#...#.#...',
    '..#.#..#...#..',
    '...##.........',
    '....#.........',
  ],
  help: [
    '..#####..',
    '.##...##.',
    '.##...##.',
    '.....##..',
    '....##...',
    '...##....',
    '...##....',
    '.........',
    '...##....',
    '...##....',
  ],
  calendar: [
    '..#....#..',
    '##########',
    '##########',
    '#........#',
    '#.##.##.##',
    '#.##.##.##',
    '#........#',
    '#.##.##..#',
    '#.##.##..#',
    '##########',
  ],
  close: [
    '##......##',
    '###....###',
    '.###..###.',
    '..######..',
    '...####...',
    '...####...',
    '..######..',
    '.###..###.',
    '###....###',
    '##......##',
  ],
  clock: [
    '...#####...',
    '..#.....#..',
    '.#...#...#.',
    '#....#....#',
    '#....#....#',
    '#....###..#',
    '#.........#',
    '.#.......#.',
    '..#.....#..',
    '...#####...',
  ],
  back: [
    '...#......',
    '..##......',
    '.#########',
    '##########',
    '.#########',
    '..##......',
    '...#......',
  ],
  check: [
    '.......##',
    '......##.',
    '#....##..',
    '##..##...',
    '.####....',
    '..##.....',
  ],
  copy: [
    '..#######',
    '..#.....#',
    '#######.#',
    '#.....#.#',
    '#.....#.#',
    '#.....#.#',
    '#.....###',
    '#.....#..',
    '#######..',
  ],
  share: [
    '....#....',
    '...###...',
    '..#.#.#..',
    '....#....',
    '....#....',
    '##..#..##',
    '#.......#',
    '#.......#',
    '#########',
  ],
  replay: [
    '.#..####..',
    '.##.....#.',
    '.###.....#',
    '.........#',
    '#........#',
    '#........#',
    '.#......#.',
    '..######..',
  ],
  infoRing: [
    '...#####...',
    '..#.....#..',
    '.#...#...#.',
    '#.........#',
    '#...##....#',
    '#....#....#',
    '#....#....#',
    '.#..###..#.',
    '..#.....#..',
    '...#####...',
  ],
  info: [
    '..##..',
    '..##..',
    '......',
    '.###..',
    '..##..',
    '..##..',
    '..##..',
    '.####.',
  ],
  book: [
    '.####....####.',
    '#....#..#....#',
    '#.##.#..#.##.#',
    '#....#..#....#',
    '#.##.#..#.##.#',
    '#....#..#....#',
    '#.##.#..#.##.#',
    '#....####....#',
    '.#####..#####.',
    '......##......',
  ],
  shuffle: [
    '.......#..',
    '##....####',
    '..#..#.#..',
    '...##.....',
    '...##.....',
    '..#..#.#..',
    '##....####',
    '.......#..',
  ],
  // Category glyphs (9×9): campus building, food wrap, lore scroll, life backpack, city tram.
  catCampus: [
    '...###...',
    '..#####..',
    '#########',
    '#.#.#.#.#',
    '#########',
    '#.#.#.#.#',
    '#########',
    '#.#.#.#.#',
    '#########',
  ],
  catFood: [
    '.#..#..#.',
    '#..#..#..',
    '.#..#..#.',
    '.........',
    '#########',
    '#########',
    '.#######.',
    '..#####..',
    '...###...',
  ],
  catLore: [
    '.#######.',
    '#.......#',
    '.#######.',
    '.#.....#.',
    '.#.###.#.',
    '.#.....#.',
    '.#.##..#.',
    '.#######.',
    '#.......#',
  ],
  catLife: [
    '...###...',
    '..#...#..',
    '.#######.',
    '#########',
    '##.....##',
    '##.###.##',
    '##.....##',
    '#########',
    '.##...##.',
  ],
  catCity: [
    '..#####..',
    '....#....',
    '.#######.',
    '##.....##',
    '##.....##',
    '#########',
    '#.#####.#',
    '#########',
    '.#.....#.',
  ],
  goose: [
    '..##.......',
    '.####......',
    '##.#.......',
    '...#.......',
    '...#.......',
    '...######..',
    '..########.',
    '...#######.',
    '....#####..',
    '.....#.#...',
  ],
};

const pathCache = new Map();
function bitmapPath(name) {
  if (pathCache.has(name)) return pathCache.get(name);
  const rows = BITMAPS[name];
  let d = '';
  rows.forEach((row, y) => {
    // Merge horizontal runs into one rectangle each, to keep the path short.
    let x = 0;
    while (x < row.length) {
      if (row[x] !== '#') { x++; continue; }
      let end = x;
      while (end < row.length && row[end] === '#') end++;
      d += `M${x} ${y}h${end - x}v1h${x - end}z`;
      x = end;
    }
  });
  const out = { d, w: rows[0].length, h: rows.length };
  pathCache.set(name, out);
  return out;
}

/**
 * A pixel icon. `px` = size of one bitmap pixel in CSS px (default 2). Decorative (aria-hidden)
 * unless `label` is given.
 */
export function icon(name, { px = 2, label = null, cls = '' } = {}) {
  const { d, w, h: ht } = bitmapPath(name);
  const svg = s('svg', {
    class: `px-icon icon-${name} ${cls}`.trim(),
    viewBox: `0 0 ${w} ${ht}`,
    width: w * px,
    height: ht * px,
    'shape-rendering': 'crispEdges',
    'aria-hidden': label ? null : 'true',
    role: label ? 'img' : null,
    'aria-label': label,
    focusable: 'false',
  }, s('path', { d, fill: 'currentColor' }));
  return svg;
}

// ───────────────────────────────────────── Formatting ───────────────────────────────────────────

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** 'YYYY-MM-DD' → "Dec 17" (or "Dec 17, 2026" with year). Pure calendar maths, no time zones. */
export function fmtDate(dateKey, { year = false } = {}) {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}${year ? `, ${y}` : ''}`;
}

/** ms → "HH:MM:SS" (or parts with `parts: true`). */
export function fmtClock(ms, { parts = false } = {}) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const p = [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60].map((v) => String(v).padStart(2, '0'));
  return parts ? p : p.join(':');
}

/** Tier record from config (tier 0 / timeout → MISS-like record). */
export function tierInfo(t) {
  if (TIERS[t]) return TIERS[t];
  return { id: 0, name: MISS.name, points: 0, emoji: MISS.emoji, color: MISS.color, blurb: '' };
}

export const prefersReducedMotion = () => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};

/** Animates a number in `el` from → to over `ms` (ease-out). Jumps straight there under reduced motion. */
export function countUp(el, from, to, ms, format = (v) => String(v)) {
  if (el._countRaf) cancelAnimationFrame(el._countRaf);
  if (prefersReducedMotion() || from === to || ms <= 0) { el.textContent = format(to); return; }
  const t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / ms);
    const eased = 1 - Math.pow(1 - k, 3);
    el.textContent = format(Math.round(from + (to - from) * eased));
    if (k < 1) el._countRaf = requestAnimationFrame(step);
    else el._countRaf = 0;
  };
  el.textContent = format(from);
  el._countRaf = requestAnimationFrame(step);
}

// ───────────────────────────────────────── Live region ──────────────────────────────────────────

let liveEl = null;
/** Polite screen-reader announcement (wrong answers have their own visible status toast). */
export function announce(text) {
  if (!liveEl) liveEl = document.getElementById('live');
  if (!liveEl) return;
  liveEl.textContent = '';
  // A fresh text node on the next tick makes repeated identical messages announce again.
  setTimeout(() => { liveEl.textContent = text; }, 30);
}

// ───────────────────────────────────────── Dialogs ──────────────────────────────────────────────

/**
 * Opens an in-page modal built on <dialog>. `build(close)` returns the dialog's content nodes.
 * Esc and the close button call close(). Focus is trapped (showModal makes the page inert, and Tab
 * is wrapped inside) and restored to the previously focused element afterwards.
 * Returns { close, el, closed: Promise<any> } — close(value) resolves `closed` with value.
 */
export function openDialog({ label, cls = '', build, onClose }) {
  const restore = document.activeElement;
  const dlg = h('dialog', { class: `dlg ${cls}`.trim(), 'aria-label': label });
  let resolve;
  const closed = new Promise((r) => { resolve = r; });
  let done = false;
  const close = (value) => {
    if (done) return;
    done = true;
    try { dlg.close(); } catch { /* already closed */ }
    dlg.remove();
    if (restore && typeof restore.focus === 'function' && document.contains(restore)) {
      try { restore.focus({ preventScroll: true }); } catch { /* ignore */ }
    }
    if (onClose) onClose(value);
    resolve(value);
  };
  const panel = h('div', { class: 'dlg-panel panel' }, build(close));
  dlg.append(panel);
  // Esc → our close (keeps restore + hash logic in one place).
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(undefined); });
  // Click on the backdrop (outside the panel) closes too.
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(undefined); });
  // Tab wrap, so focus never leaves the dialog even where the browser would let it reach chrome.
  dlg.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const f = [...dlg.querySelectorAll('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])')]
      .filter((n) => !n.disabled && n.offsetParent !== null);
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  document.body.append(dlg);
  try { dlg.showModal(); } catch { dlg.setAttribute('open', ''); }
  // Focus the element marked autofocus, else the first button.
  const target = dlg.querySelector('[data-autofocus]') || dlg.querySelector('button');
  if (target) target.focus({ preventScroll: true });
  return { close, el: dlg, closed };
}

/**
 * Confirm-style dialog. Resolves true for the primary action, false otherwise.
 * `danger` styles the primary as a quiet destructive action instead of gold.
 */
export function confirmDialog({ title, body, confirm, cancel = 'Keep riding', danger = false }) {
  const d = openDialog({
    label: title,
    cls: 'dlg-confirm',
    build: (close) => [
      h('h2', { class: 'dlg-title', text: title }),
      ...(Array.isArray(body) ? body : [body]).map((t) => h('p', { class: 'dlg-text', text: t })),
      h('div', { class: 'dlg-actions' },
        h('button', { class: 'btn btn-gold', type: 'button', 'data-autofocus': true, text: cancel, on: { click: () => close(false) } }),
        h('button', { class: `btn ${danger ? 'btn-ghost btn-danger' : 'btn-ghost'}`, type: 'button', text: confirm, on: { click: () => close(true) } }),
      ),
    ],
  });
  return d.closed.then((v) => v === true);
}

// ───────────────────────────────────────── Small widgets ────────────────────────────────────────

/** Copies text from inside a click handler; on refusal shows a selectable fallback textarea. */
export async function copyText(text, fallbackHost) {
  try {
    if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('no clipboard');
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older path: a selected textarea + execCommand('copy'). Shown to the player only if that fails.
    if (fallbackHost) {
      clear(fallbackHost);
      const ta = h('textarea', { class: 'copy-fallback', readonly: true, rows: 3, 'aria-label': 'Share text', value: text });
      fallbackHost.append(ta, h('p', { class: 'copy-hint', text: 'Press and hold / Ctrl+C to copy' }));
      fallbackHost.hidden = false;
      ta.focus();
      ta.select();
      let ok = false;
      try { ok = document.execCommand && document.execCommand('copy'); } catch { ok = false; }
      if (ok) { fallbackHost.hidden = true; return true; }
    }
    return false;
  }
}

/**
 * Native share sheet when the browser offers one. Resolves 'shared', 'cancelled' or 'unavailable'
 * (absent, refused by a sandbox, or any error) — callers fall back to copying, never an error.
 */
export async function shareText(text) {
  try {
    if (typeof navigator.share !== 'function') return 'unavailable';
    await navigator.share({ text });
    return 'shared';
  } catch (err) {
    return err && err.name === 'AbortError' ? 'cancelled' : 'unavailable';
  }
}

/** The text a player copies or shares: the engine's share text, plus the site link on our domain. */
export function withSiteLink(text) {
  try {
    const host = String(location.hostname || '').toLowerCase();
    if (host === 'waterillion.com' || host.endsWith('.waterillion.com')) return `${text}\nhttps://waterillion.com`;
  } catch { /* no location */ }
  return text;
}
