import fs from 'node:fs';
import { createEngine } from '/home/claude/waterlillion/js/engine.js';
const q = JSON.parse(fs.readFileSync('/home/claude/waterlillion/data/questions.json'));
const t0 = new Date('2026-12-17T15:00:00-05:00').getTime();
const days = k => new Date(t0 + k*864e5).toISOString().slice(0,10);
for (const theme of [null,'campus','food','lore','life','city']) {
  let hitToday=0, hitShield=0, hitWeek2=0, n=60;
  for (let i=0;i<n;i++){ const mem={}; const storage={get:k=>mem[k]??null,set:(k,v)=>{mem[k]=v}};
    const e=createEngine({prompts:q,storage,now:()=>t0});
    const today=new Set(e.setFor(days(0)).map(p=>p.id)); const shield=new Set([1,2,3].flatMap(k=>e.setFor(days(k)).map(p=>p.id)));
    const wk=new Set([4,5,6,7,8,9,10].flatMap(k=>e.setFor(days(k)).map(p=>p.id)));
    e.startRide({mode:"practice", theme}); const ids=[]; for(let k=0;k<7;k++){const s=e.state(); ids.push(s.prompt.id); e.guess(e.review(s.prompt.id)[0].a.replace(/\s*\(.*\)\s*$/,"")); e.next(); }
    // collect ids via state of ride
    const st=e.state(); 
    const all = (st.promptIds|| ids);
    for (const id of new Set(ids)) { if(today.has(id)) hitToday++; if(shield.has(id)) hitShield++; if(wk.has(id)) hitWeek2++; }
  }
  console.log(theme, 'per ride: today', (hitToday/n).toFixed(2), 'next3', (hitShield/n).toFixed(2), 'days4-10', (hitWeek2/n).toFixed(2));
}
