// Adversarial guesses for lore-visitors after the xB merge (the main guess-lore-people.mjs still expects
// "trudeau" to be a nope; that one line needs `drop` in critique/r3/tests.mjs, which this editor doesn't own).
// node critique/xB/guess-visitors.mjs
import fs from 'node:fs';
import { matchAnswer, normalize } from '../../js/engine.js';
const pack = JSON.parse(fs.readFileSync(new URL('../../data/packs/lore-people.json', import.meta.url), 'utf8'));
const p = pack.find((x) => x.id === 'lore-visitors');
const G = ['trudeau|Trudeau', 'justin trudeau|Trudeau', 'pm trudeau|Trudeau', 'prime minister trudeau|Trudeau',
  'dillon francis|Dillon', 'dillon|Dillon', 'dilon francis|Dillon',
  'king willem-alexander|Dutch', 'queen maxima|Dutch', 'queen máxima|Dutch', 'dutch royals|Dutch', 'king of the netherlands|Dutch', 'the dutch king|Dutch',
  'chicago|Chicago', 'chicago transit authority|Chicago', 'robert munsch|Munsch', 'munsch|Munsch', 'steven page|Steven Page', 'stephen page|Steven Page',
  'bill gates|Gates', 'hawking|Hawking', 'elton john|Elton', 'the clash|Clash', 'bee gees|Bee Gees', 'mulroney|Mulroney', 'jim carrey|Carrey', 'tiny tim|Tiny Tim', 'leslie frost|Frost',
  'barenaked ladies|N', 'bnl|N', 'the queen|N', 'queen elizabeth|N', 'king charles|N', 'drake|N', 'obama|N', 'hadfield|N', 'geese|N',
  'pierre trudeau|X', 'justin bieber|X', 'the beatles|X', 'king of england|X', 'queen|X'];
const nk = new Set((p.nope || []).flatMap((n) => n.alt.map(normalize)));
let ok = 0; const fails = [];
for (const g of G) {
  const i = g.lastIndexOf('|'); const text = g.slice(0, i), exp = g.slice(i + 1);
  const hit = matchAnswer(p, text);
  const good = exp === 'X' ? !hit : exp === 'N' ? !hit && nk.has(normalize(text)) : !!hit && hit.a.includes(exp);
  if (good) ok++; else fails.push(`"${text}" expected ${exp}, got ${hit ? hit.a : 'null'}`);
}
console.log(`lore-visitors: ${ok}/${G.length}`); fails.forEach((f) => console.log('  FAIL ' + f));
process.exitCode = fails.length ? 1 : 0;
