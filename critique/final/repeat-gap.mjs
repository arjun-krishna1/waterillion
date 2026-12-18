import fs from 'node:fs';
import { createEngine } from '/home/claude/waterlillion/js/engine.js';
const q = JSON.parse(fs.readFileSync('/home/claude/waterlillion/data/questions.json'));
const mem = {}; const storage = { get: k => mem[k] ?? null, set: (k, v) => { mem[k] = v; } };
const e = createEngine({ prompts: q.prompts || q, storage, now: () => new Date('2026-12-17T15:00:00-05:00').getTime() });
const last={}, gaps=[]; const start=new Date('2026-12-17T12:00:00Z'); const N=+process.argv[2]||120;
let firstRepeat=null; const catDays=[];
for(let i=0;i<N;i++){const d=new Date(start.getTime()+i*864e5).toISOString().slice(0,10);
 const set=e.setFor(d); const ids=set.map(p=>p.id||p); 
 catDays.push(set.map(p=>p.cat).join(','));
 for(const id of ids){ if(last[id]!==undefined){gaps.push(i-last[id]); if(firstRepeat===null) firstRepeat=[i,d,id,i-last[id]];} last[id]=i;}
 if(i<3) console.log(d, ids.join(' '));
}
gaps.sort((a,b)=>a-b); const h={}; gaps.forEach(g=>h[g]=(h[g]||0)+1);
console.log('first repeat (day idx, date, id, gap):', firstRepeat); console.log('min gap', gaps[0], 'median', gaps[gaps.length>>1]); console.log(JSON.stringify(h));
console.log('distinct used', Object.keys(last).length);
console.log(catDays.slice(0,5));
