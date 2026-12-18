# Waterlillion — round 2 changes (owner feedback: more UW lore, more fun, higher quality)

Read with SPEC.md (still the base spec) and critique/round1-design.md (the design critique these
decisions come from). Where this file and SPEC.md disagree, this file wins.

## Decisions
- **Tier ladder** (in js/config.js): ☕ Tims Line 20 · ✈️ Cali or Bust 45 · 🥙 Lazeez Lifer 70 ·
  🔧 Tool Bearer 90 · 🪿 Mr. Goose 100. "Frosh" is gone everywhere. A tier is set by recall, not
  obscurity: of 20 UW students, how many would type this answer within 25 seconds?
  T1 ≥ 6 of 20 · T2 3–5 · T3 1–2 · T4 about 1 in 50 · T5 about 1 in 200 — but every T5 must still be
  something a real student could plausibly dredge up (no answers only an archivist could give).
- **Stations are no longer linear.** `STATIONS[i] = {name, at, line}`; `stationFor(score)` returns
  `{index, name, line, arrived, next:{name, at, toGo}|null}`; `progressFor(score)` gives the 0–1
  position along the line (use it for the track UI and `scene.setProgress`). A typical ride (≈250)
  reaches Central Station; 480 gets off one stop short at Laurier; 560+ reaches campus.
- **Score titles**: `titleFor(score)` (Wrong Platform … One in a Waterlillion).
- **Categories**: campus, food, lore (was "people"), life, city. `CATEGORIES[cat] = {label, theme}`.
- Emoji stay in share text only. In the UI every tier has a **pixel icon** (cup, plane, wrap, wrench, goose).

## Data schema additions
- Prompt gets optional `nope`: `[{ "alt": ["laurier", "wlu"], "say": "Wrong side of University Ave." }]`
  — witty replies to specific wrong guesses (≤ 8 per prompt, `say` ≤ 90 chars, kind, never mocking
  the player). A `nope` alias must not be an accepted answer.
- `data/nopes.json`: the same shape, applied to every prompt (global easter eggs), checked after
  the prompt's own.
- Prompts ≤ 64 chars, notes ≤ 60 chars and rare — a prompt should not need a legal footnote.

## Engine API additions (js/engine.js)
```js
createEngine({ prompts, nopes, storage, now })        // nopes: array from data/nopes.json (optional)

engine.guess(text) →
  { ok:true, answer:{a,t,f}, tier, points,
    rarity: { inTier, total },      // e.g. this answer is one of `inTier` tier-5 answers out of `total` accepted
    isNewFind: boolean }            // first time this player has ever found this rare (tier ≥ RARE_TIER) answer
| { ok:false, reason:'nope', line } // matched a nope entry (prompt's, then global): show `line`
| { ok:false, reason:'repeat' }     // same as an earlier wrong guess on this question (not counted again)
| { ok:false, reason:'wrong' | 'empty' | 'timeout' | 'inactive' }

engine.state() adds:
  guesses: [string]                 // this question's wrong guesses as typed (latest last, max 8)
  last: { outcome, answer, tier, points, fact, rarity, isNewFind,
          deeper: {a,t,f}|null,     // an accepted answer from a rarer tier than yours (null if you hit the top tier). For a timeout: any tier ≥ 3 answer.
          common: {a,t,f}|null }    // timeouts only: a tier-1 answer you could have said
  stationName, progress             // progress = progressFor(score)

engine.startRide({ mode:'practice', theme })   // theme = a category key → 7 prompts from that category; omit for a mixed ride

engine.summary() adds:
  title,                            // titleFor(score)
  station: { index, name, line, arrived, next },
  bestFind: { index, promptId, prompt, answer, tier, points, fact } | null,   // rarest hit of the ride (earliest on ties)
  newFinds: number,                 // rare answers added to the Lore Book this ride
  shareText                         // new format below

engine.lorebook() → { found, total,
  cats: [{ cat, label, found, total,
           items: [{ promptId, prompt, a, t, f, found:boolean }] }] }   // every tier ≥ RARE_TIER answer; unfound items still listed (UI hides a/f)
```
Rare finds are recorded in every mode (daily, archive, replay, practice). Old saved data
(storage version 1) must load without loss.

Share text (never reveals answers):
```
Waterlillion #17 · 415/700 · Plaza Local
🪿☕🥙✈️🔧🥙☕
🚊 Got off at Waterloo Public Square
```
(practice: `Waterlillion practice · …`; arrived: `🚊 Rode all the way to campus`).

## UI changes (index.html, css/style.css, js/main.js, js/ui.js, js/ui/*.js)
1. **Question card, compact**: one small header row (Q 3/7 · strip · pts), the prompt at ~20–22px,
   note only if present. Target ≤ 150px tall for a two-line prompt on a phone.
2. **Guess chips**: wrong guesses appear as small struck-through chips above the dock (latest 4).
3. **Wrong-answer feedback with personality**: `nope` → show its line; `repeat` → "Already tried
   that one."; `wrong` → rotate a small set of short lines. Always include a screen-reader "Not accepted".
4. **Reveal payoff**: answer name; pixel tier icon + tier name + points in tier colour; the fact;
   a rarity line from `rarity` ("1 of 3 Mr. Goose answers" / "One of 6 answers everyone gives");
   a "NEW · added to your Lore Book" ribbon when `isNewFind`; a **Deeper cut** row from `last.deeper`
   (name, tier icon, fact) — on a timeout show `common` and `deeper`. The tram on the track
   animates with a little overshoot; when it passes a stop the stop name flashes; show
   "Next stop: Allen · 35 pts to go" from `station.next`.
5. **Reactive goose** in the dock beside the timer: a small pixel goose (CSS/SVG sprite, 3–4
   poses) — idle blink, cranes its neck under 5 s, hisses/shakes on a wrong guess, flaps + honk on
   tier 4–5, slumps on a timeout. Respect reduced motion.
6. **Results**: headline = score title ("Plaza Local"), score, the station line ("Got off at
   Waterloo Public Square — Uptown. Campus is two stops away."), a **Best find** card (answer, tier
   icon, fact) when there is one, "+2 in your Lore Book" when `newFinds`, the estimated-field curve
   (unchanged rules: labelled estimate, no player counts), a ride log that names each answer next
   to its bar, Copy result, Replay, answer review (unchanged — it works), next-ride countdown, stats.
7. **Lore Book** screen (`#lore`, book icon in the header, link on home and results): "You've found
   23 of 512 rare answers", progress per category, found answers as cards (name, tier icon, prompt,
   fact), unfound as "???" silhouettes showing only tier and prompt. Filter: All / Found / by category.
8. **Practice picker**: "Practice ride" opens a small sheet: Mixed ride + the five themed rides
   (`CATEGORIES[cat].theme`), each starting `startRide({mode:'practice', theme})`.
9. **Home**: no duplicated title/date (header shows the small wordmark only off-home, or the big
   logo replaces it on home); a rotating lore tagline under the logo; first-visit explainer card
   ("Everyone says the obvious one. Dig deeper." with the five tiers) before the first ride starts —
   dismissible, remembered; the clock must not start until the player taps through it.
10. **Voice**: rewrite every string in the game's voice — dry, affectionate, specific to UW (see
    critique §5 and the "Voice notes" in data/lore/*.md). Kind: never mock the player or any group;
    Laurier jokes stay affectionate.
11. Keep everything listed under "What NOT to change" in the critique.
