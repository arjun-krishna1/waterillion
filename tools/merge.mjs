#!/usr/bin/env node
// Merge data/packs/*.json into data/questions.json (one prompt per line).
import fs from 'node:fs';
import path from 'node:path';
const dir = new URL('../data/packs/', import.meta.url).pathname;
const out = new URL('../data/questions.json', import.meta.url).pathname;
const all = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
  const arr = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const p of arr) all.push(p);
  console.log(f, arr.length);
}
fs.writeFileSync(out, '[\n' + all.map(p => JSON.stringify(p)).join(',\n') + '\n]\n');
console.log('wrote', out, all.length, 'prompts', (fs.statSync(out).size / 1024).toFixed(0) + ' KB');
