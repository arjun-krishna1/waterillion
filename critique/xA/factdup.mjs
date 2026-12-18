// Flag fact lines in the x-campus/x-food/x-city packs that look like reuses of a fact elsewhere in the bank.
import fs from 'node:fs';
const files = fs.readdirSync('data/packs').filter((f) => f.endsWith('.json'));
const all = [];
for (const f of files) for (const p of JSON.parse(fs.readFileSync('data/packs/' + f, 'utf8'))) for (const a of p.answers) all.push({ f, id: p.id, a: a.a, t: a.f });
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9$ ]/g, ' ').split(/\s+/).filter(Boolean);
const STOP = new Set('the a an of to in and is it its for on at by with as was from that this you your are be or but not his her their one has have had into than more most all'.split(' '));
const grams = (s) => { const w = norm(s).filter((x) => !STOP.has(x)); const g = new Set(); for (let i = 0; i + 1 < w.length; i++) g.add(w[i] + ' ' + w[i + 1]); return g; };
const nums = (s) => new Set((s.match(/\$?\d[\d,.]{2,}/g) || []).map((x) => x.replace(/[,.]$/, '')));
const mine = all.filter((x) => /^x-(campus|food|city)\.json$/.test(x.f));
for (const m of mine) {
  const gm = grams(m.t), nm = nums(m.t);
  for (const o of all) {
    if (o === m || (o.id === m.id && o.a === m.a)) continue;
    const go = grams(o.t); let share = 0; for (const g of gm) if (go.has(g)) share++;
    const nshare = [...nm].filter((n) => nums(o.t).has(n));
    if (share >= 3 || (nshare.length && share >= 1) || (share >= 2 && o.id.split("-")[0] !== "x")) console.log(`${m.id}/${m.a}\n   ${m.t}\n ~ ${o.id}/${o.a}\n   ${o.t}`);
  }
}
