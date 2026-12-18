import fs from 'node:fs';
import { createEngine } from '/home/claude/waterlillion/js/engine.js';
const q = JSON.parse(fs.readFileSync('/home/claude/waterlillion/data/questions.json'));
const mem = {}; const storage = { get: k => mem[k] ?? null, set: (k, v) => { mem[k] = v; } };
const e = createEngine({ prompts: q, storage, now: () => new Date('2026-12-17T15:00:00-05:00').getTime() });
for (const d of process.argv.slice(2)) { console.log('##', d);
 for (const p of e.setFor(d)) { const P=q.find(x=>x.id===p.id||x.id===p);
  console.log(` ${P.id} [${P.answers.length}] ${P.prompt}${P.note?' ('+P.note+')':''}`);
  if (process.env.V) for (let t=1;t<=5;t++) console.log(`   T${t}: `+P.answers.filter(a=>a.t===t).map(a=>a.a).join(' | '));
 }}
