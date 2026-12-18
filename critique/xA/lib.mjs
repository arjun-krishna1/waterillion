// Round-3 editor xA helper: loads critique/xA/orig/<pack>.json, applies edits, writes data/packs/.
import fs from 'node:fs';
const ROOT = new URL('../..', import.meta.url).pathname;
export const packs = {};
const byId = {};
export const log = { added: 0, removed: 0, retier: 0, facts: 0, nopesAdded: 0, nopesCut: 0, nopesEdited: 0, aliases: 0, prompts: 0 };
export const changes = {}; // id -> [string]
export function load(name) {
  packs[name] = JSON.parse(fs.readFileSync(`${ROOT}critique/xA/orig/${name}.json`, 'utf8'));
  for (const p of packs[name]) byId[p.id] = p;
}
function P(id) { const p = byId[id]; if (!p) throw new Error('no prompt ' + id); return p; }
function A(id, name) {
  const a = P(id).answers.find((x) => x.a === name);
  if (!a) throw new Error(`no answer "${name}" in ${id}`);
  return a;
}
const note = (id, s) => ((changes[id] ||= []).push(s));
export function prompt(id, text, newNote) {
  const p = P(id); p.prompt = text; log.prompts++;
  if (newNote === undefined) delete p.note; else p.note = newNote;
}
export function tier(id, name, t) { const a = A(id, name); if (a.t !== t) { a.t = t; log.retier++; } }
export function fact(id, name, f) { A(id, name).f = f; log.facts++; }
export function alt(id, name, ...xs) {
  const a = A(id, name); a.alt ||= [];
  for (const x of xs) if (!a.alt.includes(x)) { a.alt.push(x); log.aliases++; }
}
export function unalt(id, name, ...xs) { const a = A(id, name); a.alt = (a.alt || []).filter((x) => !xs.includes(x)); }
export function rename(id, name, to) { const a = A(id, name); a.a = to; }
export function add(id, a, t, alts, f) {
  const p = P(id);
  if (p.answers.some((x) => x.a === a)) throw new Error(`dup add ${a} in ${id}`);
  p.answers.push({ a, t, alt: alts, f }); log.added++;
}
export function del(id, name) { const p = P(id); A(id, name); p.answers = p.answers.filter((x) => x.a !== name); log.removed++; }
export function nopeDel(id, firstAlt) {
  const p = P(id); const n = p.nope.length;
  p.nope = p.nope.filter((x) => x.alt[0] !== firstAlt);
  if (p.nope.length === n) throw new Error(`no nope ${firstAlt} in ${id}`);
  log.nopesCut++;
}
export function nopeAdd(id, alts, say) { const p = P(id); (p.nope ||= []).push({ alt: alts, say }); log.nopesAdded++; }
export function nopeSay(id, firstAlt, say, alts) {
  const q = P(id).nope.find((x) => x.alt[0] === firstAlt);
  if (!q) throw new Error(`no nope ${firstAlt} in ${id}`);
  if (say) q.say = say; if (alts) q.alt = alts; log.nopesEdited++;
}
export function nopeAlt(id, firstAlt, ...xs) {
  const q = P(id).nope.find((x) => x.alt[0] === firstAlt);
  if (!q) throw new Error(`no nope ${firstAlt} in ${id}`);
  for (const x of xs) if (!q.alt.includes(x)) q.alt.push(x);
}
export function nopeUnalt(id, firstAlt, ...xs) {
  const q = P(id).nope.find((x) => x.alt[0] === firstAlt);
  if (!q) throw new Error(`no nope ${firstAlt} in ${id}`);
  q.alt = q.alt.filter((x) => !xs.includes(x));
}
const S = JSON.stringify;
const arr = (xs) => '[' + xs.map(S).join(', ') + ']';
const JA = (a) => `{ "a": ${S(a.a)}, "t": ${a.t}, "alt": ${arr(a.alt || [])}, "f": ${S(a.f)} }`;
const JN = (q) => `{ "alt": ${arr(q.alt)}, "say": ${S(q.say)} }`;
export function save(name) {
  const out = packs[name].map((p) => {
    p.answers.sort((x, y) => x.t - y.t);
    const lines = ['  {', `    "id": ${JSON.stringify(p.id)},`, `    "cat": ${JSON.stringify(p.cat)},`, `    "kind": ${JSON.stringify(p.kind)},`,
      `    "prompt": ${JSON.stringify(p.prompt)},`];
    if (p.note) lines.push(`    "note": ${JSON.stringify(p.note)},`);
    lines.push('    "answers": [');
    lines.push(p.answers.map((a) => '      ' + JA(a)).join(',\n'));
    if (p.nope && p.nope.length) {
      lines.push('    ],', '    "nope": [');
      lines.push(p.nope.map((q) => '      ' + JN(q)).join(',\n'));
    }
    lines.push('    ]', '  }');
    return lines.join('\n');
  });
  fs.writeFileSync(`${ROOT}data/packs/${name}.json`, '[\n' + out.join(',\n') + '\n]\n');
}
export function dropPrompt(name, id) { const n = packs[name].length; packs[name] = packs[name].filter((p) => p.id !== id); if (packs[name].length === n) throw new Error('no prompt ' + id); delete byId[id]; }
export function noteSet(id, n) { const p = P(id); if (n) p.note = n; else delete p.note; }
export function promptOnly(id, text) { P(id).prompt = text; log.prompts++; }
