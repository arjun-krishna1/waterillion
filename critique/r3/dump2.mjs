import fs from 'node:fs';
const [f, ...ids] = process.argv.slice(2); const d = JSON.parse(fs.readFileSync(f,'utf8'));
for (const p of d) { if (ids.length && !ids.includes(p.id)) continue; console.log(`\n### ${p.id} [${p.kind}] ${p.prompt}${p.note?' NOTE:'+p.note:''}`);
  for (const a of p.answers) console.log(`T${a.t} ${a.a}${process.env.ALT?' {'+(a.alt||[]).join(', ')+'}':''} — ${a.f}`);
  for (const n of p.nope||[]) console.log(`  NOPE [${n.alt.join(', ')}] → ${n.say}`); }
