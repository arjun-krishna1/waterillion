#!/usr/bin/env node
// Validate a question pack (or the merged data/questions.json).
//   node tools/validate.mjs data/packs/campus.json [more.json ...]
// Exit code 1 on any ERROR. Warnings do not fail.
import fs from 'node:fs';

const CATS = new Set(['campus', 'food', 'lore', 'city', 'life']);
export function norm(s) {
  return String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/\+\+/g, ' plus plus ').replace(/#/g, ' sharp ').replace(/&/g, ' and ').replace(/[’'`.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
    .replace(/^(the|a|an) /, '').replace(/\s+/g, ' ');
}
let errors = 0, warnings = 0;
const E = (m) => { errors++; console.log('ERROR  ' + m); };
const W = (m) => { warnings++; console.log('warn   ' + m); };

const seenIds = new Map();
for (const file of process.argv.slice(2)) {
  let data;
  try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { E(`${file}: not valid JSON — ${e.message}`); continue; }
  if (!Array.isArray(data)) { E(`${file}: top level must be an array of prompts`); continue; }
  let answers = 0;
  for (const p of data) {
    const where = `${file} [${p && p.id}]`;
    if (!p || typeof p !== 'object') { E(`${file}: prompt is not an object`); continue; }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id || '')) E(`${where}: id must be kebab-case`);
    if (seenIds.has(p.id)) E(`${where}: duplicate prompt id (also in ${seenIds.get(p.id)})`); else seenIds.set(p.id, file);
    if (!CATS.has(p.cat)) E(`${where}: cat must be one of ${[...CATS].join(', ')}`);
    if (!['fact', 'vibe'].includes(p.kind)) E(`${where}: kind must be "fact" or "vibe"`);
    if (typeof p.prompt !== 'string' || !/^Name /.test(p.prompt) || !/[.?]$/.test(p.prompt)) E(`${where}: prompt must start with "Name " and end with a period`);
    else if (p.prompt.length > 64) E(`${where}: prompt is ${p.prompt.length} chars (max 64)`);
    if (p.note != null && (typeof p.note !== 'string' || p.note.length > 60)) E(`${where}: note must be a string ≤ 60 chars`);
    const extra = Object.keys(p).filter(k => !['id', 'cat', 'kind', 'prompt', 'note', 'answers', 'nope', 'match'].includes(k));
    if (p.match != null && p.match !== 'code') E(`${where}: unknown match mode`);
    if (extra.length) E(`${where}: unknown keys ${extra.join(', ')}`);
    if (!Array.isArray(p.answers)) { E(`${where}: answers must be an array`); continue; }
    const min = p.kind === 'vibe' ? 14 : 12;
    if (p.answers.length < min) E(`${where}: only ${p.answers.length} answers (min ${min})`);
    const catalog = file.includes('/daily/') && p.answers.length > 70;
    if (!catalog && p.answers.length > 70) W(`${where}: ${p.answers.length} answers is a lot`);
    const keys = new Map();
    const tierCount = [0, 0, 0, 0, 0, 0];
    for (const a of p.answers) {
      answers++;
      const aw = `${where} "${a && a.a}"`;
      if (!a || typeof a.a !== 'string' || !a.a.trim()) { E(`${where}: answer missing "a"`); continue; }
      if (a.a.length > 36) E(`${aw}: display name is ${a.a.length} chars (max 36)`);
      if (![1, 2, 3, 4, 5].includes(a.t)) E(`${aw}: t must be 1–5`); else tierCount[a.t]++;
      if (a.alt != null && !Array.isArray(a.alt)) E(`${aw}: alt must be an array`);
      if (typeof a.f !== 'string' || a.f.length < 12) E(`${aw}: missing fact line "f"`);
      else if (a.f.length > 120) E(`${aw}: fact is ${a.f.length} chars (max 120)`);
      else if (!/[.!?]$/.test(a.f)) W(`${aw}: fact should end with a period`);
      const ex = Object.keys(a).filter(k => !['a', 't', 'alt', 'f'].includes(k));
      if (ex.length) E(`${aw}: unknown keys ${ex.join(', ')}`);
      for (const raw of [a.a, ...(a.alt || [])]) {
        if (typeof raw !== 'string') { E(`${aw}: alt entries must be strings`); continue; }
        const k = norm(raw);
        if (!k) { E(`${aw}: alias "${raw}" normalizes to empty`); continue; }
        const other = keys.get(k);
        if (other && other !== a.a) E(`${aw}: alias "${raw}" collides with answer "${other}"`);
        keys.set(k, a.a);
      }
    }
    // Auto-aliases: "Warrior Zone (PAC)" is also typed as "pac" and "warrior zone". The engine lets an
    // explicit key of another answer win and awards neither answer when two auto-aliases clash, but
    // either way a player typing it may not get the answer the author meant.
    const autoOf = new Map();   // normalized auto-alias → [answer names]
    for (const a of p.answers) {
      if (!a || typeof a.a !== 'string') continue;
      const codes = [...a.a.matchAll(/\(([^()]*)\)/g)].map((m) => m[1]);
      if (!codes.length) continue;
      for (const raw of [a.a.replace(/\([^()]*\)/g, ' '), ...codes]) {
        const k = norm(raw);
        if (!k) continue;
        const other = keys.get(k);
        if (other && other !== a.a) W(`${where} "${a.a}": auto-alias "${raw.trim()}" collides with a key of "${other}" (the explicit key wins)`);
        const list = autoOf.get(k) || [];
        if (!list.includes(a.a)) list.push(a.a);
        autoOf.set(k, list);
      }
    }
    for (const [k, list] of autoOf) {
      if (list.length > 1 && !keys.has(k)) W(`${where}: auto-alias "${k}" comes from ${list.map((x) => `"${x}"`).join(' and ')} (neither is awarded)`);
    }
    // Witty replies to specific wrong guesses: [{ alt: [...], say: "..." }]. Must not collide with real answers.
    if (p.nope != null) {
      if (!Array.isArray(p.nope) || p.nope.length > 8) E(`${where}: nope must be an array of at most 8 entries`);
      else for (const q of p.nope) {
        if (!q || !Array.isArray(q.alt) || !q.alt.length || typeof q.say !== 'string') { E(`${where}: nope entries need alt[] and say`); continue; }
        if (q.say.length > 90) E(`${where}: nope line is ${q.say.length} chars (max 90): "${q.say}"`);
        for (const raw of q.alt) { const k = norm(raw); if (keys.has(k)) E(`${where}: nope alias "${raw}" is an accepted answer ("${keys.get(k)}")`); }
      }
    }
    if (p.kind === 'fact' && p.answers.length < 12) E(`${where}: only ${p.answers.length} answers`);
    const n = p.answers.length;
    if (!tierCount[1]) E(`${where}: needs at least one tier-1 (obvious) answer`);
    if (!tierCount[5]) W(`${where}: no tier-5 answer`);
    if (tierCount[5] > Math.max(3, Math.ceil(n * 0.12))) W(`${where}: ${tierCount[5]} tier-5 answers of ${n} — tier 5 should be rare (≤ ~10%)`);
    if (tierCount[1] > Math.ceil(n * 0.25)) W(`${where}: ${tierCount[1]} tier-1 answers of ${n} — tier 1 should be ~10–20%`);
    if (!catalog && tierCount[4] + tierCount[5] < n * 0.15) W(`${where}: few rare answers (t4+t5 = ${tierCount[4] + tierCount[5]} of ${n})`);
  }
  console.log(`${file}: ${data.length} prompts, ${answers} answers`);
}
console.log(errors ? `\nFAILED: ${errors} error(s), ${warnings} warning(s)` : `\nOK: 0 errors, ${warnings} warning(s)`);
process.exit(errors ? 1 : 0);
