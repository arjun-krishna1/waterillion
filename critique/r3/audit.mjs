import fs from 'node:fs';
import { normalize } from '../../js/engine.js';
const packs = ['campus','food','city','life','lore-legends','lore-people'];
const all = packs.flatMap(f => JSON.parse(fs.readFileSync(`data/packs/${f}.json`,'utf8')));
const mode = process.argv[2];
if (mode === 'paren') for (const p of all) for (const a of p.answers) { const m = a.a.match(/\(([^)]*)\)/); if (m) console.log(p.id.padEnd(26), `T${a.t}`, a.a, ' → auto-alias:', normalize(m[1])); }
if (mode === 'desc') for (const p of all) for (const a of p.answers) if (a.t >= 4 && (a.a.split(/\s+/).length >= 4 || /^[a-z]/.test(a.a))) console.log(p.id.padEnd(26), `T${a.t}`, a.a);
if (mode === 'tiers') { const m = new Map(); for (const p of all) for (const a of p.answers) for (const k of [a.a.replace(/\s*\(.*\)$/, ''), ...(a.alt||[])].map(normalize)) { if (!m.has(k)) m.set(k, []); const l = m.get(k); if (!l.some(x => x.id === p.id)) l.push({ id: p.id, t: a.t, a: a.a }); }
  for (const [k, l] of m) { if (l.length < 2) continue; const ts = l.map(x => x.t); if (Math.max(...ts) - Math.min(...ts) >= 3) console.log(k.padEnd(20), l.map(x => `${x.id}:T${x.t}`).join('  ')); } }
