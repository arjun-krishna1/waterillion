# Round 3 content edit xB: x-life, x-lore, and lore-visitors

Senior-editor pass, Dec 2026. Every edit is scripted and can be re-run. `node critique/xB/edit.mjs` reads the writers' files, saved in `critique/xB/orig/`, applies `critique/xB/ops-life.mjs`, `ops-lore.mjs` and `ops-visitors.mjs`, and writes `data/packs/x-life.json`, `data/packs/x-lore.json` and `data/packs/lore-people.json`. In lore-people only the `lore-visitors` block changes; the rest of that file is byte-identical. The audits are `critique/xB/overlap.mjs` (cross-bank acceptance) and `critique/xB/facts.mjs` (5-word shingles shared with any other fact in the bank).

## Checks
- `node tools/validate.mjs` on x-life, x-lore and lore-people reports **0 errors, 0 warnings**.
- Guess tests:
  - `critique/guess-x-life.mjs`: 619/619.
  - `critique/guess-x-lore.mjs`: 400/400.
  - `critique/xB/guess-visitors.mjs`: 42/42.
- Both writer tests now apply `critique/xB/tests.mjs`. It holds the deliberate drops, a full replacement list for the re-scoped nesting prompt, and 10 to 35 new adversarial guesses per prompt (≈ 330 new in all).
- **Known failure:** `critique/guess-lore-people.mjs` still expects `trudeau|N` (from `critique/r3/tests.mjs`). The lead decided Trudeau now scores in lore-visitors, so that one line needs a `drop`. I don't own that file, so I left it; the test reports 1 problem until it is fixed.

## Counts
| | before | after |
|---|---|---|
| x-life | 8 prompts, 237 answers | 8 prompts, 218 answers |
| x-lore | 8 prompts, 151 answers | 5 prompts, 109 answers |
| lore-visitors | 22 answers | 28 answers |

- Fact lines rewritten or new: ≈ 159.
- Re-tiers: 8.
- New or rewritten nopes: 25.
- Answers deleted: about 45, not counting the deleted prompts. Most deleted answers now get a nope.

## Prompts deleted
- **lore-blackberry-money**: the lead's call. It duplicates `city-blackberry-money`.
- **lore-leaders**: half its answers are `lore-namesakes` people (Hagey, Needles, Porter, Wright, Matthews, Pollock, Lazaridis). Its T4–T5 chancellors (Kates, Pollock, Wadsworth, O'Donovan) are archivist-only obscurity. Bill Rosehart's presidency is too new to state as fact. Its fun (Feridun) already lives in `lore-memes`.
- **lore-renamed**: once places are excluded (campus-rip owns St. Paul's, Flock Stop and the Bomber), the strong non-place renames are Feds→WUSA, JobMine→WW and CECA→CCD. All three are also in `life-acronyms` and the co-op prompts. Chevron→Imprint, CKMS→Sound FM and the alumni magazine are answers in `lore-media`. That leaves fewer than 12 strong answers that are its own.

## Per prompt (change · fun after edit, out of 5)
| id | change | fun |
|---|---|---|
| life-watcard | Facts now come from UW's own vendor lists. Lazeez nope: "not a Flex Partner". Gino's is folded into the Score answer and the towel answer into gym. Sweet Lou's is now T5 beside surplus. The unverified U-Pass referendum and W Store goose-pin claims are gone. | 3 |
| life-acronyms | Cut TMG (unverified), SSO (its GooseWatch claim was unverified) and HtN (an event, not an acronym); each has a nope. Added WPIRG as a second T5. DNW, WD/WF, CR/NCR and INC facts checked against the calendar (32 rule). Cut the unverified "last subject code" and "Weaver's first pub" lines, which repeated food-bars. | 4 |
| life-warm-day | Cut the heron, which repeated city-ion-stations' fact and contradicted the T3 heron in campus-creatures. Cut the V1 roof, which was unverified. Grad House patio became "Hit a patio", and a nope steers bare "grad house" (an 8-prompt overlap) to it. New T5: Laurel Creek Conservation Area. | 3 |
| life-flex | Cut the Iron Ring (all of Canada has it) and CS 452 (3 other prompts); each has a nope. Added Putnam (T5) and Making a design team (T3). Removed the unverified "random tie-break" and the r/uwaterloo-upvote crutches. ICPC now cites both titles (1994, 1999). One self-referential fact for the pack: the Cali tier. | 4 |
| life-sublet | The hotel T5 is verified (2016 twin 25-storey towers; tenants were sent to hotels). Unfinished towers cite the 2014, 2016 and 2017 delays without naming a landlord. Freight trains moved to T5 and the fact was softened. "catfished" alias removed. | 3 |
| life-term-quirks | Cut four universal quirks: PAC exams, reading week, January start, December exams. Each gets a nope ("every school has that"). New T4: Exams in August. New T5s: term codes (1259) and A-Soc/B-Soc. | 4 |
| life-lineups | Cut answers that repeat elsewhere: HtN, the pancake answer (its aliases moved to Free food), Mel's, Grad House and Bomber Wednesdays, with nopes. Dropped the Clash concert, which appeared in 3 places; its fact is now the verified sitting-on-the-PAC-floor detail. Added Tatham interview check-in (T4); Turnkey moved to T4. Fixed duplicate facts: move-in, clubs, Sweet Dreams' 1999 origin, CMH's 539 beds. | 3 |
| life-nesting-season | **Re-scoped** to "Name a way to get past a goose in nesting season." The old version duplicated `life-geese` (hiss, chase, nest, goslings, honk, poop) and reused 5 of its facts. Now: detour, run, back away, umbrella, goose map, the tunnels, wait out the 28-day incubation, a hard hat, the gander, the Daily Bulletin advisory, and Molson (T5). Six kind nopes, including "please don't feed it" and "please don't fight it". | 4 |
| lore-media | Cut UW Quarterly (admin obscurity). Added Chem 13 News (T4) and the Free Chevron (T5). The Iron Warrior's unverified 1980 subtitle became its verified Bomber-closure report. Imprint's fact is now its 1978 origin. The OMGUW nope no longer judges. | 3 |
| lore-founding | Prompt reworded: "Name a thing, place or year from UW's founding story." It was "(not someone)". The founder nopes are merged. Grad House is no longer an alias; a nope asks what the building was in 1958. The farmhouse fact is now "UW's oldest building is a pub". The other facts are checked against traditions.md (innovation60 and WUTB sources). | 4 |
| lore-blackberry-phones | Kept, per the lead. Facts now carry Waterloo or a surprise: the naming firm's seed-shaped keys, QNX's UW founders, the Pearl's "pearl" trackball, the PlayBook without email, and the 850 made by Waterloo's RIM. Added Tour, 8800, DTEK and Hub (T4). Added the common model-number aliases (Bold 9900/9780, Curve 8310/8520/9300, Storm 2…). | 4 |
| lore-convocation | Fact lines re-verified on uwaterloo.ca/convocation/traditions and the "10 unforgettable moments" page. Removed the Rosehart claim and the made-up exit-tradition explanation. Cut the Seal (tautological T5) and the Geese (12-prompt overlap; now a nope). Clown gown is now an alias of the PhD gowns. Beefeater moved to T5. T1 cut to 6 of 31. | 3 |
| lore-tool-heist | Every fact rechecked on Skulepedia: phone call to EngSoc, Bloor St. address, Montreal postmarks, "worked through the night", March 4. No longer repeats lore-pranks' wording. Cut EngPlay 2025: unverified, and it named a person as the thief. New T5: the pranksters' offer to pay for the damaged car. | 4 |
| lore-visitors | Added Trudeau (T2), Dillon Francis (T3), the Dutch King & Queen, Chicago, Robert Munsch and Steven Page (T4). Replaced the Trudeau "phone call" nope. The royal nope now hints at QNC; a new Barenaked Ladies nope hints at Steven Page. Three "on UW's list" fillers rewritten. | 4 |

## Facts softened, replaced or removed as unverifiable
- **Removed:**
  - U-Pass referendum "landslide" (2014)
  - W Store "Thank you Mister Goose" pin
  - Flock Stop "24/7 … 3 a.m. sushi"
  - Chaska taking WatCard (not on UW's list)
  - towels lent on WatCard
  - "Laurel Creek muskrats/Caspian terns"
  - V1-roof study spot
  - the heron ponds
  - TMG as a real abbreviation
  - SSO's #GooseWatch
  - WKRPT as the "last subject code"
  - Math C&D's soup schedule
  - Weaver's Arms (reuse)
  - the "random tie-break" on rankings
  - the r/uwaterloo 412-upvote and "Excellent→Good" posts
  - CS 452's "45 to 14" enrolment
  - Iron Warrior's 1980 subtitle
  - Imprint's 2026 "Delulu or trululu"
  - Bill Rosehart as president
  - convocation's exit tradition
  - EngPlay's "Peter Johnson: The Tool Thief"
  - the Lampart "later admitted" detail
- **Softened:**
  - FASS (now "since the 1960s")
  - WPIRG ("since the 1970s")
  - mathNEWS pen names ("most")
  - St. Jerome's (date dropped)
  - Velocity's 2008 residence start (from memory, medium confidence)
- **Still unverified this session, from general knowledge:**
  - BlackBerry facts: the naming-firm seed story, the Bold's leather-look back, Tour CDMA/GSM, the 8800's trackball, DTEK built by TCL, the Porsche's steel frame and leather back
  - ICPC 1994 and 1999
  - the Putnam median
  - Quest term-code format
  - Chem 13 News named for Grade 13 chemistry
  - the Free Chevron, 1976
  - the WCRI 1,300 residents (life.md)
  - the Dillon Francis "first concert in 13 years" and Munsch/Page lines (writer-verified, not rechecked)

## Weakest that remain
- life-watcard is still a list of vendors.
- life-lineups and life-warm-day have one T5 each.
- lore-tool-heist works only if you know the story; most players will get 0–2 details.
- lore-convocation has a generic T1–T2 band. That is fine for a vibe prompt, but it isn't lore.
