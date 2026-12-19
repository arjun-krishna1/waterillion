#!/usr/bin/env node
// Validate authored quizzes and assemble the archive index. Never change the legacy pool.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createEngine, matchAnswer, normalize, dateKeyFor } from '../js/engine.js';
import { GAME, RARE_TIER } from '../js/config.js';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const prompts = read('data/questions.json');
const nopes = read('data/nopes.json');
const files = readdirSync('data/daily').filter(f => f !== 'index.json' && f.endsWith('.json')).sort();
const index = {};
const seen = new Set(prompts.map(p => normalize(p.prompt)));
const key = s => normalize(s).replaceAll(' ', '');
const fallback = createEngine({ prompts });
for (const file of files) {
  const date = file.slice(0, -5);
  const now = Date.parse(date + 'T17:00:00Z');
  assert.ok(date >= GAME.epoch && dateKeyFor(now) === date, file);
  const path = 'data/daily/' + file;
  const pack = read(path);
  const sources = read('data/lore/daily/' + file);
  const result = execFileSync(process.execPath, ['tools/validate.mjs', path], { encoding: 'utf8' });
  assert.ok(result.includes('OK: 0 errors, 0 warning(s)'), result);
  assert.equal(pack.length, GAME.questionsPerRide);
  assert.ok(new Set(pack.map(p => p.cat)).size >= 4, 'Mix the categories');
  assert.ok(pack.filter(p => p.kind === 'vibe').length <= 2 && pack[0].kind === 'fact');
  const distinct = new Set();
  for (const p of pack) {
    assert.ok(!seen.has(normalize(p.prompt)), 'Repeated prompt: ' + p.prompt);
    seen.add(normalize(p.prompt));
    const source = sources[p.id];
    assert.ok(source?.urls?.length && source.urls.every(url => new URL(url).protocol === 'https:') && source.scope?.trim(), p.id);
    assert.ok(Object.keys(source.accept).length >= 3 && source.reject.length >= 3 && p.nope?.length >= 3, p.id);
    for (const a of p.answers) {
      distinct.add(key(a.a));
      for (const guess of [a.a, ...(a.alt || [])]) {
        assert.equal(matchAnswer(p, guess), a, p.id + ' missed ' + guess);
      }
    }
    for (const [guess, expected] of Object.entries(source.accept)) {
      assert.equal(matchAnswer(p, guess)?.a, expected, p.id + ' misrouted ' + guess);
    }
    for (const guess of [...source.reject, ...p.nope.flatMap(n => n.alt)]) {
      assert.equal(matchAnswer(p, guess), null, p.id + ' accepted ' + guess);
    }
    console.log(p.id, p.answers.length);
  }
  // 2,600 answers / 96 prompts × 7 questions × 10, rounded up to 1,900.
  assert.ok(distinct.size >= 1900, date + ' needs 1,900 distinct answers, got ' + distinct.size);
  index[date] = pack.map(({ id, cat, prompt, kind, answers }) => ({
    id, cat, prompt, kind, answers: answers.filter(a => a.t >= RARE_TIER).map(({ a, t, f }) => ({ a, t, f })),
  }));
  let saved;
  const storage = { get: () => saved, set: (_, raw) => { saved = raw; } };
  const game = (ms) => createEngine({ prompts, nopes, daily: index, now: () => ms, storage });
  const engine = game(now);
  assert.throws(() => engine.startRide(), /Load the quiz/);
  assert.throws(() => engine.loadEdition(date, pack.slice(1)), /Incomplete/);
  engine.loadEdition(date, pack);
  engine.startRide();
  for (const p of pack) {
    assert.equal(engine.state().prompt.id, p.id);
    const [guess, expected] = Object.entries(sources[p.id].accept)[0];
    assert.equal(engine.guess(guess).answer?.a, expected);
    assert.ok(engine.review(p.id, true).some(a => a.a === expected && a.aliases.some(s => key(s) === key(guess))), guess);
    engine.next();
  }
  const score = engine.summary().score;
  const next = game(now + 86400000);
  assert.equal(next.lorebook().found, engine.lorebook().found);
  next.loadEdition(date, pack);
  assert.equal(next.startRide({ mode: 'archive', dateKey: date }).score, score);
  assert.equal(next.startRide({ mode: 'replay', dateKey: date }).prompt.id, pack[0].id);
  assert.deepEqual(next.setFor(GAME.epoch), fallback.setFor(GAME.epoch));
  console.log(date, distinct.size, 'distinct answers, review, archive and replay OK');
}
writeFileSync('data/daily/index.json', JSON.stringify(index, null, 2) + '\n');
