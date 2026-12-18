import fs from 'node:fs';
import { createEngine } from '/home/claude/waterlillion/js/engine.js';
const q = JSON.parse(fs.readFileSync('/home/claude/waterlillion/data/questions.json'));
const nopes = JSON.parse(fs.readFileSync('/home/claude/waterlillion/data/nopes.json'));
const tests = { 'campus-buildings': ['engineering','environment','biology','village','hall','e','math'], 'campus-food':['cafe','coffee','starbucks','tim'], 'food-lazeez':['shawarma','wrap','sauce','chicken'], 'life-coop-cities':['london','cambridge','new york city','bay area','silicon valley','nyc','sf','the valley'], 'lore-profs':['brad','dave','ian','jeff'], 'campus-residences':['village','v','court'] };
for (const [id, gs] of Object.entries(tests)) {
  const mem={}; const storage={get:k=>mem[k]??null,set:(k,v)=>{mem[k]=v}};
  const p = q.find(x=>x.id===id); const e=createEngine({prompts:[p,...q.filter(x=>x.id!==id).slice(0,10)],nopes,storage,now:()=>Date.now()});
  e.startRide({mode:'practice',theme:p.cat}); 
  // find which slot; brute: restart until first prompt is ours
  let tries=0; while(e.state().prompt.id!==id && tries<200){ e.abandon?.(); e.startRide({mode:'practice',theme:p.cat}); tries++; }
  const out=[]; for (const g of gs) { const r=e.guess(g); out.push(`${g}→${r.ok? r.answer.a+' T'+r.tier : r.reason}`); if (r.ok) { e.abandon?.(); e.startRide({mode:'practice',theme:p.cat}); let t=0; while(e.state().prompt.id!==id && t<200){e.abandon?.();e.startRide({mode:'practice',theme:p.cat});t++;} } }
  console.log(id, e.state().prompt.id===id?'':'(slot miss)', out.join(' | '));
}
