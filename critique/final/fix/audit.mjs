// Whole-bank consistency audit for the final content pass.
//   node critique/final/fix/audit.mjs
import fs from 'node:fs';
const DIR = new URL('../../../data/packs/', import.meta.url).pathname;
const norm = (s) => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’'`.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(the|a|an) /, '');
const STOPS = ['Fairway', 'Block Line', 'Mill', 'Borden', 'Kitchener Market', 'Frederick', 'Kitchener City Hall', 'Central Station', 'Grand River Hospital', 'Allen', 'Waterloo Public Square', 'Laurier–Waterloo Park', 'University of Waterloo'].map(norm);
const issues = [];
const facts = new Map();
const prompts = [];
for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.json'))) {
  const d = JSON.parse(fs.readFileSync(DIR + f, 'utf8'));
  let selfRef = 0;
  for (const p of d) {
    prompts.push([f, p]);
    const t = [0, 0, 0, 0, 0, 0]; p.answers.forEach((a) => t[a.t]++);
    if (t[1] < 3 || t[1] > 7) issues.push(`${p.id}: T1 count ${t[1]}`);
    if (t[5] < 2 || t[5] > 4) issues.push(`${p.id}: T5 count ${t[5]}`);
    const texts = [p.prompt, p.note || '', ...p.answers.flatMap((a) => [a.a, a.f]), ...(p.nope || []).map((n) => n.say)];
    for (const s of texts) if (/frosh/i.test(s)) issues.push(`${p.id}: "frosh" in visible text: ${s}`);
    for (const a of p.answers) {
      if (/waterlillion/i.test(a.f)) selfRef++;
      const k = norm(a.f); if (facts.has(k)) issues.push(`DUP FACT ${p.id}/${a.a} = ${facts.get(k)}: ${a.f}`); else facts.set(k, `${p.id}/${a.a}`);
      const base = norm(a.a.replace(/\([^()]*\)/g, ' '));
      if (a.t > 3 && STOPS.includes(base)) issues.push(`${p.id}: route stop "${a.a}" at T${a.t}`);
    }
    for (const n of p.nope || []) if (/waterlillion/i.test(n.say)) selfRef++;
  }
  if (selfRef > 1) issues.push(`${f}: ${selfRef} self-referential lines`);
}
// near-duplicate prompts: share of normalized answer names in common
for (let i = 0; i < prompts.length; i++) for (let j = i + 1; j < prompts.length; j++) {
  const A = new Set(prompts[i][1].answers.map((a) => norm(a.a.replace(/\([^()]*\)/g, ' ')))), B = prompts[j][1].answers.map((a) => norm(a.a.replace(/\([^()]*\)/g, ' ')));
  const common = B.filter((x) => A.has(x));
  if (common.length >= 4 && common.length / Math.min(A.size, B.length) >= 0.25) issues.push(`OVERLAP ${prompts[i][1].id} ~ ${prompts[j][1].id}: ${common.join(', ')}`);
}
console.log(issues.join('\n') || 'clean'); console.log(`\n${prompts.length} prompts, ${issues.length} issues`);
