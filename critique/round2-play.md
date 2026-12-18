# Waterlillion — Round 2 play review

Critic: game critic / QA lead. I played the build in headless Chrome. Each run started with empty storage, with the clock pinned to Dec 17–28 2026 and fonts blocked. Screenshots are in `critique/shots2/`. My harness, `critique/play.mjs`, adds mid-session `snap()` calls, page reloads and real key presses. My scripts are in `critique/s2/`. Engine-level probes use `critique/probe.mjs` (it prints accept / nope / wrong for any guess) and `critique/repeat-gap.mjs` (it measures daily-schedule repeats).

I played four full daily rides as four personas (sections 1–4 under Content notes). I also played a wrong-guess session (Dec 21), reload and leave in the middle of a ride (Dec 22), a seeded Lore Book, a themed practice ride with Past rides and How-to (Dec 23), a T3/T4/T5/timeout reveal run to 560 (Dec 24), keyboard-only play (Dec 25), screens at 320×568, 1440×900 and 844×390 (Dec 26), reduced motion (Dec 27), and a done-home plus replay run (Dec 28). There were no page errors apart from the expected font failure.

---

## Verdict

Round 2 is a real step up. It now feels like a UW game. The nope lines ("Wrong side of University Ave. Lovely neighbours, though."), the Deeper cut, the Lore Book and the station lines give the dead seconds a voice, and the reveal is richer than Seatillion's. The thing now holding the fun back is how the game is put together, not its look. There are only 68 prompts, so every daily question comes back roughly every 10 days, sometimes 2 days apart, and practice rides can show today's and tomorrow's prompts with their full answer lists. Three of my four personas (first-timer 190, thumb-typer 165, lore nerd 270) got off in Kitchener. Even the nerd who typed WATFIV, Porcellino and "getting purpled" never saw a Waterloo stop. That keeps the core fantasy of riding rare answers to campus out of reach. Polish is close but not finished: guess chips are cut to three letters, the replay share text passes for a perfect daily, "You beat 100%" shows at 560, the brand-tier goose icon reads as a keyhole, and some joke answers (Laurier, Thank Mr. Goose, Pink Tie) quietly score Mr. Goose.

| | Waterlillion R2 | Why | Seatillion |
|---|---|---|---|
| **Fun** | **6.5** | Nopes, Deeper cut and Lore Book are genuinely fun. Repeats, Kitchener endings and exploitable joke tiers undercut them. | **7**: simpler, but real percentiles and a fresh bank keep it honest. |
| **Polish** | **7** | Choreography, a11y and resume all work. Chip truncation, header and logo collisions, 100%, the keyhole goose and the double goose are left. | **9**: art-forward and calm, with one CTA and no clutter. |
| **UW-ness** | **8.5** | Nope lines, facts and tiers read like r/uwaterloo. A few self-referential "Waterlillion" facts and a meta-excuse nope. | **7** (Seattle-ness): place names and tier jokes, no fact line. |

---

## Bugs (ranked)

| # | Bug | Repro | Shot | Suspected file / function |
|---|---|---|---|---|
| B1 | **Daily prompts repeat 2–3 days apart.** In a 90-day run, 11 repeats had a gap of 2 days and 28 had a gap of 3. Examples: campus-landmarks and food-legendary-order on Dec 17 *and* Dec 19, campus-mc and city-ion-stations on Dec 17 and Dec 20, life-coop-process on Dec 18 and Dec 21. | `node critique/dump-day.mjs 2026-12-17 2026-12-19 2026-12-20`; `node critique/repeat-gap.mjs` | — | `engine.js` `dealCycle`/`avoidPrevious`. Only the previous cycle's *last day* is excluded. Exclude the last ≥5 days of the previous cycle from the first ≥5 days of the next. |
| B2 | **Practice can deal today's (and upcoming) daily prompts.** A player can practise and then see today's full answer list in the review before boarding the daily. | `startRide({mode:'practice'})` uses `practiceSet(pool)` / `themedSet(pool)` with no exclusion | — | `engine.js` `startRide` → exclude `setFor(today … today+7)` from the practice pool. |
| B3 | **The replay share text looks like a real daily.** After a replay at 700 you get `Waterlillion #28 · 700/700 · One in a Waterlillion` with no "replay" marker. | Finish the daily → See today's ride → Replay → answer from the review → Copy result | `rp-02-results.png` | `engine.js` `shareText`: add `replay`/`past ride` to `which` for `mode !== 'daily'`. |
| B4 | **"You beat an estimated 100% of riders"** shows at 560/700. That overclaims and contradicts "estimate". | Dec 24 run, score 560 | `r-results-high-full.png` (crop `z-high-mid.png`) | `engine.js` `percentileOf` → clamp to 1–99. |
| B5 | **The ride route is wrong by the game's own data.** `STATIONS` (northbound Fairway→UW) includes **Queen**, but the city-ion-stations fact says "Queen — Southbound-only… Northbound trains use Frederick." Round 1 flagged this. | Results "Got off at Queen" (p1, p2) | `p1-results.png` | `config.js` `STATIONS[5]` → Frederick, and update its line. |
| B6 | **The ION prompt gives its own rare answers away.** Block Line (T5), Borden (T5), Mill (T4) and Queen (T4) appear in every ride's track flash and in "Next stop: Block Line · 20 pts to go". Borden's fact even says players know it "as Waterlillion's 100-point stop". | Any Q1 reveal | `p1-q1-reveal.png` | `data` city-ion-stations: on-route stops max T3. Reserve T4/T5 for Victoria Park, Willis Way, Frederick and Northfield. |
| B7 | **Guess chips are cut to a few letters** even when there's room: "laurier" → "lau…", "the big banana fan" → "the big b…". | Dec 21, four wrong guesses | `w-01-nope-laurier-chips.png`, `z-chips.png` | `style.css` `.gchip` (`flex:0 1 auto; max-width:9.5em` in a no-wrap row). Show the latest 3, newest first, `flex-shrink:0` on the newest. Or wrap to 2 rows. |
| B8 | **The header wordmark collides with the icon buttons at 320 px.** The "n" sits under the sound icon. | 320×568, any non-home screen | `s320-question.png`, `s320-reveal.png` | `style.css` `.brand-word`: hide the word below about 360 px, or shrink it. |
| B9 | **The home logo clips:** "Waterlillio" at 1440, "Waterlilli" at 320. This is with fallback fonts, but `clamp(34px,11.5vw,84px)` + `nowrap` + `max-width:100%` has no fit guard. Pixelify comes from Google Fonts, so any font failure reproduces it. | 1440×900 home; 320×568 intro | `s1440-home.png`, `s320-intro.png` | `style.css` `.logo`. Self-host the font. Size by container (`cqi`) or scale to fit. |
| B10 | **A repeated nope guess** shows the nope line again (not "Already tried that one."), and the last chip plays the "new" animation though nothing was added. | Type "laurier" twice | — | `play.js` `onSubmit`: handle `r.repeat` before the nope branch. |
| B11 | **The feedback bubble covers the chips** at 320 and in landscape, hiding the oldest guesses. | 320×568 / 844×390 with 3 wrong guesses | `s320-question.png`, `sland-question.png` | `style.css` `.bubble`: anchor it above the chip row, not on it. |
| B12 | **"Best find" can be a Tims Line answer.** The p1 best find was a T2 ("Brad Lushman"). An all-T1 ride shows "Best find: Comfy Lounge · Tims Line +20 · One of 5 answers everyone gives". | p1 | `p1-results.png` | `engine.js` `bestFindOf`: require tier ≥ 3. Otherwise show the "no finds" card with the day's best Deeper cut. |
| B13 | **Lore Book is farmable:** read the answer review → Replay → "+7 in your Lore Book". | Dec 28 run | `rp-02-results.png` | `engine.js` `recordFind`: don't record finds in `replay` (and in `archive` once its review was opened), or mark them "learned", not "found". |
| B14 | The goose is drawn **twice** during play: the scene's own goose on the platform plus the dock goose, about 40 px apart. The dock goose's hiss and slump poses read as a brown blob at 36 px. | Any question | `z-q1-bottom.png`, `z-chips.png` | `scene` (remove the platform goose during `ride`) or `goose.js` (bigger, more readable poses). |
| B15 | The **typed alias is never echoed.** You type "WATFIV" and the reveal says "Fortran" with nothing linking the two. | Dec 19 Q3 | `p3-q3-reveal.png` | `play.js` `renderReveal`: if `normalize(typed) ≠ normalize(answer)`, add "You said: WATFIV". |

---

## Fun and polish problems (ranked)

| # | Problem | Evidence | Fix | Size | File |
|---|---|---|---|---|---|
| 1 | **The bank is too small for a daily game.** 68 prompts at 7 a day means every question returns about every 10 days (gaps mostly 6–17). A daily player hits re-runs in week 2 and remembers the review. This is the biggest threat to "fun after week one". | `repeat-gap.mjs` histogram | Grow to at least 200 prompts (about 4 weeks with no repeats). Until then, enforce a minimum gap of at least 21 days and accept fewer "fresh" days. | L | `data/packs/*`, `engine.js` schedule |
| 2 | **Normal play never leaves Kitchener.** Three of four personas ended at Queen or Central. 250 is "typical", and campus needs 560. Above 560 the tram has nowhere left to go. | p1 190 Queen, p2 165 Queen, p3 270 Central | Re-space the stops so the median lands at Allen/Uptown (≈300), Laurier at about 400 and campus at about 480. Use 480–700 for an "express" coda (e.g. "Thanked by Mr. Goose"). | S | `config.js` `STATIONS` |
| 3 | **Joke and universal answers score T4/T5.** "laurier" on life-geese = Visit Laurier **T5**. "thank mr goose" on life-exam-season **T5** and on life-interview-fails **T5**. "pink tie" on exam-season **T5**. "lazeez" on exam-season **T4** and on late-to-class **T4**. "dc" on interview-fails **T4**. "sleep" on thank-mr-goose **T4**. These are exactly what a casual player types for a laugh, and per the round-2 recall rule they're T1–T2. | `/tmp/spam` probe | Re-tier these. Add an audit that tries ~20 universal answers on every prompt and flags any T≥4 hit. | S | `data`, `tools/validate.mjs` |
| 4 | **Engine misses obvious "answer + filler" guesses.** "e7 4th floor", "dp 9th floor", "free food events", "attack students", "the big banana fan" and "King Warrior guy" are all rejected while the bare answer is accepted. | probes | Add a containment rule: if exactly one answer's key is a whole-token sub-sequence of the guess and the leftovers are short (≤2 tokens, or digits/ordinals/"floor"/"students"/"people"/"guy"), accept it. | M | `engine.js` `matchAnswer` |
| 5 | **No "close, be specific" feedback.** Round 1 #5 asked for it. Ambiguous fuzzy matches still say "Nope." | `AMBIGUOUS` → wrong | Return `reason:'close'` when AMBIGUOUS is hit, and show "Close: which one?" | S | `engine.js`, `play.js`, `copy.js` |
| 6 | **The Lore Book denominator is daunting:** "1 of 643 found", and the All view is a wall of `???` chips. | `l-02-lore-some.png` | Lead with chapters: "Campus 6/96" as tiles, plus a "this week" goal ("3 Mr. Goose finds this week"). Collapse unfound chips to "+8 more". Count T5 separately ("Goose answers 4/170"). | M | `lore.js` |
| 7 | **The best-find card is the brag, but share text doesn't carry it.** Round 1 asked for a best-find line in the share text. | share strings | Add `⭐ Best find: Q4 🪿` (no answer, keeps it spoiler-free). Add a URL line once one exists. | S | `engine.js` `shareText` |
| 8 | **No native Share button.** Seatillion has Copy + Share, and phones use the sheet. | `p1-results.png` vs `ref/seatillion-results.jpg` | `navigator.share` when available, with Copy as fallback. | S | `results.js` |
| 9 | **The first ride's first reveal is deflating:** +20 → "Still at Fairway · Next stop: Block Line · 20 pts to go". The very first payoff moves the tram nowhere. | `p1-q1-reveal.png` | Put the first stop at 20 (fixed by #2). Never print "Still at Fairway" after a hit. | S | `config.js`, `play.js` `buildTrack` |
| 10 | **The Mr. Goose tier icon reads as a keyhole** (black head, white cheek, yellow outline). It's the brand's top reward. | `z-goose-icon.png` | Redraw as a goose in profile (neck curve + beak), or use the dock goose sprite at 32 px. | S | `icons.js` |
| 11 | **Past rides are still 28 identical "Ride it →" tiles** (round 1 #19). "0 of 23 ridden · best 0/700" opens on a zero. | `x-04b-past-rides-full.png` | Show each day's category icons (the five pixel tier icons exist; add category glyphs) and the player's tier squares when played. Hide "best" until there is one. | M | `rides.js` |
| 12 | **Home has no tease of today.** Round 1 #12 asked for "Today: Food · Campus · Lore…" icons. The home dock is busy (tagline box, 3 buttons, lore link) where Seatillion has one CTA over beautiful art. | `f-01-home-fresh.png` vs `ref/seatillion-home.jpg` | Replace the tagline box with plain text. Add a 7-pip category teaser. Move Practice and Past rides into one row of quiet links. | S | `home.js` |
| 13 | **The intro needs a scroll at 320×568.** "Got it — start the ride" is below the fold. | `s320-intro.png` | On short screens, hide the kicker and tagline while the intro shows and use the compact ladder without blurbs. | S | `style.css` |
| 14 | **Self-referential facts are overused.** 10 facts mention Waterlillion, most in city-ion-stations ("In Waterlillion it takes 300 points…"). Cute once, a crutch six times in one prompt. | data grep | Keep at most one per prompt and give the rest real facts. | S | data |
| 15 | **Source-name crutches.** 43 facts cite mathNEWS, 48 r/uwaterloo, 27 Maclean's. The same Lazeez "mathNEWS pro tip: eat it before a midterm" appears in both food-legendary-order and food-plaza. | data grep | Dedupe facts across prompts. Keep a citation only when it *is* the joke. | S | data |
| 16 | **The Deeper cut can be an un-reachable phrase.** For example "Cross-listed confusion" (T5) or "Leasing in an unfinished tower" (T5) are descriptions, not things anyone types. | p1 Q6, Dec 24 Q4 | Deeper-cut picker should prefer answers with a proper-noun `a`, i.e. ones a player could have typed. | S | `engine.js` `deeperCut` |
| 17 | **No ambient urgency under 5 s.** The ring turns red, but the goose "crane" is invisible at 36 px and nothing pulses. | `p4-q2-lowtime.png` | Pulse the ring, tint the dock edge, and make the goose crane clearly (2 px taller neck). | S | `play.js`, `style.css` |
| 18 | **Landscape and 320 drop the Deeper cut and station line** to fit. The Deeper cut is our best hook. | `sland-reveal.png` | On short heights, swap the fact for the Deeper cut, or make the Deeper cut a single line. | S | `style.css` |
| 19 | **The reveal headline doesn't say *why* it's rare.** The rarity line "1 of 3 Mr. Goose answers" is honest but flat. | reveal shots | For T5, use "Only 3 answers score this high. You found one." | S | `copy.js` `rarityLine` |
| 20 | **The practice share omits the theme:** `Waterlillion practice · 700/700`. | Dec 23 | `Waterlillion · Plaza Crawl practice · …` | S | `engine.js` `shareText` |
| 21 | **Results repeat the ride number and date** that the header already shows (`RIDE #17 · DEC 17, 2026` twice). | `p1-results.png` | Drop the kicker on results. | S | `results.js` |
| 22 | The **"Mr. Goose has been informed."** line appears twice on the arrival reveal and twice on 560+ results (track next-line + station line). | `r-t5-last.png`, `r-results-high.png` | Track line at arrival: "End of the line. Mind the geese." | S | `play.js` `buildTrack` |
| 23 | **Lore filter chips overflow sideways** ("L…" cut off) with no scroll cue. | `l-02-lore-some.png` | Wrap to two rows, or fade the right edge. | S | `lore.js`/css |

---

## Content notes from play

### Persona 1 — first-timer, Dec 17 (#17), typed the obvious → 190, "Tims Line Regular", Queen
- campus-mc: "Comfy" → Comfy Lounge T1 ✓ fair. The Deeper cut (CS 452 trains lab) is great.
- food-legendary-order: "Lazeez On the Rocks" → T1 ✓.
- lore-namesakes: "Davis" → Bill Davis T1 ✓. **Rejected but should be noped:** "Balsillie" (no line; add "Balsillie's school is at CIGI, uptown"), "Mike & Ophelia" (→ QNC alias), "St Paul's".
- city-ion-stations: "University of Waterloo" T1 ✓ (see B6).
- lore-profs: "Brad Lushman" T2 ✓. **Missing, would be typed by real students:** Prabhakar Ragde (CS 135 author), Nomair Naeem (CS 241), Jeff Zarnett (ECE/SE), Ian Munro, Alice Gao, Ondřej Lhoták, Kevin Lanctot. Verify each, then add at T2–T4. With 36 answers, this list still misses the people students actually name. Also: is Donna Strickland really T1 for "a prof students *talk about*"? Yes in 2018, less so now. Consider T2.
- life-first-year-mistakes: "Not going to class" → Skipping lectures T1 ✓. **Rejected:** "freshman 15" / "frosh 15" / "gaining weight" (a T1-level answer), "partying too much" (it gets the PG nope, which is fine), "cramming", "leaving everything last minute" (the "last minute" alias exists, but the fuzzy match fails), "crying in DC" (add it as a T3 joke).
- campus-landmarks: "the rock garden" T2 ✓.
- Felt: fair, but 190 lands in downtown Kitchener and the best find is a T2. Mildly flat.

### Persona 2 — thumb-typer, Dec 18 (#18) → 165, Queen
- "watrloo works" → WaterlooWorks ✓ (fuzzy is great). "geeze" → geese meme ✓. "ronedyt" ✗ (a missing-space typo; accept it). "e7 4th floor" ✗ (see #4). "lazeze" ✓. "uoft" ✓.
- life-coop-process: **rejected** "wtr" (work-term report shorthand), "cecca" (misspelled CECA, the fuzzy match is too strict for short words), "ranked", "rank one", "employer ranking".
- lore-memes: **rejected** "riot proof MC", "gender ratio" (it needs a kind nope like life-complaints has), "SE vs CS", "cs kids don't shower" (needs a kind nope: "We don't do hygiene audits here."). "Beijing Paninos" is T4 here while Mr. Panino's is T3 in the Plaza. Fine, but the alias "mr panino" hitting T4 in memes is odd.
- lore-programs: **rejected** "Planning" (a real UW school), "math business"/"mathbus" (Math/Business, add an alias), "softy".
- campus-study-spots: **rejected** "dp 9th floor", "silent floor", "EV" (EV3 accepted, but EV1/EV2 and bare "EV" are not).
- lore-mascots (Dec 21): **"REV moustache" is rejected** even though the campus-residences fact calls it REV's mascot, and the prompt says "college… or unofficial". The UWP unicorn has the same problem. Add residence mascots at T3–T4.

### Persona 3 — lore nerd, Dec 19 (#19) → 270, Central Station
- lore-math-traditions: "pi day" T1 ✓ (fair). life-languages: "WATFIV" → Fortran **T5** ✓ — the best moment of the session. lore-orientation: "getting purpled" → Purpling T2 ✓. campus-landmarks: "porcellino" T1 (I'd say T2). city-streets: "ezra" → nope "That's Laurier's side…" ✓, a lovely line. food-legendary-order: "mel's diner" → Breakfast at Mel's T2 ✓.
- food-student-staples: "kraft dinner" T1 ✓.
- Felt: the nerd typed deep lore all ride and still finished in Kitchener (see #2). The tiers themselves were fair.
- **lore-myths:** "riot-proof MC" is noped with "UW's own legend list skips it". The prompt asks for a *myth*, and this is probably the most-typed UW myth. Accept it at T1 with a debunk fact. Do the same for "V1 was designed by a prison architect" (T2, fact: "A joke that outlived its source"). A nope that rejects the top answer on a technicality is the #1 trust-breaker in this genre.

### Persona 4 — lets timers run out, Dec 20 (#20) → 85, "Wrong Platform", Mill
- city-grt-routes: "the 201" → T2 ✓. **Rejected:** "7"/"7 King" (check whether it counts as "serving UW").
- lore-wat: "watcard" T1 ✓.
- food-cheap-hacks: **"free food events" rejected**, "free food" accepted (see #4).
- Timeout reveals: the "Easy one" + "Deep cut you could have had" pair works well (`r-timeout.png`). "Home / my room" as the easy one for study spots is funny.

### Other content notes
- **Tier contradictions worth a decision:** "Thank Mr. Goose" is T1 in lore-memes but T5 in life-exam-season. Tatham Centre is T2 in buildings but T4 in coop-process. Kik is T5 in city-known-for but T1 in founders. Hack the North is T1 in lore-firsts but T3 elsewhere. BlackBerry is T3 in coop-dream.
- **Duplicate prompts:** campus-named-after ("building or road named after a person") and lore-namesakes ("someone a UW building is named after") are nearly the same question. Merge them, or make one about *roads and rooms*.
- **Directory prompts that remain:** food-uptown (41 restaurants), food-king-university, food-bubble-tea, city-streets and city-grt-routes are still directory-shaped. Fine as 1 in 7, but with the bank this small they come round every 10 days.
- **Nope lines:** overall the best writing in the game, kind and specific. Weak or wrong ones:
  - lore-myths riot-proof (above).
  - lore-math-traditions "calculator / pink tie calculator → It's not a tradition". The Pink Tie calculator *is* the meme; consider accepting it.
  - city-transit-late "overslept → That one's on you, not GRT." That mildly blames the player. Try "Honest. GRT accepts no responsibility."
  - Global "uoft" ("They once took the Tool. It came back in cement.") and lore-mascots "skule cannon" ("posed it on top of our stolen Tool") tell two different heist stories. Verify them and make them consistent with the lore-rivals U of T fact.
  - lore-alumni: add a "Jeff Dean" nope ("Wrong UW — University of *Washington*."). It's a perfect joke.
- **Dull facts:** campus-slc Multi-Faith Room "Quiet space for prayer and reflection."; Women's Centre "WUSA service with its own resource library."; University Club "Built around 1969–70 as the Faculty Club." (used twice); Chungchun "Korean rice-batter corn dogs on a stick."; lore-eng-traditions "The Chall-ENG-e… with ENG in the middle of its name, naturally." There are 48 facts under 45 characters. The T4–T5 ones matter most.
- **Unverified claims to check before shipping:** the MC–DC bridge "demolished Dec 2024… funeral"; M4 "rising where the bridge used to be"; the Black & Gold Room's "official art"; Tool "returned in a drum of concrete"; "Maclean's best nap spot 2016/2018/2019". If any is wrong, a UW student will screenshot it.

---

## Copy

**10 weakest, with rewrites**

| Where | Now | Rewrite |
|---|---|---|
| Tagline (copy.js) | Proudly miserable trivia for proudly miserable people. | Trivia for people who know which floor of DP is silent. |
| WRONG[3] | Try a deeper cut. *(Implies your answer was too common. It just wasn't accepted.)* | Not on the list. Try sideways. |
| WRONG[0] | Nope. | Nope. The geese saw that. |
| WRONG[7] | Not accepted. Another? | Not on our list. Keep going. |
| Practice sheet, Plaza Crawl blurb | Plaza crawl, late-night eats, C&D soup days. | Lazeez, late-night eats, C&D soup days. |
| Tool Bearer blurb | Keeper of deep lore. | Knows where the Tool sleeps. |
| Home lore link (fresh) | Lore Book · 643 rare answers to find | Lore Book · start your collection |
| Past rides header | 0 of 23 ridden · best 0 / 700 | 23 rides waiting. The archive never closes. |
| Track line at arrival | Mr. Goose has been informed. (twice on screen) | End of the line. Mind the geese. |
| lore-myths nope | That legend haunts brutalist campuses everywhere. UW's own legend list skips it. | *(Accept it instead.)* Fact: "Every brutalist campus tells it. MC's version is still the best." |

**5 best, keep**
1. Laurier nope: "Wrong side of University Ave. Lovely neighbours, though."
2. Tims Line blurb: "You and everyone else in line."
3. Laurier–Waterloo Park station: "One stop short. You got off at Laurier."
4. Drake nope: "Toronto's own, never a Warrior. Started from the bottom, not from V1."
5. How-to: "Missed one? The archive never closes (unlike the PAC during exams)."

---

## Round-1 problems not actually fixed

- **#7 Stations:** Queen is still on a northbound route (B5). The median ride still ends in Kitchener (#2). Lines were added, but the spacing was kept.
- **#5 near-miss "Close, be specific"** feedback: not built (#5). The nopes themselves were built well.
- **#6 Obvious answers missing:** still common in lore-profs, first-year-mistakes, memes and myths (riot-proof MC), and in mascots (REV Moustache).
- **#2 Tier contradictions:** fewer, but joke answers now reach T5 (#3), and cross-prompt spreads remain.
- **#10 Share text:** a title was added. Best find and link were not. Replays are unmarked (B3).
- **#11 Onboarding:** the explainer exists, but there is no untimed demo prompt. On small phones it needs a scroll.
- **#12 Home teaser** of today's categories: not built.
- **#19 Past rides:** still identical tiles.
- **#20 Pixel tier icons:** built, but the goose (the brand tier) reads as a keyhole.
- **#23 Relaxed timer** (accessibility): not built.
- Round 1's "Traps: more prompts for volume" was right then. Now the bank is good per prompt but too *small* for a daily cadence (#1). Volume is now the bottleneck.

---

## The three changes that would most raise the fun

1. **Make the daily feel fresh: a bigger bank plus a real no-repeat window.** Get to 200+ prompts written in this round's voice. Enforce a 3-week minimum gap (fixes B1). Keep practice off the next week's dailies (B2). Every other fun mechanic assumes tomorrow's question is new.
2. **Let normal players reach Waterloo.** Re-space `STATIONS` so a typical ~250 ride reaches Uptown, a good ~400 reaches Laurier and ~480 reaches campus, with 480–700 as an express victory lap. Fix Queen→Frederick and the self-spoiling ION tiers. The station line is the most-shared sentence in the game, and right now most players' sentence is about Kitchener.
3. **Make the guess loop fairer and fancier.** Add containment matching for "answer + filler" (#4) and "Close: which one?" for ambiguous guesses (#5). Re-tier the joke answers that hit T5 (#3), and accept the top myths instead of noping them. Echo what the player typed (B15). Fix the chips so you can actually read your misses (B7). That's the 25 seconds players spend most of their time in. The nopes made it fun, and these changes would make it trustworthy.
