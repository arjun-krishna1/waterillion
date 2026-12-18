import fs from 'node:fs';
const packs = ['campus','food','city','life','lore-legends','lore-people'];
const all=[]; for (const pk of packs) for (const p of JSON.parse(fs.readFileSync(`data/packs/${pk}.json`))) for (const a of p.answers) all.push({pk,id:p.id,a:a.a,t:a.t,f:a.f});
const mode=process.argv[2];
if (mode==='self') for (const x of all) if (/waterlillion/i.test(x.f)) console.log(x.id, '|', x.a, '|', x.f);
if (mode==='src') { const c={}; for (const x of all) for (const s of ['mathNEWS','r/uwaterloo','Maclean','Imprint','subreddit','wiki','student guide','dining guide']) if (x.f.includes(s)) { c[s]=(c[s]||0)+1; if (process.argv[3]===s) console.log(x.id,'|',x.a,'|',x.f);} console.log(c); }
if (mode==='dup') { // shared 5-word shingles across different prompts
  const sh=new Map(); const words=s=>s.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean);
  for (const x of all){ const w=words(x.f); for(let i=0;i+5<=w.length;i++){const k=w.slice(i,i+5).join(' '); if(!sh.has(k))sh.set(k,new Set()); sh.get(k).add(x.id+' :: '+x.a);} }
  const pairs=new Map(); for (const [k,s] of sh) { const ids=new Set([...s].map(v=>v.split(' :: ')[0])); if (ids.size>1) { const key=[...s].sort().join('  ||  '); pairs.set(key,(pairs.get(key)||[]).concat(k)); } }
  for (const [k,v] of pairs) console.log(k, '  <<', v[0]);
}
if (mode==='short') for (const x of all) if (x.f.length<45) console.log(x.id,'|T'+x.t,x.a,'|',x.f);
