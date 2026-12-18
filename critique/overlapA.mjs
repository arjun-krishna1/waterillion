// Editor A: which answers are accepted by 4+ prompts across campus/food/city?
import { readFileSync } from 'node:fs';
import { matchAnswer } from '../js/engine.js';
const ps = ['campus', 'food', 'city'].flatMap((n) => JSON.parse(readFileSync(new URL(`../data/packs/${n}.json`, import.meta.url))));
const probes = new Map();
for (const p of ps) for (const a of p.answers) for (const s of [a.a, ...(a.alt || []).slice(0, 2)]) probes.set(s.toLowerCase(), 1);
const rows = [];
for (const g of probes.keys()) {
  const hits = ps.filter((p) => matchAnswer(p, g)).map((p) => p.id);
  if (hits.length >= 4) rows.push(`${hits.length}  ${g}: ${hits.join(', ')}`);
}
console.log(rows.sort().reverse().join('\n'));
