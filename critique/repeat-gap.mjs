import fs from 'node:fs';
import { createEngine } from '../js/engine.js';
const q = JSON.parse(fs.readFileSync(new URL('../data/questions.json', import.meta.url)));
const mem = {}; const storage = { get: k => mem[k] ?? null, set: (k, v) => { mem[k] = v; } };
let t = new Date('2027-03-01T15:00:00-05:00').getTime();
const e = createEngine({ prompts: q.prompts || q, storage, now: () => t });
const last = {}; const gaps=[]; const days=[];
const start = new Date('2026-12-01T12:00:00Z');
for (let i=0;i<90;i++){ const d=new Date(start.getTime()+i*864e5).toISOString().slice(0,10);
  e.startRide({mode:'archive', dateKey:d}); const ids=[];
  for(let k=0;k<7;k++){ const s=e.state(); ids.push(s.prompt.id); e.guess('zzqq'); t+=26000; e.poll(); e.next(); }
  for (const id of ids){ if(last[id]!==undefined) gaps.push([i-last[id], id, d]); last[id]=i; }
  days.push(ids);
}
gaps.sort((a,b)=>a[0]-b[0]); console.log('min gaps', gaps.slice(0,15).map(g=>g.join(' ')).join('\n'));
const hist={}; gaps.forEach(g=>hist[g[0]]=(hist[g[0]]||0)+1); console.log(hist);
