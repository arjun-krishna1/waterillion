import fs from 'node:fs';
import { createEngine } from '../js/engine.js';
const q = JSON.parse(fs.readFileSync(new URL('../data/questions.json', import.meta.url)));
const nopes = JSON.parse(fs.readFileSync(new URL('../data/nopes.json', import.meta.url)));
const mem = {}; const storage = { get: k => mem[k] ?? null, set: (k, v) => { mem[k] = v; } };
for (const d of process.argv.slice(2)) {
  let t = new Date(d + 'T15:00:00-05:00').getTime();
  const e = createEngine({ prompts: q.prompts || q, nopes: nopes.nopes || nopes, storage, now: () => t });
  e.startRide({ mode: 'daily' });
  console.log('==', d);
  for (let i = 0; i < 7; i++) { const s = e.state(); const p=s.prompt; const all=e.review(p.id);
    const by=[1,2,3,4,5].map(k=>all.filter(x=>x.t===k).length);
    console.log(`${i+1}. ${p.id} | ${p.prompt}${p.note?' ['+p.note+']':''} tiers=${by}`);
    t += 26000; e.poll(); e.next(); }
}
