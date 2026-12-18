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

## Every change, by prompt id

Generated from `critique/r3/changes.json` (the log written by `node critique/r3/fix.mjs`). "fact" = fact line rewritten; the reason follows the dash.

### campus-art
- NEW prompt "Name a statue or sculpture on campus, past or present." (13 answers)

### campus-bridges-tunnels
- MC–DC bridge (RIP): fact — funeral told once in lore-pranks
- DC–EIT bridge: fact — dup museum line
- MC–DC bridge: renamed "MC–DC bridge (RIP)" → "MC–DC bridge" — parenthetical "(RIP)" was a shared auto-alias
- MC–M3 bridge: renamed "MC–M3 bridge (RIP)" → "MC–M3 bridge" — parenthetical "(RIP)" was a shared auto-alias
- RCH tunnels to E2 and DWE: renamed "RCH tunnels (E2, DWE)" → "RCH tunnels to E2 and DWE" — parenthetical collided with the DWE–E2 bridge
- E3–E5 bridge: fact — source-name crutch removed

### campus-buildings
- Mathematics & Computer (MC): fact — dup Red Room line (kept in lore-firsts)
- Student Life Centre (SLC): fact — dup Turnkey/Campus Centre lines
- Dana Porter Library (DP): fact — sinking myth lives in lore-myths
- Pearl Sullivan Engineering (E7): fact — dup rename line (kept in campus-rip / lore-namesakes)
- Science Teaching Complex (STC): fact — dup Maclean's study-spot line
- Tatham Centre (TC): fact — dup with lore-firsts
- Engineering 3 (E3): fact — dup bridge line
- Village 1 (V1): fact — prison-architect line moved to lore-myths; dup with residences
- Ron Eydt Village (REV): fact — dup Habitat ’69 line
- Ron Eydt Village (REV): +alias ronedyt/ron edyt — critic: "ronedyt" typo
- Claudette Millar Hall (CMH): fact — dup AC line
- Chemistry 2 (C2): fact — dup goose-pair quote
- Environment 1 (EV1): fact — removed the Isaiah Bowman naming (UW Archives notes his racist views; plaque removed 2022)
- Psych, Anthro & Soc (PAS): fact — sculpture line moved to campus-art
- Columbia Lake Village (CLV): fact — dup mathNEWS line (kept in campus-residences)
- Lyle S. Hallman Institute (LHI): fact — removed unverified $6.5M claim
- University Club (UC): fact — critic: dull & used twice
- Douglas Wright Engineering (DWE): fact — dup 'this new university' line (kept in lore-visitors)
- Biology 1 (B1): fact — source-name crutch removed; dup with campus-food
- Psych, Anthro & Soc (PAS): fact — source-name crutch removed

### campus-creatures
- prompt "Name an animal on campus: alive, statue or fossil." → "Name an animal on campus, alive or fossil."
- − "Porcellino (bronze boar)" (T1) — statue/art → campus-art
- − "Goose statue" (T2) — statue/art → campus-art
- − "The Great Gaggle (art geese)" (T5) — statue/art → campus-art
- +nope [porcellino, boar, pig…] "That one's bronze or paint. Statues have their own question; this one breathes."
- Canada geese: fact — dup Maclean's mascot line (kept in lore-mascots)
- Groundhogs: fact — V1 mascot line moved to lore-mascots
- Raccoons: fact — dup pet-raccoon line (kept in lore-myths)
- Peacocks: fact — verified on UW's legends page
- Bald eagles: fact
- Albertosaurus: renamed "Albertosaurus (fossil)" → "Albertosaurus", +alias fossil/albertosaurus fossil — parenthetical trap: "(fossil)" auto-alias
- Cave bear skeleton: renamed "Cave bear (fossil)" → "Cave bear skeleton", +alias cave bear fossil — parenthetical trap
- T. rex: renamed "T. rex (fossil)" → "T. rex", +alias t rex fossil — parenthetical trap
- Coelophysis: renamed "Coelophysis (fossil)" → "Coelophysis", +alias coelophysis fossil — parenthetical trap
- Great blue herons: fact — dup heron line (kept in city-ion-stations)

### campus-dp
- OED Centre (1980s): fact — dup with lore-firsts
- Elevators: fact
- Silent floors (7 & 8): fact — source-name crutch removed; dup PSA line
- Floor 5: renamed "Floor 5 (closed)" → "Floor 5", +alias closed floor/fifth floor/5th floor — parenthetical "closed" was an alias
- OED Centre: renamed "OED Centre (1980s)" → "OED Centre", +alias oed/dictionary centre/oxford english dictionary — parenthetical "1980s" was an alias

### campus-food
- − "University Club" (T4) — critic: dull fact used twice; unverifiable
- Grad House: fact — dup Maclean's cheap-lunch line (kept in food-cheap-hacks)
- Browsers Café: fact — dup with campus-dp
- CEIT Café: fact — dup museum line
- Science C&D: fact — citation is the joke

### campus-landmarks
- prompt "Name a campus landmark that isn't a building." → "Name a campus landmark that isn't a building or a statue."
- − "Porcellino (the boar)" (T2) — moved to campus-art
- − "The MC Egg ("Break")" (T2) — moved to campus-art
- − "Goose statue" (T2) — moved to campus-art
- − "Pickle Forks" (T3) — moved to campus-art
- − "Early Morning Dream" (T3) — moved to campus-art
- − "Triad" (T5) — moved to campus-art
- − "Walking Girl" (T5) — moved to campus-art
- +nope [porcellino, boar, pig…] "Statues get their own question. Out here, think grass, water and paths."
- nope [clock tower] edited: "UW has no clock tower. It has a fibreglass egg and a lot of geese instead."
- nope [geese] edited: "They move, hiss and file no permits. Try somewhere they nest."
- Healing Forest: T4→T5
- EV3 wetland: T4→T5
- Laurel Trail: fact — dup heron line (kept in city-ion-stations)
- Village Green: fact — dup Bird Dance line
- Laurel Lake: fact — dup April Fool's legend (kept in lore-myths)

### campus-mc
- Bridge to QNC: fact — dup with bridges-tunnels
- Quasar (wooden sculpture): fact — artist details in campus-art
- Quasar: renamed "Quasar (wooden sculpture)" → "Quasar", +alias quasar sculpture/wooden sculpture/sculpture — parenthetical trap: "(wooden sculpture)" was an alias
- Mathies and CS students: fact — source-name crutch removed
- Microwaves: fact — source-name crutch removed
- Tie Guard: T5→T4 — T2 in lore-math-traditions

### campus-named-after
- RETIRED — merged into lore-namesakes, which now accepts building/road names as aliases and gained Tutte, Wes Graham, Frank Tompa, Peter Russell, Robert Dorney and St. Paul

### campus-residences
- − "St. Jerome's halls (Finn, Siegfried)" (T5) — hall names unverified (editor A flag)
- − "Habitat '69 (REV's old nickname)" (T5) — same story is a lore-pranks answer and the campus-rip Village 2 fact
- Waterloo Court: T4→T5
- Village 1 (V1): fact
- Ron Eydt Village (REV): fact — mascot line moved to lore-mascots
- Ron Eydt Village (REV): +alias ronedyt/ron edyt/ron eydt
- UW Place (UWP): fact — mascot line moved to lore-mascots
- Claudette Millar Hall (CMH): fact — dup with campus-buildings
- Mackenzie King Village (MKV): fact — mascot line moved to lore-mascots
- Minota Hagey Residence (MHR): fact — dup with campus-buildings
- United College (UTD): fact — dup Toast Time line (kept in lore-mascots)
- Ron Eydt Village (REV): fact — source-name crutch removed

### campus-rip
- − "Joy statues" (T5) — moved to campus-art
- − "Convolution" (T4) — moved to campus-art
- − "David of Sassoun" (T4) — moved to campus-art
- − "Pickle Forks (moved)" (T4) — moved to campus-art
- − "Isaiah Bowman Building (now EV1)" (T4) — namesake removed (UW Archives: racist views, plaque removed 2022)
- − "Co-op Café" (T4) — same answer and fact as campus-food
- +nope [joy, joy statue, convolution…] "Gone sculptures have their own question. Here, think rooms, bridges and buildings."
- MC–DC bridge: fact — funeral told once in lore-pranks
- DC Bytes: fact — dup with campus-food
- Main Path (now Two Row Path): fact — dup with campus-landmarks
- The Festival Room: fact — dup with food-bars

### campus-satellite
- RETIRED, replaced by campus-art (campus.json) — editor A: admin trivia after the first three answers; sculptures are richer UW lore

### campus-slc
- Turnkey Desk: fact — dup with lore-firsts
- Tim Hortons: fact — dup five-locations line (kept in campus-food)
- Brubakers (food court): fact — dup with campus-food
- Flock Stop: fact — dup lineage line (kept in campus-rip)
- Link to the PAC: fact — dup with bridges-tunnels
- Black & Gold Room: fact — Great Gaggle details moved to campus-art
- Multi-Faith Room: fact — critic: dull fact
- Women's Centre: fact — critic: dull fact
- − "Jim Carrey (once)" (T5) — same story is now a lore-visitors answer; "(once)" was also a parenthetical alias
- +nope [jim carrey, jim carey, carrey…] "He did free noon-hour comedy here in the '80s. A visitor, though, not a fixture."

### campus-study-spots
- Dana Porter Library (DP): +alias dp 9th floor/dp 7th floor/dp 8th floor/dp 6th floor/silent floor/silent floors/dp silent floor/dp silent study/10th floor/dp tenth floor — critic: "dp 9th floor", "silent floor" rejected
- Environment buildings (EV): renamed "Environment 3 (EV3)" → "Environment buildings (EV)", +alias ev3/ev/ev2/environment 3/environment 2/environment/environment building/env building, fact — critic: bare "EV" rejected; dup green-roof line
- Comfy Lounge: fact — dup Maclean's nap line (kept in campus-mc)
- Arts Quad: fact — dup "first warm day" line
- CEIT / EIT: fact — trimmed

### city-fun-things
- Go out to bars and clubs: fact — dup with city-laurier
- Waterloo Park: fact — dup "since 1890"
- Movies: fact — dup Casablanca/1985
- St. Jacobs Market: fact
- Paddle the Grand River: fact — dup Heritage River
- Kitchener Rangers game: fact — dup with known-for

### city-getting-to-toronto
- ION to Central, then GO train: fact — dup with ion-stations
- GO 30 to Bramalea: fact — dup with grt-routes

### city-grt-routes
- 19 Hazel: fact — dup "Complain about the 19" (kept in lore-reddit)
- 30 Ring Road: fact — dup bus-shelter fact (kept in campus-rip)
- FlixBus: fact — dup with getting-to-toronto
- +nope [7, route 7, 7 king…] "The 7 runs up King St, a few blocks east. Campus is the ION’s job now." — critic: "7 King" typed

### city-ion-stations
- University of Waterloo: fact — self-reference removed
- Conestoga: fact — self-reference removed
- Laurier–Waterloo Park: fact — self-reference + dup "since 1890" removed
- Fairway: fact — self-reference removed
- Waterloo Public Square: fact
- Central Station: fact — self-reference removed
- Grand River Hospital: fact — self-reference removed
- Willis Way: fact
- Allen: fact — self-reference removed
- Northfield: T3→T4, fact — self-reference removed
- Frederick: T4→T3, fact — on-route stop, max T3
- Queen: T4→T5, fact — never shown on the ride → the true deep cut
- Victoria Park: fact
- Mill: T4→T3, fact — on-route stop, max T3; self-reference removed
- Borden: T5→T3, fact — on-route stop, max T3; self-reference removed
- Block Line: T5→T3, fact — on-route stop, max T3; self-reference removed
- Kitchener Market: fact

### city-known-for
- BlackBerry: fact — dup founding line (kept in lore-founders)
- ION light rail: fact — dup 19 km/19 stops
- Kik: T5→T4, fact — tier contradiction with lore-founders (T1): vibe prompt, low recall → T4 not T5
- Pebble smartwatch: fact — dup Kickstarter numbers (kept in lore-firsts)
- Kitchener Rangers: fact — dup "plays at the Aud"
- Busker Carnival: fact — dup with city-fun-things
- St. Jacobs Market: fact — dup with city-fun-things
- Twin cities: fact — source-name crutch removed
- Pebble smartwatch: T5→T4 — T2 in founders/inventions; vibe prompt → T4
- Insurance companies: T4→T5 — city-known-for needs a T5 after Kik/Pebble moved to T4

### city-laurier
- "The high school down the street": fact — dup with lore-memes
- Laurier–Waterloo Park station: fact — the city pack's single self-referential fact; point value removed (stations were re-spaced)

### city-student-housing
- Sage II: fact — source-name crutch removed

### city-transit-late
- Geese: T3→T2 — cheap reflex answer, T3 → T2
- nope [overslept] edited: "Honest. GRT accepts no responsibility."
- Freight train: fact
- The 19: fact — source-name crutch removed
- The old Ring Road stop: renamed "Waited at the old Ring Road stop" → "The old Ring Road stop", +alias waited at the old ring road stop — #16 typeable name

### food-bars
- Graduate House: fact — dup Maclean's line
- Hop House: fact — dup Tater Kegs line
- Kickoff Sports Bar: fact — dup outside-food line (kept in food-plaza)

### food-cheap-hacks
- Free food at club events: +alias free food events/free food at events/club events/info sessions/free pizza events — critic: "free food events" rejected
- Go home to your parents: fact — dup GO 25 line
- Toast Time: fact — dup trolley line
- Plaza cash discounts: fact — source-name crutch removed
- Write for mathNEWS: T5→T4 — "mathnews" reflex T5 → T4

### food-king-university
- RETIRED, replaced by life-winter (life.json) — generic chains; 7 of its 20 answers repeated food-late-night (editor A cut candidate)

### food-late-night
- Flock Stop: fact — dup sales-figure line (kept in campus-slc)
- Smoke's Poutinerie: fact — dup with legendary-order
- Hop House: fact — dup Tater Kegs line (kept in legendary-order)
- Cheeses Murphy: fact — dup Maclean's line (kept in legendary-order)
- Cheeses Murphy: fact — dup with legendary-order

### food-legendary-order
- On the Rocks · Lazeez: fact — dup mathNEWS pro tip
- Soup and chili · Math C&D: fact — dup Monday/Friday line (kept in campus-food)
- Hot-N-Ready · Little Caesars: fact — dup with cheap-hacks
- Ramen · Kinton: fact — dup with food-uptown
- Taco Tuesday · Ethel's: fact — dup Belushi line (kept in food-bars)
- Jamaican patty · Flock Stop: fact — dup top-seller line
- Infinite rice · Mr. Panino's: fact — dup "patron deity" line
- Matcha cheesecake · Funcken: fact — dup Maclean's line (kept in campus-food)

### food-plaza
- Lazeez Shawarma: fact — dup mathNEWS pro tip
- Sweet Dreams Teashop: fact — dup founding line (kept in food-bubble-tea)
- Kabob Hut: fact — dup free-tea line (kept in legendary-order)
- Shawerma Plus: fact — dup ranking line (kept in food-shawarma)
- Mr. Panino's Beijing House: fact — dup "infinite rice" line (kept in lore-memes)
- Sowon: fact — dup dining-guide line
- Fantastic Wok: fact — dup Shandong-noodle line
- Subway: fact — dup 24-hour line (kept in food-late-night)
- Williams Fresh Cafe: fact — dup King-and-University line
- Burger King: fact — source-name crutch removed
- Mr. Panino's Beijing House: fact — source-name crutch removed

### food-shawarma
- Mozy's Shawarma: fact — dup 2 a.m. line (kept in food-late-night)
- Tahini's: fact — source-name crutch removed
- Shawarma Royale: fact — source-name crutch removed

### food-student-staples
- Kraft Dinner: fact — dup C&D Monday line
- Tim Hortons: fact — dup locations line
- Subway: fact — dup 24-hour line
- Residence cafeteria: fact — dup with campus-food
- Jamaican patty: fact — dup Flock Stop line
- Little Caesars Hot-N-Ready: fact — dup with cheap-hacks
- Toast: fact — dup Toast Time line (kept in lore-mascots)
- Sushi: fact — dup 50%-off line (kept in cheap-hacks)
- Burrito Boyz: fact — dup forearm line

### food-uptown
- Famoso: fact — dup 90-second line
- Ethel's Lounge: fact — dup Belushi line
- Champa Kitchen: fact — dup crispy-duck line
- Daldongnae: fact — dup dining-guide line
- Abe Erb: fact — dup with food-bars
- Huether Hotel: fact — dup with food-bars
- Princess Cafe: fact — dup Casablanca line
- White Rabbit: fact — dup Maclean's line (kept in food-bars)

### life-complaints
- LEARN: −alias piazza — alias "piazza" fuzzy-matched "pizza" for T4
- Freezing PAC exams: T4→T3, fact — "pac" reflex T4 → T3; dup Registrar line
- 59.5%: T5→T4 — lore-memes has it T3; T4 here
- Group projects: fact — dup CS 246 line
- Buses and the ION: fact — dup "Complain about the 19"
- No study space: fact — dup outlet line
- Concrete buildings: fact — Beaverton/V1 line moved to lore-myths
- The university slogan: fact — dup with lore-memes
- nope [gender ratio] edited: "Not a stat we score. Try something everyone can grumble about, like the wind on Ring Road." +the gender ratio/no girls/no women
- The workload: fact — dup Waterloo's Paradox (kept in lore-memes)
- Microwave lineups: T4→T3 — common gripe; T1 in campus-slc

### life-coop-cities
- Mississauga: fact — dup GO 25 line

### life-coop-miss-campus
- Residence: T4→T3 — "v1"/"rev" reflex T4 → T3
- Pi Day pies: T5→T4, fact — "pi day" reflex T5 → T4; dup MathSoc events line
- mathNEWS: T5→T4 — "mathnews" reflex T5 → T4
- Bubble tea: fact — dup Sweet Dreams founding line
- C&D: fact — dup C&D specials line
- The library: fact — dup silent-floors line
- The Comfy Lounge: fact — dup Maclean's nap line
- Uptown: fact — dup Princess/Casablanca line
- The Arts Quad: fact — dup "first warm day" line
- Warriors games: fact — dup King Warrior 2001 line
- Warriors games: fact
- mathNEWS: fact — dup "not a newspaper" line (kept in campus-mc)
- mathNEWS: fact — dup production-night line
- The MC–DC bridge: T5→T3 — "bridge" is the famous meme, not a deep cut
- mathNEWS: T4→T5 — restores a T5 after the bridge re-tier

### life-coop-process
- Rankings: +alias ranked/rank one/rank 1/employer ranking/employer rankings/ranking — critic: rejected
- Work-term report: +alias wtr/wtrs/work term reports — critic: "wtr" rejected
- CECA: +alias cecca/ceca office/co-op office/coop office, fact — critic: "cecca" rejected; dup mathNEWS line (kept in lore-memes)
- Tatham Centre: T4→T3, fact — tier contradiction (T2 in buildings); dup $1.76B line
- Cover letter: fact — dup GIVE JOB line (kept in lore-memes)
- WaterlooWorks: fact — source-name crutch removed
- Co-op advisor: fact — source-name crutch removed

### life-course-selection
- Cross-listed courses: renamed "Cross-listed confusion" → "Cross-listed courses", +alias cross listed confusion/cross listing — #16 typeable name
- You’re in Engineering: T4→T3 — "engineering" reflex T4 → T3
- Every bird course is full: fact — dup 93% Easy line

### life-exam-season
- Eat Lazeez: T4→T2 — cheap reflex T4 → T2 (critic #3); keeps the mathNEWS pro tip, the one place it is the joke
- Pull an SLC all-nighter: T4→T3, fact — "slc" reflex T4 → T3; dup Maclean's worst-study-spot line
- Write exams in the PAC: T4→T3, fact — "pac" reflex T4 → T3; dup Registrar line
- Rub Porcellino’s snout: fact — dup boar description (kept in campus-art)
- Nap: fact — dup Comfy/Maclean's line (kept in campus-mc)
- Buy a calculator: fact — Pink Tie rule now lives in lore-math-traditions
- Pray to the curve gods: T5→T3 — T3 in lore-memes; consistent tier
- Live on junk food: +alias pizza/order pizza/eat pizza — "pizza" was fuzzy-matching Piazza
- Wear something lucky: fact
- Deep-clean their room: T3→T4 — rare-tier balance after re-tiering reflex answers down
- Pray to the curve gods: fact — source-name crutch removed

### life-first-year-mistakes
- + "The freshman 15" T2 — critic: T1-level answer rejected
- Procrastinating: +alias leaving everything last minute/leaving it last minute/last minute everything/cramming
- nope [partying] edited +partying too much/too much partying/going out too much
- +nope [crying in dc, crying, crying in the library…] "Happens to the best of us, and DC keeps secrets. Not a mistake, though." — critic: kind nope
- Bringing the wrong calculator: fact — dup Pink Tie line
- Not using the tunnels: fact — dup 642 m line
- Not checking UW Flow: fact — dup Liked/Easy/Useful line

### life-geese
- Visit Laurier: T5→T2 — "laurier" is a cheap reflex: T5 → T2 (critic #3)
- Stare you down: fact — dup with lore-reddit
- Become memes: fact — dup Maclean's mascot line (kept in lore-mascots)
- Chase people: +alias attack students/attack people/chase students
- Get a statue: fact — dup cost line (kept in campus-art)
- Fight each other: fact — source-name crutch removed
- Smack you in the head: fact — source-name crutch removed

### life-interview-fails
- Noisy interview spot: renamed "Bad interview spot" → "Noisy interview spot", T4→T3, fact — #16 typeable; "dc"/"slc" reflex T4 → T3
- Thanking Mr. Goose too early: T5→T2 — "thank mr goose" reflex T5 → T2 (critic #3)
- GIVE JOB: renamed "The GIVE JOB approach" → "GIVE JOB", fact — #16 typeable; dup 2021 letter line
- Thanking Mr. Goose too early: +alias thank mr goose/thanked mr goose/thanking mr goose/thank mr goose early/praise mr goose
- Thanking Mr. Goose too early: fact — source-name crutch removed

### life-languages
- C: fact — dup mathNEWS line (kept in lore-courses)
- C++: fact — dup final-project line
- Java: fact — dup Joos line

### life-late-to-class
- Bike trouble: fact — dup Laurel Trail shovelling (kept in city-fun-things)
- Took the tunnels: fact — dup WATisRain line
- Co-op jet lag: renamed "Still on co-op time" → "Co-op jet lag", +alias still on co-op time/jet lag/jetlag/time zone/cali time — #16 typeable name

### life-thank-mr-goose
- A full night’s sleep: T4→T2 — "sleep" reflex T4 → T2 (critic #3)
- Good marks: fact — dup 286-upvote line (kept in lore-reddit)
- The curve: fact — dup with lore-memes
- The Bomber coming back: fact — dup with campus-rip
- Nice weather: fact — dup "first warm day" line
- Goose plushie: renamed "A goose plushie interview" → "Goose plushie", +alias goose plushie interview/plushie/goose plush — #16 typeable name
- Not getting attacked: fact — source-name crutch removed

### life-websites
- ChatGPT: fact — dup "3 a.m. study" line
- Odyssey: fact — dup with exam-season
- Waddleloo: fact — dup with life-geese
- r/uwaterloo: fact — dup "largest subreddit" line
- Möbius: fact — dup Maple-born-at-UW line

### life-winter
- NEW prompt "Name a way UW students survive winter." (33 answers)
- Thank Mr. Goose for a snow day: fact — dup with life-thank-mr-goose

### lore-alumni
- +nope [jeff dean, dean…] "Wrong UW: his PhD is from the University of Washington. Same initials, fewer geese." — critic suggestion
- Eric Migicovsky: fact — dup numbers (kept in lore-firsts)
- Matei Zaharia: fact — dup with founders/inventions
- Bill Tatham: fact — dup $1.76B line (kept in lore-founders)
- Rod Coutts: fact — dup phrase
- −nope [tobi lutke] — nope cap (8); the same joke lives in lore-founders

### lore-coop-dream
- RETIRED, replaced by lore-visitors (lore-people.json) — editor B: company trivia with no UW hook

### lore-courses
- CS 444: fact — dup Joos line (kept in life-languages)
- MATH 135: fact — source-name crutch removed
- CS 145: fact — source-name crutch removed

### lore-eng-traditions
- The Chall-ENG-e: fact — critic: dull tautology
- + "Pin Day" T5 — new deep cut (traditions.md #27)
- Junior (the mini-TOOL): fact — dup with lore-mascots
- Bus Push: fact — dup 1977 line (kept in lore-pranks)
- nope [calculator] edited: "Right idea, wrong faculty: the Pink Tie calculator is Math's thing."

### lore-firsts
- Hack the North: T1→T2 — T1 here vs T3 elsewhere; T2
- Turnkey Desk, open 24/7: fact — dup with campus-slc
- Computerizing the OED: fact — dup with campus-dp
- The PAC's record roof: T4→T3 — "pac" reflex T4 → T3
- Canada's top computer: renamed "Canada's top computer (1967)" → "Canada's top computer", +alias top computer in canada/most powerful computer — parenthetical trap: "1967" also fits the kinesiology, Math and PAC answers
- Engineering Council: renamed "UW's first student society" → "Engineering Council", +alias uw's first student society/first student society/first student organization/eng council — #16 typeable name

### lore-founders
- Databricks: fact
- − "Netskope" (T4) — unverified UW link (editor B flag)
- Watcom: fact — dup Doom line (kept in lore-inventions)

### lore-inventions
- BlackBerry: fact — dup enrolment line (kept in lore-alumni)
- Kik: fact — dup with lore-founders
- QNX: fact — dup with lore-founders
- Maple: fact — dup with lore-founders/life-languages
- Apache Spark: fact — dup with lore-founders/lore-alumni
- Myo armband: fact — dup with lore-founders
- Prodigy math game: fact — dup with lore-founders
- Focals smart glasses: fact — dup with lore-founders
- Sedra/Smith textbook: fact — dup with lore-namesakes/lore-profs
- Pebble smartwatch: fact — dup "started as a SYDE student" line
- − "Computerized OED" (T3) — the same story is a lore-firsts answer and the lore-founders OpenText fact
- +nope [oed, oxford english dictionary, computerized oed…] "Computerizing the OED is a UW first, not an invention. Its spinoff OpenText is a company."
- −nope [telephone] — nope cap (8)

### lore-mascots
- + "V1 Groundhog" T3 — residence mascot
- + "REV Moustache" T3 — residence mascot
- + "UWP Unicorn" T4 — residence mascot
- + "MKV Crown" T4 — residence mascot
- King Warrior: +alias king warrior guy/warrior guy/warrior mascot
- The Big Banana: +alias big banana fan/the big banana fan/banana suit
- nope [skule cannon] edited: "U of T's cannon. In 1982 it was photographed sitting on top of our stolen Tool."
- Jerome the Lion: fact — dup thorn legend (kept in lore-namesakes)
- MKV Crown: fact — dup with lore-namesakes
- Geese: renamed "Geese (unofficial)" → "Geese", +alias unofficial mascot/the geese — parenthetical trap: "unofficial" was an alias

### lore-math-traditions
- + "Pink Tie calculators" T3 — critic: the Pink Tie calculator is the meme — accept it
- Math C&D: fact — dup with campus-mc
- Comfy Lounge: fact — dup Maclean's nap line
- mathNEWS production night: fact — dup free-pizza line (kept in food-cheap-hacks)
- profQUOTES: fact — source-name crutch removed; dup with campus-mc

### lore-memes
- Thank Mr. Goose: fact — socks line kept in life-exam-season
- Beijing Paninos: T4→T3 — critic: T4 here vs T3 for Mr. Panino's in food-plaza
- SE: Engineering or Math?: +alias se vs cs/cs vs se/se vs math — critic: "SE vs CS" rejected
- +nope [riot proof mc, riot proof, sinking library…] "Great legend, but a myth, not a meme. This one wants a running joke."
- +nope [cs kids dont shower, cs students dont shower, engineers dont shower…] "We don't do hygiene audits here. Try a joke with a goose in it." — critic: kind nope
- +nope [gender ratio, the gender ratio, no girls…] "Not a joke we score. The geese, for the record, are evenly split." — critic: kind nope
- Laurier is a high school: fact — source-name crutch removed
- SE: Engineering or Math?: fact — source-name crutch removed
- CECA / CCD roasts: fact — source-name crutch removed

### lore-myths
- −nope [riot proof] — replaced by an accepted answer
- −nope [v1 prison] — replaced by an accepted answer
- + "Riot-proof MC" T1 — critic: most-typed UW myth was being noped
- + "V1’s prison architect" T2 — critic: accept and debunk

### lore-namesakes
- prompt "Name someone a UW building, res or college is named for." → "Name someone a UW building, road or college is named for."
- Mike & Ophelia Lazaridis (QNC): +alias mike & ophelia/mike and ophelia/quantum-nano centre/quantum nano center — critic: "Mike & Ophelia" rejected
- Ron Eydt (REV): +alias ronedyt/ron eydt village, fact — dup Habitat ’69 line
- Bill Tatham (TC): fact — dup $1.76B line (kept in lore-founders)
- Adel Sedra (SDC): fact — dup Sedra/Smith line
- Douglas Wright (DWE): +alias douglas wright engineering/doug wright building
- Burt Matthews (BMH): +alias bc matthews hall/b c matthews hall
- Mackenzie King (MKV): +alias mackenzie king village
- Pearl Sullivan (PSE): +alias pearl sullivan engineering/pearl sullivan engineering building/pse building
- Lyle Hallman (LHI): +alias lyle s hallman institute/hallman institute
- Rod Coutts (RCH): +alias coutts lecture hall/jr coutts engineering lecture hall
- + "W. T. Tutte" T4 — merged from campus-named-after
- + "Wes Graham" T4 — merged from campus-named-after
- + "Frank Tompa" T5 — merged from campus-named-after
- + "Peter Russell" T4 — merged from campus-named-after
- + "Robert Dorney" T5 — merged from campus-named-after
- + "St. Paul" T5 — merged from campus-named-after; critic: "St Paul's" rejected
- +nope [jim balsillie, balsillie, balsillie school…] "His school of international affairs is at CIGI in Uptown. No UW building, though." — critic suggestion
- +nope [ring road, columbia, columbia icefield…] "Named for a shape, a street or a student union. No person attached, sadly." — from campus-named-after
- St. Paul: T5→T4 — tier-5 cap
- Mike & Ophelia Lazaridis (QNC): fact — dup Hawking ribbon line (kept in lore-visitors)
- Pearl Sullivan (PSE): fact — dup rename line (kept in campus-rip)
- Rod Coutts (RCH): fact — dup with lore-alumni
- Wes Graham: fact — dup with lore-profs

### lore-orientation
- A Bird Dance world record: fact — dup with lore-firsts
- Campus tour: fact — dup 642 m line
- The Big Banana: fact — dup with lore-mascots
- The Bird Dance record: renamed "A Bird Dance world record" → "The Bird Dance record", +alias a bird dance world record — #16 tidier name

### lore-pranks
- nope [skule cannon] edited: "Wrong school's cannon. Our side of that story is the 1982 Tool heist."

### lore-profs
- Donna Strickland: T1→T2 — critic: T1 in 2018, less so now
- Dave Tompkins: fact — dup "reddit school" line (kept in lore-memes)
- Brad Lushman: fact — dup final-project line
- Adel Sedra: fact — dup E7 bookcase line (kept in lore-courses)
- Avery Broderick: fact — dup with lore-firsts
- + "Prabhakar Ragde" T2 — critic: typed by real students
- + "Nomair Naeem" T3 — critic; verified on his teaching page
- + "Jeff Zarnett" T3 — critic
- + "Ian Munro" T4 — critic
- +nope [alice gao, kevin lanctot, ondrej lhotak…] "A real name from the timetable! We don't have a fact we can vouch for yet. No points, all respect." — critic named them; not verifiable from the lore bibles
- nope [alice gao] edited: "A real name from the timetable! No fact we can vouch for yet, so no points."

### lore-programs
- nope [physics] edited −planning
- + "Planning (PLAN)" T3 — critic: real UW school was noped
- Double Degree (DD): +alias math business/mathbus/math bus/math/business/math and business — critic: rejected
- Software Engineering (SE): +alias softy/softie/softies/softys, fact — critic: "softy" rejected; dup with lore-memes
- Computer Science (CS): fact — dup mathNEWS line (kept in campus-mc)
- Optometry (OD): fact — dup with lore-firsts
- Electrical & Computer Eng (ECE): fact — dup Lazaridis line
- Civil Eng (Civ): fact — concrete toboggan moved to life-winter
- Computing & Financial Mgmt (CFM): fact — source-name crutch removed
- Actuarial Science (ActSci): fact — source-name crutch removed
- Combinatorics & Optimization (C&O): fact — source-name crutch removed
- Math/FARM: fact — source-name crutch removed
- Accounting & Financial Mgmt (AFM): fact — source-name crutch removed; dup E5-bridge line

### lore-reddit
- Laurier joke: T3→T2 — cheap reflex; consistent with lore-memes
- "Thank Mr. Goose" thread: T3→T2 — cheap reflex; T1 in lore-memes
- PSA: fact — dup DP silent-study line
- Residence question: fact — dup mathNEWS res line
- Meme / shitpost: fact — dup "largest subreddit" line
- Gru-mobile: fact — dup with lore-pranks
- Eduroam / Wi-Fi rant: fact — dup eduroam quote (kept in life-complaints)
- "If this gets X upvotes…": fact — dup 46,434 line (kept in lore-memes)
- Parking complaint: fact — source-name crutch removed

### lore-rivals
- University of Toronto: fact — heist told once in full (lore-pranks); consistent
- MIT: fact — dup Demaine line (kept in lore-alumni)
- University of Cambridge: fact — dup architecture-school line

### lore-visitors
- NEW prompt "Name a famous person who visited or played at UW." (22 answers)
- Johnny Winter: −alias winter — generic word must not hit a T5

### lore-wat
- Watcom: fact — dup Doom line (kept in lore-founders)
- WATisRain: fact — dup with life-websites
