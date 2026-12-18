// Renders every tier icon, goose pose and category glyph large, over the page, for art review.
const m = await import('/js/ui/icons.js');
const ui = await import('/js/ui.js');
const wrap = document.createElement('div');
wrap.style.cssText = 'position:fixed;inset:0;z-index:99;background:#17121f;display:flex;flex-wrap:wrap;gap:18px;padding:18px;align-content:flex-start';
for (const t of [1, 2, 3, 4, 5, 0]) {
  const c = document.createElement('div'); c.style.cssText = 'background:#221a2e;padding:6px';
  c.append(m.tierIcon(t, { size: 96 })); wrap.append(c);
}
for (const t of [1, 2, 3, 4, 5, 0]) { wrap.append(m.tierIcon(t, { size: 16 })); wrap.append(m.tierIcon(t, { size: 32 })); }
const row = document.createElement('div'); row.style.cssText = 'flex-basis:100%;display:flex;gap:14px;flex-wrap:wrap;align-items:flex-end';
for (const p of m.GOOSE_POSES) {
  const g = document.createElement('div'); g.className = 'goose'; g.dataset.pose = p; g.style.cssText = 'background:#2e2540;padding:4px;width:auto;height:auto';
  g.append(m.gooseSprite({ size: 120 })); row.append(g);
}
for (const p of m.GOOSE_POSES) {
  const g = document.createElement('div'); g.className = 'goose'; g.dataset.pose = p; g.style.cssText = 'background:#3a2a50;padding:2px';
  g.append(m.gooseSprite({ size: 48 })); row.append(g);
}
wrap.append(row);
const cats = document.createElement('div'); cats.style.cssText = 'flex-basis:100%;display:flex;gap:14px;color:#6fe0d0;align-items:center';
for (const c of ['catCampus', 'catFood', 'catLore', 'catLife', 'catCity']) { cats.append(ui.icon(c, { px: 6 })); }
for (const c of ['catCampus', 'catFood', 'catLore', 'catLife', 'catCity']) { cats.append(ui.icon(c, { px: 2 })); }
wrap.append(cats);
document.body.append(wrap);
