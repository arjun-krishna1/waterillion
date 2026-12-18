// Helpers for the round-3 xB edit (x-life, x-lore, lore-visitors). Re-runnable: edit.mjs reads critique/xB/orig/.
import fs from 'node:fs';

export const load = (f) => JSON.parse(fs.readFileSync(new URL(`./orig/${f}.json`, import.meta.url), 'utf8'));
export const P = (pack, id) => { const p = pack.find((x) => x.id === id); if (!p) throw new Error('no prompt ' + id); return p; };
export const A = (p, name) => { const a = p.answers.find((x) => x.a === name); if (!a) throw new Error(`${p.id}: no answer "${name}"`); return a; };
export const set = (p, name, patch) => Object.assign(A(p, name), patch);
export const del = (p, ...names) => { for (const n of names) { A(p, n); p.answers = p.answers.filter((x) => x.a !== n); } };
export const add = (p, ...as) => { for (const a of as) { if (p.answers.some((x) => x.a === a.a)) throw new Error(`${p.id}: dup ${a.a}`); p.answers.push(a); } };
export const dropAlt = (p, name, ...alts) => { const a = A(p, name); for (const x of alts) { if (!a.alt.includes(x)) throw new Error(`${p.id}/${name}: no alt ${x}`); } a.alt = a.alt.filter((x) => !alts.includes(x)); };
export const addAlt = (p, name, ...alts) => { const a = A(p, name); a.alt = [...(a.alt || []), ...alts.filter((x) => !a.alt.includes(x))]; };
export const f = (p, name, text) => set(p, name, { f: text });
export const t = (p, name, tier) => set(p, name, { t: tier });

// Compact formatter (the style lore-people.json already uses): one answer / nope per line.
export function fmt(pack) {
  const j = (x) => JSON.stringify(x).replace(/","/g, '", "').replace(/":/g, '": ').replace(/,"/g, ', "').replace(/^\{/, '{ ').replace(/\}$/, ' }');
  const out = pack.map((p) => {
    const lines = ['  {', `    "id": ${JSON.stringify(p.id)},`, `    "cat": ${JSON.stringify(p.cat)},`, `    "kind": ${JSON.stringify(p.kind)},`, `    "prompt": ${JSON.stringify(p.prompt)},`];
    if (p.note) lines.push(`    "note": ${JSON.stringify(p.note)},`);
    const ans = [...p.answers].sort((a, b) => a.t - b.t);
    lines.push('    "answers": [', ans.map((a) => '      ' + j({ a: a.a, t: a.t, alt: a.alt || [], f: a.f })).join(',\n'), p.nope && p.nope.length ? '    ],' : '    ]');
    if (p.nope && p.nope.length) lines.push('    "nope": [', p.nope.map((n) => '      ' + j({ alt: n.alt, say: n.say })).join(',\n'), '    ]');
    lines.push('  }');
    return lines.join('\n');
  });
  return '[\n' + out.join(',\n') + '\n]\n';
}
