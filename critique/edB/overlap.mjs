import fs from 'node:fs';
import { matchAnswer, normalize } from '../../js/engine.js';
const P = ['life', 'lore-legends', 'lore-people'].flatMap((f) => JSON.parse(fs.readFileSync(`data/packs/${f}.json`, 'utf8')));
const keys = new Set();
for (const p of P) for (const a of p.answers) for (const s of [a.a, ...(a.alt || [])]) { const k = normalize(s); if (k.split(' ').length <= 2) keys.add(k); }
const out = [];
for (const k of keys) { const hits = P.filter((p) => matchAnswer(p, k)).map((p) => p.id); if (hits.length >= 4) out.push([hits.length, k, hits.join(' ')]); }
out.sort((a, b) => b[0] - a[0]);
for (const o of out.slice(0, 60)) console.log(o.join(' | '));
