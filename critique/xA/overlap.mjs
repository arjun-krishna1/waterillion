// For each answer in the x-campus/x-food/x-city packs, list every prompt in the bank whose matcher accepts its display name or first aliases.
import fs from 'node:fs';
import { matchAnswer, normalize } from '../../js/engine.js';
const files = fs.readdirSync('data/packs').filter((f) => f.endsWith('.json'));
const ALL = files.flatMap((f) => JSON.parse(fs.readFileSync('data/packs/' + f, 'utf8')));
const mine = ['x-campus', 'x-food', 'x-city'].flatMap((f) => JSON.parse(fs.readFileSync(`data/packs/${f}.json`, 'utf8')));
const min = +(process.argv[2] || 3);
for (const p of mine) for (const a of p.answers) {
  const keys = [a.a.replace(/\s*\(.*\)/, ''), ...(a.alt || []).slice(0, 3)];
  const hits = ALL.filter((q) => keys.some((k) => { const m = matchAnswer(q, k); return m; })).map((q) => { const m = keys.map((k) => matchAnswer(q, k)).find(Boolean); return `${q.id}:T${m.t}`; });
  if (hits.length >= min) console.log(`${hits.length} ${p.id} / ${a.a} -> ${hits.join(' ')}`);
}
