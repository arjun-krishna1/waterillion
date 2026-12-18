// Cross-bank overlap audit for the xB prompts: which of their answer keys does each prompt in the bank accept?
// node critique/xB/overlap.mjs [minPrompts=4]
import fs from 'node:fs';
import { matchAnswer } from '../../js/engine.js';
const min = Number(process.argv[2] || 4);
const dir = new URL('../../data/packs/', import.meta.url);
const all = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).flatMap((f) => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')));
const mine = new Set(['life-watcard', 'life-acronyms', 'life-warm-day', 'life-flex', 'life-sublet', 'life-term-quirks', 'life-lineups', 'life-nesting-season',
  'lore-media', 'lore-founding', 'lore-blackberry-phones', 'lore-convocation', 'lore-tool-heist', 'lore-visitors']);
const seen = new Map();
for (const p of all.filter((x) => mine.has(x.id))) for (const a of p.answers) {
  for (const k of [a.a.replace(/\([^)]*\)/g, '').trim(), ...(a.alt || []).slice(0, 4)]) {
    const key = k.toLowerCase();
    if (seen.has(key)) continue;
    const hits = all.filter((q) => matchAnswer(q, k)).map((q) => q.id);
    seen.set(key, hits);
    if (hits.length >= min) console.log(`${hits.length}  "${k}"  (${p.id})  → ${hits.join(', ')}`);
  }
}
