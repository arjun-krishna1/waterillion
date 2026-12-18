// Round-3 xB edit: node critique/xB/edit.mjs  (reads critique/xB/orig/*, writes data/packs/{x-life,x-lore,lore-people}.json)
import fs from 'node:fs';
import { load, fmt } from './lib.mjs';
import opsLife from './ops-life.mjs';
import opsLore from './ops-lore.mjs';
import opsVisitors from './ops-visitors.mjs';

const root = new URL('../../', import.meta.url);
const write = (file, pack) => {
  const text = fmt(pack);
  const back = JSON.parse(text);
  const norm = (x) => JSON.stringify(x.map((p) => ({ ...p, answers: [...p.answers].sort((a, b) => a.t - b.t).map((a) => ({ a: a.a, t: a.t, alt: a.alt || [], f: a.f })) })));
  if (norm(back) !== norm(pack)) throw new Error(file + ': formatter round-trip mismatch');
  fs.writeFileSync(new URL(`data/packs/${file}.json`, root), text);
};

const life = load('x-life'); opsLife(life); write('x-life', life);
const lore = load('x-lore'); opsLore(lore); write('x-lore', lore);

// lore-people: rewrite only the lore-visitors block, keep the rest of the file byte-identical.
const people = load('lore-people'); opsVisitors(people);
const orig = fs.readFileSync(new URL('critique/xB/orig/lore-people.json', root), 'utf8');
const at = orig.indexOf('  {\n    "id": "lore-visitors"');
if (at < 0 || people[people.length - 1].id !== 'lore-visitors') throw new Error('lore-visitors is not the last block');
const block = fmt([people[people.length - 1]]).replace(/^\[\n/, '').replace(/\n\]\n$/, '');
const out = orig.slice(0, at) + block + '\n]\n';
JSON.parse(out);
fs.writeFileSync(new URL('data/packs/lore-people.json', root), out);
console.log('wrote x-life, x-lore, lore-people');
