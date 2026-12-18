import fs from 'node:fs';
import { normalize } from '../../js/engine.js';
export const stats = { added: 0, removed: 0, retiered: 0, facts: 0, nopes: 0, alts: 0, prompts: 0 };
export function load(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }
export function save(file, data) { fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n'); }
export function P(data, id) { const p = data.find((x) => x.id === id); if (!p) throw new Error('no prompt ' + id); return p; }
function find(p, name) {
  let a = p.answers.find((x) => x.a === name);
  if (!a) a = p.answers.find((x) => x.a.startsWith(name));
  if (!a) throw new Error(`${p.id}: no answer "${name}"`);
  return a;
}
export function ed(p, name, o = {}) {
  const a = find(p, name);
  if (o.t != null && o.t !== a.t) { a.t = o.t; stats.retiered++; }
  if (o.f != null && o.f !== a.f) { a.f = o.f; stats.facts++; }
  if (o.a != null) a.a = o.a;
  if (o.alt) { a.alt = o.alt; }
  if (o.add) { a.alt = [...(a.alt || []), ...o.add.filter((s) => !(a.alt || []).includes(s))]; stats.alts += o.add.length; }
  if (o.rm) { const r = new Set(o.rm.map(normalize)); a.alt = (a.alt || []).filter((s) => !r.has(normalize(s))); }
  return a;
}
export function add(p, a) { if (p.answers.some((x) => x.a === a.a)) throw new Error('dup ' + a.a); p.answers.push(a); stats.added++; }
export function rm(p, name) { const a = find(p, name); p.answers.splice(p.answers.indexOf(a), 1); stats.removed++; }
export function nope(p, alt, say) { p.nope = p.nope || []; p.nope.push({ alt, say }); stats.nopes++; }
export function rmNope(p, firstAlt) { const i = (p.nope || []).findIndex((n) => n.alt.includes(firstAlt)); if (i < 0) throw new Error(`${p.id}: no nope ${firstAlt}`); p.nope.splice(i, 1); stats.nopes++; }
export function edNope(p, firstAlt, o) { const n = p.nope.find((n) => n.alt.includes(firstAlt)); if (!n) throw new Error(`${p.id}: no nope ${firstAlt}`); if (o.say) n.say = o.say; if (o.alt) n.alt = o.alt; if (o.add) n.alt.push(...o.add); stats.nopes++; }
export function prompt(p, text, note) { p.prompt = text; if (note === null) delete p.note; else if (note !== undefined) p.note = note; stats.prompts++; }
