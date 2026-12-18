// node critique/probe.mjs <promptId> guess1 guess2 ...   (or "promptId|g1|g2" lines on stdin with --stdin)
import fs from 'node:fs';
import { matchAnswer, normalize } from '../js/engine.js';
const q = JSON.parse(fs.readFileSync(new URL('../data/questions.json', import.meta.url)));
const P = q.prompts || q; const G = JSON.parse(fs.readFileSync(new URL('../data/nopes.json', import.meta.url)));
const gl = G.nopes || G;
const nope = (list, g) => { const n = normalize(g); for (const x of list || []) if (x.alt.some(a => normalize(a) === n)) return x.say; return null; };
function run(id, gs) { const p = P.find(x => x.id === id); if (!p) { console.log('NO PROMPT', id); return; }
  console.log(`# ${id}: ${p.prompt}`);
  for (const g of gs) { const a = matchAnswer(p, g); const s = a ? `OK ${a.a} T${a.t}` : (nope(p.nope, g) ? 'NOPE(p) ' + nope(p.nope, g) : nope(gl, g) ? 'NOPE(g) ' + nope(gl, g) : 'wrong');
    console.log(`  ${g.padEnd(28)} ${s}`); } }
if (process.argv[2] === '--stdin') { for (const line of fs.readFileSync(0, 'utf8').split('\n').filter(Boolean)) { const [id, ...gs] = line.split('|'); run(id.trim(), gs.map(s => s.trim())); } }
else run(process.argv[2], process.argv.slice(3));
