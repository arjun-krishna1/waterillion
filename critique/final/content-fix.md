# Final content pass — release QA + final editors

Senior trivia editor, Dec 17 2026. Every edit is scripted and re-runnable: `node critique/final/fix/fix.mjs` reads the pre-pass copies in `critique/final/fix/orig/` and writes `data/packs/*.json` and `data/nopes.json`. The audit is `node critique/final/fix/audit.mjs`. `tools/merge.mjs` was **not** run, so `data/questions.json` is stale until the lead merges.

## Checks
- `node tools/validate.mjs data/packs/*.json`: **0 errors, 0 warnings**. The bank is 96 prompts (was 98).
- Every `critique/guess-*.mjs` passes:

  | test | result |
  |---|---|
  | campus | 811/811 |
  | city | 755/755 |
  | food | 718/718 |
  | life | 1150/1150 |
  | lore-legends | 756/756 |
  | lore-people | 726/726 (the stale Trudeau expectation is fixed) |
  | x-campus | 516/516 |
  | x-city | 460/460 (+36 new guesses for city-blackberry-money) |
  | x-food | 405/405 |
  | x-life | 649/649 |
  | x-lore | 427/427 |

  `guess-test.mjs` is the round-1 diagnostic. It has no pass/fail and exits 0.
- How the expectation changes were made:
  - Deliberate changes are `FINAL_DROP` / `FINAL_ADD` blocks appended to `critique/r3/tests.mjs` and `critique/xB/tests.mjs`.
  - `critique/guess-x-city.mjs` was edited directly.
- `tools/test-engine.mjs` reports 91/92. The one failure is "containment: limits" (`Davis Centre (DC)` where null was expected). That is the engine's in-progress should-fix #4 work, not a content change.

## Prompts cut (2)
- **campus-w-store.** Generic campus-store merch (hoodies, textbooks, mugs) breaks rule 1. Its only UW items were the plush goose, the hat tile and goose socks, which is not enough for a 12-answer prompt.
- **city-older-than-uw.** Its reflex answers (Seagram, Schneiders, Dare) belong to food-local-brands. Without them it was a list of insurers. Those insurers are now aliases of city-known-for "Insurance companies" (Mutual Life, Dominion Life, Economical, Equitable, Definity).

## Weak prompts given another pass (kept)
- **campus-design-teams.** Re-tiered by recall:
  - T1: Midnight Sun, Rocketry, Formula Electric.
  - T2: WATonomous, Robotics, Toboggan, Baja, Waterloop.
  - T3: Orbital, Canoe, WAT.ai and others.
  - T4: every obscure or administrative team (Steel Bridge, Hacker Fab, iGEM, Wat Street, UWSiO, WATOLINK…).
  - T5: only the two with a story (Formula Nano's nanocar race, Warrior Home's Solar Decathlon house).
- **life-watcard.** Re-scoped to "Name something you've actually used your WatCard for." The vendor rows (Chef on Call, Score/Gino's, the Plaza Flex Partners) are merged into one T3, "Use flex off campus". The ID fact now carries the WAT naming lore.
- **life-lineups.** Added "Free pie on Pi Day" (T4) and "Eng Day burgers" (T5, July dunk tank; traditions #26). It now has 2 T5s.
- **life-warm-day.** Added "Ping pong in the Arts Quad" (T5; life.md idea #28). Rock Garden moves to T4.
- **lore-tool-heist.** The facts now tell the story in order:
  1. Jan 6 Stag
  2. Bingemans
  3. the trunk and the sub stop
  4. the bolt cutters
  5. Skule and the Brute Force Committee
  6. the Skule Cannon hostage photos and the engraving
  7. the Lampart letters and the Montreal postmarks
  8. two months of talks
  9. March 4, before Iron Ring
  10. the drum of concrete and six hours of sledgehammers

  "Back for Iron Ring" is now T1. A note explains what the Tool is. The last "frosh" line is gone.

## QA content notes
- **campus-food:**
  - The engine stems "cafe" to "caf", so a nope cannot catch it. Bare "cafe/café/coffee shop" now scores a new generic T2, "A campus café", whose fact asks the player to name one.
  - The "williams" alias on Ev3rgreen could not be verified: UW's Ev3rgreen page has no Williams history. It is removed, and "williams" now gets a Plaza nope.
- **life-coop-cities:** bare "london" (and "london on", because "on" is a stop-word) gets "Which London? Ontario or the UK? Say which." "london ontario/ont" scores the Ontario answer. "london uk/england/gb" scores the UK one.
- **life-flex:** accepts "goose that tolerates/likes me" phrasings.
- **Laurier dunks are now T2, with a wink back:**
  - city-laurier: "older than UW by 46 years, and it gets out more".
  - lore-memes: "a 1911 founding date and much better parties".
  - Purple and gold and "PD is useless" moved up to keep 3 T1s.
- **city-laurier:**
  - A prompt-level nope for bare "laurier/wlu" ("That's the whole question. Name something about it.").
  - "Balsillie School (shared)" is now "Balsillie School", with no parenthetical.
- **city-fun-things:** the animals line is now durable ("For decades the park kept animals… then a petting farm from 1990").
- **lore-mascots:** the fact says "Fuschia" is Imprint's spelling. "fuchsia" was already an alias.
- **city-getting-to-toronto:** megabus could not be verified, so it gets a kind nope rather than an answer.
- **food-lazeez "on teh rocks":** left to the engine.

## Facts confirmed (fetched)
- **city-blackberry-money, from Wikipedia:**
  - Perimeter: $100M; blackboard facade; Hawking Centre opened 2011 with a video greeting.
  - RIM Park: $2M in 2001, Millennium name.
  - CIGI: $20M + $10M, matched; New Economy Institute.
  - Lazaridis: IQC, QNC, Laurier $20M in 2015, Tom Patterson $10M in 2018, QVI in 2013.
  - Balsillie School: $50M in 2007.
  - Arctic Research Foundation: founded 2011, HMS Terror found 2016.
  - UW bought five BlackBerry buildings in Dec 2013.
- **Faire:** Marcelo Cortes is a UW math alum (uwaterloo.ca "Bringing a unicorn to life", UW Math profile, BetaKit Kitchener office).
- **Profs:**
  - Ragde: professor emeritus; "flâneries" (cs.uwaterloo.ca/~plragde). Moved T2 → T3.
  - Zarnett: public ECE 459 repo on GitHub.
  - Munro: succinct data structures, ACM Fellow (Wikipedia).
  - All three kept, with professional facts only.
- **TypeScript in CS 349:** confirmed on the course page.
- **BlackBerry models,** checked against Wikipedia's product list: trackball on the Pearl, trackball on the 8800, Style flip, Porsche frame and back, TCL-built DTEK, 8520 trackpad, Passport 4.5".

## Facts softened, replaced or removed
- **Lazeez:**
  - "The Rocks were born here" was removed from food-shawarma.
  - The local-brands nope no longer claims GTA roots, only that it's a chain across Ontario (seen in listings in Mississauga, Brampton, Guelph and Scarborough).
- **Hamdullahpur Field House:** "renamed in 2021" was dropped. It now reads "opened in 2019 and named for…".
- **Toby Jenkins Building:** the donor and 2012 claim were dropped. It now reads "Formerly TechTown; renamed for alumna Toby Jenkins; applied health research", which is confirmed by uwaterloo.ca page titles.
- **Course languages:**
  - Go (CS 452 "Golang") is removed and now gets a nope.
  - MATLAB (CS 370) and VHDL (ECE 327 edge detector) are generalised.
  - Kotlin (CS 346) is phrased "has built its projects around".
- **BlackBerry facts:**
  - The Bold's leather back is replaced with 3G/Wi-Fi.
  - The 5810 is no longer "the first" to make calls.
  - The 850 is now "one of the first" sold as a BlackBerry.
  - The 8800 keyboard claim is dropped.
- **xA list:**
  - Removed figures: the SLC–PAC $41M and TALOS's $1M.
  - Kaufman: the Albert Kahn attribution is dropped (the fact now says Sorel began there).
  - The Button Factory's 1886–1946 dates are dropped.
  - The Factory Square "BlackBerry factory" answer is cut and now gets a nope ("Too young for this one").
  - Hawkins Cheezies: "since the 1950s" is dropped.
  - Miss Vickie's: New Lowell/1987 is replaced with "PepsiCo owns it".
  - T&T is now "founded in BC in 1993".
  - Waterloop's GOOSE pod names are dropped.
- **xB list:**
  - Chem 13 News: the Grade-13 etymology is dropped.
  - The Free Chevron is tied to the 1976 Feds fight (traditions #159).
  - Dillon Francis: "first in 13 years" is dropped.
- **Other:**
  - ION vs Eglinton: no claim about when the Crosstown opened.
  - Exam-season "lucky socks" is now "has sold".
  - lore-tool-heist: "hasn't been stolen since" is dropped.

## Consistency sweep (all packs)
- Duplicate fact text: none. Self-referential "Waterlillion" lines: at most 1 per pack.
- **"frosh"** no longer appears in any display name, fact or nope line; it survives only as aliases.
  - Rewritten: V1, POETS, Orientation T-shirt, the Bird Dance record, the AutoMod joke and the Tool drum.
  - "Swag and frosh kits" is now "Swag and O-Week kits".
- **Route stops above T3:** Kitchener Market was T4 in city-fun-things and food-cheap-hacks. It is now T3.
- **T1 count is now 3–7 everywhere:**
  - Demoted: campus-buildings E5 and city-fun-things "Sleep" (each prompt had 8).
  - Promoted (the most-typed T2 in 20 prompts): MC–DC bridge, Ducks, MC Egg, 201 iXpress, Sage, Osmow's, Campus Pizza slice, The Alley, Campus Pizza, Grad House, TLO, the bridge funeral, mathNEWS, Hack the North, WATonomous, Maple, SCI 238, Trudeau, Back away slowly, Iron Warrior, Strickland, Larry Smith, Back for Iron Ring.
- **T5 is now 2–4 everywhere except five prompts (justified below).** Promoted from T4:
  - Wellesley Court
  - Black & Gold Room
  - The Red Room
  - DP Floor 5
  - David of Sassoun
  - 200 iXpress
  - Quantum Valley
  - Lait Night
  - Café 1842
  - Samosas
  - Write for mathNEWS
  - Marmoset release tests
  - WATisRain
  - ScavEng scavenger hunt
  - Huether Hotel
- **Justified single-T5 prompts:**
  - **city-ion-stations:** the QA lead's B6 fix deliberately keeps on-route stops ≤ T3. Northfield and Victoria Park are T4, and only Queen is a real deep cut.
  - **city-student-housing:** the other rare answers are building names with no lore. Only Hammar is famous-once.
  - **food-shawarma:** the rare band is small shops. Only Shawarma Royale is subreddit lore.
  - **life-exam-season** and **life-coop-miss-campus:** vibe prompts. Their T4 candidates (Odyssey, Pi Day pies) are either admin or T1 elsewhere.
- **Overlaps kept on purpose:**
  - campus-buildings and campus-residences share residence names, but buildings is broad and residences narrow.
  - campus-mc and lore-math-traditions share MC's furniture of tradition (pink tie, Comfy, C&D), asked from different angles.
  - city-blackberry-money is now the bank's only BlackBerry-money prompt.

## Global nopes (data/nopes.json)
- Ten lines were rewritten for wit and variety: lazeez, tims, nothing, waterlooworks ("Ranking: not this question."), math and engineering (no longer identical), kitchener, gender ratio, the plaza and ezra.
- All are kind, and none mock a group.

## Still risky (unverified, kept)
- Kotlin in CS 346 and Rust in ECE 459. Both are plausible and widely known, but neither course page was confirmed.
- "Ping pong in the Arts Quad" (lore-bible idea; it matches an existing coop-miss-campus fact).
- The Munsch/Page Canada Day lines (writer-verified, not rechecked).
- The Putnam median.

## Every change, by prompt id
(Generated from `critique/final/fix/changes.json`.)

### city-blackberry-money
- REWRITTEN in place (13 answers) — edited to WRITERS.md standard; merged x-lore duplicate (Tom Patterson, Arctic Research Foundation; HQ → nope)
### campus-food
- Ev3rgreen Café: −alias williams/williams fresh cafe, fact — "williams" alias unverified (UW Food Services page has no Williams history)
- + "A campus café" T2 — bare "cafe" used to score Residence dining hall (T1)
- +nope [williams, williams fresh cafe, williams cafe…] "That one's in the Plaza, across University Ave. Name a café on this side."
### life-coop-cities
- London, Ontario: −alias london/london on, +alias london ont/ldn ontario
- London, UK: +alias london gb/london great britain/london u k/uk london
- +nope [london, london on…] "Which London? Ontario or the UK? Say which." — bare "london" silently scored London, Ontario
### life-flex
- A goose that tolerates you: +alias a goose that tolerates me/goose that tolerates me/goose tolerates me/a goose that likes me/goose that likes me/goose tolerated me/a goose tolerates me/goose that tolerates you/goose friend me
### city-laurier
- "The high school down the street": T1→T2, fact
- Purple and gold: T2→T1
- Balsillie School: renamed "Balsillie School (shared)" → "Balsillie School" — parenthetical leaked into the Deeper cut
- +nope [laurier, wlu, laurier university…] "That's the whole question. Name something about it." — global nope answered the prompt itself
### lore-memes
- Laurier is a high school: T1→T2, fact
- PD is useless: T2→T1
### city-fun-things
- Waterloo Park animal farm: fact — animals reportedly rehomed; now durable
- Kitchener Market: T4→T3 — route stop
- Sleep: T1→T2
### lore-mascots
- Fuschia the Tie: fact
### city-getting-to-toronto
- +nope [megabus, mega bus, coach canada…] "We can't vouch for a megabus stop near campus today. GO and Flix are the sure bets."
### campus-w-store
- RETIRED — generic campus-store merch (rule 1); the goose/hat-tile deep cuts could not carry a whole prompt
### city-older-than-uw
- RETIRED — shared its reflex answers (Seagram, Schneiders, Dare) with food-local-brands; insurers folded into city-known-for
### city-known-for
- Insurance companies: +alias mutual life/dominion life/economical/economical insurance/equitable life/definity/sun life financial/insurers
- ION light rail: fact — no claim about the Crosstown opening date
- Quantum Valley: T4→T5 — T5 floor (2): best-lore T4
### campus-design-teams
- WAT.ai: T2→T3 — re-tier by recall
- UW Orbital: T2→T3 — re-tier by recall
- Concrete Canoe: T2→T3 — re-tier by recall
- Steel Bridge: T3→T4 — re-tier by recall
- Electrium Mobility: T3→T4 — re-tier by recall
- Hacker Fab: T3→T4 — re-tier by recall
- UW Reality Labs: T3→T4 — re-tier by recall
- iGEM: T3→T4 — re-tier by recall
- Wat Street: T3→T4 — re-tier by recall
- UWSiO: T5→T4 — re-tier by recall
- WATOLINK: T5→T4 — re-tier by recall
- Waterloop: fact — GOOSE pod names unverified
### life-watcard
- prompt "Name something you can do with your WatCard." → "Name something you've actually used your WatCard for."
- Use flex off campus: renamed "Pay at Plaza Flex Partners" → "Use flex off campus", +alias chef on call/delivery/food delivery/order delivery/score pizza/score/ginos/ginos pizza/gino/king street pizza/off campus/flex off campus, fact
- − "Order Chef on Call" (T4) — folded into "Use flex off campus"
- − "Buy Score or Gino's Pizza" (T4) — folded into "Use flex off campus"
- Prove you're a student: fact
### life-lineups
- + "Free pie on Pi Day" T4
- + "Eng Day burgers" T5
### life-warm-day
- Sit in the Rock Garden: T3→T4
- + "Ping pong in the Arts Quad" T5
### lore-tool-heist
- note The Tool: Engineering's giant mascot wrench.
- Welcome Back Stag: fact — story pass
- Bingemans: fact — story pass
- The Tool Bearer's car trunk: fact — story pass
- A sub sandwich stop: fact — story pass
- Bolt cutters: fact — story pass
- An offer to pay for the car: fact — story pass
- U of T engineers: fact — story pass
- Brute Force Committee: fact — story pass
- Skule Cannon photos: fact — story pass
- "U of T" engraved on it: fact — story pass
- 'Paul Lampart' letters: fact — story pass
- Montreal postmark: fact — story pass
- Two months: fact — story pass
- Back for Iron Ring: fact — story pass
- A drum of concrete: fact — story pass
- Sledgehammers: fact — story pass
- Back for Iron Ring: T2→T1
### lore-founders
- Faire: fact — verified: uwaterloo.ca "Bringing a unicorn to life", UW Math profile, BetaKit
### food-shawarma
- Lazeez Shawarma: fact — removed unverified "the Rocks were born here"
- Osmow's: T2→T1 — T1 floor (3): most-typed T2
### food-local-brands
- nope [lazeez] edited: "Plaza royalty, but a chain with spits across Ontario. Think made-in-K-W."
### campus-pac-cif
- CIF Field House: fact
- SLC–PAC link: fact — $41M unverified
### campus-buildings
- Toby Jenkins Building (TJB): fact — donor/year unverified; rename + use confirmed on uwaterloo.ca
- Village 1 (V1): fact
- Engineering 5 (E5): T1→T2
### lore-profs
- Prabhakar Ragde: T2→T3, fact — verified on cs.uwaterloo.ca/~plragde
- Jeff Zarnett: fact — verified: github.com/jzarnett/ece459
- Ian Munro: fact — verified: Wikipedia (succinct data structures, ACM Fellow 2008)
- Donna Strickland: T2→T1
- Larry Smith: T2→T1
### life-languages
- MATLAB: fact — CS 370 claim unverified
- Kotlin: fact
- VHDL: fact — ECE 327 edge-detector claim unverified
- − "Go" (T5) — CS 452 "Golang" claim unverified
- +nope [go, golang, go lang…] "Big at co-op, but we can't pin it to a UW syllabus. Try another."
### lore-blackberry-phones
- Bold: fact — leather-back claim not supported
- BlackBerry 8800: fact
- BlackBerry 5810: fact — "first" contradicted
- BlackBerry 850: fact
### campus-e7
- TALOS the humanoid robot: fact — $1M unverified
### city-old-factories
- Kaufman Lofts: fact — Albert Kahn attribution unverified
- Button Factory: fact — 1886–1946 dates unverified
- − "BlackBerry factory (Factory Square)" (T5) — Factory Square / Phillip St plant unverified
- +nope [blackberry factory, blackberry plant, factory square…] "Too young for this one. Think 1800s: shoes, shirts, buttons, beer."
- nope [ec1] edited: "UW's East Campus came from BlackBerry, but it was built as offices. Think older."
- Huether Hotel (Lion Brewery): T4→T5 — T5 floor (2): best-lore T4
### food-coop-snacks
- Hawkins Cheezies: fact — since-1950s unverified
- Miss Vickie's: fact — New Lowell/1987 unverified
### food-groceries
- T&T: fact
### lore-media
- Chem 13 News: fact — Grade 13 etymology unverified
- The Free Chevron: fact — traditions.md #159
- The Iron Warrior: T2→T1 — T1 floor (3): most-typed T2
### lore-visitors
- Dillon Francis: fact — "first in 13 years" single-source
- Justin Trudeau: T2→T1 — T1 floor (3): most-typed T2
### life-exam-season
- Wear something lucky: fact
### lore-eng-traditions
- POETS: fact
### lore-orientation
- Orientation T-shirt: fact
- Swag and O-Week kits: renamed "Swag and frosh kits" → "Swag and O-Week kits", +alias swag and frosh kits/frosh kit/frosh kits/o week kits/o week kit/o week swag/orientation kit/orientation kits
- The Bird Dance record: fact
- Scavenger hunt: T4→T5 — T5 floor (2): best-lore T4
### lore-reddit
- Microwave question: fact
### food-cheap-hacks
- Kitchener Market: T4→T3 — route stop
- Write for mathNEWS: T4→T5 — T5 floor (2): best-lore T4
### campus-bridges-tunnels
- MC–DC bridge: T2→T1 — T1 floor (3): most-typed T2
### campus-creatures
- Ducks: T2→T1 — T1 floor (3): most-typed T2
### campus-art
- The MC Egg (Break): T2→T1 — T1 floor (3): most-typed T2
- David of Sassoun: T4→T5 — T5 floor (2): best-lore T4
### city-grt-routes
- 201 iXpress Fischer-Hallman: T2→T1 — T1 floor (3): most-typed T2
- 200 iXpress: T4→T5 — T5 floor (2): best-lore T4
### city-student-housing
- Sage: T2→T1 — T1 floor (3): most-typed T2
### food-legendary-order
- Pizza slice · Campus Pizza: T2→T1 — T1 floor (3): most-typed T2
### food-bubble-tea
- The Alley: T2→T1 — T1 floor (3): most-typed T2
- Lait Night: T4→T5 — T5 floor (2): best-lore T4
### food-late-night
- Campus Pizza: T2→T1 — T1 floor (3): most-typed T2
### food-bars
- Graduate House: T2→T1 — T1 floor (3): most-typed T2
### lore-pranks
- The Tie Liberation Organization: T2→T1 — T1 floor (3): most-typed T2
- The DC–MC bridge funeral: T2→T1 — T1 floor (3): most-typed T2
### lore-math-traditions
- mathNEWS: T2→T1 — T1 floor (3): most-typed T2
### lore-firsts
- Hack the North: T2→T1 — T1 floor (3): most-typed T2
### lore-wat
- WATonomous: T2→T1 — T1 floor (3): most-typed T2
### lore-inventions
- Maple: T2→T1 — T1 floor (3): most-typed T2
### lore-bird-courses
- SCI 238: T2→T1 — T1 floor (3): most-typed T2
### life-nesting-season
- Back away slowly: T2→T1 — T1 floor (3): most-typed T2
### campus-residences
- Wellesley Court: T4→T5 — T5 floor (2): best-lore T4
### campus-slc
- Black & Gold Room: T4→T5 — T5 floor (2): best-lore T4
### campus-mc
- The Red Room (RIP): T4→T5 — T5 floor (2): best-lore T4
### campus-dp
- Floor 5: T4→T5 — T5 floor (2): best-lore T4
### food-uptown
- Café 1842: T4→T5 — T5 floor (2): best-lore T4
### food-student-staples
- Samosas: T4→T5 — T5 floor (2): best-lore T4
### life-complaints
- Marmoset release tests: T4→T5 — T5 floor (2): best-lore T4
### life-winter
- WATisRain: T4→T5 — T5 floor (2): best-lore T4
### nopes.json
- [lazeez] "Always a good answer in life. Not this time." → "Always the right answer to 'what's for dinner?'. Not to this."
- [tims] "Even the Tims line can't help you here." → "The Tims line moves faster than this guess. Try again."
- [nothing] "Nothing gets you nowhere. Name something." → "Nothing scores nothing. Name something."
- [waterlooworks] "Your application has been received. Status: not selected." → "Application received. Ranking: not this question."
- [math] "Very Waterloo. Too broad. Try something more specific." → "Very Waterloo. Too broad. Narrow it down, like a good proof."
- [engineering] "Very Waterloo. Too broad. Try something more specific." → "Very Waterloo. Too broad. Spec it down a little."
- [kitchener] "Kitchener is lovely. The answer is somewhere else." → "Lovely city, one ION ride south. The answer is somewhere else."
- [gender ratio] "Not a stat we score anywhere in this game. Try something with a goose in it." → "Not a stat we score here. Try something with a goose in it."
- [the plaza] "The Plaza has a lot of things. This answer isn't one of them." → "The Plaza has a lot of things. Sadly, not this answer."
- [ezra] "A street by Laurier. Lovely porches, not this answer." → "A street by Laurier, famous for porches. Not this answer."
