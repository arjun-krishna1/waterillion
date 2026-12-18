# Round 3 content fix: the six original packs

Senior trivia editor, Dec 2026. Scope: `data/packs/{campus,food,city,life,lore-legends,lore-people}.json` and `data/nopes.json`.
Everything is scripted and re-runnable: `node critique/r3/fix.mjs` reads the round-2 packs saved in `critique/r3/*.json`
and writes `data/packs/`. The ops live in `critique/r3/ops-*.mjs` (one file per pack, plus `ops-new.mjs` for the
replacement prompts and `ops-src.mjs` for the source-crutch / dedupe / tier passes). Helpers: `critique/r3/probe.mjs`
(probe any guess against the packs), `spam.mjs` (universal-answer audit), `facts.mjs` (self-reference, source-name and
duplicate-fact audits), `audit.mjs` (parenthetical aliases, descriptive rare names, cross-prompt tier spreads).

## Checks
- `node tools/validate.mjs` → **0 errors, 0 warnings** on all six packs (the validator's new parenthetical-alias
  warnings included).
- Guess tests, all passing: campus 795/795, food 716/716, city 731/731, life 1138/1138, lore-legends 747/747,
  lore-people 714/714 (0 problems). Deliberate behaviour changes and 303 new guesses (20–50 per new prompt)
  live in `critique/r3/tests.mjs`, which every `critique/guess-*.mjs` now applies after its own EXTRA block.
- Bank: 67 prompts (was 68: one merge), 1,884 answers.
- Universal-answer audit (`node critique/r3/spam.mjs 4`, ~60 reflex guesses × every prompt): the only T4–T5 hits left
  are real deep cuts (`mathnews` → Write for mathNEWS T4, `porcellino` → snout rub in exam season T5, `kik` T4 on
  known-for, `59.5` T4 on complaints, `columbia lake` T4 study spot, `bomber` → The Bomber coming back T4, `pi day` T4 /
  `mathnews` T5 on miss-campus).
- Self-referential facts: 1 in the whole bank (city-laurier, Laurier–Waterloo Park station; no point value, since
  the stations were re-spaced). Source names in facts: mathNEWS 43 → 13, r/uwaterloo 40 → 13, Maclean's 27 → 14; what
  is left is either the joke (mathNEWS "you didn't hear it there", "definitely not a newspaper") or a quote that
  needs attribution.

## Summary of what changed
- **Replaced 3 prompts** (old ids retired, never reused):
  - `campus-satellite` → **`campus-art`** "Name a statue or sculpture on campus, past or present." (13 answers, facts
    checked against Imprint's 2025 sculptures piece). The sculptures left `campus-landmarks` (now "…isn't a building or
    a statue"), `campus-creatures` (now "alive or fossil") and `campus-rip`, each with a nope pointing the player on.
  - `lore-coop-dream` → **`lore-visitors`** "Name a famous person who visited or played at UW." (22 answers: Gates,
    Hawking, Elton John, the Bee Gees, Stevie Wonder, Joni Mitchell, The Clash, Atwood, Mulroney's helicopter, Tiny Tim,
    Premier Frost…). The concert list was verified on uwaterloo.ca/news/magazine/band-played-here this session.
  - `food-king-university` → **`life-winter`** "Name a way UW students survive winter." (33 answers, vibe: tunnels,
    WATisRain, Canada Goose jacket, winter co-op in Cali, UW Station's heated shelters, concrete toboggan racing…).
- **Merged** `campus-named-after` into `lore-namesakes` (critic: near-duplicate). The id is retired. `lore-namesakes`
  is now "Name someone a UW building, road or college is named for." It takes building and road names as aliases
  ("davis centre" → Bill Davis) and gained Tutte, Wes Graham, Frank Tompa, Peter Russell, Robert Dorney and St. Paul.
- **Critic's rejected-but-valid guesses now accepted:** REV Moustache, V1 Groundhog, UWP Unicorn and MKV Crown (lore-mascots);
  Riot-proof MC (T1) and V1's prison architect (T2) in lore-myths, each with a debunking fact; Pink Tie calculators
  (lore-math-traditions T3); the freshman 15 (first-year mistakes); wtr / cecca / ranked / rank one / employer ranking
  (co-op process); Planning, mathbus, softy (programs); bare "EV", "silent floor" and "dp 9th floor" (study spots);
  "Mike & Ophelia" and "St Paul's" (namesakes); "ronedyt"; "free food events"; "attack students"; "king warrior guy";
  "big banana fan"; profs Prabhakar Ragde, Nomair Naeem (verified on his teaching page), Jeff Zarnett and Ian Munro.
- **New kind nopes:** Jeff Dean (alumni), Balsillie (namesakes), "gender ratio" (memes + global), "cs kids don't shower"
  (memes), "crying in DC" (first-year mistakes), route 7 (GRT), plus nopes on every re-scoped prompt.
- **Joke answers out of rare tiers:** Visit Laurier T5→T2, Thanking Mr. Goose too early T5→T2, Eat Lazeez T4→T2,
  A full night's sleep T4→T2, interview spot (dc/slc) T4→T3, SLC all-nighter / PAC exams T4→T3, You're in Engineering
  T4→T3, Residence (v1/rev) T4→T3, Pi Day pies T5→T4, the PAC's record roof T4→T3, Write for mathNEWS T5→T4.
  `"pizza"` no longer fuzzy-matches Piazza for T3/T4 (it is now junk food in exam season).
- **Cross-prompt contradictions resolved:** Tatham Centre (co-op process T4→T3), Hack the North (firsts T1→T2),
  Kik (known-for T5→T4), Pebble (known-for T5→T4), Beijing Paninos (memes T4→T3), curve gods (exam season T5→T3),
  Thank Mr. Goose thread / Laurier joke (reddit T3→T2), Donna Strickland (profs T1→T2), Tie Guard (MC T5→T4), the
  MC–DC bridge on miss-campus (T5→T3). Thank Mr. Goose is T1 in memes, T2 wherever else it is accepted, and noped in
  exam season. BlackBerry's T3 in coop-dream went with that prompt.
- **city-ion-stations (B5/B6):** every on-screen stop is now ≤ T3 (Block Line, Borden, Mill T5/T4 → T3; Frederick
  T4 → T3). The rare tiers are now Queen (T5, southbound-only, never on the ride), Victoria Park (T4) and Northfield (T4).
  All 11 self-referential facts are gone from this prompt.
- **Typeable rare names (#16):** Cross-listed courses, Co-op jet lag, Goose plushie, GIVE JOB, Noisy interview spot,
  Engineering Council, The old Ring Road stop, The Bird Dance record.
- **Parenthetical traps** removed: "Geese (unofficial)", "Canada's top computer (1967)", "Quasar (wooden sculpture)",
  "Jim Carrey (once)", "MC–DC/MC–M3 bridge (RIP)", "RCH tunnels (E2, DWE)", "(fossil)" ×4, "Floor 5 (closed)",
  "OED Centre (1980s)". Every remaining parenthetical in life, lore-legends and lore-people is that answer's own code
  or name (AOJ, FCS, ESD, CR, 2FA, Pinky, ScavEng, building codes, program acronyms, contest codes).
- **Facts:** about 250 lines rewritten. That covers every same-story fact the shingle audit found in two prompts (the
  Lazeez pro tip, the Comfy nap line ×4, the Tool heist ×3, Toast Time ×4, the bridge funeral ×5, Subway 24 h ×3,
  Hot-N-Ready ×3 and so on), the critic's dull lines (Multi-Faith Room, Women's Centre, University Club, Chall-ENG-e)
  and about 45 source-name crutches. The two U of T heist references now tell one story: the Tool was stolen in Jan 1982,
  photographed under the Skule Cannon, held about two months and returned in a drum of concrete (lore-pranks tells it
  in full; the mascots/pranks nopes, lore-rivals and the global `uoft` line all agree).
- **data/nopes.json:** removed "your mom"; geese → "Honk. Right bird, wrong question."; `uoft` → "Different school.
  We've had history since 1982. Ask the Tool."; added `ezra` ("A street by Laurier. Lovely porches, not this
  answer.") and `gender ratio`. Every global line was re-read for kindness.

## Unverified claims: the critic's list, checked
- MC–DC bridge closed Oct 25 2024, demolished Dec 2024, funeral March 2025: **verified** (life.md #95, traditions.md #80).
  The facts say "send-off/funeral … flowers and a notepad" only.
- "M4 rising where the bridge used to be": softened. The nope now says M4 "promises a replacement", which matches the
  lore ("restores the bridges to MC and M3").
- Black & Gold Room "official art": **verified** (memes.md #10, uwaterloo.ca/news/great-gaggle-waterloo).
- Tool "returned in a drum of concrete": **verified** (WUTB 1982, skulepedia). "Cement" was replaced by "concrete".
- Maclean's best nap spot 2016/2018/2019: **verified** in life.md; it now appears once (campus-mc).

## Other claims checked or softened this session
- Isaiah Bowman (EV1's old name): UW Archives confirms it, and also notes his anti-Semitic and racist views; the plaque
  came down in 2022. **Removed** from campus (EV1 fact, campus-rip answer, named-after answer).
- Feridun Hamdullahpur Field House: **verified** (uwaterloo.ca "A new house for Feridun Hamdullahpur").
- Riot-proof MC: no UW source tells the myth. Snopes treats riot-proof campus buildings as an urban legend, and the fact
  says exactly that.
- Peacocks: **verified** on UW's legends page ("first director of buildings and grounds").
- Removed as unverifiable: St. Jerome's hall names (Finn, Siegfried), Netskope's UW link, Lyle Hallman's "$6.5 million".
  The University Club answer in campus-food was also removed.
- Habitat '69 now lives only in lore-pranks and the campus-rip Village 2 fact.

## Still unverified (kept, flagged)
- Profs added from general knowledge: Prabhakar Ragde (CS 135/145 material), Jeff Zarnett (ECE 459 open notes), Ian
  Munro (succinct data structures, at UW since the early 1970s). Only Naeem was verified this session. Alice Gao, Kevin
  Lanctot and Ondřej Lhoták get a kind "no fact we can vouch for yet" nope instead of points.
- From general knowledge, not fetched:
  - RIM briefly Canada's most valuable company
  - Rangers community-owned
  - 'crackberry' as a 2006 word of the year (Webster's New World)
  - QNX on one floppy
  - Watcom bought by Powersoft in 1994
  - Adel Sedra was U of T's provost
  - about nine hours of December daylight
  - "freshman 15" mostly a myth
  - Canadians eat the most boxed mac and cheese
  - ChatGPT launched late Nov 2022
  - Eglinton Crosstown opened after the ION
- Kept from round 2 with the editors' flags: Toby Jenkins Building (T5, campus-buildings), Faire/Marcelo Cortes,
  Cheeses Murphy and Mr. Panino's status, the course-language claims (Kotlin, TypeScript, Rust, VHDL, Go, MATLAB).
- `lore-visitors`: Elton John's "five nights in 1970" is single-source, so it is phrased "reportedly". The other
  musicians come from UW's magazine list ("on campus"), with no years except the Bee Gees (1975) and Iron Butterfly /
  Tiny Tim (1969, WUTB).

## Risks for the lead
- Five writers are building `x-*.json` right now from the same lore bibles. Both bibles list "statue or sculpture",
  "famous visitor" and "survive winter" as prompt ideas. If a new pack duplicates `campus-art`, `lore-visitors` or
  `life-winter`, keep one.
- "Answer + filler" guesses (critic #4) are only patched where I added aliases ("dp 9th floor", "free food events",
  "king warrior guy", "big banana fan", "attack students"). Others, like "e7 4th floor", still need the engine's
  containment rule.
- `data/questions.json` was not regenerated (`tools/merge.mjs` not run, as instructed).
