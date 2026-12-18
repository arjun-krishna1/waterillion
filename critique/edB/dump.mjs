import fs from 'node:fs';
const [file, id] = process.argv.slice(2);
const P = JSON.parse(fs.readFileSync(file,'utf8'));
for (const p of P) { if (id && !p.id.startsWith(id)) continue;
  console.log(`\n### ${p.id} [${p.kind}] ${p.prompt} ${p.note?'('+p.note+')':''}`);
  for (const a of [...p.answers].sort((x,y)=>x.t-y.t)) console.log(`T${a.t} ${a.a} {${(a.alt||[]).join('|')}} — ${a.f}`);
  for (const n of p.nope||[]) console.log(`  NOPE {${n.alt.join('|')}} ${n.say}`);
}
