# Waterlillion — Round 1 content critique

Scope: all 70 prompts / 1,869 answers in `data/packs/*.json`. The validator passes (`OK: 0 errors`). This round only critiques: nothing in the data or code was changed.
Stress test: `critique/guess-test.mjs` sends 2,331 player-style guesses (15–47 per prompt) through `matchAnswer`. Raw results are in `critique/guess-test-results.json`.

---

## 1. Verdict

1. The bank has a real Waterloo core: Lazeez, geese, traditions, co-op, the Plaza, ION stations. Around it sits about 25 % filler that could be about any mid-sized Ontario town (creeks, neighbourhoods, parks, groceries, fast-food chains, research institutes, job titles). That filler is what makes the game feel like a quiz instead of an in-joke.
2. Fairness is the biggest gameplay risk. The script found **96 valid guesses that are rejected for sure** (33 missing aliases and 63 missing answers). Another **277 plausible guesses are rejected** that need checking. The worst gaps are on the most common inputs: "c&d" on the campus-food prompt, "phone" and "wallet" in the backpack, "laptop" and "pillow" in the residence room, "ECE 250", "Mississauga" as a co-op city, and "Bearinger" and "Davenport" as Waterloo streets.
3. The matcher has three structural holes. Fuzzy matching hands a guess to a different real thing ("dc library" goes to Dana Porter for 20 points, "crumbl" goes to Crumby's Pantry). Common suffixes and word order are not forgiven ("mc building", "e7 building", "201 ixpress", "king st north"). And some generic words sit under T5 answers ("calculator" or "textbook" scores 100).
4. Tiers are mostly sensible, but a few mistakes would feel unfair. Closed venues are in T1 (Fed Hall, Chainsaw). Brand-new people are in T1 (Rosehart). Niche alumni are in T2 (Demaine, Zaharia, Lerdorf). Generic words sit in T5.
5. Most fact lines are accurate and many are lovely (Watcom C built DOOM, the 1982 TOOL theft, the Habitat '69 nickname). But about 190 are filler: address-only, tautological, or "listed on the campus map". A handful touch scandal, vandalism or a memorial. A few will go stale (the $836 co-op fee, "M4 due 2027").

**Tally: 20 KEEP · 33 FIX · 17 CUT.** Cutting 17 and adding the 20 prompts in §5 brings the bank to about 73 prompts, with a far higher share that only a Waterloo student can play.

---

## 2. Scorecard

Fun / Lore / Fair(ness) / Spread on a 1–5 scale.

| id | Fun | Lore | Fair | Spread | Verdict | Reason / fix |
|---|---|---|---|---|---|---|
| campus-buildings | 3 | 4 | 4 | 5 | KEEP | The canonical prompt. Fix "dc library"→DP fuzzy mis-hit; add "X building" suffix handling; drop or flag M4 (not built yet). |
| campus-residences | 3 | 5 | 5 | 3 | KEEP | Closed and knowable. Rewrite the bland court/hall facts (the four courts share their names with Waterloo County's original townships — verify that was the intent). |
| campus-engineering-buildings | 2 | 3 | 4 | 2 | CUT | Subset of campus-buildings; answers are mostly "E2…E7"; 14 answers, no spread. |
| campus-study-spots | 3 | 4 | 3 | 4 | FIX | Add "Empty classrooms" (T2), "Home/bedroom", "Campus cafés", Grad House; alias "my room". Rewrite bland DC/QNC/M3 facts. |
| campus-slc | 3 | 4 | 3 | 4 | FIX | Add "Microwaves" (T2 — the famous SLC microwave line), alias "food court"→Brubakers and "clubs"→Clubs Centre; replace 7 "franchise counter" facts. |
| campus-food | 3 | 4 | 3 | 4 | FIX | **"c&d" and "cnd" are rejected** (only "math c and d" etc. exist) — add a generic C&D answer or alias. Add Grad House. "cafeteria" maps to ML's Diner (should be the res cafs). Overlaps campus-slc/food-coffee. |
| campus-faculties-schools | 2 | 3 | 4 | 3 | CUT | Admin taxonomy (SERS, SEED, SAF). Replace with the "faculty mascot" prompt (§5 #1), which uses the same knowledge but is fun. |
| campus-named-after | 3 | 5 | 4 | 4 | KEEP | Fold in the roads named after people (Tutte Way, Wes Graham Way, Frank Tompa Dr). Alias "ev1"→Isaiah Bowman. |
| campus-landmarks | 4 | 5 | 3 | 5 | KEEP | Great lore. Add Grad House Green; alias "fountain"→MC Egg. Clean the Walking Girl/Convolution/Joy facts (memorial, explosives, smashing). |
| campus-roads | 1 | 3 | 3 | 2 | CUT | 14 answers; "Arts Road"/"Engineering Road" are archive trivia. Move the named roads into campus-named-after. |
| campus-athletics | 2 | 2 | 3 | 3 | CUT | The varsity sports list is the same at every university, and 7 facts read "Men's and women's Warriors teams." |
| campus-libraries-museums | 2 | 3 | 3 | 3 | CUT | Thin (DP, DC plus college libraries). Earth Sciences Museum, Computer Museum and Avedon can move to a "weird things on campus" prompt. |
| campus-tunnels-bridges | 3 | 5 | 2 | 4 | FIX | Nearly every building qualifies, so players just type buildings and can't know which aren't linked. Re-scope to "Name a campus tunnel or bridge" with answers like "E3–E5 glass bridge", "Arts tunnel", "MC–DC bridge (RIP 2024)", "SLC–PAC link". |
| campus-satellite | 3 | 4 | 3 | 3 | KEEP | Rome, Dubai and Huntsville are nice surprises. Alias "architecture school". |
| city-ion-stations | 4 | 4 | 5 | 5 | KEEP | Closed, complete set (all 19 LRT stops are present) and ties in to the ION score theme. |
| city-grt-routes | 3 | 4 | 2 | 3 | FIX | Wikipedia's UW Station list is 9, 13, 19, 30, 31, 201 plus GO 17/25/30. **Verify** that 202, 12 and 29 really "stop at UW". Alias "201 ixpress" and "202 university" (both rejected). |
| city-streets | 2 | 2 | 1 | 4 | FIX | Too open: Bearinger, Davenport, Parkside, Ira Needles, William, Balsam and Princess St are all rejected. Re-scope to "a street in Northdale / the student strip" (closed, lore-y), or CUT. |
| city-parks-trails | 2 | 2 | 2 | 3 | CUT | Generic and open; students rarely know most of these. |
| city-uptown | 3 | 3 | 3 | 3 | FIX | Fine but mild. Add aliases "rink"→Public Square and "busker carnival"; drop Sun Life (an office isn't a place to visit). |
| city-shopping | 2 | 3 | 3 | 3 | FIX | Add Campus Court (verify), Sunrise Centre (verify); fact lines are bland. |
| city-nearby-towns | 2 | 2 | 1 | 4 | CUT | "Within about an hour" can't be adjudicated (Erin and Tavistock are rejected; Simcoe, Grimsby, St. Catharines are arguable). Dry. |
| city-known-for | 4 | 4 | 3 | 4 | KEEP | Good vibe. Add "Snow/long winters", "Students", "Being boring" and "Busker Carnival". |
| city-neighbourhoods | 1 | 2 | 2 | 2 | CUT | Residents' associations; 6 facts say "registered with the City of Waterloo". |
| city-student-housing | 4 | 5 | 2 | 4 | FIX | Lore-rich but stale-prone. **Verify** CSL's Fergus/Hespeler/Bridgeport/Preston House names and addresses; add Luxe and KW4Rent (verify). |
| city-festivals | 3 | 3 | 3 | 4 | FIX | Add Wonders of Winter and Doors Open (verify). Consider "St. Patrick's Day on Ezra", written cleanly. |
| city-getting-to-toronto | 4 | 4 | 4 | 3 | KEEP | Relatable. Add a generic "bus" alias→GO bus, and Rider Express (verify). |
| city-attractions | 2 | 2 | 3 | 3 | CUT | Tourism-board list. Fold Bingemans, Chicopee and THEMUSEUM into "fun things to do in Waterloo (yes, really)" (§5 #7). "St. Jacobs Market" is rejected here. |
| city-water | 1 | 2 | 3 | 2 | CUT | Creeks "studied in subwatershed plans". |
| food-plaza | 5 | 5 | 3 | 5 | KEEP | Top-3 prompt. Replace address-only facts with dish lore. Mel's and Kenzo (Campus Court) will be typed and rejected; widen the note to "Plaza or Campus Court" or accept that. |
| food-bubble-tea | 4 | 4 | 3 | 3 | KEEP | Add Tsujiri drinks and Tiger Sugar/OneZo/Machi Machi if real (verify). Alias "coco fresh". 8 facts are address-only. |
| food-near-campus | 3 | 4 | 2 | 4 | FIX | "NOT in the Plaza" rejects the reflex answer (Lazeez). Re-scope to "the King & University strip" (Morty's, Gino's, Smoke's, Burrito Boyz, Mozy's, Philthy Philly's, Bhima's…). 12 address-only facts. |
| food-late-night | 4 | 5 | 3 | 3 | FIX | Only 15 answers. Add Tim Hortons, McDonald's, Domino's, Pizza Pizza, Mel's and Shawerma Plus (all verify hours). |
| food-uptown | 3 | 3 | 3 | 4 | FIX | Add The Bauer Kitchen (rejected). **Settlement Co. and Babylon Sisters are both at "23 King St N"** — verify. |
| food-pizza | 3 | 3 | 3 | 4 | FIX | 18 facts are pure addresses ("At 668 Erb St W."). Add Pizza Hut/Topper's/241/Pizza Depot if present (verify). Alias "score". |
| food-lazeez | 5 | 5 | 4 | 4 | KEEP | Best prompt in the bank. Alias "mixed on the rocks"; add "Pop/soft drinks". "donair" maps to the T4 sauce, though players mean the meat (Lunch Box donair). |
| food-groceries | 2 | 2 | 3 | 3 | CUT | National chains. T&T, Farah and Waterloo Central can move to a student-staples or Plaza prompt. |
| food-coffee | 3 | 3 | 3 | 4 | FIX | Overlaps campus-food and food-uptown. Aliases "math cnd" and "eng c&d" are rejected. Either merge into "Name a café a UW student studies in", or dedupe. |
| food-bars | 4 | 5 | 3 | 4 | FIX | Re-tier: Fed Hall T1→T3 (closed as a bar since ~2015), Chainsaw T1→T3 (closed 2020), Wilf's T5→T3. Add The Turret (Laurier; verify current). |
| food-noodles-sushi | 2 | 3 | 2 | 3 | CUT | Three-way overlap with plaza/near-campus/uptown; open set; 12 address-only facts. |
| food-fast-food | 2 | 2 | 2 | 3 | CUT | National chains (KFC, Wendy's, A&W, Osmow's, Chipotle all verify-rejected). |
| food-dessert | 3 | 3 | 3 | 3 | FIX | **"crumbl" is accepted as Crumby's Pantry (T4)**. Add Crumbl/Marble Slab if present (verify). 9 address-only facts. |
| food-student-staples | 4 | 3 | 4 | 4 | KEEP | Add Oatmeal, Soup and Sandwiches. |
| life-complaints | 5 | 4 | 3 | 4 | FIX | Add "Construction" (M4 and the ION era), "Profs/TAs" and "Group projects" — all rejected today. |
| life-geese | 5 | 5 | 4 | 4 | KEEP | Star prompt. Add aliases "chase cyclists" and "wake you up"; add "Fight each other". |
| life-exam-season | 4 | 3 | 4 | 4 | FIX | "calculator" scores T5 (100). Move that alias to a T2 "Buy/borrow a calculator", or delete it. Add "Sleep/nap". |
| life-backpack | 3 | 2 | 2 | 3 | CUT | Generic. Phone, wallet and mouse are all rejected. If kept, add them plus "bus pass". |
| life-winter-survival | 3 | 3 | 3 | 4 | FIX | Add Humidifier and Earmuffs (rejected), plus Soup and Snow tires. |
| life-late-to-class | 4 | 4 | 3 | 4 | KEEP | Add "Couldn't find parking". |
| life-lineups | 3 | 4 | 3 | 3 | FIX | "calculator" scores T5. Add aliases "lazeez"→Plaza food and "starbucks". |
| life-res-room | 3 | 2 | 2 | 3 | FIX | **Laptop, pillow/bedding, closet, trash can and rug are all rejected**; "textbook" scores T5. Needs 10+ everyday nouns. |
| life-coop-cities | 4 | 4 | 3 | 4 | FIX | Add Mississauga (T2) and Los Angeles/LA (T3); verify Kirkland, Dublin, Zurich, Amsterdam. |
| life-coop-process | 4 | 5 | 3 | 4 | KEEP | Add "Selected for interview" and "Unmatched"; verify "Shortlist". Drop the $836 figure from the fact. |
| life-websites | 4 | 5 | 3 | 4 | FIX | Add RateMyProfessors and ChatGPT (both rejected); verify Ed Discussion and UW GitLab. |
| life-languages | 3 | 4 | 3 | 4 | FIX | Add Bash/shell (CS 246) and Maple (math courses). Verify Rust (ECE 459), Verilog, Fortran (WATFOR era), μC++ (CS 343) and Joos (CS 444). |
| life-coop-jobs | 2 | 2 | 3 | 3 | CUT | Job titles are the same at every co-op school. |
| life-frosh-mistakes | 4 | 4 | 2 | 4 | FIX | Open vibe. Add "Joining too many clubs", "Not sleeping", "Not reading the outline". |
| people-alumni | 4 | 5 | 3 | 5 | FIX | Add Bill Tatham and Rod Coutts (buildings are named after them!), Ophelia Lazaridis; alias "mosca". Re-tier: Demaine and Zaharia T2→T3, Lerdorf T2→T3. Verify Glenn Howard and Celeste Anderson. |
| people-companies | 3 | 5 | 3 | 4 | KEEP | Add Janna Systems (→Tatham Centre). Verify Voiceflow, Sortable and Ritual. |
| people-kw-tech | 2 | 3 | 2 | 3 | CUT | Open set; overlaps people-companies. Several facts are shaky (MasterClass, OVHcloud, Carta-from-Kik — verify). |
| people-coop-employers | 4 | 3 | 3 | 4 | KEEP | Good vibe, but the facts are generic company bios — give them a UW angle or keep them short. |
| people-presidents | 2 | 5 | 4 | 3 | FIX | Re-tier Rosehart T1→T2 (installed Oct 2026). Make the prompt more fun: "Name someone a UW building is named after" already covers half of it. |
| people-professors | 3 | 5 | 2 | 4 | FIX | Missing the teaching legends students actually know: Brad Lushman (CS 246), Peter Buhr (CS 343, μC++), Craig Kaplan (the "hat" einstein tile); verify Ragde, Vasiga and Munro. |
| people-institutes | 1 | 3 | 2 | 3 | CUT | 14 tautological facts ("UW's institute for water research."). |
| people-clubs-teams | 4 | 5 | 3 | 4 | KEEP | Add SciSoc and alias "fsae"; verify the Warriors Band and ICPC team. |
| people-traditions | 5 | 5 | 3 | 5 | FIX | Aliases "pig", "dinosaur", "cookie" and "lion" are rejected. Add NEAC, the Math Dance / Pink Tie Pledge and Jerome the lion (STJ). "Fourth-Year Prank Day" isn't on EngSoc's list — verify. |
| people-courses | 4 | 5 | 2 | 5 | FIX | Add ECE 250 and MATH 119 (rejected); verify MATH 118/128, PHYS 121, CHEM 120, BIOL 130, CS 136L, CS 360/454, CO 487, STAT 240, ECE 222 and SE 212. 18 tautological facts. |
| people-eng-programs | 2 | 3 | 5 | 2 | FIX | Closed but flat. Merge with math programs into "Name a UW program by its nickname" (§5 #5). |
| people-math-programs | 2 | 4 | 3 | 3 | FIX | As above. |
| people-rivals | 4 | 3 | 3 | 4 | KEEP | Add UIUC; verify University of Washington (the *other* UW — a great fact). Replace generic facts (Harvard 1636, McGill 1821). |
| people-inventions | 4 | 5 | 3 | 4 | KEEP | Add the "hat" einstein tile, Bertie the Brain (Kates), Rambo (Morrell), ECDSA (Vanstone), chirped pulse amplification (Strickland) — the note already counts faculty. |

---

## 3. Matching failures

Legend: **ALIAS** = the answer exists but this text is rejected. **MISSING** = valid answer absent. **VERIFY** = probably valid; check before adding. **WRONG** = accepted for the wrong answer. Full per-guess data is in `guess-test-results.json`.

Totals: 2,331 guesses; 1,948 behaved as expected. There are 33 ALIAS misses and 63 MISSING answers (**96 valid-but-rejected**), plus 277 VERIFY-rejected. 3 guesses are mis-mapped to the wrong answer. There are 0 false accepts among the 150 clearly-wrong guesses. 4 tier exploits were found (generic word → T5/T4).

### Wrong-but-accepted (fix first)
- **campus-buildings**: "dc library" → *Dana Porter Library (T1)*. It is fuzzy within 2 of the alias "dp library". Add "dc library" to DC, and see systemic fix S2.
- **food-dessert**: "crumbl" → *Crumby's Pantry (T4)*. The fuzzy match hits a loose key ("crumby"). Crumbl is a different chain.
- **campus-food**: "cafeteria" → *ML's Diner (T3)*. Players mean the residence cafeterias.
- **food-lazeez**: "donair" → *Sweet Donair Sauce (T4)*. Players mean the meat. Move "donair" to the Lunch Box answer, or add a "Donair" answer.

### Tier exploits (generic word scores a deep-cut tier)
- life-exam-season "calculator" → Pink Tie (T5, 100).
- life-lineups "calculator" → Pink Tie calculators (T5).
- life-res-room "textbook" → Unopened textbook (T5).
- life-backpack: "pink tie" (T5) is fine, but "calculator" correctly gets T2 there. Copy that pattern: generic word = common answer, specific phrase = deep cut.

### Valid-but-rejected, by prompt (confirmed)
- **campus-buildings**: ALIAS "mc building", "qnc building", "e7 building" (systemic S1).
- **campus-engineering-buildings**: ALIAS "architecture", "carl pollock".
- **campus-study-spots**: ALIAS "my room"→Residence study rooms. MISSING "empty classroom".
- **campus-slc**: ALIAS "food court"→Brubakers, "clubs"→Clubs Community Centre. MISSING "microwaves".
- **campus-food**: ALIAS **"c&d", "cnd"**, "eng c&d". MISSING "grad house".
- **campus-named-after**: ALIAS "ev1"→Isaiah Bowman Building.
- **campus-landmarks**: ALIAS "fountain"→MC Egg. MISSING "grad house green".
- **campus-athletics**: ALIAS "football field"→Warrior Field. MISSING "weight room / fitness centre".
- **campus-libraries-museums**: ALIAS "avedon".
- **campus-satellite**: ALIAS "architecture school".
- **city-grt-routes**: ALIAS "201 ixpress", "202 university" (the reverse word order works; S3).
- **city-streets**: ALIAS "king st north". MISSING Bearinger, Davenport, Parkside, Ira Needles, William St, Balsam, Princess St. VERIFY Marshall, Euclid, Moore, Dearborn.
- **city-parks-trails**: MISSING Lakeside Park. VERIFY Dumfries CA, Clair Lake Park, Mill Race Trail, Grand Trunk Trail.
- **city-nearby-towns**: MISSING Erin, Tavistock. VERIFY Ancaster, Dundas, Caledonia, Simcoe, Tillsonburg, Grimsby, St. Catharines, Mitchell, Grand Valley, Mount Forest.
- **city-attractions**: ALIAS "doon pioneer village". MISSING St. Jacobs Farmers' Market. VERIFY Sportsworld, Waterloo Park animal farm.
- **food-bubble-tea**: ALIAS "coco fresh". VERIFY Tsujiri, Tiger Sugar, OneZo, Machi Machi, Tea Shop 168.
- **food-uptown**: MISSING The Bauer Kitchen. VERIFY Taco Farm, Vincenzo's counter.
- **food-pizza**: ALIAS "score". VERIFY Pizza Hut, Topper's, 241 Pizza, Pizza Depot, Pizzaville.
- **food-lazeez**: ALIAS "mixed on the rocks". MISSING pop/coke. VERIFY pickles/turnips, generic "salad".
- **food-coffee**: ALIAS "math cnd", "eng c&d". VERIFY Second Cup, Balzac's.
- **food-student-staples**: MISSING oatmeal. VERIFY toast, soup, sandwich.
- **food-late-night**: VERIFY McDonald's, Tim Hortons, Domino's, Pizza Pizza, Mel's, Shawerma Plus, Popeyes.
- **food-near-campus / food-fast-food**: VERIFY McDonald's (King N), Chipotle, Osmow's, Wendy's, Pita Pit, KFC, A&W, Taco Bell, Mary Brown's, Five Guys.
- **life-complaints**: MISSING construction, profs/TAs, group projects. VERIFY sleep, Laurier, elevators, Crowdmark.
- **life-exam-season**: MISSING sleep. VERIFY gym, ChatGPT, going home.
- **life-backpack**: MISSING phone, wallet, mouse. VERIFY bus pass→WatCard, thermos, gum, planner, glasses.
- **life-winter-survival**: MISSING humidifier, earmuffs. VERIFY soup, snow tires, car, thermos.
- **life-late-to-class**: MISSING parking. VERIFY elevator, gym, chatting, bike.
- **life-lineups**: MISSING lazeez (alias), starbucks. VERIFY Fed Bus, grad photos, bottle filler, convocation.
- **life-res-room**: MISSING laptop, pillow, blanket (→Bedding), closet, trash can, rug. VERIFY plants, microwave.
- **life-coop-cities**: MISSING Mississauga, Los Angeles, "LA". VERIFY Kirkland, Burnaby, Dublin, Zurich, Amsterdam, Singapore, Hong Kong, Edmonton, Brampton, Oakville, Pittsburgh.
- **life-coop-process**: MISSING "selected for interview", "unmatched". VERIFY shortlist, sequence, job description.
- **life-websites**: MISSING RateMyProfessors, ChatGPT. VERIFY Ed Discussion, UW GitLab, GitHub, Instagram, Wolfram Alpha.
- **life-languages**: MISSING Bash, Maple. VERIFY Rust, JavaScript, TypeScript, SystemVerilog, Prolog, Fortran, COBOL, Pascal, μC++ (accepted as C++ — fine), Joos, C#.
- **life-coop-jobs**: MISSING security engineer.
- **life-frosh-mistakes**: MISSING "too many clubs". VERIFY not sleeping, partying, not reading the outline, staying in your room.
- **people-alumni**: ALIAS "mosca". MISSING Bill Tatham, Rod Coutts. VERIFY Ophelia Lazaridis, Ian Goldberg (UW BMath?), Mike Morrice.
- **people-companies**: MISSING Janna Systems. VERIFY Voiceflow, Sortable, Ritual, Wattpad, COM DEV.
- **people-professors**: MISSING Craig Kaplan, Brad Lushman, Peter Buhr. VERIFY Troy Vasiga, Ian Munro, Prabhakar Ragde, William Cook, Chris Godsil.
- **people-institutes**: ALIAS "balsillie", "cybersecurity", "climate institute".
- **people-clubs-teams**: ALIAS "fsae". MISSING SciSoc.
- **people-traditions**: ALIAS "dinosaur"→Cobalt, "cookie"→Conrad the Cookie, "pig"→Porcellino. MISSING NEAC, Math Dance, Jerome the lion (and "lion").
- **people-courses**: MISSING ECE 250, MATH 119 (and see the VERIFY list in the scorecard).
- **people-rivals**: MISSING UIUC. VERIFY University of Washington, IIT, Tsinghua, ETH Zurich, Princeton.
- **people-inventions**: VERIFY einstein "hat" tile, chirped pulse amplification, ECDSA, Rambo, Turing (language), Bertie the Brain, Instacart.

### Tier corrections
| prompt | answer | now | should be | why |
|---|---|---|---|---|
| food-bars | Fed Hall | T1 | T3 | closed as a bar ~2015 (Imprint); no current student has been |
| food-bars | Chainsaw | T1 | T3 | closed April 2020 |
| food-bars | Wilf's | T5 | T3 | every Laurier-adjacent student knows it |
| food-bars | The Bombshelter/Bomber | T1 | T1 ✓ | reopened 2025 as The Bomber (verified) |
| people-presidents | Bill Rosehart | T1 | T2 | installed Oct 2026 |
| people-alumni | Erik Demaine / Matei Zaharia / Rasmus Lerdorf | T2 | T3 | niche outside CS |
| people-alumni | Disguised Toast | T2 | T1–T2 | the most-recognised name for under-25s after Vitalik |
| people-professors | Larry Smith | T1 | T2 | famous, but less of a reflex than Strickland |
| campus-faculties-schools | United College | T2 | T3 | renamed 2022; most say "St. Paul's" (alias OK) |
| people-traditions | Goose Watch map | T3 | T2 | posted every spring; very well known |
| life-exam-season / life-lineups / life-res-room | generic calculator / textbook | T5 | T2 | see the tier exploits above |
| life-coop-cities | London (→ London, UK) | T5 | — | "london" probably means London, ON for many players; it scores T5 now. Add London, Ontario at T4. |
| city-grt-routes | 201 iXpress | T1 | T2 | ION (301) is the only true reflex; few know the 201 |

### Systemic matcher weaknesses
- **S1. Generic suffix words aren't dropped.** "building", "hall", "centre", "station", "st/street north", "restaurant", "cafe" and "pizza" cause misses. Add a per-category set of trailing words to strip when matching. Do it as an extra fallback level, never on the answer side when it would make two answers collide.
- **S2. Fuzzy matching lands on a different real entity.** "dc library" goes to "dp library" and "crumbl" to "crumby". Rule: never allow a fuzzy edit inside a token of ≤ 3 letters (the codes DC, DP, MC, ML), and never fuzzy-match when the guess's first token differs from the key's first token by an edit (this protects brand names).
- **S3. No word-order tolerance.** "201 ixpress" vs "ixpress 201", and "202 university". Add token-multiset equality as a match level (it is digit-safe).
- **S4. The same entity has different aliases in different prompts.** CPH has "carl pollock" in neither prompt; C&D has a dozen spellings spread across 4 prompts. Introduce a shared `entities` alias table that prompts can reference.
- **S5. Tier placement of generic aliases.** Add a validator warning: an alias that is a single common noun ("calculator", "textbook", "pizza", "coffee") must not sit on a T4–T5 answer.
- **S6. Notes can't rescue a natural reflex answer.** food-near-campus excludes the Plaza and food-plaza excludes Campus Court, yet players will type Lazeez and Mel's. Prefer scopes that include the reflex answer.

---

## 4. Fact-line problems

Facts checked against sources this round:
- E7 was renamed the Pearl Sullivan Engineering Building in Nov 2025 ✓.
- The Bombshelter reopened as a study lounge in 2023, became SmashBites in 2024 and returned as The Bomber in 2025 ✓. The facts in three prompts are consistent.
- The goose statue: WUSA, 2024, about $33k ✓.
- Main Path was renamed Two Row Path in 2025 ✓.
- Rosehart was installed in Oct 2026 as the 8th president ✓.
- Bachher is the 12th chancellor ✓, and Barton served 6 years ✓.
- The TOOL: 60-inch Ridge Tool wrench, Oct 5 1968, stolen by U of T in 1982, bare-handed only for Iron Ring holders ✓.
- The pink tie was 85 ft and went up in 1968 ✓.
- Disguised Toast, Stella Meghie and Cole Pearn all attended UW ✓.
- Waddleloo was created by student Anirudh Dabas; Imprint covered it in April 2026 ✓ (the launch year is not confirmed).

**Accuracy / verify**
- city-grt-routes: 202, 12 and 29 are not among the routes listed at UW Station (9, 13, 19, 30, 31, 201; GO 17, 25, 30). Verify that they serve campus, or fix the prompt to "near UW".
- food-uptown: Settlement Co. and Babylon Sisters are both given as **23 King St N**. One is wrong.
- campus-landmarks / Joy: "where grads put iron rings on a pinky" — unverified, and Imprint doesn't say it. It also says the work was "found smashed"; Imprint says a delivery truck backed into it. Suggested: *"Theodore Harlander's 1971 concrete figures by SCH, removed after a delivery truck backed into them in 2004."*
- people-traditions / Fourth-Year Prank Day: not on EngSoc's traditions list (Tool, Hymn, Purpling, NEAC, Leather Jackets, Iron Ring, Coveralls, Crest). Verify it, or cut it and add **NEAC**.
- campus-athletics / Hockey "CIF seats about 700"; life-geese / Chase "UW once released a video…"; people-alumni Glenn Howard and Celeste Anderson — verify.
- people-kw-tech: MasterClass Waterloo office, OVHcloud (2024), EPAM (2021) and "Carta began with a team from Kik" — verify all four.
- city-student-housing: CSL "Fergus/Hespeler/Bridgeport/Preston House" names and addresses — verify.

**Off-tone (the brief: no crimes, deaths, scandal)**
- campus-athletics / Football: *"suspended its 2010 football season after a steroid-testing scandal."* → *"Warriors football plays its home games at Warrior Field on north campus."*
- campus-landmarks / Walking Girl: drop "a memorial" → *"Almuth Lütkenhaus's 1972 bronze in ML's lower level, facing EV1."*
- campus-landmarks / Convolution: drop "blown up with explosives" → *"Ed Zelenak's 1968 red fibreglass sculpture that once stood outside Physics."*
- city-parks-trails / RIM Park: "its financing deal sparked a judicial inquiry" → *"Named for BlackBerry-maker RIM, which paid for the naming rights."* (verify) — or simply *"East Waterloo's sprawling sports park, named for BlackBerry's maker."*
- campus-landmarks / Porcellino: "engineers kidnapped it in 1991 and 2022" is a light-hearted prank, so it's OK, but keep the word "kidnapped" playful.

**Stale-prone**
- life-coop-process / Co-op fee: "$836 per installment in 2026/27" → *"Paid in instalments spread over several terms — including the ones when you're still job hunting."*
- campus-buildings / M4: "due around 2027" will go stale and the building isn't open. Drop it until it opens, or use *"Math's next building, rising beside MC where the MC–DC bridge used to be."* (verify location wording).
- people-presidents / Vivek Goel "2021–2026" ✓, but add the month when the bank is next refreshed.

**Bland or tautological — rewrite or cut (about 190 lines; worst clusters)**
- food-pizza (18): "At 668 Erb St W.", "At 255 Toll Gate Blvd." etc. → give each a hook (Campus Pizza's late hours, Gino's 4 a.m., Little Caesars by ICON), or cut the T4–T5 addresses.
- people-courses (18): "CS 245 :: Logic and Computation." → give each the thing students know: *"CS 241 — where you build an assembler and a compiler."* ✓ is the model. For example *"CS 343 — concurrency taught in μC++, Peter Buhr's C++ dialect."* (verify).
- campus-athletics (14): "Men's and women's Warriors teams." ×7.
- people-institutes (14): "Water Institute :: UW's institute for water research."
- food-fast-food (14), food-noodles-sushi (12), food-near-campus (12): address-only.
- city-neighbourhoods (6): "…registered with the City of Waterloo."
- city-water (4): "studied in subwatershed plans."
- campus-slc (7): "One of the franchises in the SLC." → for Turnkey-style facts; e.g. Pizza Pizza → *"Also in South Side Marketplace — one of the few chains on campus twice."* (verify).
- campus-residences: Beck Hall / Eby Hall "One of the two halls in UW Place" ×2. The four courts → *"One of four UW Place courts that share their names with Waterloo County's original townships."* (verify intent).
- campus-landmarks / campus-study-spots meta lines: "marked on the official campus map" ×3, "Listed by the Library as an official study spot".
- campus-engineering-buildings / QNC: "a milestone on Waterloo Engineering's own history timeline" (meta).
- city-streets / Lodge Street: "true deep cut" (meta).
- food-lazeez: "One of the salads on the menu" ×3.
- people-rivals: Harvard "founded in 1636", McGill "founded in 1821", UBC "big research university" — no UW angle. Use the UW connection or cut.
- people-coop-employers: most facts are generic company bios (Stripe's founders, Netflix culture). Prefer UW-tied facts where true (Databricks ✓ already does this).

**Missed lore (verified this round — use it)**
- people-traditions / Pink Tie: *"Frosh earn their tie by learning the Math Dance and reciting the Pink Tie Pledge."*
- people-traditions / Tie Guard: *"Started by grad Marco Koechli after the tie kept getting sabotaged; now a 24-hour O-Week post."*
- people-traditions / King Warrior: *"Before him, Donald Brown drove a 1914 Model T around the football field dressed as a warrior."*
- people-traditions / Toast Time: *"United College's nightly cafeteria ritual: a trolley of bread and toasters."*
- people-traditions / Conrad the Cookie: *"Named for Grebel's famous cookies."*
- people-traditions / Porcellino: *"One of a few replicas of Florence's Il Porcellino, donated in 1978 by math prof Henry Crapo."*
- people-traditions / new answer **Jerome the lion** (STJ): *"Named for the saint who pulled a thorn from a lion's paw."*
- people-alumni / Disguised Toast: *"Finished a three-year UW math degree in 2013 after starting in CS."*
- people-alumni / Cole Pearn: *"A 2006 UW mech grad who won the 2017 NASCAR Cup title as a crew chief."*

---

## 5. What a great Waterlillion prompt looks like

### Eight rules
1. **Waterloo-only hook.** If a student from Western could fill the list, cut it. Lazeez, geese, the TOOL and the ION pass this test; fast food, parks, creeks and job titles fail it.
2. **Closed, knowable answer space.** The player should know they're right before they hit Enter. Prefer naturally finite sets (ION stations, mascots, CEMC contests, Lazeez's menu) or tight scopes. Never use "a street / town / restaurant in X".
3. **T1 is the reflex of a first-year *today*.** Closed venues and new appointees are never T1–2. Deep cuts should be famous-once lore (Bertie the Brain, the Red Room, the 1982 TOOL heist), not administrative obscurity (SERS, the Survey Research Centre).
4. **Generic words go to the common answer.** "calculator" is T2; "Pink Tie calculator" is T5. A single common noun must never score T4–T5.
5. **Vibe prompts need every everyday noun.** At least 30 answers, with aliases for the boring obvious stuff (phone, laptop, pillow, parking). Rejecting "phone" in a backpack prompt breaks trust for the rest of the ride.
6. **Every fact is a "huh!" you'd repeat at the Plaza.** A date, a name origin, a prank, a number. No address-only, tautological or "listed on the map" lines. No scandals, deaths, vandalism or memorials.
7. **One arena per prompt.** No answer should appear in more than about 3 prompts; campus-food, campus-slc, food-coffee and food-fast-food all fight over the same Tims.
8. **Words that invite argument and identity.** "Name something UW students complain about" beats "Name a UW faculty, school or affiliated college". Notes set scope; they shouldn't apologise.

### 20 new prompts (seed answers; "(v)" = verify before shipping)
1. **"Name a UW faculty or college mascot."** — Pink Tie / Pinky (Math), the TOOL (Eng), Porcellino (Arts), the Big Banana (Environment), Cobalt the dinosaur (Science), Arriba the Amoeba (Science, 1997–2019), AHSSIE the kangaroo (Health), King Warrior (Athletics), Conrad the Cookie (Grebel), Toast (United), Reni the Moose (Renison), Jerome the lion (St. Jerome's). *All verified on UW's "Meet the mascots" page.*
2. **"Name a CEMC math or computing contest."** — the contests nearly every UW student wrote in high school: Gauss, Pascal, Cayley, Fermat, Euclid, Fryer, Galois, Hypatia, CCC, CCO (v), Beaver Computing Challenge, CIMC (v), CSMC (v), CTMC (v).
3. **"Name a UW thing with 'Wat' in its name."** — WatCard, WatIAM, WATFOR, WATFIV, WATBOL, Watcom, WATonomous, WAT.ai, WatCAR, WatPD, WaterlooWorks, Waterloop, WatSPEED (v), WatSFiC (v).
4. **"Name a Waterloo that isn't the university."** — Battle of Waterloo (Belgium), ABBA's "Waterloo", London Waterloo station, Waterloo Bridge, "Waterloo Sunset" (The Kinks), Waterloo, Iowa, Waterloo, Quebec, Waterloo Region, Waterloo Park, Waterloo Brewing, "Waterloo Road" (TV), Waterloo Sparkling Water (v), Waterloo Black Hawks (v).
5. **"Name a UW program by its nickname."** — Tron (Mechatronics), SYDE, Nano, SE, CFM, ActSci, AFM, Math/BBA, CS/BBA, GBDA (v), Kin, BME, MSCI/Mgmt, PMATH, AMATH, C&O, Arch.
6. **"Name something in Waterloo that BlackBerry money built or named."** — QNC (Mike & Ophelia Lazaridis), Perimeter Institute, IQC, RIM Park, East Campus ("the BlackBerry buildings"), CIGI (Balsillie), Balsillie School, Lazaridis Hall (Laurier) (v), Lazaridis School of Business & Economics (v), Mike Lazaridis Theatre of Ideas (v), Stephen Hawking Centre (v).
7. **"Name something fun to do in Waterloo. (Yes, really.)"** — Phil's, Hack the North, Oktoberfest, Bingemans, Chicopee, Princess Cinemas, Ethel's, Canada Day at Columbia Lake, St. Jacobs Market, Waterloo Park animal farm, Busker Carnival, board-game cafés (Games on Tap), skating at the Public Square, the Bomber.
8. **"Name a UW acronym everyone uses."** — SLC, PAC, DC, MC, DP, CIF, REV, V1, UWP, CMH, WW (WaterlooWorks), PD, AOJ, WUSA, C&D, SYDE, CFM, AFM, ION, GRT, HTN.
9. **"Name something you'd find in MC."** — the Comfy Lounge, Math C&D, the MathSoc office, pink tie memorabilia, the CS Club office (v), the bridge to QNC, Quasar (the wooden sculpture), the MC Egg outside, the Red Room (former, IBM 360/75), computer labs, MathSoc calculator sales, mathNEWS racks (v).
10. **"Name something UW made because of the geese."** — the Goose Watch map, Waddleloo, the goose statue at the PAC, the "Thank Mr. Goose" pin (W Store), goose plushies, goose stickers, the Pride goose sticker (W Store), giant goose games (Library) (v), the goose-avoidance video (v), Scholar the Goose (Library) (v).
11. **"Name something that happens in Orientation Week."** — pink tie handout, the Math Dance, the Pink Tie Pledge, Tie Guard, yellow hard hats, purpling, Black & Gold Day (v), the clubs fair, campus tours, WatCard photo, frosh kit/T-shirt, the Big Banana, residence floor events, Bus Push (v).
12. **"Name something you can pay for with your WatCard."** — Brubakers, Tim Hortons on campus, residence cafs (meal plan), printing, res laundry, the W Store, vending machines (v), C&D (v), Grad House (v), off-campus WatCard merchants (v), FedBus tickets (v).
13. **"Name a Laurier thing every UW student knows."** — Golden Hawks, Wilf's, The Turret (v), Lazaridis Hall, Ezra Avenue, the Laurier/UW BBA double degree, purple and gold, Laurier-Waterloo Park ION stop, Bricker Academic Building, Laurier Brantford, the Dining Hall (v), Alumni Field (v).
14. **"Name a campus nickname for a place or thing."** — the Sugar Cube (DP), the Egg (MC fountain), the Comfy, the Bomber, Fed Hall, Grad House, the Plaza, Habitat '69 (REV), the glass bridge (E3–E5), the Arts Quad, the Hub (Hagey), the Red Room, the BlackBerry buildings.
15. **"Name something a UW design team has built."** — a solar car (Midnight Sun), a high-power rocket (Rocketry), an electric race car (Formula Electric), a concrete toboggan, a concrete canoe, a hyperloop pod (Waterloop), a CubeSat (Orbital), drones (WARG), a planetary rover (Robotics Team), a steel bridge, a self-driving car (WATonomous), a Baja off-roader, chips (Hacker Fab).
16. **"Name a classic r/uwaterloo post."** — goose sightings, "chance me" admissions posts, the 0-interviews co-op post, "rate my schedule", "is CS 246 hard?", lost WatCard, Lazeez reviews, Hack the North acceptances, sublet ads, ION delays, Laurier memes, "where to study", "how bad is first-year engineering?", course-selection outrage.
17. **"Name a Waterloo Region place named after a founding family."** — Erb Street (Abraham Erb), Schneider Haus (Joseph Schneider), Brubacher House, the Breithaupt Block, Lang Tannery (Communitech) (v), the Huether Hotel (v), the Bauer lofts (v), the Seagram Lofts, Eby farmstead in Waterloo Park (v), Snyder's Flats (v), Bechtel Park (v).
18. **"Name something UW did first in Canada."** — Canada's first Faculty of Mathematics (1967), large-scale co-op engineering (1957) (v), WATFOR (v), the Software Engineering degree (v), Nanotechnology Engineering (v), the computerized OED (v), one of the first .ca domains (v). *Verify-heavy; ship only the confirmed answers.*
19. **"Name something that goes wrong in a 300-person lecture."** — the projector won't connect, the mic squeals, someone's alarm goes off, the Wi-Fi dies, the clicker poll fails, the recording didn't start, a fire alarm, the latecomer door slam, someone eats loud chips, the prof's laptop updates, no outlets, the wrong slides, the room changed.
20. **"Name something on a WaterlooWorks job posting."** — job title, job ID, region, number of openings, level (Junior / Intermediate / Senior), targeted degrees and disciplines, job summary, required documents, application deadline, compensation and benefits, work-term duration, special requirements, the Shortlist button (v), the Apply button.
