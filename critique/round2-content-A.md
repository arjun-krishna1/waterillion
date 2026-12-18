# Round 2 content, final edit A: campus, food and city (34 prompts)

Editor A, Dec 2026. All edits are scripted and can be re-run against the writers' files:
`critique/orig-A/*.json` (the writers' versions, untouched) → `node critique/editA-{campus,food,city}.mjs` →
`data/packs/*.json`. The helper is `critique/editA-lib.mjs`. `critique/overlapA.mjs` lists answers accepted by 4 or
more prompts.

Checks:
- `node tools/validate.mjs` passes on all three packs with 0 errors and 0 warnings.
- The guess tests all pass: campus 876/876, food 764/764, city 716/716. Each prompt got 15–27 new adversarial
  guesses in an `EXTRA` block.

## Counts

| | campus | food | city | total |
|---|---|---|---|---|
| answers added | 19 | 1 | 5 | **25** |
| answers removed | 4 | 2 | 1 | **7** |
| answers re-tiered | 39 | 25 | 5 | **69** |
| fact lines rewritten (not counting new answers) | 47 | 64 | 29 | **~140** |
| aliases added | 195 | 171 | 133 | **~500** |
| nopes added / cut / reworded | 4 / 2 / 7 | 6 / 1 / 4 | 2 / 2 / 2 | **12 / 5 / 13** |
| prompts reworded (notes folded in or deleted) | 10 | 7 | 4 | **21** |

Only two notes remain:
- campus-bridges-tunnels: "Say which buildings it joins."
- food-legendary-order: "Name the dish, not just the place."

### Matcher trap found and fixed
A parenthetical in a display name is an automatic alias. These names let a plain guess score an answer it didn't name:
- "Goose statue (PAC)" accepted "pac" on the landmarks prompt.
- "Sedra Student Design Centre (E5)" accepted "e5" on the named-after prompt, and E5 isn't named after anyone.
- "Bon Appétit (DC)" accepted "dc" for 100 points.
- "Williams Fresh Cafe (EV3)" accepted "ev3" on the gone-or-renamed prompt.
- "Convolution (sculpture)" and "Joy (sculpture)" accepted any "sculpture".
- "The Festival Room (SCH)" accepted "sch".
- "Columbia Lake Village (north campus)" shadowed R+T Park's "north campus".

All of these were renamed. Writers in the other packs should check for the same trap.

## Per prompt (what changed · fun score 1–5 after the edit)

**campus**
- campus-buildings: "main campus" became "Waterloo campus", so north and east campus count and the note is gone. E5 is now T1; Fed Hall and Grad House T2; DWE and E6 T3. Added aliases AHS/kin building → BMH, SDC/Sedra → E5, opto, phys. Rewrote the QNC, NH (Juliet the squirrel), B1, V1 and M3 facts. Cut one nope. · **4**
- campus-residences: the scope moved into the prompt. Added the "Claudette Miller" misspelling and CLV N/S codes. The St. Jerome's halls are now T5, so there are 2 T5s. Rewrote the Beck, Waterloo Court and Habitat facts. Neutralised the ICON/Sage nope. · **3**
- campus-named-after: the prompt is now "a place on campus" (note dropped). Added Sedra Student Design Centre, Peter Russell Rock Garden and Dorney Ecology Garden (T5). E7/PSE is now T1; Hagey Hall and REV T2; Tutte Way and Hagey Blvd T4. · **4**
- campus-landmarks: deleted the note. "Geese" (the live birds) is no longer accepted as the goose statue; it now gets a kind nope. Added a bridges/tunnels nope. Fixed the "(PAC)" trap. The Laurel Lake fact no longer mentions a tragedy. Triad is now T5. Five lawns and paths moved down to T4. · **4**
- campus-satellite: re-tiered the admin obscurities down (TUG, Spongy Lake and the post office are now T5; Rockwood T4). Added CLV, plus the arch/pharm/R&T aliases. Rewrote the Dubai and Kitchener facts. · **2** (cut candidate)
- campus-study-spots: removed the C&D (it's a counter, not a study spot) and gave it a nope. Added PAS, the AHS fireplace lounge (T4) and the Earth Sciences Museum (T5). E5, M3, EV3 and Hagey Hub are now T3. Added many "home" aliases. · **4**
- campus-slc: dropped the Rap Room (a 1970 drop-in talk room, too close to mental-health support) and MATES (peer support). Added Jim Carrey's Campus Centre noon-hour comedy as a T5 (Imprint, softened). Microwaves are now T1; CIBC, Clubs and Fed Bus T3. Rewrote the Flock Stop lineage and the filler service facts. · **3**
- campus-food: added Funcken Café (Maclean's 2022), Watson's Eatery and Bon Appétit (T5). ML's Diner is now T2; DC Bytes T3; Grad House T3. "Plaza" now gets a nope. · **4**
- campus-bridges-tunnels: the prompt now says "standing or torn down", with a short note. The MC–DC bridge is now T2 (it's the meme). E2–Physics is now T5. Added "X to Y" aliases. · **3**
- campus-mc: the scope moved into the prompt. Cut the "buried stream" T5 (no one could guess it). Added the Tie Guard (T5) and vending machines. "DC" now hits the bridge-funeral nope. · **4**
- campus-dp: added course reserves and the floor-3 water fountain. Added a "food court/microwave" nope. Tightened the elevator-ghost lines. · **4**
- campus-creatures: rewrote the chipmunk, duck, rabbit, seagull, T. rex and dog facts. The T. rex, Coelophysis, cave bear and mastodon are now verified on the museum's exhibits page, and the BioBlitz species on the recap page. · **5**
- campus-rip: deleted the note. Added International News → Flock Stop, Main Path → Two Row Path, the Festival Room (T5) and the Dubai campus. Fixed the "(EV3)" and "(sculpture)" traps. · **4**

**food**
- food-plaza: Mr. Panino's is now T2; Kismet, Shinwa and Williams T3; East Side Mario's T5. Rewrote 14 filler facts (Kismet = fate, Chicken Manchurian's Mumbai birth, Molly Bloom's "yes", Hakka Chinese from Kolkata, Chettinad pepper, Marble Slab 1983…). Added a King-and-University nope. · **4**
- food-lazeez: deleted the note. Pop is now T2; Baklava and Tropical Nectar T4. Added aliases: "the rocks", "toom", "white sauce", "plate". · **5**
- food-shawarma: the prompt is now "Name a shawarma spot in KW. Choose your side." with the note deleted. Replaced the three repeated "CBC round-up" lines (çevirme = "turning", Scheherazade, arabesque). Added a pita nope. · **3**
- food-legendary-order: **sharpened to dishes only.**
  - "Dish or spot" made it a sixth restaurant-name prompt, with the Bomber, Lazeez and Grad House accepted everywhere.
  - Display names are now "Dish · Spot", and bare spot names were stripped from the aliases.
  - One nope ("Right spot! Now name the order.") catches 80 spot names.
  - Hashtag fries are now T5 and Sonny's T4.
  - The double-double fact is now the Canadian Oxford Dictionary entry (2004), replacing the self-reference.

  · **4**
- food-bubble-tea: the scope moved into the prompt. Now Tea is now T2; Sharetea T3. Rewrote the address-only facts (Together Boba, Lait Night, XFT, I Heart Boba). · **3**
- food-late-night: the scope moved into the prompt. Royal Paan is now T3. Removed hours that will go stale. · **3**
- food-king-university: the note is folded into "by Laurier". Rewrote the chain filler (DomiNick's 1960, Popeyes 2019, the jiggle of Japanese cheesecake). It is still mostly generic chains. · **2** (cut candidate)
- food-bars: The Pub on King is now T2. Added an Ezra nope (kept clean). Added Abe Erb's 1806 founding and the "Duke of Wellington in Waterloo" wink. · **3**
- food-uptown: deleted the note. Removed Cheeses Murphy (status unknown; it lives on the late-night and legendary prompts). Re-tiered 7 answers. Gave Solé its Seagram building and Scoop du Jour its pun. · **2** (watch)
- food-student-staples: removed the C&D (a place, not a meal) and gave it a nope. Added samosas. Added aliases: Indomie, mi goreng, boxed mac. · **4**
- food-cheap-hacks: added aliases. Rewrote the food-bank and muffin lines. · **4**

**city**
- city-ion-stations: deleted the note. Central Station is now T2; GRH T3. Swapped half the Waterlillion-points facts for real ones (Waterloo Park 1890, Northfield). The point values were checked against `STATIONS`. · **4**
- city-grt-routes: the prompt is now "bus or train route"; the note is deleted. FlixBus is now accepted at T4 (it does pick up at UW). 202 and the 30 are now T3. Added the GO 25 variant codes (25A, 25C, 25L), verified on Wikipedia. · **3**
- city-known-for: added Pebble (T5), plus Oktoberfest food and Hawking aliases. Rewrote the "Being boring" (it was a self-reference), Students and Snow facts. · **4**
- city-getting-to-toronto: added aliases. Softened the 25F fact: the variant is no longer in the station's route list. · **4**
- city-student-housing: added an IN8 alias. Added a Laurier-residence nope. · **3**
- city-streets: borders are now in the prompt. Columbia is now T1. The Fir fact no longer claims "shortest" (I couldn't verify it). The Lester fact now ties to Now Tea. · **3**
- city-other-waterloos: Sydney's Waterloo got its 2024 metro station. Cut a 7th nope (the global "kitchener" nope covers it). · **5**
- city-laurier: cut "What's Learn?". It was a joke at Laurier students' expense, so it wasn't affectionate. Replaced it with the shared Balsillie School (T5). Added the $5-bill alias and fact. · **4**
- city-fun-things: Waterloo Region is now in the prompt. Added bowling (five-pin, Toronto 1909) and rock climbing (boulder "problems"). Added intramural sports aliases. Avoided innuendo aliases. · **4**
- city-transit-late: added aliases. Added a "phone died" nope. · **5**

## Prompts to cut or replace

1. **food-king-university** (fun 2)
   - Why: the answers are mostly generic chains (Popeyes, Domino's, Papa John's, Menchie's, Crabby Joe's). 7 of its 20 answers are also on food-late-night.
   - Replacement: **"Name a food spot near UW that's gone, but still missed."**
   - 12 seeds: Settlement Co. (waffles) · Matter of Taste (affogato) · East Side Mario's (Plaza, 2020) · Bombshelter / hashtag fries (2019) · DC Bytes (Math 4) · Co-op Café (Tatham) · Bon Appétit (DC) · Festival Room (SCH) · Waterloo Star · Williams Fresh Cafe (EV3) · Chainsaw (karaoke, 2020) · Starlight Social Club · Brixton Social (2019) · Becky's Apartment.
   - It would steal the food rows from campus-rip, so cut those there.
2. **campus-satellite** (fun 2)
   - Why: after the obvious three (Cambridge, Kitchener, Stratford), the space is admin trivia.
   - Replacement: **"Name a sculpture or artwork on campus, past or present."**
   - 12 seeds: Porcellino · Break (the MC Egg) · Walking Girl · Early Morning Dream · Pickle Forks · Triad · Quasar · Joy (gone 2004) · Convolution (gone) · David of Sassoun (gone) · the goose statue · The Great Gaggle · Man and Woman (PAS) · the psychedelic Arts tunnel.
   - If adopted, take the sculptures out of campus-landmarks and keep that prompt to lawns, water and paths.
3. **food-uptown** (fun 2)
   - Why: 40 restaurant names with thin lore. A Waterloo resident who never went to UW does as well as a student, so it fails rule 1.
   - Replacement: **"Name a café where UW students study off campus."**
   - 12 seeds: Seven Shores · Death Valley's Little Brother · Café 22 · Settlement Co. (gone) · Matter of Taste (gone) · Princess Cafe · Pilot Coffee · BRCH · Midnight Run Cafe · Sweet Dreams · Williams Fresh Cafe · Now Tea · Waterloo Public Library.
   - Imprint's "ride the ION to Willis Way and café-hop" is the hook.

## Facts I could not verify (softened or kept with a flag)

- **Kept from the writers but not re-verified:**
  - Hamdullahpur Field House: I couldn't confirm it exists. It stays at T4.
  - The satellite sites: Rockwood (1972), Spongy Lake, TUG Annex, the old King St post office, Summit Centre.
  - "Golden Hawks were the Mules before ~1960."
  - Mr. Panino's: still open? Status unknown.
  - The names of the student-housing "House" towers (only Fergus House is in the lore bible).
  - The "Finn, Siegfried" hall names at St. Jerome's.
- **Softened:**
  - Waterloo Star ("upper-years still mention").
  - Shawarma Royale ("a name from older threads").
  - GO 25F ("has linked").
  - Loukoumades ("legend says").
  - Jim Carrey ("Imprint's retrospective says").
  - Dubai ("ran a campus", with no claim about which programs).
  - Removed: Fir as the "shortest" street name, and the University Club and BMH Green claims I couldn't source.
- **From my general knowledge, not fetched:**
  - Kismet = fate
  - Chicken Manchurian born in 1970s Mumbai
  - Hakka-Indian food from Kolkata
  - Chettinad from Tamil Nadu
  - Molly Bloom's last word "yes"
  - Marble Slab, Houston 1983
  - DomiNick's 1960
  - Popeyes sandwich, 2019
  - "Double-double" in the Canadian Oxford Dictionary, 2004
  - Sharetea founded 1992
  - Solé in a former Seagram building
  - Bauer Lofts
  - Five-pin bowling invented in Toronto, 1909
  - Sydney Metro's Waterloo station, 2024
  - Two Row Wampum, 1613
  - Abraham Erb, 1806
  - Pebble prototype and its >$10M Kickstarter

  Each is widely documented, but please spot-check any that feel risky.
- **Verified this session:**
  - Earth Sciences Museum exhibits (T. rex, Coelophysis, cave bear, mastodon mural, AR app).
  - BioBlitz 2026 species.
  - UW station routes (9, 13, 19, 30, 31, 201, 301R; GO 17, 25 A/C/K/L, 30).
  - The U of T "Tool in cement" story (lore bible, high confidence).
- **Not served from UW station:** the 202, 12, 29 and 8 aren't listed there; they run on University Ave. They're kept under "serves UW", but a pedant could object.

## Still-heavy overlap (answer accepted on 4+ of my prompts)

- The Bomber/Bombshelter: SLC, campus-food, study, rip, bars, cheap-hacks (PWYC).
- Grad House: buildings, study, campus-food, bars, cheap-hacks.
- Lazeez: plaza, shawarma, late-night, staples (plus the fun-things alias).
- Tims, Flock Stop and Subway: 4 each.

These are the campus's real hubs, and rejecting them would feel unfair. The arena fight that mattered was legendary-order versus every restaurant prompt, and it's fixed. If you adopt replacement 1, food-late-night and food-bars lose most of their remaining overlap.

## data/nopes.json (global): flags, not edited

- `your mom`: the weakest line, juvenile and off-voice. Suggest cutting it.
- `math` / `engineering`: on campus-buildings, "math" (meaning MC) gets "too broad". Arguably fine, but a generous game would alias "math" to MC there.
- `kitchener`: fires on any prompt that doesn't alias it. Fine now (campus-satellite accepts it), but writers should know.
- `the plaza` / `lazeez`: correct, but on food-plaza a bare "plaza" hits the global "This answer isn't one of them". OK.
- `uoft` (Tool returned in cement): verified in the lore bible (1982). Fine.
- `sleep`: answers are matched before global nopes, so city-fun-things still accepts "sleep". Fine.
- Missing global nope worth adding: `ezra` (players will try it on several prompts). It should get a clean, non-party line, e.g. "A street by Laurier. Lovely porches, not this answer."
