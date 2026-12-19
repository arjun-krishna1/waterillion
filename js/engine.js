// Waterillion — game engine.
//
// Pure logic: answer matching, the daily prompt schedule, the ride state machine, scoring,
// persistence, streaks and the modelled score curve. No DOM and no dependencies, so the same file
// runs in the browser and under Node for tests (`node tools/test-engine.mjs`).
//
//   import { createEngine } from './engine.js';
//   const engine = createEngine({ prompts, nopes, storage: localStorage, now: () => Date.now() });
//
// All constants come from config.js.

import {
  GAME, TIERS, MISS, FIELD_MODEL, RARE_TIER, CATEGORIES, stationFor, progressFor, titleFor,
} from './config.js';

const PER_RIDE = GAME.questionsPerRide;
const QUESTION_MS = GAME.secondsPerQuestion * 1000;
const RELAXED_MS = 45 * 1000;      // accessibility: the relaxed timer gives every question 45 s
const PRACTICE_HORIZON_DAYS = 10; // practice deals prompts whose next daily is ≥ 10 days away (relaxed day by day)
const DAY_MS = 86400000;
const STORE_VERSION = 2;           // v1 → v2: Lore Book, wrong-guess chips, themed practice
const MODES = ['daily', 'archive', 'replay', 'practice'];
const MAX_VIBES = 2;               // per daily / mixed practice ride
const MAX_THEMED_VIBES = 3;        // per themed practice ride
const CLASH = 0.5;                 // schedule: score factor for a prompt that shared a day last cycle with one already picked
const MAX_GUESS_CHIPS = 8;         // rejected guesses kept for the UI per question
const GUESS_CHIP_CHARS = 40;
const MAX_TRIED = 64;              // normalised rejected guesses remembered per question (repeat check)
const CATEGORY_ALIASES = { people: 'lore' };   // old category keys still found in some packs
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

// ───────────────────────────────────────────────────────────────────────────────────────────────
// Text normalisation and answer matching (SPEC §4)
// ───────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Canonical form used for every comparison: NFKD, diacritics stripped, lower-case, `&` → "and",
 * apostrophes and periods dropped, any other punctuation → space, a leading "the"/"a"/"an" dropped,
 * spaces collapsed. Letters from any script survive (only punctuation and symbols are removed).
 */
export function normalize(s) {
  return String(s ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\+\+/g, ' plus plus ')   // "C++" must not collapse into "C"
    .replace(/#/g, ' sharp ')          // "C#" likewise
    .replace(/&/g, ' and ')
    .replace(/['’‘ʼ`.]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/^(the|a|an) /, '')
    .replace(/\s+/g, ' ');
}

const STOP_WORDS = new Set(['the', 'a', 'an', 'my', 'your', 'their', 'of', 'to', 'some', 'for', 'at', 'in', 'on']);
// Generic suffix / direction words forgiven in the loose key ("mc building" = "MC",
// "king st north" = "King Street"). Only dropped after the first word, so a name that starts with
// one keeps it ("North Campus" never shrinks to "campus", "W Store" never to "store").
const GENERIC_WORDS = new Set(['street', 'st', 'avenue', 'ave', 'road', 'rd', 'drive', 'dr', 'boulevard', 'blvd',
  'building', 'bldg', 'north', 'south', 'east', 'west', 'n', 's', 'e', 'w']);
const HAS_DIGIT = /\p{N}/u;
const AMBIGUOUS = Symbol('ambiguous');

const spaceless = (n) => n.replace(/ /g, '');

/**
 * Simple plural strip for one word longer than 3 letters. Applied identically to guesses and keys,
 * so it only has to map singular and plural to the same stem, not produce a real word:
 * "-ies" → "-y", then a trailing "s" (not "ss") and then a trailing "e" are dropped.
 * That makes "houses"/"house" → "hous", "classes"/"class" → "class", "fries"/"fry" → "fry".
 */
function stem(word) {
  if (word.length <= 3) return word;
  if (word.length > 4 && word.endsWith('ies')) return word.slice(0, -3) + 'y';
  let w = word;
  if (w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  if (w.length > 3 && w.endsWith('e')) w = w.slice(0, -1);
  return w;
}

// Object pronouns are interchangeable in the loose keys ("a goose that tolerates me" = "… tolerates you");
// the possessives (my / your / their) are stop-words already.
const PRONOUN = new Map(['me', 'mine', 'you', 'yours', 'them', 'theirs'].map((w) => [w, 'you']));
// Thumb-typed stop-words, read as the word they garble ("on teh rocks"). Guesses of 2+ words only.
const STOP_TYPOS = new Map([['teh', 'the'], ['hte', 'the'], ['adn', 'and'], ['nad', 'and'], ['fo', 'of'], ['ot', 'to']]);

/** A normalised guess with its garbled stop-words fixed (re-normalised, so a leading "the" drops). */
function fixStopTypos(n) {
  const words = n.split(' ');
  if (words.length < 2 || !words.some((w) => STOP_TYPOS.has(w))) return n;
  return normalize(words.map((w) => STOP_TYPOS.get(w) ?? w).join(' '));
}

/** Content words of a normalised string: stop-words dropped, generic words dropped after the first word. */
function contentWords(n) {
  return n.split(' ').filter((w) => w && !STOP_WORDS.has(w)).filter((w, i) => i === 0 || !GENERIC_WORDS.has(w))
    .map((w) => PRONOUN.get(w) ?? w);
}

/** Rule-3 key: content words stemmed, spaces removed. '' if nothing is left. */
function looseKey(n) {
  return contentWords(n).map(stem).join('');
}

/** Rule-4 key: the stemmed content words in sorted order, so word order does not matter. */
function tokenSetKey(n) {
  return contentWords(n).map(stem).sort().join(' ');
}

/**
 * Every string an answer can be typed as, tagged by origin. Explicit keys are the display name `a`
 * and each `alt`; auto-aliases are derived from parentheses in `a` — the name without its "(CODE)"
 * parts and each code. Explicit keys always beat auto-aliases (see buildMatchIndex).
 */
function rawKeysFor(answer) {
  const keys = [{ raw: answer.a, explicit: true }];
  if (Array.isArray(answer.alt)) {
    for (const s of answer.alt) if (typeof s === 'string') keys.push({ raw: s, explicit: true });
  }
  const codes = [...answer.a.matchAll(/\(([^()]*)\)/g)].map((m) => m[1]);
  if (codes.length) {
    keys.push({ raw: answer.a.replace(/\([^()]*\)/g, ' '), explicit: false });
    for (const code of codes) keys.push({ raw: code, explicit: false });
  }
  return keys;
}

/** Optimal-string-alignment Damerau–Levenshtein distance, giving up (returning max+1) past `max`. */
function editDistance(s, t, max) {
  if (Math.abs(s.length - t.length) > max) return max + 1;
  let prev2 = null;
  let prev = Array.from({ length: t.length + 1 }, (_, j) => j);
  for (let i = 1; i <= s.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (prev2 && i > 1 && j > 1 && s[i - 1] === t[j - 2] && s[i - 2] === t[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v);
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[t.length];
}

/** Typos allowed in one key word: none up to 4 chars, 1 for 5–8, 2 for 9+. */
const fuzzyLimit = (wordLength) => (wordLength >= 9 ? 2 : wordLength >= 5 ? 1 : 0);

/**
 * Token-aware typo match: same number of content words (unstemmed), each pair equal or — for key
 * words of 5+ chars only — within fuzzyLimit edits and starting with the same letter.
 */
function fuzzyWordsMatch(guessWords, keyWords) {
  if (guessWords.length !== keyWords.length) return false;
  return keyWords.every((k, i) => {
    const g = guessWords[i];
    if (g === k) return true;
    const limit = fuzzyLimit(k.length);
    return limit > 0 && g.length >= 5 && g[0] === k[0] && editDistance(g, k, limit) <= limit;
  });
}

// Containment rule (last resort): "answer + filler" guesses such as "e7 4th floor".
const CONTAIN_MAX_EXTRA = 3;
const ORDINAL = /^\d+(st|nd|rd|th)?$/;   // "4th", "9", allowed as filler after any key
const ORDINAL_WORDS = new Set(['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth',
  'tenth', 'eleventh', 'twelfth']);
const isOrdinal = (w) => ORDINAL.test(w) || ORDINAL_WORDS.has(w);
// A short code ("dp", "dc", "slc") may lead a guess only when the rest is one of these place words,
// an ordinal or a number: "dp 4th floor", "dc library", "slc upstairs".
const PLACE_FILLER = new Set(['floor', 'floors', 'level', 'basement', 'building', 'library', 'lounge', 'room', 'atrium',
  'wing', 'side', 'entrance', 'upstairs', 'downstairs']);
// Subject words a player may put in front of an answer ("geese attack", "they hiss", "students cram").
// "goose" / "geese" only count on a prompt whose own text is about geese.
const SUBJECT_WORDS = ['they', 'students', 'people', 'you', 'i', 'we', 'the'];
const GOOSE_WORDS = ['goose', 'geese'];
// Filler that flips the meaning: "not the pac", "fake geese", "anything except DC" never match.
const NEGATORS = new Set(['not', 'no', 'never', 'isnt', 'without', 'except', 'fake', 'anti']);
// A one-word key (no digit) is much easier to stumble into ("stock crash" holds "crash"), so it only
// matches when every extra word is harmless filler like this, or an ordinal / number ("4th").
const FILLER = new Set(['floor', 'floors', 'level', 'room', 'rooms', 'area', 'place', 'spot', 'building', 'hall',
  'people', 'person', 'students', 'student', 'kids', 'guy', 'guys', 'thing', 'things', 'stuff', 'event', 'events',
  'lol', 'haha', 'again', 'too', 'also', 'obviously', 'probably', 'maybe', 'definitely', 'always', 'honestly']);

/**
 * May this key be found inside a longer guess? Two or more content words, or one word of 5+
 * letters, or one word with a digit ("e7", "cs135") — never a bare short word like "dc" or "mc".
 */
function containable(words) {
  if (words.length >= 2) return true;
  if (words.length !== 1) return false;
  return HAS_DIGIT.test(words[0]) || words[0].replace(/\P{L}/gu, '').length >= 5;
}

/**
 * Words compared by the containment rule: stop-words dropped, but generic words ("road", "north")
 * kept — dropping them only after the first word would make the two sides disagree on order.
 */
const containWords = (n) => n.split(' ').filter((w) => w && !STOP_WORDS.has(w));

/** Index of the first contiguous run of `needle` inside `hay`, or -1. */
function runIndex(hay, needle) {
  outer: for (let i = 0; i + needle.length <= hay.length; i++) {
    for (let j = 0; j < needle.length; j++) if (hay[i + j] !== needle[j]) continue outer;
    return i;
  }
  return -1;
}

/**
 * Builds the lookup tables for one prompt.
 *  - Explicit keys (`a`, `alt`) are indexed first. At the exact level they are first-come (aliases
 *    are meant to be unique per prompt); a derived key (spaceless / loose / token-set) that two
 *    different answers share is marked ambiguous so neither is awarded at that level.
 *  - Auto-aliases (parenthetical codes, the name without them) are indexed second and never
 *    override a key some explicit key already produced, at any level; an auto-alias two different
 *    answers produce is ambiguous ("Warrior Zone (PAC)" can't steal another answer's "pac").
 */
function buildMatchIndex(prompt) {
  const levels = { exact: new Map(), bySpaceless: new Map(), byLoose: new Map(), byTokenSet: new Map() };
  const keyOf = { exact: (n) => n, bySpaceless: spaceless, byLoose: looseKey, byTokenSet: tokenSetKey };
  const explicitKeys = { exact: new Set(), bySpaceless: new Set(), byLoose: new Set(), byTokenSet: new Set() };
  const fuzzy = []; // { words, answer, explicit } — digit-free keys only
  const contain = []; // { words (stemmed), raw (unstemmed), answer, explicit }
  const seen = new Set();
  const answers = prompt.answers.filter((x) => x && typeof x.a === 'string');
  const positions = new Map(answers.map((a, i) => [a, i]));
  const keyed = answers.flatMap((answer) => rawKeysFor(answer).map((k) => ({ ...k, answer, n: normalize(k.raw) })))
    .filter((k) => k.n);
  // `${answer index}|${code}` for each answer's own parenthetical codes.
  const codes = new Set(answers.flatMap((answer, i) => [...answer.a.matchAll(/\(([^()]*)\)/g)]
    .map((m) => `${i}|${normalize(m[1])}`)));

  for (const pass of [true, false]) {
    for (const { n, answer, explicit } of keyed) {
      if (explicit !== pass) continue;
      for (const level of Object.keys(levels)) {
        const key = keyOf[level](n);
        if (!key) continue;
        const map = levels[level];
        const had = map.get(key);
        if (explicit) {
          explicitKeys[level].add(key);
          if (level === 'exact') { if (had === undefined) map.set(key, answer); }
          else map.set(key, had === undefined || had === answer ? answer : AMBIGUOUS);
        } else if (!explicitKeys[level].has(key)) {
          map.set(key, had === undefined || had === answer ? answer : AMBIGUOUS);
        }
      }
      const words = contentWords(n);
      const id = `${words.join(' ')}|${positions.get(answer)}|${explicit}`;
      if (!words.length || seen.has(id)) continue;
      seen.add(id);
      if (!HAS_DIGIT.test(n)) fuzzy.push({ words, answer, explicit });
      const raw = containWords(n);
      if (containable(raw)) contain.push({ words: raw.map(stem), raw, answer, explicit });
      // A short code ("dp", "dc"): the answer's own "(CODE)" or an explicit key only, first word only.
      else if (raw.length === 1 && raw[0].length <= 3 && (explicit || codes.has(`${positions.get(answer)}|${n}`))) {
        contain.push({ words: raw.map(stem), raw, answer, explicit, short: true });
      }
    }
  }
  // "Close": a content word of 4+ letters that is a whole word in the keys of two or more answers.
  const shared = new Map();   // stemmed word → Set(answers)
  for (const { n, answer } of keyed) {
    for (const w of contentWords(n)) {
      if (w.replace(/\P{L}/gu, '').length < 4) continue;
      const k = stem(w);
      if (!shared.has(k)) shared.set(k, new Set());
      shared.get(k).add(answer);
    }
  }
  const promptWords = new Set(normalize(prompt.prompt).split(' '));
  const subjects = new Set([...SUBJECT_WORDS, ...(GOOSE_WORDS.some((w) => promptWords.has(w)) ? GOOSE_WORDS : [])]);
  return { ...levels, fuzzy, contain, shared, subjects };
}

const indexCache = new WeakMap();
function matchIndexFor(prompt) {
  let index = indexCache.get(prompt);
  if (!index) {
    index = buildMatchIndex(prompt);
    indexCache.set(prompt, index);
  }
  return index;
}

/**
 * Picks the single answer among `hits` ([{answer, explicit}]): explicit keys beat auto-aliases;
 * two different answers left → AMBIGUOUS; none → null.
 */
function settle(hits) {
  if (!hits.length) return null;
  const pool = hits.some((h) => h.explicit) ? hits.filter((h) => h.explicit) : hits;
  const answers = new Set(pool.map((h) => h.answer));
  return answers.size === 1 ? pool[0].answer : AMBIGUOUS;
}

/**
 * Containment: the guess holds one answer key's loose tokens as a contiguous run plus 1–3 filler
 * tokens ("free food events", "king warrior guy"). Only containable keys take part; the longest
 * contained key wins and must belong to exactly one answer; negating filler never matches.
 */
function containMatch(index, n) {
  const words = containWords(n);
  const tokens = words.map(stem);
  if (tokens.length < 2) return null;
  const all = n.split(' ');
  let best = [];
  let bestLength = 0;
  for (const key of index.contain) {
    const extra = tokens.length - key.words.length;
    if (extra < 1 || extra > CONTAIN_MAX_EXTRA || key.words.length < bestLength) continue;
    const at = runIndex(tokens, key.words);
    if (at < 0) continue;
    // Negating filler: a negator in the guess that the key itself does not contain.
    if (all.some((w) => NEGATORS.has(w) && !key.raw.includes(w))) continue;
    if (key.short) {
      // The code must be the guess's very first word, and every later word a place word or ordinal.
      if (at !== 0 || all[0] !== key.raw[0] && stem(all[0]) !== key.words[0]) continue;
      if (!all.slice(1).every((w) => PLACE_FILLER.has(w) || isOrdinal(w))) continue;
    } else if (key.words.length === 1 && !HAS_DIGIT.test(key.words[0])) {
      const extras = [...words.slice(0, at), ...words.slice(at + 1)];
      if (!extras.every((w) => FILLER.has(w) || ORDINAL.test(w))) continue;
    }
    if (key.words.length > bestLength) { best = []; bestLength = key.words.length; }
    best.push(key);
  }
  return settle(best);
}

/**
 * Full matcher. Returns { answer, rule } for an accepted guess, or { answer:null, close } where
 * `close` is true when the guess failed only because it named two or more answers equally well.
 * Rules in priority order: exact → spaceless → stop-words/plurals/generic words → any word order
 * → token-aware fuzzy (digit-free guesses only, unique candidate only) → containment (skipped
 * when `isNope(n)` says the guess is a nope).
 */
function matchDetail(prompt, text, isNope = null) {
  const miss = { answer: null, close: false };
  if (!prompt || !Array.isArray(prompt.answers)) return miss;
  const typed = normalize(text);
  if (!typed) return miss;
  const index = matchIndexFor(prompt);
  let close = false;
  const check = (value, rule) => {
    if (value === AMBIGUOUS) { close = true; return null; }
    return value ? { answer: value, rule } : null;
  };

  const typedHit = index.exact.get(typed);
  if (typedHit && typedHit !== AMBIGUOUS) return { answer: typedHit, rule: 'exact' };
  // A real catalogue code can be one character off another. Allow formatting, never
  // guess the intended code or accept a valid code embedded in an unrelated answer.
  if (prompt.match === 'code') return check(index.bySpaceless.get(spaceless(typed)), 'spaceless') || miss;
  if (typed.length < 2) return miss;   // one character only ever counts as an exact key ("C", "R")
  const n = fixStopTypos(typed);
  const exactHit = n === typed ? typedHit : index.exact.get(n);
  if (exactHit && exactHit !== AMBIGUOUS) return { answer: exactHit, rule: 'exact' };
  if (exactHit === AMBIGUOUS) close = true;
  /** Exact, spaceless, loose and word-order levels for normalised string `s`. */
  const plain = (s) => {
    const l = looseKey(s);
    const set = tokenSetKey(s);
    return check(index.bySpaceless.get(spaceless(s)), 'spaceless')
      || (l ? check(index.byLoose.get(l), 'loose') : null)
      || (set ? check(index.byTokenSet.get(set), 'tokens') : null);
  };
  const found = plain(n);
  if (found) return found;
  const nope = !!(isNope && isNope(n));

  // Subject words in front of an answer: "goose attacks", "geese attack", "they hiss".
  if (!nope) {
    let words = n.split(' ');
    while (words.length > 1 && index.subjects.has(words[0])) {
      words = words.slice(1);
      const rest = words.join(' ');
      const hit = index.exact.get(rest);
      if (hit && hit !== AMBIGUOUS) return { answer: hit, rule: 'subject' };
      if (hit === AMBIGUOUS) close = true;
      const restHit = plain(rest);
      if (restHit) return { ...restHit, rule: 'subject' };
    }
  }

  if (!HAS_DIGIT.test(n)) {
    const words = contentWords(n);
    const fuzzyHit = check(settle(index.fuzzy.filter((key) => fuzzyWordsMatch(words, key.words))), 'fuzzy');
    if (fuzzyHit) return fuzzyHit;
  }

  if (!nope) {
    const containHit = check(containMatch(index, n), 'contain');
    if (containHit) return containHit;
  }

  // One content word of 4+ letters shared by the names of two or more answers: "which one?"
  const single = contentWords(n);
  if (!close && single.length === 1 && single[0].replace(/\P{L}/gu, '').length >= 4) {
    const owners = index.shared.get(stem(single[0]));
    if (owners && owners.size >= 2) close = true;
  }
  return { answer: null, close };
}

/**
 * Returns the answer object of `prompt` that `text` names, or null (see matchDetail for the
 * rules). The prompt's own nopes are honoured: a guess that is a nope never matches by containment.
 */
export function matchAnswer(prompt, text) {
  const nopes = prompt ? promptNopeIndex(prompt) : null;
  return matchDetail(prompt, text, nopes ? (n) => matchNope(nopes, n) !== null : null).answer;
}

/**
 * Could a player plausibly have typed this display name? Yes for names of at most 3 words, and for
 * longer ones that carry a code or proper noun: a "(CODE)", a digit, an all-caps token, or a
 * capitalised word after the first ("Leasing in an unfinished tower" → no; "Free rides on the GRT"
 * → yes).
 */
export function typeable(name) {
  const words = String(name).replace(/\([^()]*\)/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length <= 3) return true;
  if (/\([^()]+\)/.test(name) || /\p{N}/u.test(name)) return true;
  return words.some((w, i) => /^\p{Lu}{2,}/u.test(w) || (i > 0 && /^\p{Lu}/u.test(w)));
}

// ───────────────────────────────────────────────────────────────────────────────────────────────
// Nopes: witty replies to specific wrong guesses (a prompt's own `nope`, then the global list)
// ───────────────────────────────────────────────────────────────────────────────────────────────

/** Keeps well-formed `{alt:[string], say:string}` entries only. */
function cleanNopes(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((x) => isObject(x) && typeof x.say === 'string' && x.say.trim() && Array.isArray(x.alt))
    .map((x) => ({ alt: x.alt.filter((s) => typeof s === 'string' && normalize(s)), say: x.say.trim() }))
    .filter((x) => x.alt.length);
}

/**
 * Lookup tables for a nope list: exact, spaceless and stop-word/plural keys → line. Deliberately
 * no fuzzy level: a near miss of a joke alias should read as a plain wrong guess. First entry wins.
 */
function buildNopeIndex(list) {
  const index = { exact: new Map(), bySpaceless: new Map(), byLoose: new Map() };
  const add = (map, key, say) => { if (key && !map.has(key)) map.set(key, say); };
  for (const { alt, say } of cleanNopes(list)) {
    for (const raw of alt) {
      const n = normalize(raw);
      add(index.exact, n, say);
      add(index.bySpaceless, spaceless(n), say);
      add(index.byLoose, looseKey(n), say);
    }
  }
  return index;
}

/** The line of the nope entry that normalised guess `n` names, or null. */
function matchNope(index, n) {
  if (!index || !n) return null;
  return index.exact.get(n) ?? index.bySpaceless.get(spaceless(n)) ?? (looseKey(n) ? index.byLoose.get(looseKey(n)) : undefined) ?? null;
}

/**
 * The global nope index for one prompt: entries with an alias that the prompt's own text names
 * (as whole words) are left out, so "laurier" on a question about Laurier is a plain wrong guess.
 */
function contextNopeIndex(list, full, prompt, cache) {
  const text = ` ${normalize(prompt && prompt.prompt)} `;
  if (text === '  ') return full;
  let index = cache.get(prompt);
  if (!index) {
    const kept = list.filter((x) => !x.alt.some((s) => text.includes(` ${normalize(s)} `)));
    index = kept.length === list.length ? full : buildNopeIndex(kept);
    cache.set(prompt, index);
  }
  return index;
}

const nopeIndexCache = new WeakMap();
function promptNopeIndex(prompt) {
  if (!Array.isArray(prompt.nope)) return null;
  let index = nopeIndexCache.get(prompt);
  if (!index) {
    index = buildNopeIndex(prompt.nope);
    nopeIndexCache.set(prompt, index);
  }
  return index;
}

// ───────────────────────────────────────────────────────────────────────────────────────────────
// Dates (America/Toronto)
// ───────────────────────────────────────────────────────────────────────────────────────────────

const zonedFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: GAME.timeZone,
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

function zonedParts(ms) {
  const parts = {};
  for (const { type, value } of zonedFormatter.formatToParts(new Date(ms))) parts[type] = value;
  return {
    y: Number(parts.year), mo: Number(parts.month), d: Number(parts.day),
    h: Number(parts.hour) % 24, mi: Number(parts.minute), s: Number(parts.second),
  };
}

const pad = (v, width = 2) => String(v).padStart(width, '0');

/** `YYYY-MM-DD` of the instant `ms` in Waterloo. */
export function dateKeyFor(ms) {
  const p = zonedParts(ms);
  return `${pad(p.y, 4)}-${pad(p.mo)}-${pad(p.d)}`;
}

function isDateKey(key) {
  if (typeof key !== 'string' || !DATE_KEY_RE.test(key)) return false;
  return keyFromDayNumber(dayNumber(key)) === key;
}

/** Days since 1970-01-01 for a date key (calendar arithmetic only, no time zone involved). */
function dayNumber(key) {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
}

function keyFromDayNumber(n) {
  const dt = new Date(n * DAY_MS);
  return `${pad(dt.getUTCFullYear(), 4)}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

const addDays = (key, n) => keyFromDayNumber(dayNumber(key) + n);
const EPOCH_DAY = dayNumber(GAME.epoch);

/** Ride number of a date: 1 on GAME.epoch. */
export function rideNoFor(dateKey) {
  return dayNumber(dateKey) - EPOCH_DAY + 1;
}

/** The instant of the next midnight in Waterloo after `ms` (DST-safe). */
function nextMidnight(ms) {
  const offsetAt = (t) => {
    const p = zonedParts(t);
    return Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s) - Math.floor(t / 1000) * 1000;
  };
  const p = zonedParts(ms);
  const wallMidnight = Date.UTC(p.y, p.mo - 1, p.d + 1);
  const first = wallMidnight - offsetAt(ms);
  return wallMidnight - offsetAt(first);
}

// ───────────────────────────────────────────────────────────────────────────────────────────────
// Seeded randomness
// ───────────────────────────────────────────────────────────────────────────────────────────────

/** 32-bit FNV-1a with a final avalanche, so similar strings give unrelated seeds. */
function hashString(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Category → prompts, categories in sorted order so the result never depends on input order. */
function groupByCategory(prompts) {
  const groups = new Map();
  for (const p of prompts) {
    if (!groups.has(p.cat)) groups.set(p.cat, []);
    groups.get(p.cat).push(p);
  }
  return new Map([...groups].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

const isVibe = (p) => p.kind === 'vibe';
const countVibes = (list) => list.reduce((n, p) => n + (isVibe(p) ? 1 : 0), 0);

/**
 * Orders one ride's prompts: never opens with a vibe prompt when a fact prompt exists, and avoids
 * the same category (or two vibes) back to back where possible.
 */
function orderRide(prompts, rng) {
  const rest = shuffle([...prompts], rng);
  const out = [];
  while (rest.length) {
    const prev = out[out.length - 1];
    const openerOk = (p) => out.length > 0 || !isVibe(p);
    let i = rest.findIndex((p) => openerOk(p) && (!prev || (p.cat !== prev.cat && !(isVibe(p) && isVibe(prev)))));
    if (i < 0) i = rest.findIndex(openerOk);
    if (i < 0) i = 0;
    out.push(rest.splice(i, 1)[0]);
  }
  return out;
}

// ───────────────────────────────────────────────────────────────────────────────────────────────
// Daily schedule (SPEC §5)
// ───────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Deterministic daily schedule over a pool sorted by id (same for every player, from the date alone).
 *
 * Days are grouped into cycles of L = floor(N/7) days; no prompt repeats inside a cycle, and the
 * N − 7L prompts not dealt sit the cycle out. Each cycle (seeded from its number) keeps one
 * shuffled queue per category and fills its days in order, one prompt at a time, like dealing
 * cards: the category with the most prompts left per copy already in today's ride goes next (so
 * every day mixes categories), at most two vibe prompts a day, and prompts that shared a day in the
 * previous cycle are kept apart where possible (so no day re-runs one from two weeks ago).
 *
 * Gap guarantee: any prompt's reappearances are at least G = max(1, L − 2) days apart, for every
 * date, so consecutive days never share a prompt (once N ≥ 14). A prompt seen on day i of the
 * previous cycle may only be placed on day j ≥ i + G − L of this one (its "minCol"). Whatever was
 * picked before, day c always has ≥ 7 eligible prompts: 7c are placed and at most 7·(G − 1 − c)
 * are still locked out (those seen after day c + L − G), leaving ≥ N − 7(G − 1) ≥ 7. A last pass caps
 * vibes at two per day using only swaps that keep every prompt within its allowed days.
 *
 * Cycle 0 (from GAME.epoch) is dealt freely; later cycles are chained forwards from it and earlier
 * ones backwards (mirrored, so the same rule holds across every boundary). Cycles are memoised.
 *
 * NOTE: the schedule depends on the whole pool. Appending prompts (the pool grows over time)
 * changes L and every cycle's shuffle, so it reshuffles future days (and the archive of past
 * days; recorded rides keep their own prompt list in history, so scores are unaffected).
 */
function createScheduler(pool) {
  const daysPerCycle = Math.max(1, Math.floor(pool.length / PER_RIDE));
  const L = daysPerCycle;
  // G = max(1, L − 2) is the documented guarantee; with L ≥ 2 at least 2 is always possible, which
  // keeps consecutive days disjoint for small pools too.
  const minGap = L >= 2 ? Math.max(2, L - 2) : 1;
  const benchSize = pool.length - L * PER_RIDE;
  const groups = groupByCategory(pool);
  const cycles = new Map();   // cycle → days in calendar order
  const daySets = new Map();

  /**
   * First day (in processing order) a prompt may take this cycle, given `prevPos` (its day in the
   * neighbouring cycle already laid out, also in processing order). With L = 1 no hard rule is
   * possible; prompts from the previous day are then only used when the bench runs dry.
   */
  const minColFor = (prevPos) => (p) => {
    if (!prevPos || !prevPos.has(p)) return 0;
    return L === 1 ? 1 : prevPos.get(p) + minGap - L;
  };

  function dealCycle(cycle, prevPos) {
    const rng = mulberry32(hashString(`${GAME.name}|cycle|${cycle}`));
    const minCol = minColFor(prevPos);
    // One shuffled queue per category, the categories themselves in a shuffled order (ties).
    const queues = shuffle([...groups.values()].map((list) => shuffle([...list], rng)), rng);
    const placed = new Set();
    const days = [];
    for (let c = 0; c < L; c++) {
      const day = [];
      const take = (p) => { day.push(p); placed.add(p); };
      const eligible = (p) => !placed.has(p) && minCol(p) <= c;
      while (day.length < PER_RIDE) {
        // Like dealing cards: the category with the most prompts still to deal per copy already
        // in today's ride goes next, so categories spread evenly over the cycle and within a day.
        // Prompts that shared a day in the previous cycle are kept apart where possible, so a
        // day never feels like a re-run of one two weeks ago.
        const vibeFull = countVibes(day) >= MAX_VIBES;
        // Vibes still to deal must fit in the later days (two each) and the bench: if they would
        // not, today takes vibes first.
        const vibesLeft = queues.flat().filter((p) => isVibe(p) && !placed.has(p)).length;
        const vibeFirst = !vibeFull && vibesLeft > MAX_VIBES * (L - c - 1) + benchSize;
        const clashes = (p) => prevPos && prevPos.has(p) && day.some((q) => prevPos.get(q) === prevPos.get(p));
        let pick = null;
        let bestScore = -1;
        for (const queue of queues) {
          const ok = (p) => eligible(p) && !(vibeFull && isVibe(p)) && (!vibeFirst || isVibe(p));
          const first = queue.find((p) => ok(p) && !clashes(p)) || queue.find(ok);
          if (!first) continue;
          const left = queue.filter((p) => !placed.has(p)).length;
          const score = left / (1 + day.filter((q) => q.cat === first.cat).length) * (clashes(first) ? CLASH : 1);
          if (score > bestScore) { bestScore = score; pick = first; }
        }
        // No eligible fact left: allow a third vibe (capVibes may still fix it), then — only
        // possible when L = 1 — a prompt from the previous day, least recent first.
        pick = pick || queues.flat().find((p) => eligible(p) && !(vibeFull && isVibe(p)))
          || queues.flat().find(eligible)
          || queues.flat().filter((p) => !placed.has(p)).sort((a, b) => minCol(a) - minCol(b))[0];
        take(pick);
      }
      days.push(day);
    }
    const bench = queues.flat().filter((p) => !placed.has(p));
    capVibes(days, bench, minCol);
    return days;
  }

  // Best swap partner for `item` (currently in days[fromDay]) among the bench and the other days.
  function bestPartner(days, bench, fromDay, item, accept) {
    let best = null;
    const consider = (list, dayIndex) => list.forEach((q, i) => {
      if (!accept(q, dayIndex)) return;
      const rank = (q.cat === item.cat ? 2 : 0) + (q.kind === item.kind ? 1 : 0);
      if (!best || rank > best.rank) best = { list, i, rank };
    });
    consider(bench, -1);
    days.forEach((day, k) => { if (k !== fromDay) consider(day, k); });
    return best;
  }

  /** At most MAX_VIBES vibe prompts per day, via swaps that respect every prompt's allowed days. */
  function capVibes(days, bench, minCol) {
    days.forEach((day, x) => {
      let progress = true;
      while (progress && countVibes(day) > MAX_VIBES) {
        progress = false;
        for (let pos = 0; pos < day.length && !progress; pos++) {
          const v = day[pos];
          if (!isVibe(v)) continue;
          const partner = bestPartner(days, bench, x, { cat: v.cat, kind: 'fact' }, (q, y) =>
            !isVibe(q)
            && minCol(q) <= x
            && (y < 0 || (countVibes(days[y]) < MAX_VIBES && minCol(v) <= y)));
          if (partner) {
            day[pos] = partner.list[partner.i];
            partner.list[partner.i] = v;
            progress = true;
          }
        }
      }
    });
  }

  /** Day positions of a laid-out cycle, mirrored when chaining backwards. */
  function positions(days, mirrored) {
    const map = new Map();
    days.forEach((day, c) => day.forEach((p) => map.set(p, mirrored ? L - 1 - c : c)));
    return map;
  }

  function cycleDays(cycle) {
    if (cycles.has(cycle)) return cycles.get(cycle);
    if (!cycles.has(0)) cycles.set(0, dealCycle(0, null));
    const step = cycle > 0 ? 1 : -1;
    let k = 0;
    while (cycles.has(k + step) && k !== cycle) k += step;
    for (; k !== cycle; k += step) {
      const next = k + step;
      if (step > 0) {
        cycles.set(next, dealCycle(next, positions(cycles.get(k), false)));
      } else {
        // Backwards: lay the earlier cycle out from its last day, against the later one mirrored.
        cycles.set(next, dealCycle(next, positions(cycles.get(k), true)).reverse());
      }
    }
    return cycles.get(cycle);
  }

  /** The 7 prompts for a date, in play order. */
  return function setFor(dateKey) {
    if (!daySets.has(dateKey)) {
      const d = dayNumber(dateKey) - EPOCH_DAY;
      const cycle = Math.floor(d / L);
      const day = cycleDays(cycle)[d - cycle * L];
      daySets.set(dateKey, orderRide(day, mulberry32(hashString(`${GAME.name}|order|${dateKey}`))));
    }
    return [...daySets.get(dateKey)];
  };
}

/** A random, category-mixed practice set (at most two vibe prompts when the pool allows). */
function practiceSet(pool, rng) {
  const queues = [...groupByCategory(pool).values()].map((list) => shuffle([...list], rng));
  shuffle(queues, rng);
  const picks = [];
  const aside = [];
  while (picks.length < PER_RIDE && queues.some((q) => q.length)) {
    for (const queue of queues) {
      const p = queue.shift();
      if (!p) continue;
      if (isVibe(p) && countVibes(picks) >= MAX_VIBES) aside.push(p);
      else picks.push(p);
      if (picks.length === PER_RIDE) break;
    }
  }
  while (picks.length < PER_RIDE) picks.push(aside.shift());
  return orderRide(picks, rng);
}

/**
 * A themed practice set: 7 distinct prompts from category `theme`, at most three of them vibe
 * prompts. A category too small for that is topped up from the other categories (facts first),
 * and only as a last resort with extra vibe prompts.
 */
function themedSet(pool, theme, rng) {
  const own = shuffle(pool.filter((p) => p.cat === theme), rng);
  const others = shuffle(pool.filter((p) => p.cat !== theme), rng);
  const picks = [];
  const take = (list, allowVibe) => {
    for (const p of list) {
      if (picks.length === PER_RIDE) return;
      if (picks.includes(p) || (isVibe(p) && !allowVibe(p))) continue;
      picks.push(p);
    }
  };
  const underCap = () => countVibes(picks) < MAX_THEMED_VIBES;
  take(own, underCap);
  take(others, () => false);
  take(others, underCap);
  take([...own, ...others], () => true);
  return orderRide(picks, rng);
}

// ───────────────────────────────────────────────────────────────────────────────────────────────
// Scoring and the modelled field
// ───────────────────────────────────────────────────────────────────────────────────────────────

const pointsFor = (tier) => (TIERS[tier] ? TIERS[tier].points : 0);

/**
 * One question's outcome distribution for one modelled rider type: its profile restricted to the
 * tiers that exist in this prompt (hit mass re-normalised, miss probability kept). Map points → p.
 */
function questionDistribution(prompt, profile) {
  const tiers = new Set((prompt ? prompt.answers : []).map((x) => x.t).filter((t) => TIERS[t]));
  if (!tiers.size) for (let t = 1; t < TIERS.length; t++) tiers.add(t);
  const total = [...tiers].reduce((sum, t) => sum + (profile[t] || 0), 0);
  const dist = new Map([[0, profile.miss]]);
  for (const t of tiers) {
    const p = total > 0 ? (1 - profile.miss) * (profile[t] || 0) / total : (1 - profile.miss) / tiers.size;
    dist.set(pointsFor(t), (dist.get(pointsFor(t)) || 0) + p);
  }
  return dist;
}

/**
 * Exact PMF of the modelled total score for a ride: for each rider type in FIELD_MODEL, the
 * convolution of its per-question outcomes; the types are then mixed by weight.
 */
function scoreCurve(prompts) {
  const mixed = new Float64Array(GAME.maxScore + 1);
  const weightSum = FIELD_MODEL.reduce((sum, profile) => sum + profile.weight, 0) || 1;
  for (const profile of FIELD_MODEL) {
    let pmf = new Float64Array(GAME.maxScore + 1);
    pmf[0] = 1;
    for (const prompt of prompts) {
      const next = new Float64Array(GAME.maxScore + 1);
      const dist = questionDistribution(prompt, profile);
      pmf.forEach((p, score) => {
        if (!p) return;
        for (const [points, q] of dist) if (q > 0 && score + points <= GAME.maxScore) next[score + points] += p * q;
      });
      pmf = next;
    }
    pmf.forEach((p, score) => { mixed[score] += (profile.weight / weightSum) * p; });
  }
  const curve = [];
  mixed.forEach((p, score) => { if (p > 0) curve.push({ score, p }); });
  return curve;
}

function percentileOf(curve, score) {
  let below = 0;
  let equal = 0;
  for (const point of curve) {
    if (point.score < score) below += point.p;
    else if (point.score === score) equal += point.p;
  }
  // Clamped to 1–99: it is an estimate from a modelled field, never "you beat 100%".
  return Math.max(1, Math.min(99, Math.round(100 * (below + 0.5 * equal))));
}

// ───────────────────────────────────────────────────────────────────────────────────────────────
// Persistence
// ───────────────────────────────────────────────────────────────────────────────────────────────

const freshStore = () => ({
  version: STORE_VERSION, history: {}, stats: { practiceRides: 0 }, rides: {}, lore: {},
  settings: { relaxed: false },   // added within v2: older v2 blobs simply lack it
});
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Lore Book key of an answer: stable across re-ordering of a prompt's answers. */
const loreKey = (promptId, answerName) => `${promptId}|${normalize(answerName)}`;

function isResult(r, knownIds) {
  return isObject(r) && knownIds.has(r.promptId)
    && (r.outcome === 'hit' || r.outcome === 'timeout')
    && Number.isInteger(r.tier) && r.tier >= 0 && r.tier < TIERS.length
    && Number.isFinite(r.points);
}

/**
 * Parses the stored blob; anything unreadable or malformed is discarded piece by piece.
 * Version 1 (round 1) is migrated: history, stats and in-progress rides are kept, the Lore Book
 * starts empty, and rides gain the v2 fields (see upgradeRide). Any other version starts fresh.
 */
function parseStore(text, byId, loreKeys) {
  const store = freshStore();
  let data;
  try { data = JSON.parse(text); } catch { return store; }
  if (!isObject(data) || (data.version !== 1 && data.version !== STORE_VERSION)) return store;
  const knownIds = new Set(byId.keys());

  if (isObject(data.history)) {
    for (const [key, rec] of Object.entries(data.history)) {
      if (!isDateKey(key) || !isObject(rec) || !Number.isFinite(rec.score)) continue;
      if (rec.mode !== 'daily' && rec.mode !== 'archive') continue;
      store.history[key] = {
        mode: rec.mode,
        score: rec.score,
        tiers: Array.isArray(rec.tiers) ? rec.tiers.filter(Number.isInteger) : [],
        at: Number.isFinite(rec.at) ? rec.at : 0,
        newBest: rec.newBest === true,
        newFinds: Number.isInteger(rec.newFinds) && rec.newFinds > 0 ? rec.newFinds : 0,
        relaxed: rec.relaxed === true,
        // Results only survive if they still describe prompts in the pool.
        results: Array.isArray(rec.results) && rec.results.every((r) => isResult(r, knownIds)) ? rec.results : [],
      };
    }
  }
  if (isObject(data.stats) && Number.isInteger(data.stats.practiceRides) && data.stats.practiceRides >= 0) {
    store.stats.practiceRides = data.stats.practiceRides;
  }
  if (isObject(data.settings)) store.settings.relaxed = data.settings.relaxed === true;
  if (isObject(data.rides)) {
    for (const [key, raw] of Object.entries(data.rides)) {
      const ride = upgradeRide(raw);
      if (ride && isValidRide(ride, knownIds) && rideKey(ride) === key) store.rides[key] = ride;
    }
  }
  // Lore Book finds: silently dropped once their prompt or answer has left the data.
  if (isObject(data.lore)) {
    for (const [key, at] of Object.entries(data.lore)) {
      if (loreKeys.has(key)) store.lore[key] = Number.isFinite(at) ? at : 0;
    }
  }
  // v1 had no Lore Book: seed it from the rare answers in recorded and in-progress rides.
  if (data.version === 1) {
    const seed = (results, at) => {
      for (const r of results) {
        const key = r.outcome === 'hit' && r.tier >= RARE_TIER && typeof r.answer === 'string' ? loreKey(r.promptId, r.answer) : null;
        if (key && loreKeys.has(key) && !Object.hasOwn(store.lore, key)) store.lore[key] = at;
      }
    };
    for (const rec of Object.values(store.history)) seed(rec.results, rec.at);
    for (const ride of Object.values(store.rides)) seed(ride.results, 0);
  }
  return store;
}

/** A category key after the old-key migration ('people' → 'lore'). */
const categoryKey = (cat) => (Object.hasOwn(CATEGORY_ALIASES, cat) ? CATEGORY_ALIASES[cat] : cat);

/** A valid practice theme (category key) or null. */
const themeKeyOf = (theme) => {
  const key = typeof theme === 'string' ? categoryKey(theme) : null;
  return key && Object.hasOwn(CATEGORIES, key) ? key : null;
};

const rideKey = (ride) => (ride.mode === 'practice' ? 'practice' : `${ride.mode}|${ride.dateKey}`);

/** Fills the fields added in v2 (absent from v1 rides) and drops malformed ones. null if not a ride. */
function upgradeRide(raw) {
  if (!isObject(raw)) return null;
  const strings = (v, max) => (Array.isArray(v) ? v.filter((s) => typeof s === 'string').slice(-max) : []);
  return {
    ...raw,
    theme: raw.mode === 'practice' ? themeKeyOf(raw.theme) : null,
    guesses: strings(raw.guesses, MAX_GUESS_CHIPS),
    tried: strings(raw.tried, MAX_TRIED),
    newFinds: Number.isInteger(raw.newFinds) && raw.newFinds > 0 ? raw.newFinds : 0,
    relaxed: raw.relaxed === true,
    last: isObject(raw.last)
      ? { ...raw.last, isNewFind: raw.last.isNewFind === true, typed: typeof raw.last.typed === 'string' ? raw.last.typed : null }
      : raw.last,
  };
}

function isValidRide(ride, knownIds) {
  if (!isObject(ride) || !MODES.includes(ride.mode) || !isDateKey(ride.dateKey)) return false;
  if (!Array.isArray(ride.promptIds) || ride.promptIds.length !== PER_RIDE) return false;
  if (!ride.promptIds.every((id) => knownIds.has(id))) return false;
  if (!Number.isInteger(ride.index) || ride.index < 0 || ride.index >= PER_RIDE) return false;
  if (!Array.isArray(ride.results) || !ride.results.every((r) => isResult(r, knownIds))) return false;
  if (!Number.isInteger(ride.wrongGuesses) || ride.wrongGuesses < 0) return false;
  if (ride.phase === 'question') return ride.results.length === ride.index && Number.isFinite(ride.deadline);
  if (ride.phase === 'reveal') return ride.results.length === ride.index + 1 && isObject(ride.last);
  return false;
}

// ───────────────────────────────────────────────────────────────────────────────────────────────
// The engine
// ───────────────────────────────────────────────────────────────────────────────────────────────

/**
 * @param {object} options
 * @param {Array}  options.prompts  every prompt (the merged packs); at least 7 valid ones.
 * @param {object} [options.daily]  dated prompt headers with rare answers for the Lore Book.
 * @param {Array}  [options.nopes]  global nope entries (data/nopes.json), checked after a prompt's own.
 * @param {{get(key):string|null, set(key,string)}} [options.storage]  e.g. localStorage. Optional.
 * @param {() => number} [options.now]  clock in ms; defaults to Date.now.
 */
export function createEngine({ prompts, daily = {}, nopes = [], storage = null, now = () => Date.now() } = {}) {
  // Pool: valid prompts only, first occurrence of an id wins, sorted by id so the daily schedule
  // is the same for every player regardless of pack load order. Old category keys are migrated.
  const byId = new Map();
  for (const p of Array.isArray(prompts) ? prompts : []) {
    if (!isObject(p) || typeof p.id !== 'string' || byId.has(p.id)) continue;
    if (!Array.isArray(p.answers)) continue;
    const answers = p.answers.filter((x) => isObject(x) && typeof x.a === 'string' && x.a.trim() && TIERS[x.t]);
    const cat = categoryKey(p.cat);
    if (!answers.length) continue;
    byId.set(p.id, answers.length === p.answers.length && cat === p.cat ? p : { ...p, cat, answers });
  }
  const pool = [...byId.values()].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  if (pool.length < PER_RIDE) throw new Error(`Waterillion needs at least ${PER_RIDE} prompts (got ${pool.length}).`);

  // Keep the original schedule and practice pool independent of dated editions. The
  // small index preserves archive IDs and rare finds without downloading every quiz.
  const fallback = createScheduler(pool);
  const editions = new Map();
  for (const [date, headers] of Object.entries(daily)) {
    if (!isDateKey(date) || !Array.isArray(headers) || headers.length !== PER_RIDE
      || new Set(headers.map(p => p.id)).size !== PER_RIDE || headers.some(p => byId.has(p.id))) {
      throw new Error('Invalid daily index for ' + date);
    }
    editions.set(date, headers);
    for (const p of headers) byId.set(p.id, p);
  }
  const loaded = new Set();
  function loadEdition(date, list) {
    const headers = editions.get(date);
    if (!headers || !Array.isArray(list) || list.length !== PER_RIDE
      || !list.every((p, i) => p.id === headers[i].id && p.answers?.length)) {
      throw new Error('Incomplete daily edition for ' + date);
    }
    for (const p of list) byId.set(p.id, p);
    editions.set(date, list);
    loaded.add(date);
  }
  const needsEdition = date => editions.has(date) && !loaded.has(date);
  const scheduleFor = date => editions.get(date)?.slice() ?? fallback(date);
  const globalNopeList = cleanNopes(nopes);
  const globalNopes = buildNopeIndex(globalNopeList);
  const globalNopeCache = new WeakMap();   // prompt → its context-filtered global nope index
  const listeners = new Set();

  // Lore Book keys of every answer in the pool (stored finds outside this set are pruned on load).
  const answerKeys = new Set([...byId.values()].flatMap((p) => p.answers.map((x) => loreKey(p.id, x.a))));

  // ── storage ──
  function readStore() {
    try {
      const text = storage && storage.get(GAME.storageKey);
      return typeof text === 'string' ? parseStore(text, byId, answerKeys) : freshStore();
    } catch {
      return freshStore();
    }
  }
  const store = readStore();
  function persist() {
    try {
      if (storage) storage.set(GAME.storageKey, JSON.stringify(store));
    } catch {
      // Storage full, blocked or missing: the game keeps playing in memory.
    }
  }

  let ride = null; // the current ride (see newRide); null while idle

  // ── dates ──
  const todayKey = () => dateKeyFor(now());
  function assertDateKey(key) {
    if (!isDateKey(key)) throw new RangeError(`Not a date key (YYYY-MM-DD): ${key}`);
  }

  // ── derived stats ──
  const dailyKeys = () => Object.keys(store.history).filter((k) => store.history[k].mode === 'daily').sort();

  function currentStreak() {
    const today = todayKey();
    const has = (k) => store.history[k] && store.history[k].mode === 'daily';
    let day = has(today) ? today : addDays(today, -1);
    let streak = 0;
    while (has(day)) {
      streak++;
      day = addDays(day, -1);
    }
    return streak;
  }

  function computeStats() {
    const keys = dailyKeys();
    const scores = keys.map((k) => store.history[k].score);
    let maxStreak = 0;
    let run = 0;
    keys.forEach((k, i) => {
      run = i > 0 && dayNumber(k) - dayNumber(keys[i - 1]) === 1 ? run + 1 : 1;
      maxStreak = Math.max(maxStreak, run);
    });
    return {
      played: keys.length,
      streak: currentStreak(),
      maxStreak,
      best: scores.length ? Math.max(...scores) : 0,
      average: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
      practiceRides: store.stats.practiceRides,
    };
  }

  // ── answers: lookup, rarity, deeper cuts ──

  /** The answer object of `prompt` stored under display name `name` (exact first, then normalised). */
  function answerNamed(prompt, name) {
    if (!prompt || typeof name !== 'string') return null;
    const n = normalize(name);
    return prompt.answers.find((x) => x.a === name) || prompt.answers.find((x) => normalize(x.a) === n) || null;
  }

  const brief = (x) => (x ? { a: x.a, t: x.t, f: x.f ?? null } : null);
  const rarityOf = (prompt, answer) => ({
    inTier: prompt.answers.filter((x) => x.t === answer.t).length,
    total: prompt.answers.length,
  });

  /** Seeded pick from a list sorted by name, so data re-ordering never changes the choice. */
  function pickStable(list, seed) {
    if (!list.length) return null;
    const sorted = [...list].sort((x, y) => x.a.localeCompare(y.a, 'en'));
    return sorted[hashString(seed) % sorted.length];
  }

  /** Among `list`, answers whose fact is at least 3/4 as long as the longest (richer lore), picked by seed. */
  function richPick(list, seed) {
    const factLength = (x) => (typeof x.f === 'string' ? x.f.trim().length : 0);
    const longest = Math.max(...list.map(factLength));
    return pickStable(list.filter((x) => factLength(x) >= longest * 0.75), seed);
  }

  /**
   * "Deeper cut": an answer from a tier above `floorTier`, never `own`. It should be something a
   * player could have typed (see typeable): the rarest tier with a typeable answer wins, and only
   * if no tier above the floor has one is a long descriptive phrase from the rarest tier used.
   * Within the tier, richPick keeps the choice stable across re-renders and reloads.
   */
  function deeperCut(prompt, own, floorTier, seed) {
    const above = prompt.answers.filter((x) => x.t > floorTier && x !== own);
    if (!above.length) return null;
    const tiers = [...new Set(above.map((x) => x.t))].sort((a, b) => b - a);
    for (const t of tiers) {
      const list = above.filter((x) => x.t === t && typeable(x.a));
      if (list.length) return richPick(list, `${seed}|deeper`);
    }
    return richPick(above.filter((x) => x.t === tiers[0]), `${seed}|deeper`);
  }

  /** "Common": an answer from the most common tier the prompt has (tier 1 normally), not `exclude`. */
  function commonAnswer(prompt, exclude, seed) {
    const rest = prompt.answers.filter((x) => x !== exclude);
    if (!rest.length) return null;
    const low = Math.min(...rest.map((x) => x.t));
    return pickStable(rest.filter((x) => x.t === low), `${seed}|common`);
  }

  /** The reveal as state() exposes it: the stored outcome plus derived rarity and suggestions. */
  function lastView(r) {
    const last = r.last;
    if (!last) return null;
    const prompt = byId.get(last.promptId);
    const hit = last.outcome === 'hit';
    const own = hit ? answerNamed(prompt, last.answer) : null;
    const seed = `${r.dateKey}|${last.promptId}`;
    // A timeout gets a deeper cut from tier 3 up (floor 2) and a common answer alongside.
    const deeper = prompt ? deeperCut(prompt, own, own ? own.t : (hit ? last.tier : 2), seed) : null;
    return {
      promptId: last.promptId,
      outcome: last.outcome,
      answer: last.answer,
      tier: last.tier,
      points: last.points,
      fact: last.fact ?? (own ? own.f ?? null : null),
      rarity: own ? rarityOf(prompt, own) : null,
      isNewFind: last.isNewFind === true,
      typed: typeof last.typed === 'string' ? last.typed : null,
      deeper: brief(deeper),
      common: !hit && prompt ? brief(commonAnswer(prompt, deeper, seed)) : null,
    };
  }

  /** Records a rare find in the Lore Book. Returns true the first time this answer is ever found. */
  function recordFind(prompt, answer) {
    if (answer.t < RARE_TIER) return false;
    const key = loreKey(prompt.id, answer.a);
    if (Object.hasOwn(store.lore, key)) return false;
    store.lore[key] = now();
    return true;
  }

  // ── ride helpers ──
  const promptsOf = (r) => r.promptIds.map((id) => byId.get(id));
  // A ride rebuilt from history trusts the recorded score (its per-question results may have been
  // dropped if those prompts have since left the pool).
  const scoreOf = (r) => r.recordedScore ?? r.results.reduce((sum, x) => sum + x.points, 0);

  /** Time per question for a ride: the relaxed timer is fixed when the ride starts. */
  const questionMs = (r) => (r.relaxed ? RELAXED_MS : QUESTION_MS);

  function newRide(mode, dateKey, list, theme = null) {
    const relaxed = store.settings.relaxed === true;
    return {
      mode, dateKey, theme, relaxed,
      promptIds: list.map((p) => p.id),
      index: 0, phase: 'question', deadline: now() + (relaxed ? RELAXED_MS : QUESTION_MS),
      wrongGuesses: 0, guesses: [], tried: [], newFinds: 0, results: [], last: null,
    };
  }

  /** A ride already in phase 'done', rebuilt from a history record. */
  function rideFromRecord(dateKey, rec) {
    const ids = rec.results.length === PER_RIDE ? rec.results.map((r) => r.promptId) : scheduleFor(dateKey).map((p) => p.id);
    return {
      mode: rec.mode, dateKey, theme: null, relaxed: rec.relaxed === true, promptIds: ids, index: PER_RIDE, phase: 'done', deadline: null,
      wrongGuesses: 0, guesses: [], tried: [], newFinds: rec.newFinds, results: rec.results.map((r) => ({ ...r })), last: null,
      recordedScore: rec.score, newBest: rec.newBest,
    };
  }

  /** Keeps the stored in-progress rides in step with `ride`. */
  function saveRide() {
    if (ride && (ride.phase === 'question' || ride.phase === 'reveal')) {
      store.rides[rideKey(ride)] = ride;
    }
    persist();
  }

  function notify() {
    if (!listeners.size) return;
    const snapshot = state();
    for (const fn of [...listeners]) {
      try {
        fn(snapshot);
      } catch (err) {
        // A broken listener must not break the game; surface the error asynchronously.
        setTimeout(() => { throw err; }, 0);
      }
    }
  }

  function finishRide() {
    ride.phase = 'done';
    ride.index = PER_RIDE;
    ride.deadline = null;
    ride.last = null;
    delete store.rides[rideKey(ride)];
    const score = scoreOf(ride);
    ride.newBest = false;
    if ((ride.mode === 'daily' || ride.mode === 'archive') && !store.history[ride.dateKey]) {
      const before = computeStats();
      ride.newBest = ride.mode === 'daily' && before.played > 0 && score > before.best;
      store.history[ride.dateKey] = {
        mode: ride.mode,
        score,
        tiers: ride.results.map((r) => r.tier),
        at: now(),
        newBest: ride.newBest,
        newFinds: ride.newFinds,
        relaxed: ride.relaxed === true,
        results: ride.results.map((r) => ({ ...r })),
      };
    } else if (ride.mode === 'practice') {
      store.stats.practiceRides += 1;
    }
    persist();
  }

  function timeOut() {
    const promptId = ride.promptIds[ride.index];
    const result = { promptId, outcome: 'timeout', answer: null, tier: 0, points: 0 };
    ride.results.push(result);
    ride.last = { ...result, fact: null, isNewFind: false, typed: null };
    ride.phase = 'reveal';
    ride.deadline = null;
  }

  /**
   * The pool practice deals from: prompts that were not in today's daily and whose next daily is at
   * least PRACTICE_HORIZON_DAYS days away, so practice never pre-plays the coming dailies. If that
   * leaves fewer than 7 usable prompts (in the theme's category for a themed ride), the horizon
   * shrinks a day at a time (9, 8, … 1 = only today hidden), and only then is today allowed too.
   */
  function practicePool(todayK, themeKey) {
    const usable = (open) => {
      // Usable prompts: every fact, plus vibes up to the ride's vibe cap.
      const relevant = themeKey ? open.filter((p) => p.cat === themeKey) : open;
      const vibes = countVibes(relevant);
      return relevant.length - vibes + Math.min(vibes, themeKey ? MAX_THEMED_VIBES : MAX_VIBES);
    };
    const days = Array.from({ length: PRACTICE_HORIZON_DAYS }, (_, i) => new Set(scheduleFor(addDays(todayK, i)).map((p) => p.id)));
    for (let horizon = PRACTICE_HORIZON_DAYS; horizon >= 1; horizon--) {
      // Hidden: today and days 1 … horizon − 1 (a prompt next due on day `horizon` is allowed).
      const open = pool.filter((p) => !days.slice(0, horizon).some((d) => d.has(p.id)));
      if (usable(open) >= PER_RIDE) return open;
    }
    return pool;
  }

  // ── public API ──

  function today() {
    const dateKey = todayKey();
    return { dateKey, rideNo: rideNoFor(dateKey) };
  }

  function setFor(dateKey) {
    assertDateKey(dateKey);
    return scheduleFor(dateKey);
  }

  /**
   * Starts (or resumes) a ride. Daily always uses today's date; archive needs a date from the
   * epoch to yesterday; replay any date up to today; practice ignores the date. A daily or archive
   * date that is already recorded opens straight in phase 'done' with the recorded results.
   *
   * Practice takes an optional `theme` (a CATEGORIES key): 7 prompts from that category. With the
   * `theme` option omitted an unfinished practice ride of any theme is resumed (that is how a
   * reload resumes); passing `theme` (a key, or null for a mixed ride) resumes only a ride of that
   * theme and otherwise starts a fresh one.
   */
  function startRide({ mode = 'daily', dateKey, theme } = {}) {
    if (!MODES.includes(mode)) throw new RangeError(`Unknown ride mode: ${mode}`);
    const themed = mode === 'practice' && theme !== undefined;
    const themeKey = themed && theme !== null ? themeKeyOf(theme) : null;
    if (themed && theme !== null && !themeKey) throw new RangeError(`Unknown practice theme: ${theme}`);
    const todayK = todayKey();
    let key = todayK;
    if (mode === 'archive' || mode === 'replay') {
      key = dateKey ?? todayK;
      assertDateKey(key);
      const last = mode === 'archive' ? addDays(todayK, -1) : todayK;
      if (key < GAME.epoch || key > last) throw new RangeError(`No ${mode} ride for ${key} (allowed ${GAME.epoch} to ${last}).`);
    }

    if (mode !== 'practice' && needsEdition(key)) throw new Error('Load the quiz for ' + key + ' before boarding.');

    // Only one unfinished non-daily ride is kept at a time; stale dailies are dropped.
    for (const [k, r] of Object.entries(store.rides)) {
      const sameRide = r.mode === mode && (mode === 'practice' ? !themed || r.theme === themeKey : r.dateKey === key);
      if (sameRide) continue;
      if (r.mode === 'daily' ? r.dateKey !== todayK : mode !== 'daily') delete store.rides[k];
    }

    const recorded = store.history[key];
    const stored = store.rides[mode === 'practice' ? 'practice' : `${mode}|${key}`];
    if ((mode === 'daily' || mode === 'archive') && recorded) {
      ride = rideFromRecord(key, recorded);
    } else if (stored) {
      ride = { ...stored, guesses: [...stored.guesses], tried: [...stored.tried], results: stored.results.map((r) => ({ ...r })) };
      if (ride.phase === 'question' && now() >= ride.deadline) timeOut();
    } else if (mode === 'practice') {
      const rng = mulberry32((Math.random() * 4294967296) >>> 0);
      const from = practicePool(todayK, themeKey);
      ride = newRide(mode, todayK, themeKey ? themedSet(from, themeKey, rng) : practiceSet(from, rng), themeKey);
    } else {
      ride = newRide(mode, key, scheduleFor(key));
    }
    saveRide();
    notify();
    return state();
  }

  function state() {
    if (!ride) {
      return {
        phase: 'idle', mode: null, dateKey: null, rideNo: null, theme: null, index: 0, total: PER_RIDE, score: 0,
        stationName: stationFor(0).name, progress: progressFor(0), prompt: null, deadline: null,
        wrongGuesses: 0, guesses: [], last: null, results: [], relaxed: false,
      };
    }
    const score = scoreOf(ride);
    const p = ride.phase === 'done' ? null : byId.get(ride.promptIds[ride.index]);
    return {
      phase: ride.phase,
      mode: ride.mode,
      dateKey: ride.dateKey,
      rideNo: ride.mode === 'practice' ? null : rideNoFor(ride.dateKey),
      theme: ride.theme ?? null,
      relaxed: ride.relaxed === true,
      index: ride.index,
      total: PER_RIDE,
      score,
      stationName: stationFor(score).name,
      progress: progressFor(score),
      prompt: p ? { id: p.id, prompt: p.prompt, note: p.note ?? null, cat: p.cat, kind: p.kind } : null,
      deadline: ride.phase === 'question' ? ride.deadline : null,
      wrongGuesses: ride.wrongGuesses,
      guesses: [...ride.guesses],
      last: lastView(ride),
      results: ride.results.map((r) => ({ ...r })),
    };
  }

  /** Flips an expired question to a timeout reveal. Returns true if the state changed. */
  function poll() {
    if (!ride || ride.phase !== 'question' || now() < ride.deadline) return false;
    timeOut();
    saveRide();
    notify();
    return true;
  }

  function remainingMs() {
    if (!ride || ride.phase !== 'question') return 0;
    return Math.max(0, ride.deadline - now());
  }

  /** A rejected guess as the UI shows it: whitespace collapsed, at most 40 characters. */
  const chipText = (text) => [...String(text ?? '').trim().replace(/\s+/g, ' ')].slice(0, GUESS_CHIP_CHARS).join('');

  /**
   * Submits a guess for the current question. A real accepted answer always wins; otherwise the
   * prompt's own nopes, then the global ones, are checked (exact / spaceless / stop-word rules only).
   * → { ok:true, answer:{a,t,f}, tier, points, rarity:{inTier,total}, isNewFind, typed }
   * | { ok:false, reason:'nope', line }    (a wrong guess with a reply; `repeat:true` if tried before)
   * | { ok:false, reason:'repeat' }        (same text as an earlier wrong guess; not counted again)
   * | { ok:false, reason:'close' }        (named two or more answers equally well: be more specific;
   *                                        counts as a wrong guess)
   * | { ok:false, reason:'empty'|'wrong' } (still answering)
   * | { ok:false, reason:'timeout' }       (the clock had run out; the state is now a timeout reveal)
   * | { ok:false, reason:'inactive' }      (no question is open)
   */
  function guess(text) {
    if (poll()) return { ok: false, reason: 'timeout' };
    if (!ride || ride.phase !== 'question') return { ok: false, reason: 'inactive' };
    const cleaned = normalize(text);
    if (!cleaned) return { ok: false, reason: 'empty' };
    const prompt = byId.get(ride.promptIds[ride.index]);
    const ownNopes = promptNopeIndex(prompt);
    const contextNopes = contextNopeIndex(globalNopeList, globalNopes, prompt, globalNopeCache);
    const nopeLine = (n) => matchNope(ownNopes, n) ?? matchNope(contextNopes, n);
    const match = matchDetail(prompt, text, (n) => nopeLine(n) !== null);
    if (match.answer) return accept(prompt, match.answer, chipText(text));
    if (cleaned.length < 2) return { ok: false, reason: 'empty' };

    const line = nopeLine(cleaned);
    if (ride.tried.includes(cleaned)) {
      return line ? { ok: false, reason: 'nope', line, repeat: true } : { ok: false, reason: 'repeat' };
    }
    ride.tried = [...ride.tried, cleaned].slice(-MAX_TRIED);
    ride.guesses = [...ride.guesses, chipText(text)].slice(-MAX_GUESS_CHIPS);
    ride.wrongGuesses += 1;
    saveRide();
    notify();
    if (line) return { ok: false, reason: 'nope', line };
    return { ok: false, reason: match.close ? 'close' : 'wrong' };
  }

  /**
   * Scores an accepted answer and moves to its reveal. Rare finds go in the Lore Book in every
   * mode except replay (where the answer review has already been seen).
   */
  function accept(prompt, answer, typed) {
    const points = pointsFor(answer.t);
    const isNewFind = ride.mode !== 'replay' && recordFind(prompt, answer);
    if (isNewFind) ride.newFinds += 1;
    const result = { promptId: prompt.id, outcome: 'hit', answer: answer.a, tier: answer.t, points };
    ride.results.push(result);
    ride.last = { ...result, fact: answer.f ?? null, isNewFind, typed };
    ride.phase = 'reveal';
    ride.deadline = null;
    saveRide();
    notify();
    return {
      ok: true, answer: brief(answer), tier: answer.t, points,
      rarity: rarityOf(prompt, answer), isNewFind, typed,
    };
  }

  /** Reveal → next question (fresh 25 s), or → 'done' after the seventh. Returns true if it moved. */
  function next() {
    if (!ride || ride.phase !== 'reveal') return false;
    if (ride.index + 1 >= PER_RIDE) {
      finishRide();
    } else {
      ride.index += 1;
      ride.phase = 'question';
      ride.deadline = now() + questionMs(ride);
      ride.wrongGuesses = 0;
      ride.guesses = [];
      ride.tried = [];
      ride.last = null;
      saveRide();
    }
    notify();
    return true;
  }

  /** Drops the current ride and returns to idle. An unfinished daily cannot be abandoned. */
  function abandon() {
    if (!ride) return false;
    if (ride.mode === 'daily' && ride.phase !== 'done') return false;
    if (ride.phase !== 'done') delete store.rides[rideKey(ride)];
    ride = null;
    persist();
    notify();
    return true;
  }

  /** Lightweight peek at the unfinished ride a reload could resume (today's daily first). */
  function inProgress() {
    const rides = Object.values(store.rides);
    const r = rides.find((x) => x.mode === 'daily' && x.dateKey === todayKey())
      || rides.find((x) => x.mode !== 'daily');
    return r ? {
      mode: r.mode, dateKey: r.dateKey, rideNo: r.mode === 'practice' ? null : rideNoFor(r.dateKey),
      index: r.index, theme: r.theme ?? null,
    } : null;
  }

  /**
   * Spoiler-free share text (never names an answer):
   *   Waterillion #17 · 415/700 · Plaza Local            (daily; "#17 (replay)", "#12 (past ride)",
   *   🪿☕🥙✈️🔧🥙☕                                         "practice", "· Plaza Crawl practice";
   *   🚊 Got off at Waterloo Public Square                 " · relaxed timer" when the ride was)
   *   ⭐ Best find: Q1 🪿                                  (only for a tier ≥ 4 best find)
   */
  function shareText(r, score, best) {
    let which;
    if (r.mode === 'practice') {
      which = r.theme && CATEGORIES[r.theme] ? ` · ${CATEGORIES[r.theme].theme} practice` : ' practice';
    } else {
      const label = r.mode === 'replay' ? ' (replay)' : r.mode === 'archive' ? ' (past ride)' : '';
      which = ` #${rideNoFor(r.dateKey)}${label}`;
    }
    const relaxed = r.relaxed ? ' · relaxed timer' : '';
    const head = `${GAME.name}${which} · ${score}/${GAME.maxScore} · ${titleFor(score)}${relaxed}`;
    const emojis = r.results.map((x) => (x.outcome === 'hit' && TIERS[x.tier] ? TIERS[x.tier].emoji : MISS.emoji)).join('');
    const station = stationFor(score);
    const tail = station.arrived ? '🚊 Rode all the way to campus' : `🚊 Got off at ${station.name}`;
    const lines = [head, emojis, tail];
    if (best && best.tier >= RARE_TIER && TIERS[best.tier]) lines.push(`⭐ Best find: Q${best.index + 1} ${TIERS[best.tier].emoji}`);
    return lines.join('\n');
  }

  const BEST_FIND_TIER = 3;   // a "best find" has to be at least a Lazeez Lifer answer

  /** The rarest hit of a ride (earliest on ties) if it is tier ≥ 3, else null. */
  function bestFindOf(r) {
    let best = null;
    r.results.forEach((x, index) => {
      if (x.outcome !== 'hit' || x.tier < BEST_FIND_TIER || (best && x.tier <= best.tier)) return;
      const prompt = byId.get(x.promptId);
      const own = answerNamed(prompt, x.answer);
      best = {
        index, promptId: x.promptId, prompt: prompt ? prompt.prompt : null,
        answer: x.answer, tier: x.tier, points: x.points, fact: own ? own.f ?? null : null,
      };
    });
    return best;
  }

  /**
   * When a ride has no best find: the most appealing rarer answer the player could have said.
   * Each question's candidate is its Deeper cut (the same pick the reveal showed); the winner is
   * the first typeable one, then the rarest, then the earliest question.
   */
  function bestMissedOf(r) {
    let best = null;
    let bestRank = -1;
    r.results.forEach((x, index) => {
      const prompt = byId.get(x.promptId);
      if (!prompt) return;
      const own = x.outcome === 'hit' ? answerNamed(prompt, x.answer) : null;
      const floor = x.outcome === 'hit' ? (own ? own.t : x.tier) : 2;
      const cut = deeperCut(prompt, own, floor, `${r.dateKey}|${x.promptId}`);
      if (!cut) return;
      const rank = (typeable(cut.a) ? 10 : 0) + cut.t;
      if (rank > bestRank) {
        bestRank = rank;
        best = { index, promptId: prompt.id, prompt: prompt.prompt, a: cut.a, t: cut.t, f: cut.f ?? null };
      }
    });
    return best;
  }

  /** The results-screen bundle; null unless the ride is done. */
  function summary() {
    if (!ride || ride.phase !== 'done') return null;
    const score = scoreOf(ride);
    const list = promptsOf(ride);
    const curve = scoreCurve(list);
    const stats = computeStats();
    const bestFind = bestFindOf(ride);
    return {
      mode: ride.mode,
      dateKey: ride.dateKey,
      rideNo: ride.mode === 'practice' ? null : rideNoFor(ride.dateKey),
      theme: ride.theme ?? null,
      score,
      max: GAME.maxScore,
      title: titleFor(score),
      station: stationFor(score),
      results: ride.results.map((r) => {
        // fact and rarity come from the current data, so v1 results (stored without them) work too.
        const prompt = byId.get(r.promptId);
        const own = r.outcome === 'hit' ? answerNamed(prompt, r.answer) : null;
        return {
          ...r,
          prompt: prompt ? prompt.prompt : null,
          fact: own ? own.f ?? null : null,
          rarity: own ? rarityOf(prompt, own) : null,
        };
      }),
      bestFind,
      bestMissed: bestFind ? null : bestMissedOf(ride),
      newFinds: ride.newFinds,
      relaxed: ride.relaxed === true,
      streak: stats.streak,
      best: stats.best,
      isNewBest: ride.newBest === true,
      percentile: percentileOf(curve, score),
      curve,
      shareText: shareText(ride, score, bestFind),
    };
  }

  /** Every accepted answer of a prompt, rarest first then alphabetical: [{a,t,points,f}]. */
  function review(promptId, withAliases = false) {
    const p = byId.get(promptId);
    if (!p) return [];
    return p.answers
      .map((x) => ({ a: x.a, t: x.t, points: pointsFor(x.t), f: x.f ?? null,
        ...(withAliases ? { aliases: rawKeysFor(x).map(k => k.raw) } : {}) }))
      .sort((x, y) => y.t - x.t || x.a.localeCompare(y.a, 'en', { sensitivity: 'base' }));
  }

  /**
   * The Lore Book: every rare (tier ≥ RARE_TIER) answer in the pool, by category in CATEGORIES
   * order (any unknown category after them), tier 5 first then alphabetical. Unfound items are
   * listed too (`found:false`) so the UI can show silhouettes.
   */
  function lorebook() {
    const groups = new Map(Object.keys(CATEGORIES).map((cat) => [cat, []]));
    const extra = [...new Set(pool.map((p) => p.cat))].filter((cat) => !groups.has(cat)).sort();
    for (const cat of extra) groups.set(cat, []);
    for (const p of byId.values()) {
      for (const x of p.answers) {
        if (x.t < RARE_TIER) continue;
        groups.get(p.cat).push({
          promptId: p.id, prompt: p.prompt, a: x.a, t: x.t, f: x.f ?? null,
          found: Object.hasOwn(store.lore, loreKey(p.id, x.a)),
        });
      }
    }
    const cats = [];
    for (const [cat, items] of groups) {
      if (!items.length && !Object.hasOwn(CATEGORIES, cat)) continue;
      items.sort((x, y) => y.t - x.t || x.a.localeCompare(y.a, 'en', { sensitivity: 'base' }));
      cats.push({
        cat, label: CATEGORIES[cat] ? CATEGORIES[cat].label : String(cat),
        found: items.filter((x) => x.found).length, total: items.length, items,
      });
    }
    return {
      found: cats.reduce((n, c) => n + c.found, 0),
      total: cats.reduce((n, c) => n + c.total, 0),
      cats,
    };
  }

  /** Recorded rides by date: { [dateKey]: { mode, score, tiers, at } } (tier 0 = miss). */
  function history() {
    const out = {};
    for (const [k, rec] of Object.entries(store.history)) out[k] = { mode: rec.mode, score: rec.score, tiers: [...rec.tiers], at: rec.at };
    return out;
  }

  /** Every ride date from the epoch to today, newest first. */
  function calendar() {
    const todayK = todayKey();
    const out = [];
    for (let k = todayK; k >= GAME.epoch; k = addDays(k, -1)) {
      const rec = store.history[k];
      out.push({ dateKey: k, rideNo: rideNoFor(k), played: !!rec, score: rec ? rec.score : null, isToday: k === todayK });
    }
    return out;
  }

  function msUntilNextRide() {
    const t = now();
    return Math.max(0, nextMidnight(t) - t);
  }

  function on(fn) {
    if (typeof fn === 'function') listeners.add(fn);
    return () => off(fn);
  }
  function off(fn) {
    listeners.delete(fn);
  }

  /**
   * Relaxed timer (accessibility): 45 s per question instead of GAME.secondsPerQuestion. Persisted;
   * it only applies to rides started afterwards (a ride keeps the timer it started with).
   */
  function setRelaxed(on) {
    store.settings.relaxed = on === true;
    persist();
    return store.settings.relaxed;
  }

  return {
    today, setFor, needsEdition, loadEdition, startRide, state, guess, poll, remainingMs, next, abandon, inProgress, summary,
    review, lorebook, history, stats: computeStats, calendar, msUntilNextRide, on, off, setRelaxed,
    get relaxed() { return store.settings.relaxed === true; },
  };
}
