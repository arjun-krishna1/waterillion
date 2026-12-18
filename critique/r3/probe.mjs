// node critique/r3/probe.mjs <promptId> guess1 guess2 ...   (reads data/packs/*.json + data/nopes.json)
import fs from 'node:fs';
import { matchAnswer, normalize } from '../../js/engine.js';
const P = ['campus','food','city','life','lore-legends','lore-people'].flatMap(f => JSON.parse(fs.readFileSync(`data/packs/${f}.json`,'utf8')));
const gl = JSON.parse(fs.readFileSync('data/nopes.json','utf8'));
const nope = (list, g) => { const n = normalize(g); for (const x of list || []) if (x.alt.some(a => normalize(a) === n)) return x.say; return null; };
const p = P.find(x => x.id === process.argv[2]); if (!p) { console.log('NO PROMPT'); process.exit(1); }
for (const g of process.argv.slice(3)) { const a = matchAnswer(p, g); console.log(`  ${g.padEnd(30)} ${a ? `OK ${a.a} T${a.t}` : nope(p.nope, g) ? 'NOPE(p) ' + nope(p.nope, g) : nope(gl, g) ? 'NOPE(g) ' + nope(gl, g) : 'wrong'}`); }
