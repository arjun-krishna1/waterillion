# Round 3 content, final edit xA: the expansion packs x-campus, x-food and x-city

Editor xA, Dec 2026.

**How to re-run.** Every edit is scripted, so the whole pass can be repeated:
1. The writers' files are kept untouched in `critique/xA/orig/`.
2. Run `node critique/xA/edit-{campus,food,city}.mjs` to write the files in `data/packs/`. The shared helper is `critique/xA/lib.mjs`.
3. Two extra checks:
   - `critique/xA/overlap.mjs` lists answers that are accepted on several prompts.
   - `critique/xA/factdup.mjs` flags fact lines that repeat a fact found elsewhere in the bank.

**Checks.**
- `node tools/validate.mjs` reports 0 errors and 0 warnings on all three packs.
- The guess tests all pass:

| Test | Passed |
|---|---|
| `guess-x-campus.mjs` | 612/612 |
| `guess-x-food.mjs` | 405/405 |
| `guess-x-city.mjs` | 489/489 |

- Each guess test has a new `EXTRA_XA` block with 471 adversarial guesses in all, 10 to 39 per prompt.
- Test entries for deleted prompts and deleted answers were updated to expect a rejection.

## Counts

| | x-campus | x-food | x-city | total |
|---|---|---|---|---|
| prompts (before → after) | 7 → 7 | 6 → 5 | 6 → 5 | 19 → 17 |
| answers (after) | 182 | 120 | 109 | 411 |
| answers added | 1 | 4 | 6 | 11 |
| answers removed (deleted prompts not counted) | 11 | 5 | 11 | 27 |
| re-tiered | 9 | 10 | 4 | 23 |
| fact lines rewritten | 61 | 36 | 34 | 131 |
| aliases added | 29 | 0 | 6 | 35 |
| nopes added / cut / reworded | 3 / 1 / 4 | 2 / 3 / 2 | 0 / 6 / 2 | 5 / 10 / 8 |

Every prompt now has 3 to 6 nopes and 2 to 4 T5 answers. Every prompt has at least 3 T1 answers, and the validator's 15 % floor for rare answers holds everywhere.

## Prompts deleted

- **food-tims-order** ("Name your order in the SLC Tims line.") fails rule 1.
  - The answer space is the Tim Hortons menu. A Western student fills it exactly as well as a UW student.
  - "SLC" is decoration, and the writer's own facts were corporate Tims history.
  - No re-scope keeps it Waterloo-only, so it is gone.
- **city-blackberry-money** ("Name something in Waterloo built with BlackBerry money.") is a near-duplicate of `lore-blackberry-money` in x-lore.
  - 10 of its 12 answers are the same.
  - Its nope rejected Tom Patterson Theatre, which x-lore accepts as a T5.
  - Removing it also drops Perimeter, QNC and IQC from a fourth and fifth prompt.

## Per prompt (what changed · fun score 1–5 after the edit)

### x-campus
- **campus-davis-centre**
  - Red Room is folded into the Computer Museum (now T5) instead of being a 4th prompt's answer.
  - New facts for CS, ION (shelters pulled for the LRT), Glass walls, Bytes, carrels, the MC–DC bridge ("like a son to me") and the rooms. Four of the old lines duplicated facts used elsewhere in the bank.
  - Added the "eit" alias and a kinder Bill Davis nope.
  - **Fun 4.**
- **campus-e7**
  - Cut "Pitch area" and "Outreach office", which were admin obscurity.
  - TALOS is now T5 and Capstone garages T4.
  - "e5"/"e6" no longer score the bridges answer; they now get a nope.
  - RidgidWare is verified: a hardware store with tool loans, first floor beside the Ideas Clinic. The "novelties" alias is gone.
  - Removed the unverified Chamath $25M claim.
  - Piano and atrium facts rewritten; the bike-lock story already lives in lore-reddit.
  - **Fun 4.**
- **campus-pac-cif**
  - Cut four unverified answers (golf simulator, baseball diamond, three-row bleachers) or generic rare answers (vending machines). Vending now gets a nope.
  - Added Warriors Fuel café (T4).
  - Field House fact is now verified: opened 2019, renamed in 2021 for Feridun Hamdullahpur ("Praise Feridun").
  - The CIF name is stated as plain fact, with no claim about intent.
  - Exam fact now says the doors open 15 minutes early.
  - New "pac/cif" nope.
  - **Fun 4.**
- **campus-design-teams**
  - The team list was verified against the SDC directory (36 teams), and the note was deleted.
  - WATonomous is now T2; WARG and UWAFT T3.
  - Verified the Midnight Sun UFO fact (Wikipedia) and the Rocketry record (CTV: 63,497 ft, amateur liquid-fuel record).
  - Added an "sdc/sedra" nope.
  - The T4 tier is still a roll-call of obscure teams.
  - **Fun 3.**
- **campus-colleges**
  - Cut Finn & Siegfried halls (unverifiable).
  - Toast is now T3.
  - Replaced unverifiable specifics: residence headcounts, the "grey-bull" pronunciation, colour rebrand, don ratio number, Clockmaker's Daughter, "moosterious tales".
  - New facts for Reni, Conrad, Toast, Classes and St. Bede; four lines had duplicated lore-mascots and lore-namesakes.
  - **Fun 4.**
- **campus-res-quirks**
  - Cut the "Habitat 69" nope (flagged ⚠ in the lore bible).
  - New facts for Small rooms ("V1 looks like a prison" meme) and CLV. The old CLV fact duplicated the Sobeys line in groceries.
  - Note kept as "V1, REV, UWP, CMH, MKV or CLV."
  - **Fun 4.**
- **campus-w-store**
  - Facts made durable: "has sold" and "has done" replace current menu names, with no price or SKU claims.
  - Folded three product-line answers into their parents: grad goose and goose key tag go to Plush goose, pride goose to Pins & stickers.
  - Verified the hat-tile collection on wstore.uwaterloo.ca.
  - **Fun 2:** the T1–T3 answers are generic campus-store merch (rule-1 borderline). The goose and hat-tile deep cuts carry it.

### x-food
- **food-cnd-menu**
  - Hot entrees and Ice cream moved T4 → T3 (generic words). Chili is now T2 and Garlic bread stix T4.
  - Rewrote seven facts that duplicated campus-food, campus-mc, food-cheap-hacks, life-winter and food-student-staples. The weekday-soup facts were already used three times in the bank.
  - **Fun 4.**
- **food-st-jacobs**
  - Rewrote Pies (shoofly), Jams, Meat, Railway and Sweet corn. These were schedule-dependent or reused the Kitchen Kuttings and Unfactory Farm vendor lines.
  - Kept the 2013 fire nope ("nobody hurt").
  - **Fun 3.**
- **food-local-brands**
  - **The Lazeez nope stays a nope, but it is now accurate.** insauga reports the chain began in Brampton and Mississauga. The new line points players to Shawerma Plus, now T1 as the homegrown answer.
  - Removed Zehrs (a grocer, not a brand; it now gets a nope) and Kitchen Kuttings (a market stall).
  - Added Together We're Bitter (T4), Block Three (T4) and Willibald (T5); all three are verified on explorewaterloo.ca and stjacobsvillage.com.
  - Dare moved T1 → T2. Conestoga Meats is now T5, and its bare "conestoga" alias is gone.
  - Removed the unverified claims about Shopify in the Seagram building, Girl Guide cookies and the Schneider archives.
  - New Tim Hortons nope (Hamilton, 1964).
  - **Fun 3.**
- **food-coop-snacks**
  - Rule-1 borderline, but kept: the "US co-op term" framing and the nopes are pure UW.
  - Softened or replaced claims that were unverified or too general: Coffee Crisp's US launch in 2006, the Caramilk factory, Midland's tart count, the Old Dutch US story, the Montreal bagel survey, the Elmira pancake count and the ketchup-chip origin.
  - Maple syrup now ties to Elmira's festival.
  - **Fun 4.**
- **food-groceries**
  - Cut the 2011 Iron Warrior facts: Zehrs student discount, Food Basics shuttle, Valu-mart route, New City Supermarket.
  - Cut Martin's Orchard Market, which clashed with local-brands.
  - The UW Farmers' Market is now durable ("has hosted") and T5.
  - Added Vincenzo's (T5; address verified).
  - New facts on T&T, Sobeys and Food Basics, plus a Loblaw nope.
  - **Fun 3.**

### x-city
- **city-oktoberfest**
  - Cut the unverified Rocktoberfest, keg-rolling race and Turkey Trot. Added the Alpine Club (lore-verified) as T4.
  - Concordia no longer claims "the first Oktoberfest in 1967", which contradicted 1969.
  - Removed or softened:
    - the "Million Dollar Poster"
    - the 1975 Liquor Board story
    - the Miss Canada winner
    - the GRT "Gemütlichkeit" signs
    - the 674k population line
    - alcohol-excess winks ("by round three", "after a stein")
  - **Fun 4.**
- **city-waterloo-park**
  - The note is folded into the prompt ("past or present").
  - Every animal reference is now durable ("for decades", "for years"), with no current-status claim.
  - Cut the pow wow (location unverified).
  - Laurel Trail, Wonders of Winter, Animal farm and Perimeter facts rewritten; all four duplicated city-fun-things or lore-blackberry-money.
  - Fifteen of the writer's dates were checked against Wikipedia, and all held. The 1895 line now says "passed through the gates".
  - **Fun 4.**
- **city-old-factories**
  - Cut Princess Cinemas: the "old brewery building" claim was unverified, and the Lion Brewery is actually the Huether.
  - Added the Huether Hotel (Lion Brewery, Wikipedia) and Southworks (Goldie & McCulloch foundry, ACO). Lot42, Breithaupt and Arrow were softened.
  - Seagram distillery is now T1.
  - **Fun 4.**
- **city-kitchener-has**
  - Google, Communitech and D2L are merged into one T2 "Tech HQs" answer, cutting the Google and Tannery arena overlap.
  - Grand River Hospital is now T2, because it is a route stop.
  - "Mackenzie King's birthplace" was wrong (it was Woodside, his boyhood home); renamed and given a new fact.
  - The Bingemans "rescued Oktoberfest" claim is gone.
  - Added the "berlin" alias and trimmed the nopes to 6.
  - **Fun 5.**
- **city-older-than-uw**
  - Cut Pilot Insurance and Waterloo Manufacturing (unverified). Added the Lion Brewery (1850s).
  - Removed the Seagram Stadium fact (it duplicated x-lore), the Electrohome "coin flip", the Sorel launch year and the "Waterloo Mutual 1863" claim. Economical is now "Berlin, 1871 → Definity".
  - Sun Life and Schneiders are now T1.
  - **Fun 3.**

## Facts softened or cut as unverifiable

**Writer flags acted on:**
- Woolco 1994, No Frills 1978, Kirkland, Aero 1935 and Laura Secord's walk ("about 30 km", 1813) are widely documented, so they were kept.
- All four 2011 Iron Warrior facts are cut.

**Other softenings:**
- Computer Museum motto: dropped.
- DC study rooms "F, M, N": dropped.
- CIF named after the Columbia Icefield: no intent claimed.
- CIF arena opened in 1983: dropped.
- The "five" retired numbers and the 1974 banners: dropped.
- Grebel and United headcounts: dropped.
- Finn Hall 1993: cut.
- Lazeez's origin: corrected.
- Mutual Life "1868": now "1860s".
- Schneiders/Maple Leaf year: dropped.
- Breithaupt "car parts": dropped.
- Lot42 "1955 steel mill": dropped.
- Arrow Lofts "ION stop out front": dropped.

**Still written from the writers' or my general knowledge and not fetched:**
- Carl Totzke Court
- the SLC–PAC $41M figure
- TALOS at $1M
- Waterloop's "GOOSE" pods
- Wiener schnitzel's etymology
- the dirndl-bow custom
- T&T (Vancouver, 1993)
- Sobeys (1907)
- Hawkins Cheezies (Belleville)
- Miss Vickie's (1987 Alliston)
- Kaufman Lofts by Albert Kahn
- the Button Factory dates (1886–1946)
- Riverside Silk Mill ("Manchester of Canada")
- St. Paul's → United in 2022
- Economical (1871)
- Dominion Life (1889/1985)
- Equitable Life (1920)
- CKCO (1954)
- BlackBerry's Factory Square on Phillip St (T5)

## Overlap that remains (where it can't be avoided)

- **Seagram** is accepted on local-brands, old-factories, older-than-uw and city-known-for (T4).
- **Food-local-brands and city-older-than-uw** still share Seagram, Schneiders and Dare as their reflex answers. That is the weakest pairing left. If one has to go, cut older-than-uw.
- **Kitchener Market** and **Flock Stop** are accepted on groceries. Both are already hubs across the bank, but they are real grocery runs.

## Weakest prompts left

1. campus-w-store (2): merch catalogue.
2. city-older-than-uw (3): thin, and it overlaps local-brands.
3. campus-design-teams (3): T4 is a list of names.
