# Waterlillion — game spec

A daily rare-answer trivia game about Waterloo, Ontario and the University of Waterloo campus.
Same genre as Krillion (krillion.io) and Seatillion (seatillion.com): seven open-ended "Name a …"
prompts, 25 seconds each, and the rarer your correct answer, the more it scores.
Where Seatillion rides a ferry toward the Seattle skyline, Waterlillion rides the **ION light rail
north toward the UW campus skyline**. Our own art, palette and words — same quality bar, not a copy.

Project root: `/home/claude/waterlillion/`. Shared constants live in `js/config.js` (read it first).

## 1. Core loop

1. **Home** — title, today's date, ride number, `Start →`, "7 questions · 25s each", "Rarer answers
   take you farther." Pixel-art scene behind: campus skyline at dusk, an ION train gliding past.
2. **Question** (×7) — prompt at top ("Name a building on UW's main campus."), optional small note
   under it ("Codes or full names count."), 7-segment progress strip, running score. Bottom: circular
   25-second countdown, text input, Submit. Scene: first-person from the ION cab, rails converging on
   the campus skyline ahead.
   - Wrong guess → inline "Wrong answer · Try another guess." Input keeps focus; unlimited guesses
     until the clock runs out. No penalty.
   - Correct → **Reveal**: canonical answer name large, tier name + "+45" in the tier colour, score
     counts up, a little ION icon slides along a 0–700 track, the skyline draws closer.
     `Next question →` (Enter also advances). No time limit on the reveal.
   - Clock hits 0 → Reveal shows "Time's up · 0 points".
3. **Results** — "Ride complete", score / 700, station reached ("You made it to Grand River
   Hospital"), streak, estimated score curve with a YOU marker, ride log (one bar per question, length
   = points, tier colour), `Copy result`, `Return ticket · Replay`, answer review (per question: every
   accepted answer with tier, points and a one-line fact; search box + tier filter chips; your answer
   marked YOU), countdown to the next ride.
4. **Past rides** — calendar/list of every date since the epoch; play any you missed; shows scores.
5. **Practice ride** — a random set of 7, unlimited, never touches streak or history.

## 2. Scoring

| Tier | Name          | Points | Emoji | Meaning                         |
|------|---------------|--------|-------|---------------------------------|
| 1    | Frosh         | 20     | 🎒    | the answer everyone gives       |
| 2    | Co-op Kid     | 45     | 💼    | known after a term or two       |
| 3    | Plaza Regular | 70     | 🍜    | you actually live here          |
| 4    | Tool Bearer   | 90     | 🔧    | deep campus lore                |
| 5    | Mr. Goose     | 100    | 🪿    | one in a Waterlillion           |

Max 700. Score maps to an ION stop (`stationFor(score)` in config): 0 = Fairway … 700 = University
of Waterloo. Tiers are hand-assigned by how obvious an answer is (there is no server and no live
player data). The results curve is a *modelled* field (FIELD_MODEL in config), and must be labelled
as an estimate — never invent player counts or rankings.

## 3. Question data (`data/packs/*.json` → merged into `data/questions.json`)

Each pack is a JSON array of prompts:

```json
{
  "id": "campus-buildings",
  "cat": "campus",
  "kind": "fact",
  "prompt": "Name a building on UW's main campus.",
  "note": "Codes or full names count.",
  "answers": [
    { "a": "Mathematics & Computer (MC)", "t": 1,
      "alt": ["mc", "math and computer", "mathematics and computer building", "math building"],
      "f": "The concrete fortress that has housed the Faculty of Mathematics since 1968." }
  ]
}
```

- `id` kebab-case, unique. `cat` ∈ campus | food | people | city | life. `kind` ∈ fact | vibe
  (`vibe` = survey-style, e.g. "Name something UW students complain about.").
- `prompt` starts with "Name ", ends with a period, ≤ 78 chars. `note` optional, ≤ 72 chars — use it
  to settle scope ("Current and former count.", "Codes or full names count.").
- `answers`: 12–60 for fact prompts (aim 20–45 when the real-world set allows), 14–30 for vibe.
  - `a` display name ≤ 36 chars — what the reveal screen shows.
  - `t` tier 1–5. Guideline mix: T1 ≈ 10–20 %, T2 ≈ 25–30 %, T3 ≈ 25–30 %, T4 ≈ 20–25 %, T5 ≤ 10 %
    (1–3 answers). Tier = how few players would think of it, not how obscure it is in the abstract.
  - `alt` every other string a player might type: codes, nicknames, former names, partial names,
    common misspellings that aren't 1–2 typos away. The engine already lower-cases, strips accents,
    punctuation and a leading "the", ignores spaces, forgives simple plurals and 1–2 character typos
    on longer words — so do **not** list those. An alias may belong to only one answer per prompt.
  - `f` one true, specific sentence, ≤ 120 chars, ending in a period. Shown in the answer review.
    Prefer durable facts (what it is, where, what it's known for) over anything that goes stale.
- Accuracy beats volume. If you are not sure something is real, currently named that, or belongs in
  the list, verify it or leave it out. Places that have closed are welcome when the note says
  "Current and former count." — then say so in the fact ("Closed in 2018.").
- Run `node tools/validate.mjs data/packs/<file>.json` until it prints `OK`.

## 4. Answer matching (engine)

`normalize(s)`: NFKD, strip diacritics, lower-case, `&` → `and`, drop apostrophes and periods, other
punctuation → space, trim, drop a leading `the|a|an`, collapse spaces.

A guess matches an answer when, against that answer's `a` and each `alt` (all normalized):
1. exact match, or
2. match with all spaces removed ("slc" = "s l c", "e 7" = "e7"), or
3. match after dropping stop-words (`the a an my your their of to some for at in on`) and a simple
   plural strip per word (trailing `es`/`s` on words > 3 letters), or
4. fuzzy: Damerau–Levenshtein distance ≤ 1 when the key is 5–8 chars, ≤ 2 when ≥ 9 chars — only if
   neither string contains a digit, the key is ≥ 5 chars, and exactly one answer is that close
   (ties → no match). Never fuzzy-match codes or course numbers.
Parenthetical codes in `a` are auto-aliases: "Davis Centre (DC)" also matches "davis centre" and "dc".
A guess with fewer than 2 characters is ignored (`reason: 'empty'`).

## 5. Daily selection

- `dateKey` = `YYYY-MM-DD` in America/Toronto. Ride number = days since `GAME.epoch` + 1.
- Deterministic and identical for every player: seed a PRNG from the cycle number; within each
  cycle shuffle prompts per category, deal them round-robin so each day mixes categories and no
  prompt repeats inside a cycle; a cycle lasts `floor(N / 7)` days. Consecutive days never share a
  prompt, including across a cycle boundary (re-deal if they would).
- At most 2 `vibe` prompts per ride when the pool allows.

## 6. Module contracts (ES modules, no build step, no dependencies)

### `js/engine.js` — pure logic, no DOM, runs in Node for tests
```js
import { createEngine, normalize } from './engine.js';
const engine = createEngine({ prompts, storage, now });   // storage: {get(key)→string|null, set(key,str)}; now: ()=>ms
engine.today()                 // { dateKey, rideNo }
engine.setFor(dateKey)         // [prompt ×7] for that date
engine.startRide({ mode, dateKey })   // mode: 'daily' | 'archive' | 'replay' | 'practice'. Resumes an unfinished ride of the same mode+date.
engine.state()                 // plain JSON snapshot, see below
engine.guess(text)             // → { ok:true, answer:{a,t,f}, tier, points } | { ok:false, reason:'empty'|'wrong' }
engine.poll()                  // call every frame; flips to a timeout reveal when the clock runs out. → true if state changed
engine.remainingMs()           // ms left on the current question (0 outside phase 'question')
engine.next()                  // reveal → next question, or → 'done' (records history/streak)
engine.abandon()               // drop an in-progress practice/replay/archive ride (daily cannot be abandoned)
engine.summary()               // when done: { mode, dateKey, rideNo, score, max, station, results, streak, best, percentile, curve:[{score,p}], shareText }
engine.review(promptId)        // answers sorted rare→common: [{a,t,points,f}]
engine.history()               // { [dateKey]: { score, tiers:[0..5 ×7], at } }  (0 = miss)
engine.stats()                 // { played, streak, maxStreak, best, average }
engine.calendar()              // [{ dateKey, rideNo, played, score }] epoch → today, newest first
engine.msUntilNextRide()
engine.on(fn) / engine.off(fn) // fn(state) after every change
```
`state()`: `{ phase:'idle'|'question'|'reveal'|'done', mode, dateKey, rideNo, index, total:7, score,
prompt:{id,prompt,note,cat,kind}|null, deadline, wrongGuesses, last:{outcome:'hit'|'timeout', answer, tier, points}|null,
results:[{promptId, outcome, answer, tier, points}] }`.
Rules: the daily ride is recorded once — replay never changes the recorded score or streak. Archive
rides record a score for that date but never affect the streak. Practice records nothing. Streak =
consecutive daily rides finished on their own date. The deadline is wall-clock, persisted, so a
reload mid-question resumes with the time that is really left (or a timeout). Everything persists
through `storage` under `GAME.storageKey`; a throwing or missing storage must never break play.

### `js/scene.js` — pixel-art canvas
```js
import { createScene } from './scene.js';
const scene = createScene(canvas, { season });   // season: 'winter' | 'summer' | 'auto' (by month)
scene.setView('home' | 'ride' | 'results');      // results = dimmed/blurred-feeling quiet version of ride
scene.setProgress(p, { animate: true });         // 0..1 of the way to campus (score/700)
scene.celebrate(tier);                           // 1–5: brief flourish (geese scatter, window lights, sparkle)
scene.miss();                                    // timeout: small dull flicker
scene.setReducedMotion(bool);
scene.start(); scene.stop(); scene.resize();
```

### `js/audio.js` — WebAudio, synthesized, no files
```js
import { createAudio } from './audio.js';
const audio = createAudio();
audio.unlock();              // call from the first user gesture
audio.setEnabled(bool); audio.enabled
audio.play(name);            // 'ui' | 'start' | 'tick' | 'wrong' | 'timeup' | 'hit1'…'hit5' | 'advance' | 'arrive' | 'honk'
```

### UI (`index.html`, `css/style.css`, `js/ui.js`, `js/main.js`) — built after the modules above exist.

## 7. Look and feel

- Pixel-art world, crisp modern UI on top. Dusk palette: sky from deep violet through rose to a warm
  amber horizon; UI panels in ink-plum `#17121f` with 2px hard pixel borders; primary action in UW
  gold `#ffd54f` with dark text; tier colours from config. Winter by default in Dec–Mar (snow on
  roofs and ground, soft snowfall), green in summer.
- Fonts (Google Fonts, with fallbacks): display/logo/big numerals **Pixelify Sans**; body **Rubik**;
  labels and numbers **DM Mono**. Must still look right when fonts fail to load.
- Mobile-first portrait; on desktop the scene fills the window and the UI stays a centred column
  (max ≈ 520px). Everything reachable by keyboard; respects `prefers-reduced-motion`.
- Canada geese, not seagulls.
