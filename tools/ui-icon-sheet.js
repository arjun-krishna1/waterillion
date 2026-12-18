// Contact sheet for icon review: every tier icon (and miss) at 1×, 2×, 3× (16/32/48 px) on the
// three backgrounds they actually sit on, plus the five category glyphs/pips at px 1, 2, 3.
//   node tools/shot.mjs --page index.html --wait 800 --evalFile tools/ui-icon-sheet.js --out shots/ui4-icons.png --w 760 --h 520
const m = await import('/js/ui/icons.js');
const cats = await import('/js/ui/cats.js');
const extra = (window.__iconExtra || []);
const wrap = document.createElement('div');
wrap.style.cssText = 'position:fixed;inset:0;z-index:99;background:#17121f;padding:14px;font:12px monospace;color:#b9aecb;overflow:auto';
const bgs = ['#17121f', '#221a2e', '#0f0b16'];
const row = (label) => { const r = document.createElement('div'); r.style.cssText = 'display:flex;align-items:center;gap:14px;margin:4px 0'; const l = document.createElement('span'); l.style.width = '70px'; l.textContent = label; r.append(l); wrap.append(r); return r; };
for (const t of [1, 2, 3, 4, 5, 0, ...extra]) {
  const r = row(`tier ${t}`);
  for (const bg of bgs) for (const z of [16, 32, 48]) {
    const c = document.createElement('span'); c.style.cssText = `background:${bg};padding:4px;display:inline-flex`;
    c.append(m.tierIcon(t, { size: z })); r.append(c);
  }
}
for (const px of [1, 2, 3]) {
  const r = row(`cats px${px}`);
  for (const c of ['campus', 'food', 'lore', 'life', 'city']) r.append(cats.catIcon(c, { px }));
  for (const c of ['campus', 'food', 'lore', 'life', 'city']) r.append(cats.catPip(c, { px: Math.min(px, 2) }));
}
document.body.append(wrap);
