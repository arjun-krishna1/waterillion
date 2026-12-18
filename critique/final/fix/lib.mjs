// Final content fix helpers. Packs load from the pre-fix copies in critique/final/fix/orig/*.json
// and are written to data/packs/, so `node critique/final/fix/fix.mjs` is re-runnable.
import fs from 'node:fs';
const R = new URL('./orig/', import.meta.url).pathname;
const OUT = new URL('../../../data/packs/', import.meta.url).pathname;
export const FILES = ['campus', 'food', 'city', 'life', 'lore-legends', 'lore-people', 'x-campus', 'x-city', 'x-food', 'x-life', 'x-lore'];
export const packs = Object.fromEntries(FILES.map((f) => [f, JSON.parse(fs.readFileSync(R + f + '.json', 'utf8'))]));
export const log = [];
export const note0 = null;
const note = (id, msg) => log.push([id, msg]);
function where(id) { for (const f of FILES) { const i = packs[f].findIndex((p) => p.id === id); if (i >= 0) return [f, i]; } throw new Error('no prompt ' + id); }
export function P(id) { const [f, i] = where(id); return packs[f][i]; }
export function A(id, name) {
  const p = P(id); const q = (s) => s.replace(/[’‘]/g, "'"); let a = p.answers.find((x) => q(x.a) === q(name));
  if (!a) { const m = p.answers.filter((x) => q(x.a).startsWith(q(name))); if (m.length === 1) a = m[0]; }
  if (!a) throw new Error(`no answer "${name}" in ${id}`); return a;
}
const norm = (s) => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’'`.]/g, '').replace(/[^a-z0-9+&#]+/g, ' ').trim();
// upd(id, name, { a, t, f, alt:[add], rmAlt:[remove] , why })
export function upd(id, name, o) {
  const a = A(id, name); const bits = [];
  if (o.a && o.a !== a.a) { bits.push(`renamed "${a.a}" → "${o.a}"`); a.alt = [...new Set([...(a.alt || []), a.a.replace(/\s*\(.*\)$/, '')])].filter((x) => norm(x) !== norm(o.a)); a.a = o.a; }
  if (o.t && o.t !== a.t) { bits.push(`T${a.t}→T${o.t}`); a.t = o.t; }
  if (o.rmAlt) { const r = new Set(o.rmAlt.map(norm)); a.alt = (a.alt || []).filter((x) => !r.has(norm(x))); bits.push('−alias ' + o.rmAlt.join('/')); }
  if (o.alt) { a.alt = [...new Set([...(a.alt || []), ...o.alt])]; bits.push('+alias ' + o.alt.join('/')); }
  if (o.f) { a.f = o.f; bits.push('fact'); }
  note(id, `${a.a}: ${bits.join(', ')}${o.why ? ' — ' + o.why : ''}`);
}
export function fact(id, name, f, why) { upd(id, name, { f, why }); }
export function add(id, ans, why) { P(id).answers.push(ans); note(id, `+ "${ans.a}" T${ans.t}${why ? ' — ' + why : ''}`); }
export function rm(id, name, why) { const p = P(id); const a = A(id, name); p.answers = p.answers.filter((x) => x !== a); note(id, `− "${a.a}" (T${a.t})${why ? ' — ' + why : ''}`); }
export function nope(id, alt, say, why) { const p = P(id); (p.nope ||= []).push({ alt, say }); note(id, `+nope [${alt.slice(0, 3).join(', ')}…] "${say}"${why ? ' — ' + why : ''}`); }
function findNope(list, key) { const k = norm(key); const n = list.find((x) => x.alt.some((y) => norm(y) === k)); if (!n) throw new Error('no nope ' + key); return n; }
export function nopeEdit(id, key, o) {
  const p = P(id); const n = findNope(p.nope, key);
  if (o.say) n.say = o.say;
  if (o.rmAlt) { const r = new Set(o.rmAlt.map(norm)); n.alt = n.alt.filter((x) => !r.has(norm(x))); }
  if (o.alt) n.alt = [...new Set([...n.alt, ...o.alt])];
  note(id, `nope [${key}] edited${o.say ? ': "' + o.say + '"' : ''}${o.rmAlt ? ' −' + o.rmAlt.join('/') : ''}${o.alt ? ' +' + o.alt.join('/') : ''}`);
}
export function nopeRm(id, key, why) { const p = P(id); const n = findNope(p.nope, key); p.nope = p.nope.filter((x) => x !== n); note(id, `−nope [${key}]${why ? ' — ' + why : ''}`); }
export function prompt(id, o) { const p = P(id); if (o.prompt) { note(id, `prompt "${p.prompt}" → "${o.prompt}"`); p.prompt = o.prompt; } if ('note' in o) { if (o.note == null) delete p.note; else p.note = o.note; note(id, 'note ' + (o.note ?? 'removed')); } }
export function replacePrompt(oldId, file, obj, why) { const [f, i] = where(oldId); packs[f].splice(i, 1); packs[file].push(obj); note(oldId, `RETIRED, replaced by ${obj.id} (${file}.json)${why ? ' — ' + why : ''}`); note(obj.id, `NEW prompt "${obj.prompt}" (${obj.answers.length} answers)`); }
export function retire(id, why) { const [f, i] = where(id); packs[f].splice(i, 1); note(id, 'RETIRED' + (why ? ' — ' + why : '')); }
export function save() { for (const f of FILES) fs.writeFileSync(OUT + f + '.json', fmt(packs[f])); }
// Same layout as the existing packs: one answer per line.
const J = JSON.stringify;
const obj = (o) => '{ ' + Object.entries(o).map(([k, v]) => `${J(k)}: ${Array.isArray(v) ? '[' + v.map(J).join(', ') + ']' : J(v)}`).join(', ') + ' }';
function fmt(arr) {
  const out = ['['];
  arr.forEach((p, pi) => {
    const head = { id: p.id, cat: p.cat, kind: p.kind, prompt: p.prompt }; if (p.note) head.note = p.note;
    out.push('  {'); for (const [k, v] of Object.entries(head)) out.push(`    ${J(k)}: ${J(v)},`);
    out.push('    "answers": [');
    p.answers.forEach((a, ai) => { const o = { a: a.a, t: a.t }; if (a.alt && a.alt.length) o.alt = a.alt; o.f = a.f; out.push('      ' + obj(o) + (ai < p.answers.length - 1 ? ',' : '')); });
    out.push('    ]' + (p.nope && p.nope.length ? ',' : ''));
    if (p.nope && p.nope.length) { out.push('    "nope": ['); p.nope.forEach((n, ni) => out.push('      ' + obj(n) + (ni < p.nope.length - 1 ? ',' : ''))); out.push('    ]'); }
    out.push('  }' + (pi < arr.length - 1 ? ',' : ''));
  });
  out.push(']'); return out.join('\n') + '\n';
}
// Replace a whole prompt in place (same position, same file).
export function setPrompt(id, obj, why) { const [f, i] = where(id); packs[f][i] = obj; note(id, `REWRITTEN in place (${obj.answers.length} answers)${why ? ' — ' + why : ''}`); }
export function writeLog(file) { fs.writeFileSync(file, JSON.stringify(log, null, 1)); }
export { note };
