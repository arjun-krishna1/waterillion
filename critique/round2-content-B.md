# Round 2 — content edit B (life, lore-legends, lore-people)

Editor B covers 34 prompts. Every edit is scripted and can be re-run from the writers' files:
`critique/edB/edit-<pack>.mjs` reads `critique/edB/orig/<pack>.json` and writes `data/packs/<pack>.json`.
The writers' guess tests now load `critique/edB/extra-<pack>.mjs`, which drops guesses for cut or renamed
answers and adds 10–40 new adversarial guesses per prompt. `critique/edB/overlap.mjs` lists guesses
that more than three of these prompts accept.

Final state:
- `node tools/validate.mjs` reports **OK, 0 errors, 0 warnings** for all three packs.
- Guess tests: life **1048/1048**, lore-legends **708/708**, lore-people **705/705, 0 problems**.

## Counts
- Answers added: ~21 (6 co-op cities, 5 co-op dream companies, 4 Wat- names, Mappedin, Bridgit, David Jao, AFM 131, Geography & Aviation, design recipe).
- Answers removed: ~39. This figure includes answers that were replaced and the cuts made to reduce overlap. Most of them now have a nope line, so the guess still gets a kind reply.
- Answers re-tiered: 29.
- Fact lines rewritten: ~106.
- Nopes: 28 added, 1 removed.
- New aliases: ~100.
- Notes removed: 11. Notes folded into the prompt: 3.

## Cross-prompt overlap (rule 9)
After the edits, no lore answer is accepted by more than 3 of the 34 prompts:
- geese: complaints, mascots, reddit, plus the geese prompt itself.
- Pink Tie: mascots, math traditions, orientation.
- Tims: complaints, late-to-class, exam season.
- Lazeez: exam season, miss-campus, reddit.
- Porcellino: exam season, mascots, pranks, plus the mascot alias.
- Hack the North: firsts, reddit, miss-campus.
- Co-op: firsts, not inventions.

The removed slots got prompt-specific nopes. For example: "The geese get their own question. Give them the day off…", "There's a Tims on every corner of Canada. Name something only campus has.", and "UW didn't invent co-op — but in 1957 it became Canada's first co-op university."

Some generic campus nouns still appear in 5 vibe prompts: food, transit, PAC, DC, DP, friends. They fit every one of those prompts, so I left them.

## Per prompt (change · fun after edit, out of 5)

### life
| id | change | fun |
|---|---|---|
| life-geese | Nest fact fixed: the egg count was wrong, now about federal protection. Smack fact de-weirded. Memes moved T4→T3. 20 new aliases (chase/honk/peck/stare variants). | 5 |
| life-complaints | Cut "Not enough sleep", "Laurier" (a jab) and "Quest" (course selection owns it); nopes added. Removed bridge aliases. Replaced the ICON-hotel housing fact. | 4 |
| life-late-to-class | Geese, Plaza and "It's an 8:30" cut, each with a nope. Snow raised to T1, Room change lowered to T4. Removed the tatham and waterlooworks aliases. | 4 |
| life-exam-season | "Thank Mr. Goose" became T5 "Pray to the curve gods"; a Mr. Goose nope says it's too early. Pink Tie folded into "Buy a calculator", with a nope. Fixed the Go home fact (Fed Bus claim). | 4 |
| life-coop-process | Note deleted. Replaced unverified facts: random tie-break on Matched, "ten Not Interested". FCS lowered to T4. Facts de-duplicated against interview-fails. | 4 |
| life-coop-cities | Note deleted. Added Amsterdam, Brampton, Hamilton, Richmond Hill (Fed Bus via the 407), Sarnia (Chemical Valley), Pittsburgh. Still an open set, and the HQ facts are bland. | 3 |
| life-websites | Note deleted. Rewrote LEARN (D2L), r/uwaterloo, LinkedIn (was a roast), LeetCode (the In-N-Out quote appeared three times) and Möbius. Perceptions lowered to T4. | 4 |
| life-languages | Note deleted. "ARM64 assembly" became "Assembly", because the ARM64 switch is unverified; the MIPS fact no longer claims a switch either. | 4 |
| life-first-year-mistakes | Cut geese (nope), "Staying in their room" (loneliness), the Sage/ICON lease T5 (scandal-ish) and duplicate all-nighters (merged into Procrastinating). Added "Skipping the design recipe" T4. | 4 |
| life-thank-mr-goose | Cut Tims, Hack the North and the on-time bus, each with a nope. Upgeese became "Upvotes" T4 (memes keeps the Upgeese T5). JobMine raised to T5. Bomber fact fixed. | 5 |
| life-interview-fails | Cut geese (nope). Replaced the third copy of the LeetCode quote and the unverified "CEE Hub" line. | 4 |
| life-course-selection | Wi-Fi cut, with a nope: "Quest crashes all on its own". | 4 |
| life-coop-miss-campus | Geese and Tims cut, each with a nope. Removed sleep aliases. Bridge "funeral" became a "send-off"; the REV jab is gone. | 4 |

### lore-legends
| id | change | fun |
|---|---|---|
| lore-mascots | Prompt is now "official or not" (note folded in). Porcellino fact now includes the Crapo/Math gift. | 5 |
| lore-pranks | "Pink Tie theft" became "The Tie Liberation Organization", and bare "pink tie" gets "Name the caper". Cut the couch and the dunk tank (traditions, not pranks), with nopes. Bridge funeral raised to T2. Only one T1. | 5 |
| lore-eng-traditions | Facts fixed for Chall-ENG-e (was a tautology), Eng Day and the Hymn. | 4 |
| lore-math-traditions | TLO cut (nope: "heist, not a tradition"). Fuschia cut (it stays in mascots). Pinky fact now covers the wedding. | 5 |
| lore-myths | Porcellino and "geese never leave" cut, with nopes. Peacock fact softened. Presidential-bedroom fact now has Juliet the squirrel. Clown gown corrected to burgundy-and-green. | 5 |
| lore-firsts | Note folded into the prompt ("first, only or record"). | 4 |
| lore-wat | Note no longer gives away WatCard. Added Watopoly and WATisRain (T3), WATisGrass and Watfund (T5). WATreat and WATFlow lowered to T4. | 3 |
| lore-inventions | Co-op cut (UW didn't invent it), with a nope. Note shortened. | 4 |
| lore-namesakes | Prompt now says "building, res or college". Cut Isaiah Bowman and Toby Jenkins (unverifiable). Softened the Hallman $6.5M and Ophelia "1985 math grad" claims. Hawking nope added (the Hawking Centre is Perimeter's). | 4 |
| lore-orientation | Cut "Missing home", "Not sleeping", geese and Plaza. Removed Tool and Porcellino aliases. Facts fixed for tunnels, move-in (the V1 1,400 figure was unverified) and getting lost. Only one T5. | 4 |

### lore-people
| id | change | fun |
|---|---|---|
| lore-alumni | Note deleted. Seven re-tiers (Eby, Morrell, Moyse, Litt, Silagadze → T4; Rick Green → T5; Gibson → T4). Toast fact verified. Every name I could check against Wikipedia's UW people list checked out (Howard, Anderson, Steve Smith, Scott, Green, Meghie and others). Nopes added for Hawking, Gates and Lütke. | 4 |
| lore-founders | Note deleted. Added Mappedin and Bridgit. Granite fact (Cheriton and Bechtolsheim, both early Google backers) and Miovision fact rewritten. | 4 |
| lore-profs | Removed 6 people (below). Rewrote facts for Tompkins, Menezes, Stebila, Biedl, Avery, Blais, Holt and Cormack. Added David Jao. | 4 |
| lore-courses | Note deleted; it gave away MATH 135. Removed "crying thread" language from ECE 240, ECE 106 and CS 452. PD courses cut, with a nope ("isn't hard, just eternal"). Added AFM 131 (Mike's Bikes) T5. Admin-obscure T5s lowered to T4. | 4 |
| lore-programs | Now "by its nickname or acronym" with no note. Nope for plain-named programs (physics, English, history…). Geomatics jab removed. SE and ECE facts no longer copy the memes facts. Added Geography & Aviation T5. Biostats and Bioinformatics lowered to T4. | 3 |
| lore-bird-courses | Note deleted. ECON 101 fact rewritten. ENGL 108P lowered to T4. Added CLAS 104 aliases. | 3 |
| lore-cemc | Note deleted. Euclid fact fixed: the claim "not required for admission" was dubious. | 4 |
| lore-reddit | Mental-health and stereotype risks removed ("crying thread", "group therapy", the curry 8:30). "To the guy who" became "To the person who" thank-you notes. E7 piano now "Piano is unharmed". Sublet and flex facts rewritten. | 5 |
| lore-memes | "Geese are out to get you" cut; a nope points to the Mr. Goose meme. "SE isn't real engineering" became "SE: Engineering or Math?" (no group jab). "ECE is suffering" became "ECE is the hardest". Paninos aliases added. | 4 |
| lore-rivals | Rewrote TMU and Conestoga facts. Still weak on UW hooks. | 3 |
| lore-coop-dream | 18 generic company bios replaced with real "huh" facts: Bezos at D. E. Shaw, LimeWire at Tower, NVIDIA/invidia, Google's Waterloo start via Reqwireless. Added Palantir, AMD (ATI Markham), Bloomberg, Notion, Coinbase. The ChatGPT alias moved off OpenAI. | 3 |

## Prompts I'd still cut or replace
1. **lore-coop-dream → "Name a way to get from Waterloo to Toronto."** The co-op dream prompt has no UW hook beyond its premise, and its facts are company trivia. Seeds: GO bus 25, GO train from Kitchener, ION to Kitchener GO, Fed Bus, drive the 401, carpool / Discord rideshare, FlixBus, VIA Rail, Greyhound (gone), Highway 7 via Guelph, a parent's car, 25F to York.
2. **lore-rivals → "Name a famous visitor to UW."** Sources: traditions.md §1L and the line 296 list. Seeds: Bill Gates (tree outside DC), Stephen Hawking (QNC ribbon, 2012), Elton John, Bee Gees (1975), Iron Butterfly, Tiny Tim (1969), Margaret Atwood, Brian Mulroney, Bill Davis, Ed Mirvish, Germaine Greer, Vitalik Buterin (2024 AMA).
3. **life-coop-cities**: keep it only if the lead accepts an open set. Otherwise replace with **"Name a status or screen you see on WaterlooWorks."** Seeds (life.md prompts 4–5): Applied, Selected for interview, Interview, Offer (1), Ranked, Not Ranked, Not Interested, Matched, Unmatched, Alternate, Cancelled, Shortlist.
4. **lore-wat**: the T4 design-team names are administrative obscurity. Possible replacement: **"Name a CS 246 / CS 241 / CS 452 artifact."** Seeds: Chess, CC3k, Biquadris, Watopoly, RAIInet, Straights, Constructor, WLP4, MIPS, the assembler, Märklin trains, TS7200 board.

## Facts I couldn't verify (softened, replaced or removed)
- **CS Teach-Off** (Tompkins, Bruni and Skrzydlo facts): no source in the lore bibles. Replaced with verified profQUOTES/AMA lore, or the person was removed.
- **CS 241 moving to ARM64**: not confirmed (the course page doesn't say). Both facts now avoid the claim.
- **Euclid "not required for admission"**, **Matched random tie-break**, **"ten Not Interested rankings"**, **Fed Bus not running in exams**: all replaced.
- **Peacocks brought by "the first grounds director"**: softened. **V1 moving in "1,400"**: removed. **Lyle Hallman "$6.5M"**: removed. **Ophelia Lazaridis "1985 math grad"**: removed.
- Still unverified and kept (medium confidence; please spot-check):
  - Faire/Marcelo Cortes as a UW alum; Netskope/Sanjay Beri as a UW alum.
  - Course-specific language claims: Kotlin in CS 346, TypeScript in CS 349, Rust in ECE 459, the VHDL edge detector in ECE 327, Go in CS 452, MATLAB in CS 370.
  - Co-op credit "down to Marginal".
  - "Feridun Hamdullahpur Field House".
  - Design-team names WAT.ai, Wat Street, WATurbine, WATBOTs, WATreat, WATFlow, WatSPEED.
  - My own additions: Google's Waterloo start via Reqwireless (2005), Mappedin and Bridgit founders, Geography & Aviation pilot training.

## People removed
- **lore-profs**: Carmen Bruni, Lesley Istead, Anton Mosunov. The only source is "named a favourite" in the CS '24 profile, with no citable fact about their teaching or work.
- **lore-profs**: Gregor Richards. Same reason; the research claim was not in the lore bibles.
- **lore-profs**: Troy Vasiga. His IOI 2010 role is unverified.
- **lore-profs**: Diana Skrzydlo. Her only fact was the unverified Teach-Off.
- **lore-namesakes**: Isaiah Bowman (EV1) and Toby Jenkins. The building namings are unverifiable.
- Kept with work facts: Lushman, Buhr, Wolczuk, Cormack, Menezes, Stebila, Blais, Biedl, Lau, Avery, Brown, Baranoski. All are on the CS '24 favourite list, and each now has a teaching or research line.

## Weak or risky entries in data/nopes.json (not edited)
- `your mom / ur mom`: mildly crude for a kind-voice game. I'd drop it.
- `geese` ("The geese appreciate the thought.") is limp, and it fires in every prompt that has no goose answer. Something with more bite would help: "Honk. Wrong question, though."
- `uoft` says the Tool "came back in cement". The source says a drum of concrete. Pedantic, but "concrete" matches the pranks facts.
- `kitchener`, `toronto`, `ion`, `co-op`, `chatgpt` and `sleep` are valid answers in some prompts. That's fine, because prompt answers are checked first, but these lines must never be promoted above prompt answers.
- `help / hint / please`: "please" could catch a sincere guess that starts with "please". It's an exact match only, so the risk is low.

## Weakest five that remain
lore-coop-dream, life-coop-cities, lore-rivals, lore-wat (T4 design teams), lore-programs (admin-heavy middle). One more: lore-orientation and lore-pranks each have a thin tier (one T5, and one T1).
