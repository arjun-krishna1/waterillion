// Shared-shingle audit: facts in the xB prompts that share a 5-word run with any other fact in the bank.
import fs from 'node:fs';
const dir = new URL('../../data/packs/', import.meta.url);
const all = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).flatMap((f) => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')));
const mine = new Set(['life-watcard', 'life-acronyms', 'life-warm-day', 'life-flex', 'life-sublet', 'life-term-quirks', 'life-lineups', 'life-nesting-season',
  'lore-media', 'lore-founding', 'lore-blackberry-phones', 'lore-convocation', 'lore-tool-heist', 'lore-visitors']);
const words = (s) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean);
const sh = (s, n = 5) => { const w = words(s); const out = new Set(); for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(' ')); return out; };
const facts = all.flatMap((p) => p.answers.map((a) => ({ id: p.id, a: a.a, f: a.f, sh: sh(a.f) })));
for (const x of facts.filter((x) => mine.has(x.id))) for (const y of facts) {
  if (x === y) continue;
  const common = [...x.sh].filter((s) => y.sh.has(s));
  if (common.length) console.log(`${x.id}/${x.a}  ~  ${y.id}/${y.a}  :: ${common[0]}`);
}
