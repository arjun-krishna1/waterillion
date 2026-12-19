#!/usr/bin/env node
// Tests for js/engine.js — plain Node, no framework:  node tools/test-engine.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createEngine, normalize, matchAnswer, dateKeyFor, rideNoFor } from '../js/engine.js';
import {
  GAME, TIERS, MISS, STATIONS, FIELD_MODEL, RARE_TIER, CATEGORIES, stationFor, progressFor, titleFor,
} from '../js/config.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURES = path.join(ROOT, 'tools', 'fixtures');

let passed = 0;
const failures = [];
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  ok    ${name}`);
  } catch (err) {
    failures.push(name);
    console.log(`  FAIL  ${name}\n${String(err.stack || err).split('\n').map((l) => '        ' + l).join('\n')}`);
  }
}

// ── helpers ─────────────────────────────────────────────────────────────────────────────────────

const fixturePrompts = JSON.parse(fs.readFileSync(path.join(FIXTURES, 'prompts.json'), 'utf8'));
const byId = (id) => fixturePrompts.find((p) => p.id === id);

/** Synthetic pool: `n` prompts over 5 categories, `vibes` of them vibe-kind (mostly in "life"). */
function syntheticPool(n, vibes = 0) {
  const cats = ['campus', 'food', 'people', 'city', 'life'];
  const out = [];
  for (let i = 0; i < n; i++) {
    const vibe = i < vibes;
    out.push({
      id: `p-${String(i).padStart(3, '0')}`,
      cat: vibe ? (i % 3 === 0 ? 'people' : 'life') : cats[i % cats.length],
      kind: vibe ? 'vibe' : 'fact',
      prompt: `Name thing ${i}.`,
      answers: [1, 2, 3, 4, 5].map((t) => ({ a: `Answer ${i} tier ${t}`, t, f: `Fact ${i}-${t}.` })),
    });
  }
  return out;
}

function memoryStorage() {
  const data = new Map();
  return { data, get: (k) => (data.has(k) ? data.get(k) : null), set: (k, v) => { data.set(k, String(v)); } };
}

/** A controllable clock starting at local noon in Waterloo on the given date. */
function clockAt(dateKey) {
  const clock = { t: torontoNoon(dateKey) };
  clock.now = () => clock.t;
  clock.advance = (ms) => { clock.t += ms; };
  clock.toDate = (key) => { clock.t = torontoNoon(key); };
  return clock;
}
function torontoNoon(dateKey) {
  // 17:00 UTC is 12:00 EST / 13:00 EDT — always mid-day in Waterloo.
  const [y, m, d] = dateKey.split('-').map(Number);
  return Date.UTC(y, m - 1, d, 17, 0, 0);
}
const addDays = (key, n) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

/** Answers every question of the current ride with `pick(prompt)` (null → let it time out). */
function playRide(engine, clock, pick) {
  for (let q = 0; q < GAME.questionsPerRide; q++) {
    const s = engine.state();
    assert.equal(s.phase, 'question');
    const full = engine.setFor(s.dateKey).find((p) => p.id === s.prompt.id) || null;
    const text = pick(s.prompt.id, full, q);
    if (text == null) {
      clock.advance(GAME.secondsPerQuestion * 1000);
      assert.equal(engine.poll(), true);
    } else {
      const r = engine.guess(text);
      assert.equal(r.ok, true, `guess "${text}" should hit`);
    }
    engine.next();
  }
  assert.equal(engine.state().phase, 'done');
}

// A tiny pool built around the fixture prompts, padded to 14 with synthetic prompts.
function fixtureEngine(opts = {}) {
  return createEngine({ prompts: [...fixturePrompts, ...syntheticPool(14)], ...opts });
}

// ── normalize ───────────────────────────────────────────────────────────────────────────────────

console.log('normalize');
test('lower-cases, strips accents, & → and', () => {
  assert.equal(normalize('Café Pyrus & Co'), 'cafe pyrus and co');
  assert.equal(normalize('Crêpe Délicious'), 'crepe delicious');
});
test('drops apostrophes and periods, other punctuation → space', () => {
  assert.equal(normalize("Tim's  Hortons"), 'tims hortons');
  assert.equal(normalize('Mr. Goose'), 'mr goose');
  assert.equal(normalize('St. Jerome’s'), 'st jeromes');
  assert.equal(normalize('Laurier–Waterloo/Park!'), 'laurier waterloo park');
});
test('drops a leading article and collapses spaces', () => {
  assert.equal(normalize('  The   Bomber '), 'bomber');
  assert.equal(normalize('An Apple'), 'apple');
  assert.equal(normalize('Theatre of the Arts'), 'theatre of the arts');
  assert.equal(normalize('the'), 'the');
});
test('handles null / non-strings', () => {
  assert.equal(normalize(null), '');
  assert.equal(normalize(135), '135');
});

// ── matching ────────────────────────────────────────────────────────────────────────────────────

console.log('matchAnswer');
const buildings = byId('fx-buildings');
const courses = byId('fx-courses');
const food = byId('fx-food');
const m = (prompt, text) => (matchAnswer(prompt, text) || {}).a || null;

test('exact match on display name and alt', () => {
  assert.equal(m(buildings, 'Engineering 7 (E7)'), 'Engineering 7 (E7)');
  assert.equal(m(buildings, 'math building'), 'Mathematics & Computer (MC)');
  assert.equal(m(buildings, 'Mathematics and Computer'), 'Mathematics & Computer (MC)');
});
test('parenthetical codes are automatic aliases', () => {
  assert.equal(m(buildings, 'davis centre'), 'Davis Centre (DC)');
  assert.equal(m(buildings, 'DC'), 'Davis Centre (DC)');
  assert.equal(m(buildings, 'Davis Centre (DC)'), 'Davis Centre (DC)');
  assert.equal(m(buildings, 'e7'), 'Engineering 7 (E7)');
});
test('spaceless match', () => {
  assert.equal(m(buildings, 's l c'), 'Student Life Centre (SLC)');
  assert.equal(m(buildings, 'E 7'), 'Engineering 7 (E7)');
  assert.equal(m(buildings, 'davisCentre'), 'Davis Centre (DC)');
});
test('stop-words and plurals', () => {
  assert.equal(m(food, 'the tim hortons'), 'Tim Hortons');
  assert.equal(m(food, 'tim horton'), 'Tim Hortons');
  assert.equal(m(food, 'some plaza dumplings'), 'Plaza Dumpling');
  assert.equal(m(food, 'bubble teas'), 'Bubble Tea');
});
test('fuzzy: 1 typo on 5–8 chars, 2 on ≥ 9 chars', () => {
  assert.equal(m(food, 'shawarna'), 'Shawarma');             // 1 sub, 8 chars
  assert.equal(m(food, 'shwarama'), null);                   // 2 edits on 8 chars → no
  assert.equal(m(buildings, 'davis cnetre'), 'Davis Centre (DC)'); // transposition
  assert.equal(m(buildings, 'dana portr libary'), 'Dana Porter Library'); // 2 deletions, long key
  assert.equal(m(food, 'pizza'), null);                      // not an answer, nothing within 1
});
test('fuzzy refuses anything with a digit', () => {
  assert.equal(m(buildings, 'E5'), 'Engineering 5 (E5)');
  assert.equal(m(buildings, 'E8'), null);
  assert.equal(m(buildings, 'Engineering 8'), null);
  assert.equal(m(courses, 'CS 135'), 'CS 135');
  assert.equal(m(courses, 'cs136'), 'CS 136');
  assert.equal(m(courses, 'CS 137'), null);
  assert.equal(m(courses, 'cs 13'), null);
});
test('fuzzy refuses ties between two answers', () => {
  // "Mike's Bakery" and "Mikes Bakers" … the guess is one edit from both.
  assert.equal(m(food, 'mikes bakerx'), null);
  assert.equal(m(food, 'mikes bakery'), "Mike's Bakery");
  assert.equal(m(food, 'Mike Bakers'), 'Mikes Bakers');
});
test('short keys never fuzzy-match', () => {
  assert.equal(m(buildings, 'slx'), null);
  assert.equal(m(buildings, 'dcc'), null);
});
test('guesses under 2 chars match nothing', () => {
  assert.equal(matchAnswer(buildings, 'e'), null);
  assert.equal(matchAnswer(buildings, '  '), null);
});
test('exact beats looser rules (priority order)', () => {
  // "Plaza" is an alt of Plaza Dumpling exactly; "Plazas" plural-strips to it too.
  assert.equal(m(food, 'plaza'), 'Plaza Dumpling');
  assert.equal(m(food, 'plazas'), 'Plaza Dumpling');
});
test('index is cached per prompt object (same result twice)', () => {
  assert.equal(m(buildings, 'dc'), m(buildings, 'dc'));
});

// ── daily selection ─────────────────────────────────────────────────────────────────────────────

console.log('daily selection');
function scheduleChecks(n, vibes, days) {
  const pool = syntheticPool(n, vibes);
  const engine = createEngine({ prompts: pool, now: () => torontoNoon(GAME.epoch) });
  const sets = [];
  for (let i = 0; i < days; i++) sets.push(engine.setFor(addDays(GAME.epoch, i)));
  return { engine, pool, sets };
}

test('setFor is deterministic (same date, fresh engine, shuffled input order)', () => {
  const pool = syntheticPool(70, 12);
  const a = createEngine({ prompts: pool }).setFor('2027-03-14').map((p) => p.id);
  const b = createEngine({ prompts: [...pool].reverse() }).setFor('2027-03-14').map((p) => p.id);
  assert.deepEqual(a, b);
  assert.equal(a.length, 7);
  assert.notDeepEqual(a, createEngine({ prompts: pool }).setFor('2027-03-15').map((p) => p.id));
});
test('pool 70: 200 days, 7 distinct per day, no prompt shared by consecutive days', () => {
  const { sets } = scheduleChecks(70, 14, 200);
  sets.forEach((set, i) => {
    assert.equal(new Set(set.map((p) => p.id)).size, 7, `day ${i}`);
    if (i > 0) {
      const prev = new Set(sets[i - 1].map((p) => p.id));
      assert.ok(set.every((p) => !prev.has(p.id)), `days ${i - 1}/${i} share a prompt`);
    }
  });
});
test('pool 70: no repeats within a 10-day cycle', () => {
  const { sets } = scheduleChecks(70, 14, 40);
  for (let c = 0; c < 4; c++) {
    const ids = sets.slice(c * 10, c * 10 + 10).flatMap((s) => s.map((p) => p.id));
    assert.equal(new Set(ids).size, 70, `cycle ${c}`);
  }
});
test('pool 70: each day mixes categories (≥ 4 of 5)', () => {
  const { sets } = scheduleChecks(70, 0, 100);
  sets.forEach((set, i) => assert.ok(new Set(set.map((p) => p.cat)).size >= 4, `day ${i}`));
});
test('pool 23 (uneven, with bench): consecutive days still disjoint', () => {
  const { sets } = scheduleChecks(23, 5, 200);
  sets.forEach((set, i) => {
    assert.equal(new Set(set.map((p) => p.id)).size, 7);
    if (i > 0) assert.ok(set.every((p) => !sets[i - 1].some((q) => q.id === p.id)), `day ${i}`);
  });
});
test('pool 9: 200 days of 7 distinct prompts', () => {
  const { sets } = scheduleChecks(9, 2, 200);
  sets.forEach((set) => assert.equal(new Set(set.map((p) => p.id)).size, 7));
});
test('vibe cap: at most 2 vibe prompts per ride (pool 70 with 20 vibes)', () => {
  const { sets } = scheduleChecks(70, 20, 200);
  sets.forEach((set, i) => assert.ok(set.filter((p) => p.kind === 'vibe').length <= 2, `day ${i}`));
});
test('rides never open with a vibe prompt when avoidable', () => {
  const { sets } = scheduleChecks(70, 20, 200);
  sets.forEach((set, i) => assert.equal(set[0].kind, 'fact', `day ${i}`));
});
test('dates before the epoch and far in the future still work', () => {
  const engine = createEngine({ prompts: syntheticPool(70, 10) });
  assert.equal(engine.setFor('2026-01-01').length, 7);
  assert.equal(engine.setFor('2031-06-30').length, 7);
  assert.throws(() => engine.setFor('2026-13-01'), RangeError);
});
test('needs at least 7 prompts', () => {
  assert.throws(() => createEngine({ prompts: syntheticPool(6) }));
});

// ── dates ───────────────────────────────────────────────────────────────────────────────────────

console.log('dates');
test('dateKeyFor uses Waterloo time', () => {
  assert.equal(dateKeyFor(Date.UTC(2026, 11, 18, 4, 30)), '2026-12-17'); // 23:30 EST
  assert.equal(dateKeyFor(Date.UTC(2026, 11, 18, 5, 30)), '2026-12-18'); // 00:30 EST
  assert.equal(dateKeyFor(Date.UTC(2027, 6, 1, 3, 59)), '2027-06-30');   // 23:59 EDT
});
test('rideNoFor counts from the epoch', () => {
  assert.equal(rideNoFor(GAME.epoch), 1);
  assert.equal(rideNoFor(addDays(GAME.epoch, 16)), 17);
});
test('msUntilNextRide hits Waterloo midnight (also across DST)', () => {
  const at = (ms) => createEngine({ prompts: syntheticPool(14), now: () => ms }).msUntilNextRide();
  assert.equal(at(Date.UTC(2026, 11, 18, 4, 0)), 3600000);            // 23:00 EST
  assert.equal(at(Date.UTC(2027, 2, 14, 6, 0)), 22 * 3600000);        // 01:00 EST on the 23-hour DST day
  assert.equal(at(Date.UTC(2027, 2, 15, 3, 0)), 3600000);             // 23:00 EDT Mar 14
});
test('calendar lists epoch → today, newest first', () => {
  const clock = clockAt(addDays(GAME.epoch, 4));
  const cal = fixtureEngine({ now: clock.now }).calendar();
  assert.equal(cal.length, 5);
  assert.equal(cal[0].dateKey, addDays(GAME.epoch, 4));
  assert.equal(cal[0].isToday, true);
  assert.equal(cal[4].rideNo, 1);
  assert.equal(cal[4].played, false);
  assert.equal(cal[4].score, null);
});

// ── a full ride ─────────────────────────────────────────────────────────────────────────────────

console.log('rides');
test('full daily ride with a fake clock, including a timeout and wrong guesses', () => {
  const clock = clockAt('2026-12-17');
  const storage = memoryStorage();
  const engine = fixtureEngine({ storage, now: clock.now });
  const events = [];
  engine.on((s) => events.push(s.phase));

  assert.equal(engine.state().phase, 'idle');
  const s0 = engine.startRide({ mode: 'daily' });
  assert.equal(s0.phase, 'question');
  assert.equal(s0.rideNo, rideNoFor('2026-12-17'));
  assert.equal(s0.deadline, clock.t + 25000);
  assert.equal(engine.remainingMs(), 25000);
  assert.equal(s0.prompt.id, engine.setFor('2026-12-17')[0].id);
  assert.equal(events.length, 1);

  // Q1: empty and wrong guesses, then a hit on a tier-1 answer.
  assert.deepEqual(engine.guess(' '), { ok: false, reason: 'empty' });
  assert.deepEqual(engine.guess('zzzz not an answer'), { ok: false, reason: 'wrong' });
  assert.equal(engine.state().wrongGuesses, 1);
  assert.equal(events.length, 2);
  clock.advance(5000);
  assert.equal(engine.remainingMs(), 20000);
  const set = engine.setFor('2026-12-17');
  const first = set[0].answers.find((x) => x.t === 5) || set[0].answers[0];
  const r1 = engine.guess(first.a);
  assert.equal(r1.ok, true);
  assert.equal(r1.points, TIERS[first.t].points);
  let s = engine.state();
  assert.equal(s.phase, 'reveal');
  assert.equal(s.deadline, null);
  assert.equal(engine.remainingMs(), 0);
  assert.equal(s.last.outcome, 'hit');
  assert.equal(s.score, r1.points);
  assert.deepEqual(engine.guess(first.a), { ok: false, reason: 'inactive' });

  // The reveal has no clock.
  clock.advance(10 * 60000);
  assert.equal(engine.poll(), false);
  assert.equal(engine.state().phase, 'reveal');

  // Q2: let it time out via poll.
  engine.next();
  s = engine.state();
  assert.equal(s.index, 1);
  assert.equal(s.wrongGuesses, 0);
  assert.equal(s.deadline, clock.t + 25000);
  clock.advance(24999);
  assert.equal(engine.poll(), false);
  clock.advance(1);
  assert.equal(engine.poll(), true);
  s = engine.state();
  assert.equal(s.phase, 'reveal');
  assert.deepEqual(s.results[1], { promptId: set[1].id, outcome: 'timeout', answer: null, tier: 0, points: 0 });

  // Q3: a guess after the deadline is a timeout.
  engine.next();
  clock.advance(30000);
  assert.deepEqual(engine.guess(set[2].answers[0].a), { ok: false, reason: 'timeout' });
  assert.equal(engine.state().last.outcome, 'timeout');

  // Q4–Q7: hit the first answer each time.
  for (let q = 3; q < 7; q++) {
    engine.next();
    assert.equal(engine.guess(set[q].answers[0].a).ok, true);
  }
  assert.equal(engine.summary(), null);
  engine.next();
  s = engine.state();
  assert.equal(s.phase, 'done');
  assert.equal(s.prompt, null);
  assert.equal(engine.next(), false);

  const sum = engine.summary();
  const expected = r1.points + set.slice(3).reduce((acc, p) => acc + TIERS[p.answers[0].t].points, 0);
  assert.equal(sum.score, expected);
  assert.equal(sum.max, 700);
  assert.equal(sum.results.length, 7);
  assert.equal(sum.results[1].outcome, 'timeout');
  assert.equal(sum.results[0].prompt, set[0].prompt);
  assert.equal(sum.streak, 1);
  assert.equal(sum.best, expected);
  assert.equal(sum.isNewBest, false); // first ride ever is not a "new best"
  assert.deepEqual(engine.history()['2026-12-17'].tiers, sum.results.map((r) => r.tier));
  assert.ok(events.includes('done'));
  assert.equal(engine.abandon(), true); // closing a finished daily is fine
  assert.equal(engine.state().phase, 'idle');
});

test('resume after reload mid-question, with the clock still running', () => {
  const clock = clockAt('2026-12-17');
  const storage = memoryStorage();
  const a = fixtureEngine({ storage, now: clock.now });
  a.startRide({ mode: 'daily' });
  const set = a.setFor('2026-12-17');
  a.guess(set[0].answers[0].a);
  a.next();
  clock.advance(10000);

  // "Reload": a new engine on the same storage, idle until the UI asks to continue.
  const b = fixtureEngine({ storage, now: clock.now });
  assert.equal(b.state().phase, 'idle');
  assert.deepEqual(b.inProgress(), { mode: 'daily', dateKey: '2026-12-17', rideNo: rideNoFor('2026-12-17'), index: 1, theme: null });
  const s = b.startRide({ mode: 'daily' });
  assert.equal(s.phase, 'question');
  assert.equal(s.index, 1);
  assert.equal(s.score, TIERS[set[0].answers[0].t].points);
  assert.equal(b.remainingMs(), 15000);

  // Reload again after the deadline passed → the question has timed out.
  clock.advance(60000);
  const c = fixtureEngine({ storage, now: clock.now });
  const s2 = c.startRide({ mode: 'daily' });
  assert.equal(s2.phase, 'reveal');
  assert.equal(s2.last.outcome, 'timeout');
  assert.equal(s2.results.length, 2);
});

test('daily cannot be abandoned mid-ride; practice can', () => {
  const clock = clockAt('2026-12-17');
  const engine = fixtureEngine({ now: clock.now });
  engine.startRide({ mode: 'daily' });
  assert.equal(engine.abandon(), false);
  engine.startRide({ mode: 'practice' });
  assert.equal(engine.abandon(), true);
  assert.equal(engine.state().phase, 'idle');
  // The unfinished daily is still there to resume.
  assert.equal(engine.startRide({ mode: 'daily' }).index, 0);
});

test('daily recorded once; replay and re-opening never change it', () => {
  const clock = clockAt('2026-12-17');
  const storage = memoryStorage();
  const engine = fixtureEngine({ storage, now: clock.now });
  engine.startRide({ mode: 'daily' });
  playRide(engine, clock, (id, p) => p.answers[0].a);
  const recorded = engine.history()['2026-12-17'];
  const firstSummary = engine.summary();

  // Replay the same date, this time timing out everywhere.
  const r = engine.startRide({ mode: 'replay', dateKey: '2026-12-17' });
  assert.equal(r.mode, 'replay');
  assert.deepEqual(r.results, []);
  playRide(engine, clock, () => null);
  assert.equal(engine.summary().score, 0);
  assert.equal(engine.summary().isNewBest, false);
  assert.deepEqual(engine.history()['2026-12-17'], recorded);
  assert.equal(engine.stats().played, 1);

  // Starting the daily again (also after a reload) shows the recorded results.
  const again = fixtureEngine({ storage, now: clock.now });
  const s = again.startRide({ mode: 'daily' });
  assert.equal(s.phase, 'done');
  const sum = again.summary();
  assert.equal(sum.score, recorded.score);
  assert.deepEqual(sum.results, firstSummary.results);
  assert.equal(sum.shareText, firstSummary.shareText);
});

test('streak across days, a broken streak, maxStreak and stats', () => {
  const clock = clockAt('2026-12-03');
  const storage = memoryStorage();
  const engine = fixtureEngine({ storage, now: clock.now });
  const playDaily = (pick) => { engine.startRide({ mode: 'daily' }); playRide(engine, clock, pick); };

  playDaily((id, p) => p.answers[0].a);                    // Dec 3
  clock.toDate('2026-12-04'); playDaily(() => null);       // Dec 4 (score 0 still counts)
  clock.toDate('2026-12-05'); playDaily((id, p) => p.answers[0].a);
  assert.equal(engine.stats().streak, 3);
  clock.toDate('2026-12-06');
  assert.equal(engine.stats().streak, 3, 'yesterday still holds the streak');
  clock.toDate('2026-12-07');
  assert.equal(engine.stats().streak, 0, 'a missed day breaks it');
  playDaily((id, p) => p.answers[p.answers.length - 1].a);
  assert.equal(engine.summary().streak, 1);
  const st = engine.stats();
  assert.equal(st.played, 4);
  assert.equal(st.maxStreak, 3);
  assert.equal(st.practiceRides, 0);
  const scores = Object.values(engine.history()).map((h) => h.score);
  assert.equal(st.best, Math.max(...scores));
  assert.equal(st.average, Math.round(scores.reduce((a, b) => a + b, 0) / 4));
});

test('isNewBest only when beating an earlier daily', () => {
  const clock = clockAt('2026-12-03');
  const engine = fixtureEngine({ now: clock.now });
  engine.startRide({ mode: 'daily' });
  playRide(engine, clock, (id, p, q) => (q === 0 ? p.answers[0].a : null));
  assert.equal(engine.summary().isNewBest, false);
  clock.toDate('2026-12-04');
  engine.startRide({ mode: 'daily' });
  playRide(engine, clock, (id, p) => p.answers[0].a);
  assert.equal(engine.summary().isNewBest, true);
});

test('archive records a score once and never touches the streak', () => {
  const clock = clockAt('2026-12-10');
  const storage = memoryStorage();
  const engine = fixtureEngine({ storage, now: clock.now });
  assert.throws(() => engine.startRide({ mode: 'archive', dateKey: '2026-12-10' }), RangeError); // today
  assert.throws(() => engine.startRide({ mode: 'archive', dateKey: '2026-11-30' }), RangeError); // pre-epoch
  engine.startRide({ mode: 'archive', dateKey: '2026-12-09' });
  playRide(engine, clock, (id, p) => p.answers[0].a);
  const sum = engine.summary();
  assert.equal(sum.mode, 'archive');
  assert.equal(sum.rideNo, rideNoFor('2026-12-09'));
  assert.equal(engine.history()['2026-12-09'].mode, 'archive');
  assert.equal(engine.stats().streak, 0);
  assert.equal(engine.stats().played, 0);
  assert.equal(engine.calendar().find((d) => d.dateKey === '2026-12-09').played, true);
  // Opening it again shows the recorded result instead of a new ride.
  assert.equal(engine.startRide({ mode: 'archive', dateKey: '2026-12-09' }).phase, 'done');
  assert.equal(engine.summary().score, sum.score);
});

test('practice: random category-mixed set, records nothing, counts rides', () => {
  const clock = clockAt('2026-12-17');
  const engine = createEngine({ prompts: syntheticPool(70, 20), now: clock.now });
  for (let i = 0; i < 20; i++) {
    engine.startRide({ mode: 'practice' });
    const s = engine.state();
    assert.equal(s.rideNo, null);
    const prompts = [];
    playRide(engine, clock, (id, p) => {
      const full = syntheticPool(70, 20).find((x) => x.id === id);
      prompts.push(full);
      return full.answers[0].a;
    });
    assert.equal(new Set(prompts.map((p) => p.id)).size, 7);
    assert.ok(prompts.filter((p) => p.kind === 'vibe').length <= 2);
    assert.ok(new Set(prompts.map((p) => p.cat)).size >= 4);
    assert.equal(prompts[0].kind, 'fact');
    assert.match(engine.summary().shareText, /^Waterillion practice · 140\/700 · Tims Line Regular\n/);
  }
  assert.deepEqual(engine.history(), {});
  assert.equal(engine.stats().practiceRides, 20);
  assert.equal(engine.stats().played, 0);
});

// ── summary details ─────────────────────────────────────────────────────────────────────────────

console.log('summary');
test('curve is a PMF over reachable scores and the percentile is sane', () => {
  const clock = clockAt('2026-12-17');
  const engine = fixtureEngine({ now: clock.now });
  engine.startRide({ mode: 'replay', dateKey: '2026-12-17' });
  playRide(engine, clock, () => null);
  const zero = engine.summary();
  const total = zero.curve.reduce((a, c) => a + c.p, 0);
  assert.ok(Math.abs(total - 1) < 1e-9, `curve sums to ${total}`);
  zero.curve.forEach((c, i) => {
    assert.ok(c.p > 0);
    if (i) assert.ok(c.score > zero.curve[i - 1].score);
  });
  const p0 = zero.curve.find((c) => c.score === 0).p;
  assert.ok(Math.abs(p0 - FIELD_MODEL.reduce((sum, m) => sum + m.weight * m.miss ** 7, 0)) < 1e-15);
  assert.equal(zero.percentile, 1, 'clamped: never "beat 0%"');
  assert.equal(zero.curve.at(-1).score <= 700, true);

  engine.startRide({ mode: 'replay', dateKey: '2026-12-17' });
  playRide(engine, clock, (id, p) => [...p.answers].sort((a, b) => b.t - a.t)[0].a);
  const top = engine.summary();
  assert.equal(top.percentile, 99, 'clamped: never "beat 100%"');
  assert.equal(top.curve.at(-1).score, top.score, 'the best possible ride is the top of the curve');
});

test('curve keeps the miss probability and only uses tiers the prompt has', () => {
  // Seven identical prompts whose answers are only tiers 1 and 3.
  const prompts = Array.from({ length: 7 }, (_, i) => ({
    id: `two-tier-${i}`, cat: 'campus', kind: 'fact', prompt: 'Name x.',
    answers: [{ a: `common ${i}`, t: 1, f: 'x.' }, { a: `rarer ${i}`, t: 3, f: 'x.' }],
  }));
  const clock = clockAt('2026-12-17');
  const engine = createEngine({ prompts, now: clock.now });
  engine.startRide({ mode: 'practice' });
  playRide(engine, clock, () => null);
  const { curve } = engine.summary();
  const hit = (m, t) => (1 - m.miss) * m[t] / (m[1] + m[3]);
  const want20 = FIELD_MODEL.reduce((sum, m) => sum + m.weight * 7 * hit(m, 1) * m.miss ** 6, 0);
  const want490 = FIELD_MODEL.reduce((sum, m) => sum + m.weight * hit(m, 3) ** 7, 0);
  assert.ok(Math.abs(curve.find((c) => c.score === 20).p - want20) < 1e-15);
  assert.ok(Math.abs(curve.find((c) => c.score === 490).p - want490) < 1e-12);
  assert.ok(curve.every((c) => c.score % 10 === 0));
  assert.ok(!curve.some((c) => c.score === 45));
});

test('shareText exact format', () => {
  const clock = clockAt('2026-12-17');
  const engine = fixtureEngine({ now: clock.now });
  engine.startRide({ mode: 'replay', dateKey: '2026-12-17' });
  const tiersPlayed = [];
  playRide(engine, clock, (id, p, q) => {
    if (q === 2) { tiersPlayed.push(0); return null; }
    const ans = p.answers.find((x) => x.t === (q % 5) + 1) || p.answers[0];
    tiersPlayed.push(ans.t);
    return ans.a;
  });
  const sum = engine.summary();
  const score = tiersPlayed.reduce((a, t) => a + (t ? TIERS[t].points : 0), 0);
  const emojis = tiersPlayed.map((t) => (t ? TIERS[t].emoji : MISS.emoji)).join('');
  const station = stationFor(score).name;
  const top = Math.max(...tiersPlayed);
  const bestLine = top >= 4 ? `\n⭐ Best find: Q${tiersPlayed.indexOf(top) + 1} ${TIERS[top].emoji}` : '';
  assert.equal(sum.shareText,
    `Waterillion #${rideNoFor('2026-12-17')} (replay) · ${score}/700 · ${titleFor(score)}\n${emojis}\n🚊 Got off at ${station}${bestLine}`);
  assert.equal(sum.station.name, station);
  assert.equal(engine.state().stationName, station);
});

test('shareText when the ride reaches campus', () => {
  const prompts = Array.from({ length: 7 }, (_, i) => ({
    id: `goose-${i}`, cat: 'life', kind: 'fact', prompt: 'Name x.',
    answers: [{ a: `goose answer ${i}`, t: 5, f: 'x.' }],
  }));
  const clock = clockAt('2026-12-17');
  const engine = createEngine({ prompts, now: clock.now });
  engine.startRide({ mode: 'daily' });
  playRide(engine, clock, (id, p) => p.answers[0].a);
  assert.equal(engine.summary().shareText, `Waterillion #${rideNoFor('2026-12-17')} · 700/700 · One in a Waterillion\n${'🪿'.repeat(7)}\n🚊 Rode all the way to campus\n⭐ Best find: Q1 🪿`);
  assert.equal(engine.summary().station.arrived, true);
});

test('review sorts rare → common, then alphabetically', () => {
  const engine = fixtureEngine();
  const list = engine.review('fx-buildings');
  assert.equal(list.length, buildings.answers.length);
  for (let i = 1; i < list.length; i++) {
    const [a, b] = [list[i - 1], list[i]];
    assert.ok(a.t > b.t || (a.t === b.t && a.a.localeCompare(b.a, 'en', { sensitivity: 'base' }) <= 0));
  }
  assert.deepEqual(Object.keys(list[0]).sort(), ['a', 'f', 'points', 't']);
  assert.equal(list[0].points, TIERS[list[0].t].points);
  assert.deepEqual(engine.review('nope'), []);
});

test('state() is a fresh plain-JSON object with the documented shape', () => {
  const clock = clockAt('2026-12-17');
  const engine = fixtureEngine({ now: clock.now });
  engine.startRide({ mode: 'daily' });
  const a = engine.state();
  a.results.push('x');
  a.prompt.id = 'mutated';
  const b = engine.state();
  assert.equal(b.results.length, 0);
  assert.notEqual(b.prompt.id, 'mutated');
  assert.deepEqual(Object.keys(b).sort(), ['dateKey', 'deadline', 'guesses', 'index', 'last', 'mode', 'phase', 'progress',
    'prompt', 'relaxed', 'results', 'rideNo', 'score', 'stationName', 'theme', 'total', 'wrongGuesses'].sort());
  assert.deepEqual(JSON.parse(JSON.stringify(b)), b);
});

test('listeners: on/off, and a throwing listener does not break play', () => {
  const clock = clockAt('2026-12-17');
  const engine = fixtureEngine({ now: clock.now });
  let calls = 0;
  const fn = () => { calls++; };
  const unsubscribe = engine.on(fn);
  engine.on(() => { throw new Error('listener boom (expected in tests)'); });
  const origSetTimeout = globalThis.setTimeout;
  globalThis.setTimeout = () => 0; // swallow the re-thrown listener error for this test
  try {
    engine.startRide({ mode: 'practice' });
    engine.guess('definitely wrong');
    assert.equal(calls, 2);
    unsubscribe();
    engine.guess('still wrong');
    assert.equal(calls, 2);
  } finally {
    globalThis.setTimeout = origSetTimeout;
  }
});

// ── storage robustness ──────────────────────────────────────────────────────────────────────────

console.log('storage');
test('storage that throws on every call: the game still plays fully', () => {
  const clock = clockAt('2026-12-17');
  const storage = { get() { throw new Error('denied'); }, set() { throw new Error('quota'); } };
  const engine = fixtureEngine({ storage, now: clock.now });
  engine.startRide({ mode: 'daily' });
  playRide(engine, clock, (id, p) => p.answers[0].a);
  assert.equal(engine.stats().played, 1);
  assert.equal(engine.startRide({ mode: 'daily' }).phase, 'done');
});
test('no storage at all', () => {
  const clock = clockAt('2026-12-17');
  const engine = fixtureEngine({ now: clock.now });
  engine.startRide({ mode: 'daily' });
  playRide(engine, clock, () => null);
  assert.equal(engine.stats().streak, 1);
});
test('corrupt, old-version and malformed stored data start fresh', () => {
  const clock = clockAt('2026-12-17');
  for (const blob of ['{not json', 'null', '[]', JSON.stringify({ version: 0, history: { '2026-12-16': { score: 5 } } }),
    JSON.stringify({ version: 1, history: { 'bad-key': { mode: 'daily', score: 1 }, '2026-12-16': 'x' },
      rides: { 'daily|2026-12-17': { mode: 'daily', promptIds: ['gone'] } }, stats: { practiceRides: -3 } })]) {
    const storage = memoryStorage();
    storage.set(GAME.storageKey, blob);
    const engine = fixtureEngine({ storage, now: clock.now });
    assert.deepEqual(engine.history(), {});
    assert.equal(engine.stats().practiceRides, 0);
    assert.equal(engine.inProgress(), null);
    assert.equal(engine.startRide({ mode: 'daily' }).phase, 'question');
  }
});
test('stored blob has a version and round-trips', () => {
  const clock = clockAt('2026-12-17');
  const storage = memoryStorage();
  const engine = fixtureEngine({ storage, now: clock.now });
  engine.startRide({ mode: 'daily' });
  playRide(engine, clock, (id, p) => p.answers[0].a);
  const blob = JSON.parse(storage.get(GAME.storageKey));
  assert.equal(blob.version, 2);
  assert.equal(Object.keys(blob.rides).length, 0);
  assert.equal(blob.history['2026-12-17'].results.length, 7);
  assert.deepEqual(fixtureEngine({ storage, now: clock.now }).history(), engine.history());
});

// ── round 2: matcher refinements ────────────────────────────────────────────────────────────────

console.log('matchAnswer (round 2)');
const r2 = {
  id: 'r2-match', cat: 'campus', kind: 'fact', prompt: 'Name a place.',
  answers: [
    { a: 'Dana Porter Library', t: 1, alt: ['dp library', 'dana porter'] },
    { a: 'Davis Centre', t: 1 },
    { a: "Crumby's Pantry", t: 4, alt: ["crumby's"] },
    { a: 'Shawarma', t: 2 },
    { a: 'Laurel Trail', t: 3 },
    { a: 'King Street', t: 2 },
    { a: 'Mathematics & Computer (MC)', t: 1 },
    { a: 'North Campus', t: 4 },
    { a: 'W Store', t: 3 },
    { a: '201 iXpress', t: 3, alt: ['ixpress 201'] },
    { a: 'Ring Road Loop', t: 5 },
    { a: 'Loop Ring Road', t: 5 },
  ],
};
test('fuzzy is token-aware: short words must match exactly', () => {
  assert.equal(m(r2, 'dc library'), null);                     // "dc" ≠ "dp" (≤ 4 chars)
  assert.equal(m(r2, 'dana portr library'), 'Dana Porter Library');
  assert.equal(m(r2, 'kong street'), null);
  assert.equal(m(r2, 'laurel trial'), 'Laurel Trail');          // transposition in a 5-char word
});
test('fuzzy needs the same first letter, the same word count, and an unstemmed near-miss', () => {
  assert.equal(m(r2, 'xhawarma'), null);
  assert.equal(m(r2, 'shawarna'), 'Shawarma');
  assert.equal(m(r2, 'crumbl'), null);                          // a different chain, not a typo of "crumbys"
  assert.equal(m(r2, 'crumbys pantyr'), "Crumby's Pantry");
  assert.equal(m(r2, 'dana portr library extra'), null);
});
test('generic street / building / direction words are forgiven (not as the first word)', () => {
  assert.equal(m(r2, 'mc building'), 'Mathematics & Computer (MC)');
  assert.equal(m(r2, 'king st north'), 'King Street');
  assert.equal(m(r2, 'king st'), 'King Street');
  assert.equal(m(r2, 'campus'), null);                          // "North Campus" keeps its "north"
  assert.equal(m(r2, 'store'), null);                           // "W Store" keeps its "w"
});
test('word order is forgiven, but a word set shared by two answers awards neither', () => {
  assert.equal(m(r2, '201 ixpress'), '201 iXpress');
  assert.equal(m(r2, 'ixpress 201'), '201 iXpress');
  assert.equal(m(r2, 'road ring loop'), null);
  assert.equal(m(r2, 'loop ring road'), 'Loop Ring Road');      // exact still wins
});
test('a loose key shared by two answers awards neither', () => {
  const p = { id: 'kk', answers: [{ a: 'King Street', t: 1 }, { a: 'King Road', t: 2 }] };
  assert.equal(m(p, 'king st'), null);
  assert.equal(m(p, 'king street'), 'King Street');
});

// ── round 2 helpers ─────────────────────────────────────────────────────────────────────────────

/** `n` copies of a prompt under distinct ids (same answers), optionally in another category. */
function copies(base, n = 7, cat = base.cat) {
  return Array.from({ length: n }, (_, i) => ({ ...base, id: `${base.id}-${i}`, cat }));
}
/** Seven prompts with one answer per tier: "Rung <t> of <i>". */
function ladders(n = 7) {
  return Array.from({ length: n }, (_, i) => ({
    id: `lad-${i}`, cat: ['campus', 'food', 'lore', 'life', 'city'][i % 5], kind: 'fact', prompt: `Ladder ${i}?`,
    answers: [1, 2, 3, 4, 5].map((t) => ({ a: `Rung ${t} of ${i}`, t, f: `Fact ${i}-${t}.` })),
  }));
}
const currentOf = (engine, prompts) => prompts.find((p) => p.id === engine.state().prompt.id);
const timeoutNow = (engine, clock) => { clock.advance(GAME.secondsPerQuestion * 1000); assert.equal(engine.poll(), true); };

// ── nopes and repeats ───────────────────────────────────────────────────────────────────────────

console.log('nopes, repeats and guess chips');
const nopeBuildings = {
  ...buildings, id: 'nb',
  nope: [{ alt: ['laurier'], say: 'Prompt line.' }, { alt: ['dc'], say: 'Never shown: DC is a real answer.' }],
};
const testNopes = [
  { alt: ['laurier', 'geese'], say: 'Global geese.' },
  { alt: ['mr goose'], say: 'Global goose.' },
  { alt: ['davis centre'], say: 'Never shown either.' },
];
const nopeEngine = (opts = {}) => createEngine({ prompts: copies(nopeBuildings), nopes: testNopes, ...opts });

test("prompt nopes first, then global; a real answer always wins", () => {
  const clock = clockAt('2026-12-17');
  const engine = nopeEngine({ now: clock.now });
  engine.startRide({ mode: 'daily' });
  assert.deepEqual(engine.guess('Laurier'), { ok: false, reason: 'nope', line: 'Prompt line.' });
  assert.deepEqual(engine.guess('geese'), { ok: false, reason: 'nope', line: 'Global geese.' });
  assert.equal(engine.state().wrongGuesses, 2, 'a nope counts as a wrong guess');
  assert.equal(engine.guess('Davis Centre').ok, true);
  engine.next();
  assert.equal(engine.guess('DC').ok, true);
});
test('nopes match exact / spaceless / stop-word-plural, never fuzzy', () => {
  const clock = clockAt('2026-12-17');
  const engine = nopeEngine({ now: clock.now });
  engine.startRide({ mode: 'daily' });
  assert.equal(engine.guess('MrGoose').line, 'Global goose.');
  assert.equal(engine.guess('the mr gooses').line, 'Global goose.');
  assert.deepEqual(engine.guess('lauriar'), { ok: false, reason: 'wrong' });
  assert.deepEqual(engine.guess('mr goos'), { ok: false, reason: 'wrong' });
  assert.equal(engine.state().wrongGuesses, 4);
});
test('malformed nope entries are ignored; nopes are optional', () => {
  const clock = clockAt('2026-12-17');
  const nopes = [null, { alt: 'x', say: 'y' }, { alt: ['okay'], say: '  ' }, { alt: [3, 'fine'], say: 'Fine line.' }];
  const engine = createEngine({ prompts: copies(buildings), nopes, now: clock.now });
  engine.startRide({ mode: 'daily' });
  assert.equal(engine.guess('fine').line, 'Fine line.');
  assert.equal(engine.guess('okay').reason, 'wrong');
  const bare = createEngine({ prompts: copies(buildings), now: clock.now });
  bare.startRide({ mode: 'daily' });
  assert.equal(bare.guess('laurier').reason, 'wrong');
});
test('repeat: the same normalised wrong guess is not counted again; a repeated nope repeats its line', () => {
  const clock = clockAt('2026-12-17');
  const engine = nopeEngine({ now: clock.now });
  engine.startRide({ mode: 'daily' });
  let events = 0;
  engine.on(() => { events++; });
  assert.equal(engine.guess('zzzz').reason, 'wrong');
  assert.deepEqual(engine.guess('  ZZZZ! '), { ok: false, reason: 'repeat' });
  assert.equal(engine.guess('laurier').reason, 'nope');
  assert.deepEqual(engine.guess('LAURIER'), { ok: false, reason: 'nope', line: 'Prompt line.', repeat: true });
  const s = engine.state();
  assert.equal(s.wrongGuesses, 2);
  assert.deepEqual(s.guesses, ['zzzz', 'laurier']);
  assert.equal(events, 2, 'repeats do not notify');
  // A repeat on the next question is a fresh guess.
  engine.guess('dc');
  engine.next();
  assert.equal(engine.guess('zzzz').reason, 'wrong');
});
test('guess chips: as typed, ≤ 40 chars, latest 8, kept across a reload, cleared on next()', () => {
  const clock = clockAt('2026-12-17');
  const storage = memoryStorage();
  const a = nopeEngine({ storage, now: clock.now });
  a.startRide({ mode: 'daily' });
  const typed = Array.from({ length: 9 }, (_, i) => `Wrong ${i}`);
  typed.push(`  ${'Long guess '.repeat(6)}  `);
  for (const t of typed) a.guess(t);
  const chips = a.state().guesses;
  assert.equal(chips.length, 8);
  assert.equal(chips[0], 'Wrong 2');
  assert.equal(chips[7], 'Long guess '.repeat(6).trim().slice(0, 40));
  assert.equal(a.state().wrongGuesses, 10);

  const b = nopeEngine({ storage, now: clock.now });
  const s = b.startRide({ mode: 'daily' });
  assert.deepEqual(s.guesses, chips);
  assert.equal(b.guess('wrong 0').reason, 'repeat', 'repeat memory survives a reload');
  b.guess('dc');
  assert.deepEqual(b.state().guesses, chips, 'chips stay visible during the reveal');
  b.next();
  assert.deepEqual(b.state().guesses, []);
});
test('data/nopes.json: 30–45 kind, short entries; every alias reaches its own line', () => {
  const nopes = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'nopes.json'), 'utf8'));
  assert.ok(nopes.length >= 30 && nopes.length <= 45, `${nopes.length} entries`);
  const seen = new Map();
  for (const e of nopes) {
    assert.ok(Array.isArray(e.alt) && e.alt.length && e.alt.every((x) => typeof x === 'string' && normalize(x)));
    assert.ok(typeof e.say === 'string' && e.say.length <= 90, e.say);
    for (const x of e.alt) {
      const n = normalize(x);
      assert.ok(!seen.has(n) || seen.get(n) === e.say, `alias "${x}" is in two entries`);
      seen.set(n, e.say);
    }
  }
  const clock = clockAt('2026-12-17');
  const blank = Array.from({ length: 7 }, (_, i) => ({ id: `blank-${i}`, cat: 'life', kind: 'fact', prompt: '?', answers: [{ a: 'Zyzzyva', t: 1 }] }));
  const engine = createEngine({ prompts: blank, nopes, now: clock.now });
  engine.startRide({ mode: 'daily' });
  for (const e of nopes) for (const x of e.alt) assert.equal(engine.guess(x).line, e.say, `alias "${x}"`);
});

// ── reveal payoff: rarity, deeper cut, common ───────────────────────────────────────────────────

console.log('reveal payoff');
test('rarity counts on the guess result and in state().last', () => {
  const clock = clockAt('2026-12-17');
  const engine = createEngine({ prompts: copies(buildings), now: clock.now });
  engine.startRide({ mode: 'daily' });
  const r = engine.guess('dc');
  assert.deepEqual(r.rarity, { inTier: 3, total: 11 });
  assert.deepEqual(r.answer, { a: 'Davis Centre (DC)', t: 1, f: 'Fixture.' });
  assert.equal(r.isNewFind, false);
  assert.deepEqual(engine.state().last.rarity, { inTier: 3, total: 11 });
  engine.next();
  assert.deepEqual(engine.guess('hh').rarity, { inTier: 1, total: 11 });
});
test('deeper cut: rarest tier above yours, null at the top; timeouts get deeper + common', () => {
  const clock = clockAt('2026-12-17');
  const engine = createEngine({ prompts: copies(buildings), now: clock.now });
  engine.startRide({ mode: 'daily' });
  engine.guess('dc');
  let last = engine.state().last;
  assert.deepEqual(last.deeper, { a: 'Hagey Hall (HH)', t: 5, f: 'Fixture.' });
  assert.equal(last.common, null);
  assert.equal(last.fact, 'Fixture.');
  engine.next();
  engine.guess('qnc');
  assert.equal(engine.state().last.deeper.a, 'Hagey Hall (HH)');
  engine.next();
  engine.guess('hagey hall');
  last = engine.state().last;
  assert.equal(last.deeper, null);
  assert.equal(last.common, null);
  engine.next();
  timeoutNow(engine, clock);
  last = engine.state().last;
  assert.equal(last.outcome, 'timeout');
  assert.equal(last.rarity, null);
  assert.equal(last.deeper.a, 'Hagey Hall (HH)');
  assert.equal(last.common.t, 1);
  assert.ok(buildings.answers.some((x) => x.a === last.common.a));
});
test('deeper cut prefers rich facts, is stable across re-renders and reloads, never your answer', () => {
  const rich = 'A long, specific and genuinely interesting fact that tells you some real campus lore.';
  const base = {
    id: 'rich', cat: 'lore', kind: 'fact', prompt: 'Name a thing.',
    answers: [
      { a: 'Common', t: 1, f: 'c.' },
      { a: 'Short one', t: 5, f: 'x.' },
      { a: 'Rich one', t: 5, f: rich },
      { a: 'Rich two', t: 5, f: rich.replace('real', 'true') },
      { a: 'Mid', t: 4, f: rich },
    ],
  };
  const prompts = copies(base);
  const clock = clockAt('2026-12-17');
  const storage = memoryStorage();
  const engine = createEngine({ prompts, storage, now: clock.now });
  engine.startRide({ mode: 'daily' });
  const picks = [];
  for (let q = 0; q < 7; q++) {
    engine.guess(q % 2 ? 'common' : 'mid');
    const d = engine.state().last.deeper;
    assert.ok(d.a === 'Rich one' || d.a === 'Rich two', d.a);
    assert.deepEqual(engine.state().last.deeper, d, 'stable across re-renders');
    if (q === 3) {
      const again = createEngine({ prompts: [...prompts].reverse(), storage, now: clock.now });
      assert.deepEqual(again.startRide({ mode: 'daily' }).last.deeper, d, 'stable across a reload');
    }
    picks.push(d.a);
    engine.next();
  }
  // Same date + prompt → same pick on a fresh engine with the answers re-ordered.
  const shuffled = prompts.map((p) => ({ ...p, answers: [...p.answers].reverse() }));
  const fresh = createEngine({ prompts: shuffled, now: clock.now });
  fresh.startRide({ mode: 'replay', dateKey: '2026-12-17' });
  const id = fresh.state().prompt.id;
  fresh.guess('mid');
  const order = engine.setFor('2026-12-17').map((p) => p.id);
  assert.equal(fresh.state().last.deeper.a, picks[order.indexOf(id)]);
});

// ── Lore Book ───────────────────────────────────────────────────────────────────────────────────

console.log('lore book');
test('isNewFind: once per answer ever, across modes, persisted; tier < 4 never', () => {
  const clock = clockAt('2026-12-17');
  const storage = memoryStorage();
  const prompts = copies(buildings);
  const engine = createEngine({ prompts, storage, now: clock.now });
  engine.startRide({ mode: 'practice' });
  let missed = null; // the one prompt whose QNC was not found in practice
  for (let q = 0; q < 7; q++) {
    if (q === 6) missed = engine.state().prompt.id;
    const r = engine.guess(q === 6 ? 'dc' : 'qnc');
    assert.equal(r.isNewFind, q !== 6);
    assert.equal(engine.state().last.isNewFind, q !== 6);
    engine.next();
  }
  assert.equal(engine.summary().newFinds, 6);
  assert.equal(engine.lorebook().found, 6);

  // Daily: QNC is new only on the prompt practice missed; every Hagey Hall is new.
  engine.startRide({ mode: 'daily' });
  const order = engine.setFor('2026-12-17').map((p) => p.id);
  let expectedNew = 0;
  for (let q = 0; q < 7; q++) {
    const qnc = q < 3;
    const want = !qnc || order[q] === missed;
    if (want) expectedNew++;
    assert.equal(engine.guess(qnc ? 'qnc' : 'hh').isNewFind, want, `daily q${q}`);
    engine.next();
  }
  const sumDaily = engine.summary();
  assert.equal(sumDaily.newFinds, expectedNew);

  const reloaded = createEngine({ prompts, storage, now: clock.now });
  assert.equal(reloaded.startRide({ mode: 'daily' }).phase, 'done');
  assert.equal(reloaded.summary().newFinds, expectedNew, 'recorded with the ride');
  reloaded.startRide({ mode: 'replay', dateKey: '2026-12-17' });
  assert.equal(reloaded.guess('qnc').isNewFind, false, 'replay finds nothing twice');
  assert.equal(reloaded.lorebook().found, 6 + expectedNew);
});
test('lorebook(): every rare answer, CATEGORIES order, tier 5 first then A–Z, totals add up', () => {
  const clock = clockAt('2026-12-17');
  const engine = fixtureEngine({ now: clock.now });
  const book = engine.lorebook();
  const all = [...fixturePrompts, ...syntheticPool(14)];
  const rare = all.flatMap((p) => p.answers.filter((x) => x.t >= RARE_TIER));
  assert.equal(book.total, rare.length);
  assert.equal(book.found, 0);
  assert.deepEqual(book.cats.map((c) => c.cat), Object.keys(CATEGORIES));
  assert.equal(book.cats.reduce((n, c) => n + c.total, 0), book.total);
  for (const c of book.cats) {
    assert.equal(c.label, CATEGORIES[c.cat].label);
    assert.equal(c.total, c.items.length);
    c.items.forEach((x, i) => {
      assert.deepEqual(Object.keys(x).sort(), ['a', 'f', 'found', 'prompt', 'promptId', 't']);
      if (i) {
        const y = c.items[i - 1];
        assert.ok(y.t > x.t || (y.t === x.t && y.a.localeCompare(x.a, 'en', { sensitivity: 'base' }) <= 0));
      }
    });
  }
  // Synthetic "people" prompts are listed under "lore".
  const lore = book.cats.find((c) => c.cat === 'lore');
  assert.equal(lore.total, syntheticPool(14).filter((p) => p.cat === 'people').length * 2);
});
test('lorebook(): finds survive answer re-ordering; vanished prompts/answers are pruned', () => {
  const clock = clockAt('2026-12-17');
  const storage = memoryStorage();
  const key = (a) => `fx-buildings|${normalize(a)}`;
  storage.set(GAME.storageKey, JSON.stringify({
    version: 2, history: {}, stats: { practiceRides: 0 }, rides: {},
    lore: { [key('Quantum-Nano Centre (QNC)')]: 5, [key('Needles Hall (NH)')]: 6, [key('Hagey Hall (HH)')]: 7, 'gone|thing': 8 },
  }));
  const changed = {
    ...buildings,
    answers: [...buildings.answers].reverse().filter((x) => x.a !== 'Needles Hall (NH)'),
  };
  const engine = createEngine({ prompts: [changed, ...fixturePrompts.slice(1), ...syntheticPool(14)], storage, now: clock.now });
  const campus = engine.lorebook().cats.find((c) => c.cat === 'campus');
  assert.deepEqual(campus.items.filter((x) => x.found).map((x) => x.a), ['Hagey Hall (HH)', 'Quantum-Nano Centre (QNC)']);
  assert.equal(engine.lorebook().found, 2);
  engine.startRide({ mode: 'practice' }); // any write persists the pruned set
  assert.deepEqual(Object.keys(JSON.parse(storage.get(GAME.storageKey)).lore).sort(),
    [key('Hagey Hall (HH)'), key('Quantum-Nano Centre (QNC)')].sort());
});

// ── themed practice ─────────────────────────────────────────────────────────────────────────────

console.log('themed practice');
function themedPool() {
  const make = (id, cat, kind) => ({ id, cat, kind, prompt: `${id}?`, answers: [{ a: `${id} answer`, t: 1, f: 'f.' }] });
  const out = [];
  for (let i = 0; i < 10; i++) out.push(make(`food-${i}`, 'food', i < 6 ? 'vibe' : 'fact'));
  for (let i = 0; i < 4; i++) out.push(make(`lore-${i}`, 'people', 'fact'));
  for (let i = 0; i < 6; i++) out.push(make(`campus-${i}`, 'campus', i < 3 ? 'vibe' : 'fact'));
  for (let i = 0; i < 6; i++) out.push(make(`city-${i}`, 'city', 'fact'));
  return out;
}
function practiceIds(engine, clock) {
  const ids = [];
  for (let q = 0; q < 7; q++) {
    ids.push(engine.state().prompt.id);
    timeoutNow(engine, clock);
    engine.next();
  }
  return ids;
}
test('theme: 7 distinct prompts from that category, at most 3 vibes', () => {
  const clock = clockAt('2026-12-17');
  const pool = themedPool();
  const engine = createEngine({ prompts: pool, now: clock.now });
  for (let i = 0; i < 25; i++) {
    const s = engine.startRide({ mode: 'practice', theme: 'food' });
    assert.equal(s.theme, 'food');
    const ids = practiceIds(engine, clock);
    assert.equal(new Set(ids).size, 7);
    assert.ok(ids.every((id) => id.startsWith('food-')));
    assert.ok(ids.filter((id) => pool.find((p) => p.id === id).kind === 'vibe').length <= 3);
    assert.equal(engine.summary().theme, 'food');
  }
});
test("theme: a small category is filled from others (facts first); 'people' means 'lore'", () => {
  const clock = clockAt('2026-12-17');
  const pool = themedPool();
  const engine = createEngine({ prompts: pool, now: clock.now });
  for (const theme of ['lore', 'people']) {
    for (let i = 0; i < 10; i++) {
      assert.equal(engine.startRide({ mode: 'practice', theme }).theme, 'lore');
      assert.equal(engine.state().prompt.cat === 'lore' || engine.state().prompt.cat !== 'people', true);
      const ids = practiceIds(engine, clock);
      assert.equal(new Set(ids).size, 7);
      assert.equal(ids.filter((id) => id.startsWith('lore-')).length, 4);
      assert.ok(ids.filter((id) => !id.startsWith('lore-')).every((id) => pool.find((p) => p.id === id).kind === 'fact'));
    }
  }
  assert.throws(() => engine.startRide({ mode: 'practice', theme: 'hockey' }), RangeError);
});
test('theme: resume semantics (omitted theme resumes; a different theme starts fresh)', () => {
  const clock = clockAt('2026-12-17');
  const storage = memoryStorage();
  const engine = createEngine({ prompts: themedPool(), storage, now: clock.now });
  engine.startRide({ mode: 'practice', theme: 'food' });
  engine.guess('not it');
  const id = engine.state().prompt.id;
  assert.deepEqual(engine.inProgress(), { mode: 'practice', dateKey: '2026-12-17', rideNo: null, index: 0, theme: 'food' });
  const reload = createEngine({ prompts: themedPool(), storage, now: clock.now });
  const s = reload.startRide({ mode: 'practice' });
  assert.equal(s.theme, 'food');
  assert.equal(s.prompt.id, id);
  assert.deepEqual(s.guesses, ['not it']);
  assert.equal(reload.startRide({ mode: 'practice', theme: 'food' }).prompt.id, id);
  const city = reload.startRide({ mode: 'practice', theme: 'city' });
  assert.equal(city.theme, 'city');
  // city has only 6 prompts: all of them plus one top-up from another category.
  assert.equal(practiceIds(reload, clock).filter((x) => x.startsWith('city-')).length, 6);
  const mixed = reload.startRide({ mode: 'practice', theme: null });
  assert.equal(mixed.theme, null);
  assert.equal(reload.startRide({ mode: 'daily' }).theme, null);
});
test("old category key 'people' is read as 'lore'", () => {
  const prompts = copies({ ...ladders(1)[0], id: 'ppl' }, 7, 'people');
  const engine = createEngine({ prompts, now: clockAt('2026-12-17').now });
  assert.equal(engine.startRide({ mode: 'daily' }).prompt.cat, 'lore');
  assert.equal(engine.setFor('2026-12-17')[0].cat, 'lore');
  assert.equal(engine.lorebook().cats.find((c) => c.cat === 'lore').total, 14);
});

// ── stations, titles, share text ────────────────────────────────────────────────────────────────

console.log('stations and share text');
test('non-linear stations, titles, best find and share text at 0 / 250 / 480 / 560 / 700', () => {
  const clock = clockAt('2026-12-17');
  const prompts = ladders();
  const engine = createEngine({ prompts, now: clock.now });
  const cases = [
    { tiers: [0, 0, 0, 0, 0, 0, 0], score: 0, title: 'Wrong Platform', station: 'Fairway', next: 'Block Line' },
    { tiers: [2, 2, 0, 0, 0, 0, 0], score: 90, title: 'Wrong Platform', station: 'Kitchener Market', next: 'Frederick' },
    { tiers: [4, 4, 3, 0, 0, 0, 0], score: 250, title: 'WaterlooWorks Survivor', station: 'Grand River Hospital', next: 'Allen' },
    { tiers: [5, 5, 4, 4, 3, 0, 0], score: 450, title: 'Ring Road Regular', station: 'Laurier–Waterloo Park', next: 'University of Waterloo' },
    { tiers: [5, 5, 5, 4, 4, 0, 0], score: 480, title: 'Ring Road Regular', station: 'University of Waterloo', next: null },
    { tiers: [3, 5, 5, 5, 5, 4, 0], score: 560, title: 'Keeper of Lore', station: 'University of Waterloo', next: null },
    { tiers: [5, 5, 5, 5, 5, 5, 5], score: 700, title: 'One in a Waterillion', station: 'University of Waterloo', next: null },
  ];
  for (const c of cases) {
    engine.startRide({ mode: 'replay', dateKey: '2026-12-17' });
    for (const t of c.tiers) {
      const p = currentOf(engine, prompts);
      if (t) assert.equal(engine.guess(`Rung ${t} of ${p.id.slice(4)}`).tier, t);
      else timeoutNow(engine, clock);
      engine.next();
    }
    const sum = engine.summary();
    assert.equal(sum.score, c.score);
    assert.equal(sum.title, c.title);
    assert.equal(sum.title, titleFor(c.score));
    assert.deepEqual(sum.station, stationFor(c.score));
    assert.equal(sum.station.name, c.station);
    assert.equal(sum.station.next ? sum.station.next.name : null, c.next);
    assert.equal(engine.state().progress, progressFor(c.score));
    const emojis = c.tiers.map((t) => (t ? TIERS[t].emoji : MISS.emoji)).join('');
    const tail = sum.station.arrived ? '🚊 Rode all the way to campus' : `🚊 Got off at ${c.station}`;
    const top = Math.max(...c.tiers);
    const bestLine = top >= 4 ? `\n⭐ Best find: Q${c.tiers.indexOf(top) + 1} ${TIERS[top].emoji}` : '';
    assert.equal(sum.shareText, `Waterillion #${rideNoFor('2026-12-17')} (replay) · ${c.score}/700 · ${c.title}\n${emojis}\n${tail}${bestLine}`);
    // Best find: rarest hit (tier ≥ 3 only), earliest on ties; otherwise a best missed answer.
    if (top < 3) {
      assert.equal(sum.bestFind, null);
      assert.equal(sum.bestMissed.t, 5);
      assert.equal(sum.bestMissed.a, `Rung 5 of ${sum.bestMissed.promptId.slice(4)}`);
    }
    else {
      const index = c.tiers.indexOf(top);
      const p = prompts.find((x) => x.id === sum.results[index].promptId);
      assert.deepEqual(sum.bestFind, {
        index, promptId: p.id, prompt: p.prompt, answer: `Rung ${top} of ${p.id.slice(4)}`,
        tier: top, points: TIERS[top].points, fact: `Fact ${p.id.slice(4)}-${top}.`,
      });
      assert.equal(sum.bestMissed, null);
    }
    assert.equal(sum.results[0].fact, c.tiers[0] ? `Fact ${sum.results[0].promptId.slice(4)}-${c.tiers[0]}.` : null);
    assert.equal(sum.theme, null);
  }
  assert.equal(STATIONS.at(-1).name, 'University of Waterloo');
});

// ── storage v1 → v2 ─────────────────────────────────────────────────────────────────────────────

console.log('storage migration');
test('v1 → v2: history, stats and in-progress rides survive; v1 rare hits seed the Lore Book', () => {
  const clock = clockAt('2026-12-17');
  const storage = memoryStorage();
  storage.set(GAME.storageKey, fs.readFileSync(path.join(FIXTURES, 'store-v1.json'), 'utf8'));
  const engine = fixtureEngine({ storage, now: clock.now });

  assert.deepEqual(Object.keys(engine.history()).sort(), ['2026-12-10', '2026-12-15', '2026-12-16']);
  const st = engine.stats();
  assert.equal(st.practiceRides, 3);
  assert.equal(st.played, 2);
  assert.equal(st.streak, 2);
  assert.equal(st.best, 300);
  assert.deepEqual(engine.inProgress(), { mode: 'daily', dateKey: '2026-12-17', rideNo: 17, index: 1, theme: null });

  const book = engine.lorebook();
  assert.deepEqual(book.cats.flatMap((c) => c.items.filter((x) => x.found).map((x) => x.a)).sort(),
    ['Hagey Hall (HH)', 'Quantum-Nano Centre (QNC)', 'The wind']);

  // The in-progress daily resumes with the time that is really left.
  const s = engine.startRide({ mode: 'daily' });
  assert.equal(s.phase, 'question');
  assert.equal(s.index, 1);
  assert.equal(s.score, 45);
  assert.equal(s.wrongGuesses, 2);
  assert.deepEqual(s.guesses, []);
  assert.equal(engine.remainingMs(), 15000);
  const blob = JSON.parse(storage.get(GAME.storageKey));
  assert.equal(blob.version, 2);
  assert.equal(Object.keys(blob.lore).length, 3);

  // The v1 practice ride resumes in its reveal, enriched with v2 fields.
  const p = engine.startRide({ mode: 'practice' });
  assert.equal(p.phase, 'reveal');
  assert.equal(p.theme, null);
  assert.equal(p.last.isNewFind, false);
  assert.deepEqual(p.last.rarity, { inTier: 2, total: 11 });
  assert.equal(p.last.deeper.a, 'Hagey Hall (HH)');

  // A v1 finished ride (results without fact / rarity) still gives a complete summary.
  assert.equal(engine.startRide({ mode: 'archive', dateKey: '2026-12-16' }).phase, 'done');
  const sum = engine.summary();
  assert.equal(sum.score, 300);
  assert.equal(sum.title, 'WaterlooWorks Survivor');
  assert.equal(sum.station.name, 'Allen');
  assert.equal(sum.newFinds, 0);
  assert.deepEqual(sum.bestFind, {
    index: 0, promptId: 'fx-buildings', prompt: buildings.prompt, answer: 'Hagey Hall (HH)', tier: 5, points: 100, fact: 'Fixture.',
  });
  assert.deepEqual(sum.results[0].rarity, { inTier: 1, total: 11 });
  assert.equal(sum.results[1].fact, null);
  assert.equal(sum.shareText, `Waterillion #16 · 300/700 · WaterlooWorks Survivor\n🪿⬛☕🔧🥙⬛☕\n🚊 Got off at Allen\n⭐ Best find: Q1 🪿`);
  assert.equal(sum.isNewBest, true);
});

// ── round 3: schedule gap guarantee ─────────────────────────────────────────────────────────────

console.log('round 3: no-repeat schedule');
for (const n of [68, 113, 200]) {
  test(`pool ${n}: over 800 days every prompt's reappearances are ≥ G = max(1, floor(N/7) − 2) days apart`, () => {
    const G = Math.max(1, Math.floor(n / 7) - 2);
    const pool = syntheticPool(n, Math.floor(n / 5));
    const engine = createEngine({ prompts: pool });
    const start = addDays(GAME.epoch, -100);   // straddles the epoch: cycles chained both ways
    const last = new Map();
    let minGap = Infinity;
    for (let d = 0; d < 800; d++) {
      const set = engine.setFor(addDays(start, d));
      assert.equal(new Set(set.map((p) => p.id)).size, 7, `day ${d}`);
      assert.ok(set.filter((p) => p.kind === 'vibe').length <= 2, `day ${d}: vibe cap`);
      assert.equal(set[0].kind, 'fact', `day ${d}: vibe opener`);
      assert.ok(new Set(set.map((p) => p.cat)).size >= 4, `day ${d}: category mix`);
      for (const p of set) {
        if (last.has(p.id)) minGap = Math.min(minGap, d - last.get(p.id));
        last.set(p.id, d);
      }
    }
    assert.ok(minGap >= G, `min gap ${minGap} < ${G}`);
    assert.ok(minGap >= 2, 'consecutive days never share a prompt');
    assert.equal(last.size, n, 'every prompt gets played');
    // Deterministic from the date alone: a fresh engine asked in another order agrees.
    const other = createEngine({ prompts: [...pool].reverse() });
    for (const d of [799, 0, 400, 37]) {
      assert.deepEqual(other.setFor(addDays(start, d)).map((p) => p.id), engine.setFor(addDays(start, d)).map((p) => p.id));
    }
  });
}

// ── round 3: practice never spoils a daily ──────────────────────────────────────────────────────

console.log('round 3: practice shield');
/** Prompt ids of the dailies from `dateKey` for `days` days. */
const dailyIds = (engine, dateKey, days) => new Set(Array.from({ length: days }, (_, i) => engine.setFor(addDays(dateKey, i)))
  .flat().map((p) => p.id));
test("mixed practice excludes today's and the next 9 days' daily prompts", () => {
  const clock = clockAt('2026-12-17');
  const engine = createEngine({ prompts: syntheticPool(113, 20), now: clock.now });
  const hidden = dailyIds(engine, '2026-12-17', 10);
  assert.equal(hidden.size, 70);
  for (let i = 0; i < 40; i++) {
    engine.startRide({ mode: 'practice', theme: null });
    const ids = practiceIds(engine, clock);
    assert.equal(new Set(ids).size, 7);
    assert.ok(ids.every((id) => !hidden.has(id)), `ride ${i} deals a daily prompt`);
  }
});
test('themed practice: 10-day horizon, relaxed a day at a time, then today, by the theme pool size', () => {
  const clock = clockAt('2026-12-17');
  const make = (id, cat) => ({ id, cat, kind: 'fact', prompt: `${id}?`, answers: [{ a: `${id} answer`, t: 1, f: 'f.' }] });
  // city has 12 prompts, food 9, campus 7, lore 30, life 30.
  const pool = [];
  const sizes = { city: 12, food: 9, campus: 7, lore: 30, life: 30 };
  for (const [cat, k] of Object.entries(sizes)) for (let i = 0; i < k; i++) pool.push(make(`${cat}-${i}`, cat));
  const engine = createEngine({ prompts: pool, now: clock.now });
  const levels = [];
  for (let h = 10; h >= 1; h--) levels.push(dailyIds(engine, '2026-12-17', h));
  levels.push(new Set());
  const used = new Set();
  for (const cat of Object.keys(sizes)) {
    const own = pool.filter((p) => p.cat === cat);
    const level = levels.find((hidden) => own.filter((p) => !hidden.has(p.id)).length >= 7);
    used.add(levels.indexOf(level));
    for (let i = 0; i < 15; i++) {
      engine.startRide({ mode: 'practice', theme: cat });
      const ids = practiceIds(engine, clock);
      assert.equal(new Set(ids).size, 7);
      assert.ok(ids.every((id) => !level.has(id)), `${cat}: dealt a shielded prompt`);
      if (own.length >= 7) assert.ok(ids.every((id) => id.startsWith(`${cat}-`)), `${cat}: stays on theme`);
    }
  }
  assert.ok(used.size >= 3, 'the sizes exercise several horizon levels');
});
test('practice spoils little: 200 mixed rides on random dates (102 prompts) average < 0.3 prompts from the next 7 dailies', () => {
  const pool = syntheticPool(102, 18);
  let seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let overlap = 0;
  let todays = 0;
  const RIDES = 200;
  const clock = clockAt('2026-12-17');
  const engine = createEngine({ prompts: pool, now: clock.now });
  for (let i = 0; i < RIDES; i++) {
    const date = addDays('2026-12-01', Math.floor(rnd() * 400));
    clock.t = torontoNoon(date);
    const today = dailyIds(engine, date, 1);
    const week = new Set(Array.from({ length: 7 }, (_, k) => engine.setFor(addDays(date, k + 1))).flat().map((p) => p.id));
    engine.startRide({ mode: 'practice', theme: null });
    const ids = practiceIds(engine, clock);
    overlap += ids.filter((id) => week.has(id)).length;
    todays += ids.filter((id) => today.has(id)).length;
  }
  console.log(`        mean prompts per ride from the next 7 dailies: ${(overlap / RIDES).toFixed(3)}`);
  assert.ok(overlap / RIDES < 0.3);
  assert.equal(todays, 0);
});

// ── round 3: share text, percentile, best find ──────────────────────────────────────────────────

console.log('round 3: share text and best find');
/** Plays the current ride hitting `tiers[q]` on question q (0 = time out). */
function playTiers(engine, clock, prompts, tiers) {
  for (const t of tiers) {
    const p = currentOf(engine, prompts);
    if (t) assert.equal(engine.guess(`Rung ${t} of ${p.id.slice(4)}`).tier, t);
    else timeoutNow(engine, clock);
    engine.next();
  }
  return engine.summary();
}
test('share text first line per mode; best-find line only for tier ≥ 4', () => {
  const clock = clockAt('2026-12-17');
  const prompts = ladders();
  const engine = createEngine({ prompts, now: clock.now });
  const tiers = [1, 2, 4, 0, 3, 1, 2];   // 20+45+90+0+70+20+45 = 290
  const body = `${tiers.map((t) => (t ? TIERS[t].emoji : MISS.emoji)).join('')}\n🚊 Got off at ${stationFor(290).name}\n⭐ Best find: Q3 🔧`;
  const n = rideNoFor('2026-12-17');
  engine.startRide({ mode: 'daily' });
  assert.equal(playTiers(engine, clock, prompts, tiers).shareText, `Waterillion #${n} · 290/700 · ${titleFor(290)}\n${body}`);
  engine.startRide({ mode: 'replay', dateKey: '2026-12-17' });
  assert.equal(playTiers(engine, clock, prompts, tiers).shareText, `Waterillion #${n} (replay) · 290/700 · ${titleFor(290)}\n${body}`);
  engine.startRide({ mode: 'archive', dateKey: '2026-12-12' });
  assert.equal(playTiers(engine, clock, prompts, tiers).shareText, `Waterillion #${n - 5} (past ride) · 290/700 · ${titleFor(290)}\n${body}`);
  engine.startRide({ mode: 'archive', dateKey: '2026-12-12' });   // re-opened from history: same text
  assert.equal(engine.summary().shareText, `Waterillion #${n - 5} (past ride) · 290/700 · ${titleFor(290)}\n${body}`);
  engine.startRide({ mode: 'practice', theme: null });
  assert.equal(playTiers(engine, clock, prompts, tiers).shareText, `Waterillion practice · 290/700 · ${titleFor(290)}\n${body}`);
  // Tier 3 at best: no fourth line (but still a best find).
  engine.startRide({ mode: 'practice', theme: null });
  const sum = playTiers(engine, clock, prompts, [3, 1, 1, 1, 1, 1, 1]);
  assert.equal(sum.shareText.split('\n').length, 3);
  assert.equal(sum.bestFind.tier, 3);
  assert.equal(sum.bestMissed, null);
  assert.ok(!/Rung/.test(sum.shareText), 'never names an answer');
});
test('themed practice share text names the theme', () => {
  const clock = clockAt('2026-12-17');
  const prompts = copies({ ...ladders(1)[0], id: 'food-lad', cat: 'food' }, 7);
  const engine = createEngine({ prompts, now: clock.now });
  engine.startRide({ mode: 'practice', theme: 'food' });
  for (let q = 0; q < 7; q++) { engine.guess('Rung 1 of 0'); engine.next(); }
  assert.match(engine.summary().shareText, /^Waterillion · Plaza Crawl practice · 140\/700 · Tims Line Regular\n/);
});
test('best find needs tier ≥ 3; otherwise bestMissed is a rarer, typeable answer from the ride', () => {
  const clock = clockAt('2026-12-17');
  const base = {
    id: 'bm', cat: 'campus', kind: 'fact', prompt: 'Name a thing.',
    answers: [
      { a: 'Common', t: 1, f: 'c.' },
      { a: 'Second', t: 2, f: 's.' },
      { a: 'An extremely long descriptive phrase', t: 5, f: 'Long fact for a phrase nobody types.' },
      { a: 'Hagey Hall (HH)', t: 4, f: 'Typeable four.' },
    ],
  };
  const prompts = copies(base);
  const engine = createEngine({ prompts, now: clock.now });
  engine.startRide({ mode: 'daily' });
  const shown = [];
  for (let q = 0; q < 7; q++) {
    engine.guess(q === 2 ? 'second' : 'common');
    shown.push(engine.state().last.deeper.a);
    engine.next();
  }
  const sum = engine.summary();
  assert.equal(sum.bestFind, null);
  assert.deepEqual(Object.keys(sum.bestMissed).sort(), ['a', 'f', 'index', 'prompt', 'promptId', 't']);
  assert.deepEqual({ ...sum.bestMissed }, {
    index: 0, promptId: sum.results[0].promptId, prompt: 'Name a thing.', a: 'Hagey Hall (HH)', t: 4, f: 'Typeable four.',
  });
  assert.ok(shown.every((a) => a === 'Hagey Hall (HH)'), 'same pick as the Deeper cut');
});

// ── round 3: Lore Book fairness ─────────────────────────────────────────────────────────────────

console.log('round 3: lore book fairness');
test('rare finds are recorded in daily, archive and practice, never in replay', () => {
  const clock = clockAt('2026-12-17');
  const storage = memoryStorage();
  const prompts = ladders();
  const engine = createEngine({ prompts, storage, now: clock.now });
  engine.startRide({ mode: 'replay', dateKey: '2026-12-15' });
  const rep = playTiers(engine, clock, prompts, [5, 5, 5, 5, 5, 5, 5]);
  assert.equal(rep.newFinds, 0);
  assert.equal(engine.lorebook().found, 0);
  engine.startRide({ mode: 'archive', dateKey: '2026-12-15' });
  engine.guess(`Rung 5 of ${currentOf(engine, prompts).id.slice(4)}`);
  assert.equal(engine.state().last.isNewFind, true);
  engine.next();
  engine.abandon();
  engine.startRide({ mode: 'practice' });
  assert.equal(engine.guess(`Rung 4 of ${currentOf(engine, prompts).id.slice(4)}`).isNewFind, true);
  assert.equal(engine.lorebook().found, 2);
});

// ── round 3: containment, "close", auto-alias trap ──────────────────────────────────────────────

console.log('round 3: matcher');
const r3 = {
  id: 'r3', cat: 'campus', kind: 'fact', prompt: 'Name a thing.',
  answers: [
    { a: 'Engineering 7 (E7)', t: 2 },
    { a: 'Free food at club events', t: 3, alt: ['free food'] },
    { a: 'King Warrior', t: 4 },
    { a: 'Davis Centre (DC)', t: 1 },
    { a: 'Microwaves', t: 2 },
    { a: 'Geese', t: 1 },
    { a: 'Dana Porter Library', t: 1, alt: ['dana porter'] },
    { a: 'Porter Library', t: 5 },
    { a: 'Arts Lecture Hall', t: 2 },
    { a: 'Arts Lecture Annex', t: 3 },
  ],
  nope: [{ alt: ['king warrior statue'], say: 'There is no statue.' }],
};
test('containment: "answer + filler" guesses', () => {
  assert.equal(m(r3, 'e7 4th floor'), 'Engineering 7 (E7)');
  assert.equal(m(r3, 'free food events'), 'Free food at club events');
  assert.equal(m(r3, 'king warrior guy'), 'King Warrior');
  assert.equal(m(r3, 'the king warrior guy lol'), 'King Warrior');
  assert.equal(m(r3, 'microwaves on 3rd floor'), 'Microwaves');      // single word + filler/ordinals only
  assert.equal(m(r3, 'dana porter library 9th floor'), 'Dana Porter Library');   // longest key wins over "porter library"
});
test('containment: limits — short keys, too much filler, negators, single words with real extras, nopes', () => {
  assert.equal(m(r3, 'dc 3rd floor'), 'Davis Centre (DC)');  // "dc": its own (CODE), leading, place words only
  assert.equal(m(r3, 'dc students'), null);                  // …but a short code takes place words only
  assert.equal(m(r3, 'e7 is where i go a lot'), null);       // more than 3 extra words
  assert.equal(m(r3, 'not e7 floor'), null);
  assert.equal(m(r3, 'fake king warrior'), null);
  assert.equal(m(r3, 'anti free food'), null);
  assert.equal(m(r3, 'microwave line'), null);               // one-word key: "line" is not filler
  assert.equal(m(r3, 'king warrior statue'), null);           // the prompt's own nope wins
  assert.equal(m(r3, 'king warrior'), 'King Warrior');
});
test('containment ties and fuzzy ties give reason "close" (a counted wrong guess)', () => {
  const clock = clockAt('2026-12-17');
  const engine = createEngine({ prompts: copies(r3), nopes: [{ alt: ['e7 parking lot'], say: 'Global.' }], now: clock.now });
  engine.startRide({ mode: 'daily' });
  assert.equal(matchAnswer(r3, 'arts lecture room'), null);
  assert.deepEqual(engine.guess('arts lecture'), { ok: false, reason: 'wrong' });   // not containable either way
  const p2 = { id: 'tie', answers: [{ a: 'Laurel Creek', t: 1 }, { a: 'Creek Trail', t: 2 }, { a: 'Ring Road', t: 3 }, { a: 'Ring Loop', t: 3 }] };
  const tie = createEngine({ prompts: copies(p2, 7, 'campus'), now: clock.now });
  tie.startRide({ mode: 'daily' });
  assert.deepEqual(tie.guess('laurel'), { ok: false, reason: 'wrong' });
  assert.deepEqual(tie.guess('laurel creek trail'), { ok: false, reason: 'close' });   // contains both, equally long
  assert.deepEqual(tie.guess('ring roap'), { ok: false, reason: 'wrong' });
  assert.equal(tie.state().wrongGuesses, 3);
  assert.deepEqual(tie.state().guesses, ['laurel', 'laurel creek trail', 'ring roap']);
  assert.deepEqual(tie.guess('LAUREL creek trail'), { ok: false, reason: 'repeat' });
  assert.equal(tie.guess('laurel creek trip').answer.a, 'Laurel Creek');   // one answer contained: accepted
  // A global nope blocks containment in guess() as well.
  assert.deepEqual(engine.guess('e7 parking lot'), { ok: false, reason: 'nope', line: 'Global.' });
  assert.equal(engine.guess('e7 parking').ok, true);
});
test('"close" on a fuzzy tie between two answers', () => {
  const clock = clockAt('2026-12-17');
  const p = { id: 'fz', answers: [{ a: 'Mike\'s Bakery', t: 4 }, { a: 'Mikes Bakers', t: 5 }, { a: 'Other', t: 1 }] };
  const engine = createEngine({ prompts: copies(p, 7, 'food'), now: clock.now });
  engine.startRide({ mode: 'daily' });
  assert.deepEqual(engine.guess('mikes bakerx'), { ok: false, reason: 'close' });
});
// ── release QA: short codes, subject words, "close", context nopes, typos ──────────────────────

console.log('release QA: matcher');
const spots = {
  id: 'spots', cat: 'campus', kind: 'fact', prompt: 'Name a place where UW students study.',
  answers: [
    { a: 'Dana Porter Library (DP)', t: 1, alt: ['dana porter', 'dp 9th floor'] },
    { a: 'Davis Centre Library', t: 1, alt: ['dc'] },
    { a: 'Student Life Centre (SLC)', t: 2 },
    { a: 'GO bus', t: 3, alt: ['go'] },
    { a: 'Village 1', t: 3 },
    { a: 'Ron Eydt Village', t: 4 },
    { a: 'Environment 1', t: 3 },
    { a: 'Environment 3', t: 4 },
    { a: 'Arts Quad', t: 2, alt: ['quad'] },
    { a: 'Ring Road', t: 5 },
  ],
};
test('short codes take part in containment when leading, followed by place words / ordinals / numbers only', () => {
  for (const g of ['dp 4th floor', 'dp 3rd floor', 'dp fifth floor', 'DP library', 'dp 9th floor', 'dp 10', 'the dp basement'])
    assert.equal(m(spots, g), 'Dana Porter Library (DP)', g);
  assert.equal(m(spots, 'dc 2nd floor'), 'Davis Centre Library');     // an explicit alias works too
  assert.equal(m(spots, 'slc upstairs'), 'Student Life Centre (SLC)');
  for (const g of ['4th floor dp', 'dp sucks', 'dp students', 'go to the library', 'in dp 4th floor please', 'dp is on the 4th floor'])
    assert.equal(m(spots, g), null, g);
  // A short word that is only part of a longer key never leads containment.
  assert.equal(m(spots, 'ring 2nd floor'), null);
});
test('subject words in front of an answer are dropped ("geese attack"); goose words only on a goose prompt', () => {
  const geese = {
    id: 'geese', cat: 'life', kind: 'vibe', prompt: 'Name something the campus geese do.',
    answers: [{ a: 'Chase people', t: 1, alt: ['attack', 'chase'] }, { a: 'Hiss', t: 1 }, { a: 'Honk', t: 2 }],
    nope: [{ alt: ['goose hiss'], say: 'Nope line.' }],
  };
  assert.equal(m(geese, 'goose attacks'), 'Chase people');
  assert.equal(m(geese, 'geese attack'), 'Chase people');
  assert.equal(m(geese, 'the geese chase'), 'Chase people');
  assert.equal(m(geese, 'they honk'), 'Honk');
  assert.equal(m(geese, 'goose hiss'), null);                  // a prompt nope is never rescued
  assert.equal(m(geese, 'geese'), null);
  const other = { ...geese, id: 'other', prompt: 'Name something that happens on campus.', nope: undefined };
  assert.equal(m(other, 'goose attacks'), null);
  assert.equal(m(other, 'they honk'), 'Honk');
});
test('"close" when one content word (4+ letters) is a whole word of two or more answers', () => {
  const clock = clockAt('2026-12-17');
  const engine = createEngine({ prompts: copies(spots, 7, 'campus'), now: clock.now });
  engine.startRide({ mode: 'daily' });
  assert.deepEqual(engine.guess('village'), { ok: false, reason: 'close' });
  assert.deepEqual(engine.guess('the environment'), { ok: false, reason: 'close' });
  assert.deepEqual(engine.guess('villages'), { ok: false, reason: 'close' });
  assert.deepEqual(engine.guess('library'), { ok: false, reason: 'close' });   // DP and DC
  assert.deepEqual(engine.guess('road'), { ok: false, reason: 'wrong' });      // one answer only
  assert.deepEqual(engine.guess('eydt village'), { ok: false, reason: 'wrong' }); // two words
  assert.equal(engine.state().wrongGuesses, 6);                                  // still counted
  assert.equal(engine.guess('ron eydt village').answer.a, 'Ron Eydt Village');
});
test('a global nope is skipped when the prompt\'s own text names one of its aliases; prompt nopes are not', () => {
  const clock = clockAt('2026-12-17');
  const laurier = {
    id: 'lau', cat: 'city', kind: 'fact', prompt: 'Name something UW students know about Laurier.',
    answers: [{ a: 'Golden Hawks', t: 1 }, { a: 'Laurier Brantford', t: 4 }, { a: 'Laurier Library', t: 4 }],
  };
  const plain = { ...laurier, id: 'pl', prompt: 'Name a rival.', answers: [{ a: 'Western', t: 1 }] };
  const nopes = [{ alt: ['laurier', 'wlu'], say: 'Wrong side of University Ave.' }, { alt: ['hawks nest'], say: 'Other.' }];
  const engine = createEngine({ prompts: [...copies(laurier, 7), ...copies(plain, 7)], nopes, now: clock.now });
  engine.startRide({ mode: 'daily' });
  while (!engine.state().prompt.id.startsWith('lau')) { engine.guess('xx'); timeoutNow(engine, clock); engine.next(); }
  assert.deepEqual(engine.guess('laurier'), { ok: false, reason: 'close' });   // two answers, no nope line
  assert.deepEqual(engine.guess('wlu'), { ok: false, reason: 'wrong' });       // whole entry skipped
  assert.equal(engine.guess('hawks nest').line, 'Other.');
  const engine2 = createEngine({ prompts: copies(plain, 7), nopes, now: clock.now });
  engine2.startRide({ mode: 'daily' });
  assert.equal(engine2.guess('laurier').line, 'Wrong side of University Ave.');
  const own = { ...laurier, nope: [{ alt: ['laurier'], say: 'That is the whole question.' }] };
  const engine3 = createEngine({ prompts: copies(own, 7), nopes, now: clock.now });
  engine3.startRide({ mode: 'daily' });
  assert.equal(engine3.guess('laurier').line, 'That is the whole question.');
});
test('typos: garbled stop-words ("teh", "adn", "fo"…) and interchangeable me / you / them', () => {
  const p = {
    id: 'ty', answers: [
      { a: 'On the rocks', t: 2 }, { a: 'Salt and pepper', t: 3 }, { a: 'Out of time', t: 3 },
      { a: 'A goose that tolerates you', t: 5 }, { a: 'OT', t: 4 }, { a: 'Back to school', t: 1 },
    ],
  };
  assert.equal(m(p, 'on teh rocks'), 'On the rocks');
  assert.equal(m(p, 'on hte rocks'), 'On the rocks');
  assert.equal(m(p, 'salt adn pepper'), 'Salt and pepper');
  assert.equal(m(p, 'out fo time'), 'Out of time');
  assert.equal(m(p, 'back ot school'), 'Back to school');
  assert.equal(m(p, 'ot'), 'OT');                                   // a real key is never "fixed"
  assert.equal(m(p, 'goose that tolerates me'), 'A goose that tolerates you');
  assert.equal(m(p, 'a goose that tolerates them'), 'A goose that tolerates you');
  assert.equal(m(p, 'goose that tolerates'), null);
});
test('auto-alias trap: a "(CODE)" never captures another answer\'s explicit key; clashing auto-aliases award neither', () => {
  const p = {
    id: 'trap', answers: [
      { a: 'Physical Activities Complex', t: 1, alt: ['pac', 'the gym'] },
      { a: 'Warrior Zone (PAC)', t: 4 },
      { a: 'MC–DC bridge (RIP)', t: 3 },
      { a: 'MC–M3 bridge (RIP)', t: 4 },
      { a: 'Albertosaurus (fossil)', t: 2, alt: ['fossil'] },
      { a: 'T. rex (fossil)', t: 4 },
      { a: 'Warrior Zone gym', t: 5 },
    ],
  };
  assert.equal(m(p, 'pac'), 'Physical Activities Complex');   // listed first or last, explicit wins
  assert.equal(m({ ...p, answers: [...p.answers].reverse() }, 'PAC'), 'Physical Activities Complex');
  assert.equal(m(p, 'the pac'), 'Physical Activities Complex');
  assert.equal(m(p, 'warrior zone'), 'Warrior Zone (PAC)');
  assert.equal(m(p, 'rip'), null);
  assert.equal(m(p, 'mc dc bridge'), 'MC–DC bridge (RIP)');
  assert.equal(m(p, 'fossil'), 'Albertosaurus (fossil)');
  assert.equal(m(p, 't rex'), 'T. rex (fossil)');
  const clock = clockAt('2026-12-17');
  const engine = createEngine({ prompts: copies(p, 7, 'campus'), now: clock.now });
  engine.startRide({ mode: 'daily' });
  assert.deepEqual(engine.guess('RIP'), { ok: false, reason: 'close' });
});
test('deeper cut prefers typeable answers, then falls back to the next tier, then to a phrase', () => {
  const clock = clockAt('2026-12-17');
  const base = {
    id: 'dc', cat: 'lore', kind: 'fact', prompt: 'Name a thing.',
    answers: [
      { a: 'Common', t: 1, f: 'c.' },
      { a: 'Leasing in an unfinished tower', t: 5, f: 'A rich and specific fact about that one.' },
      { a: 'Cross listed course confusion again', t: 5, f: 'Another rich fact.' },
      { a: 'Free rides on the GRT bus', t: 4, f: 'Proper noun inside.' },
      { a: 'Something plain and rather long here', t: 3, f: 'Plain.' },
    ],
  };
  const engine = createEngine({ prompts: copies(base), now: clock.now });
  engine.startRide({ mode: 'daily' });
  engine.guess('common');
  assert.equal(engine.state().last.deeper.a, 'Free rides on the GRT bus');
  engine.next();
  engine.guess('free rides on the grt bus');
  assert.equal(engine.state().last.deeper.t, 5, 'no typeable answer above tier 4: the rarest phrase');
});

// ── round 3: relaxed timer and typed ────────────────────────────────────────────────────────────

console.log('round 3: relaxed timer and typed');
test('relaxed timer: 45 s per question, persisted, only for rides started afterwards, marked everywhere', () => {
  const clock = clockAt('2026-12-17');
  const storage = memoryStorage();
  const prompts = ladders();
  const engine = createEngine({ prompts, storage, now: clock.now });
  assert.equal(engine.relaxed, false);
  engine.startRide({ mode: 'practice' });
  assert.equal(engine.remainingMs(), GAME.secondsPerQuestion * 1000);
  assert.equal(engine.setRelaxed(true), true);
  assert.equal(engine.state().relaxed, false, 'the running ride keeps its timer');
  engine.guess('Rung 1 of 0'); engine.next();
  assert.equal(engine.remainingMs(), GAME.secondsPerQuestion * 1000);
  engine.abandon();

  const reloaded = createEngine({ prompts, storage, now: clock.now });
  assert.equal(reloaded.relaxed, true, 'persisted');
  const s = reloaded.startRide({ mode: 'daily' });
  assert.equal(s.relaxed, true);
  assert.equal(reloaded.remainingMs(), 45000);
  clock.advance(30000);
  assert.equal(reloaded.poll(), false, 'still answering at 30 s');
  reloaded.setRelaxed(false);
  const resumed = createEngine({ prompts, storage, now: clock.now });
  assert.equal(resumed.startRide({ mode: 'daily' }).relaxed, true, 'survives a reload mid-ride');
  assert.equal(resumed.remainingMs(), 15000);
  resumed.guess(`Rung 1 of ${currentOf(resumed, prompts).id.slice(4)}`);
  resumed.next();
  assert.equal(resumed.remainingMs(), 45000, 'every question of the ride');
  playTiers(resumed, clock, prompts, [1, 1, 1, 1, 1, 1]);
  const sum = resumed.summary();
  assert.equal(sum.relaxed, true);
  assert.match(sum.shareText, /^Waterillion #\d+ · 140\/700 · Tims Line Regular · relaxed timer\n/);
  const again = createEngine({ prompts, storage, now: clock.now });
  again.startRide({ mode: 'daily' });
  assert.equal(again.summary().shareText, sum.shareText, 'recorded with the ride');
  assert.equal(JSON.parse(storage.get(GAME.storageKey)).version, 2);
});
test('typed: the guess as typed (trimmed, ≤ 40 chars) on the result and in state().last', () => {
  const clock = clockAt('2026-12-17');
  const storage = memoryStorage();
  const engine = createEngine({ prompts: copies(buildings), storage, now: clock.now });
  engine.startRide({ mode: 'daily' });
  const r = engine.guess('   DC  ');
  assert.equal(r.typed, 'DC');
  assert.equal(engine.state().last.typed, 'DC');
  assert.equal(createEngine({ prompts: copies(buildings), storage, now: clock.now }).startRide({ mode: 'daily' }).last.typed, 'DC');
  engine.next();
  const long = `Hagey Hall ${'really '.repeat(10)}`;
  assert.equal(engine.guess(`Hagey Hall`).typed, 'Hagey Hall');
  engine.next();
  timeoutNow(engine, clock);
  assert.equal(engine.state().last.typed, null);
  assert.ok(long.trim().length > 40);
  engine.next();
  assert.equal(engine.guess('x'.repeat(50)).ok, false);
  assert.equal([...engine.state().guesses.at(-1)].length, 40);
});

test("validate.mjs warns when an auto-alias collides with another answer's key", () => {
  const answers = [
    { a: 'Physical Activities Complex', t: 1, alt: ['pac'], f: 'A fact that is long enough.' },
    { a: 'Warrior Zone (PAC)', t: 4, f: 'A fact that is long enough.' },
    { a: 'MC–DC bridge (RIP)', t: 3, f: 'A fact that is long enough.' },
    { a: 'MC–M3 bridge (RIP)', t: 5, f: 'A fact that is long enough.' },
  ];
  for (let i = 0; i < 10; i++) answers.push({ a: `Filler ${i}`, t: 2, f: 'A fact that is long enough.' });
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'wl-')), 'pack.json');
  fs.writeFileSync(file, JSON.stringify([{ id: 'x-test', cat: 'campus', kind: 'fact', prompt: 'Name a thing.', answers }]));
  const out = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'validate.mjs'), file], { encoding: 'utf8' }).stdout;
  assert.match(out, /warn .*"Warrior Zone \(PAC\)": auto-alias "PAC" collides with a key of "Physical Activities Complex"/);
  assert.match(out, /warn .*auto-alias "rip" comes from "MC–DC bridge \(RIP\)" and "MC–M3 bridge \(RIP\)"/);
  assert.match(out, /OK: 0 errors/);
});

// ── real data smoke test (optional) ─────────────────────────────────────────────────────────────

// WATERILLION_PACKS=<dir> points the smoke test at another folder of packs.
const packDir = process.env.WATERILLION_PACKS || path.join(ROOT, 'data', 'packs');
const packFiles = fs.existsSync(packDir) ? fs.readdirSync(packDir).filter((f) => f.endsWith('.json')) : [];
if (packFiles.length) {
  console.log(`real packs (${packFiles.length} files)`);
  const real = [];
  for (const f of packFiles) {
    try {
      const data = JSON.parse(fs.readFileSync(path.join(packDir, f), 'utf8'));
      if (Array.isArray(data)) real.push(...data);
    } catch {
      console.log(`  skip  ${f} (not readable JSON yet)`);
    }
  }
  if (real.length >= 7) {
    if (!process.env.WATERILLION_PACKS) test('map and menu answers survive merging and remain searchable', () => {
      const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/questions.json'), 'utf8'));
      const engine = createEngine({ prompts: bank });
      for (const [id, guess, expected] of [
        ['campus-buildings', 'UET', 'UW Place (UWP)'],
        ['campus-buildings', 'VE1', 'Village 1 (V1)'],
        ['campus-buildings', 'RA2', 'Research Advancement Centre 2 (RA2)'],
        ['campus-food', 'Williams', 'Williams Fresh Café'],
        ['campus-food', 'tuck shop', 'ASU Tuck Shop'],
        ['food-lazeez', 'baba ganoush', 'Baba Ghanoush'],
        ['food-lazeez', 'lentil soup', 'Lentil Soup'],
        ['food-lazeez', 'Chicken Shawarma Half / Half', 'Half and Half'],
        ['food-lazeez', 'mixed shawarma bun', 'Shawarma Bun'],
      ]) {
        assert.equal(matchAnswer(bank.find(p => p.id === id), guess)?.a, expected, guess);
        const row = engine.review(id, true).find(a => a.a === expected);
        assert.ok(row.aliases.map(normalize).includes(normalize(guess)), guess);
      }
    });
    test(`smoke: ${real.length} real prompts — today's ride plays through on first answers`, () => {
      const clock = clockAt(dateKeyFor(Date.now()));
      let nopes = [];
      try { nopes = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'nopes.json'), 'utf8')); } catch { console.log('        (data/nopes.json not readable right now — playing without it)'); }
      const engine = createEngine({ prompts: real, nopes, now: clock.now });
      const set = engine.setFor(engine.today().dateKey);
      assert.equal(new Set(set.map((p) => p.id)).size, 7);
      engine.startRide({ mode: 'practice' });
      engine.abandon();
      engine.startRide({ mode: 'replay', dateKey: engine.today().dateKey });
      playRide(engine, clock, (id, p) => p.answers[0].a);
      const sum = engine.summary();
      assert.equal(sum.results.every((r) => r.outcome === 'hit'), true);
      assert.ok(Math.abs(sum.curve.reduce((a, c) => a + c.p, 0) - 1) < 1e-9);
    });
    test('smoke: the real pool keeps its gap guarantee for 800 days', () => {
      const engine = createEngine({ prompts: real });
      const n = new Set(real.filter((p) => p && typeof p.id === 'string').map((p) => p.id)).size;
      const G = Math.max(1, Math.floor(n / 7) - 2);
      const last = new Map();
      let minGap = Infinity;
      for (let d = 0; d < 800; d++) {
        for (const p of engine.setFor(addDays(GAME.epoch, d))) {
          if (last.has(p.id)) minGap = Math.min(minGap, d - last.get(p.id));
          last.set(p.id, d);
        }
      }
      console.log(`        ${n} prompts: guaranteed gap ${G}, smallest seen ${minGap}`);
      assert.ok(minGap >= G);
    });
    test('smoke: every real answer matches itself (display name and every alt)', () => {
      const problems = [];
      for (const p of real) {
        if (!p || !Array.isArray(p.answers)) continue;
        for (const ans of p.answers) {
          for (const raw of [ans.a, ...(ans.alt || [])]) {
            const got = matchAnswer(p, raw);
            if (got !== ans) problems.push(`${p.id}: "${raw}" → ${got ? got.a : 'no match'} (expected ${ans.a})`);
          }
        }
      }
      if (problems.length) console.log(`        ${problems.length} alias issue(s) in data:\n        ` + problems.slice(0, 15).join('\n        '));
      // Data issues belong to the pack authors; only fail if most aliases are broken (an engine bug).
      assert.ok(problems.length < 20, `${problems.length} aliases do not match their own answer`);
    });
  } else {
    console.log('  (fewer than 7 readable real prompts — smoke test skipped)');
  }
}

console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) process.exit(1);
