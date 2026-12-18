import fs from 'node:fs';
const L = JSON.parse(fs.readFileSync(new URL('./changes.json', import.meta.url)));
const head = fs.readFileSync(new URL('./report-head.md', import.meta.url), 'utf8');
const by = new Map(); for (const [id, m] of L) { if (!by.has(id)) by.set(id, []); if (!by.get(id).includes(m)) by.get(id).push(m); }
let out = head + '\n## Every change, by prompt id\n\nGenerated from `critique/r3/changes.json` (the log written by `node critique/r3/fix.mjs`). "fact" = fact line rewritten; the reason follows the dash.\n';
for (const [id, ms] of [...by].sort((a, b) => a[0].localeCompare(b[0]))) { out += `\n### ${id}\n`; for (const m of ms) out += `- ${m}\n`; }
fs.writeFileSync(new URL('../round3-content-fix.md', import.meta.url), out);
console.log('wrote', out.length);
