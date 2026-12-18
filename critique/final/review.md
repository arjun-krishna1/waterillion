# Waterlillion — release-candidate review (final QA)

Critic: release QA lead. Build as of Dec 17 2026, 19:20. I played headless Chrome with storage cleared on every run and fonts blocked. Screenshots are in `critique/final/shots/`. Scripts are in `critique/final/s/`. The harness is `critique/final/play.mjs`, a copy of the round-2 harness with mid-session `snap()`, writing here. The perf scripts are `critique/final/perf.mjs` and `perf4x.mjs`.

What I played:
- Five full dailies: Dec 17 (first visit, obvious answers plus traps), Dec 18 (thumb-typer: typos and nicknames), Dec 23 (lore nerd, 590 and arrival), Dec 26 (timeouts and nope traps, then replay), Dec 21 (Laurier traps).
- A systems session: how-to and the relaxed switch, themed practice, leaving mid-ride, Lore Book, past rides, a relaxed daily, replay.
- An archive ride with a mid-question page reload.
- Viewports 320×568, 844×390 and 1440×900.
- Keyboard-only play, reduced motion, rAF perf, a 120-day schedule simulation, and engine probes.

Page errors: none apart from the expected blocked-font console error. The existing e2e (`tools/ui-e2e.js`) passes, `tools/test-engine.mjs` passes 92/92, and `tools/validate.mjs` reports 0 errors.

---

## Scores

| | Waterlillion RC | Evidence | Seatillion |
|---|---|---|---|
| **Fun** | **7.5** | The nopes ("Wrong side of University Ave."), Deeper cut, "the one that got away" and Lore Book make every miss pay off. Station re-spacing means normal rides now reach Allen at 270 (`r2-10`, `r5-10`). The cost: prompts repeat from day 11, and each practice ride shows about 5 of next week's dailies with full answer lists. | **7**: simpler, but a fresh bank and real percentiles. |
| **Polish** | **7.5** | Every state works: intro → clock idle, resume after reload, keyboard flow, reduced motion, chips, "You said…", 1–99 %. Left over: a glitched T5 arrival frame (blocker), unreadable station boards at some stops, small text wraps and truncations, no native Share. | **9**: calm, one CTA, no rough edges. |
| **UW-ness** | **9** | REV Moustache, Upgeese, Pin Day, Brubacher House, the WatCard surplus deep cut, the Jeff Dean nope, "Mr. Goose gets thanked after the marks come out. Bit early." This reads like r/uwaterloo wrote it. | **7** (Seattle-ness). |
| **Art** | **7.5** | The home is now genuinely good at phone size (`r2-00`): a backlit skyline, the stack as hero, the tram against a dark spruce band, a pink tie on MC. The desktop p=1 station (`sc-1440-p1.png`) is Seatillion-grade. But the ride's middle is the same campus growing from one composition (`sc-sheet.png`), boards garble, and the arrival T5 frame smears. | **9**: one hero per frame, luminous water. |

**Verdict.** On *fun and UW-ness* this is at or above the Seatillion bar. A UW student will laugh at the nopes, screenshot "One in a Waterlillion", and come back to fill the Lore Book. On *art and polish* it is close but still below it. The home and the arrival station hold up next to `ref/seatillion-home.jpg`. The ride view under the real UI is still busier and less legible than `ref/seatillion-question.jpg`, and the single most rewarding frame (a Mr. Goose answer once you've reached campus) currently looks like a rendering bug. Fix the one blocker and the top five should-fixes, and I'd ship it. The structural weakness after week two is the bank size (94 prompts in the merged file, a 13-day cycle), not the craft.

---

## Release blockers

### RB1 — Tier-5 "all windows on" celebration smears yellow blocks over the arrival scene
- **Repro:** play a daily to ≥480 (campus), then hit any Mr. Goose answer while at UW (`critique/final/s/arrp.js`, Dec 20, phone; `arr.js`, 1440). At about 0.6–1.8 s after the reveal, the facades, the gaps between buildings and the foreground spruce fill with misaligned yellow rectangles. At 1440 they cover the right-hand tree entirely.
- **Shots:** `shots/arrp-1200.png` (phone, peak), `shots/z-arrival-phone.png` (sequence), `shots/z-arrival-seq.png` and `shots/d-arrive-reveal.png` (desktop). Compare the clean `shots/arrp-4000.png` and `sc-1440-p1.png`.
- **Why it blocks:** it lands exactly on the climax of a perfect ride, the frame people screenshot.
- **Suspected code:** `js/scene/ride.js` `drawCampusLife()`. `allOn` (and the tier ≥3 `ripple`) repaints every `campus.windows` rect, scaled by `k = campus.zb/zb`, *after* foreground sprites, with no occlusion test. During the arrival glide k ≠ 1, so the rects also misalign. The same missing occlusion makes the ordinary 5 % on/off toggles paint over the spruce at desktop p=1 (`shots/sc-1440-p1-cele5.png`, x≈1140–1225, y≈280–350).
- **Fix (S):** record an occluded flag per window when the campus layer is baked (skip any window whose pixel is later covered by tree, lamp or sprite layers), only animate windows when |k−1| < 0.02, and soften `allOn` to a staggered ~40 % warm-up rather than 100 %.

### Release gate (process, not a code bug)
- `data/questions.json` is **stale against `data/packs/`**: the packs hold 102 prompts and the merged file holds 94, with all 8 `x-lore` prompts missing (`lore-media`, `lore-founding`, `lore-blackberry-money`, …). Run `node tools/merge.mjs && node tools/validate.mjs && node tools/test-engine.mjs` after the final x-pack edit. Note that the merge reshuffles every daily set, so any dates quoted below are for the current file. Also check that `x-city: city-blackberry-money` and `x-lore: lore-blackberry-money` aren't the same question twice.

---

## Should-fix (ranked)

| # | Issue | Evidence | Fix | Size |
|---|---|---|---|---|
| 1 | **Practice spoils the coming week.** The shield covers only today + 3 days. A practice ride deals **5.3–6.0 of its 7 prompts** from the dailies of days 4–10, with the full answer review. Co-op Grind practice also deals **2.4** from the next 3 days (the shield relaxes for `life`). A daily player who practises has pre-read next week. | `critique/final/practice-overlap.mjs` (engine, 60 rides per theme) | Practice from prompts whose *next* daily is ≥ 10 days away, and hide the answer review in practice (show only your own answers and the Deeper cut). Long term, grow the bank. | M |
| 2 | **Bank cycle is 13 days.** With the current file, the first repeat is Dec 28 (`food-shawarma`, day 11). Gaps: min 11, median 13, 94 prompts used. A daily player sees re-runs in week 2 and remembers the review. | `node critique/final/repeat-gap.mjs 120` | Merge the x-packs (102 → ~14.5-day cycle). Keep writing toward ~200. | L (content) |
| 3 | **Station boards garble into dashes** exactly where the trip matters. Frederick, Waterloo Public Square and Laurier–Waterloo Park show the "pale suggestion" dashes even when the board is large and close. During questions, Kitchener Market's board is dashes too. The world doesn't match the track UI at those stops. | `shots/z-boards.png` (p 0.45, 0.85, 0.9), `z-board-085.png`, `z-board-q5.png`, `r1-07` | `js/scene/ride-stops.js` `board()`. The board's height floor (`two ? 1.15 : 0.75`) is too short for two 5-px lines at scale 1, and the width rule uses `17.5/f`. Size the board from `textWidth` at scale 1 *at its settle depth*, or settle the stop at a z where scale 1 fits. Never draw the dash fallback when w ≥ text width. | S |
| 4 | **Short building codes + filler still fail.** "dp 4th floor", "dp 3rd floor", "dc 2nd floor" and "dp fifth floor" are rejected, while "dp 9th floor" and "dp 6th floor" pass (explicit aliases) and "e7 4th floor" passes (digit key). "goose attack(s)" is rejected on `life-geese` ("attack" alone is T1). This is the most natural phrasing there is. | `critique/r3/probe.mjs` runs above | `engine.js` `containable()`: let ≤3-letter all-caps codes from the answer's own `(CODE)` take part when every extra is FILLER/ORDINAL/number words ("fifth"). Add "goose/geese/they/the" to FILLER for subject words, or strip the prompt's own subject noun. | S |
| 5 | **"Close: which one?" almost never fires.** "environment", "biology", "village" and "court" all return plain `wrong` on prompts where they name 2–5 answers. "cafe" on `campus-food` silently scores **Residence dining hall** (T1). | `critique/final/close-probe.mjs` | When a single content word is a whole word in ≥2 answers' names, return `reason:'close'`. Map "cafe/café" away from "caf". | S |
| 6 | **p=1 track bed reads as corruption.** An orange/grey noise band sits between the rails in the arrival view on phone and desktop. | `shots/z-p1-bed.png`, `r3-q7-arrive.png` | `ride-campus.js` slab reflections: clamp to short vertical warm streaks, solid dark slab between the rails (round-2 art #7, still partly open). | S |
| 7 | **No native Share button.** Copy only (round-2 #8). | `r1-11` | `navigator.share({text})` when available, Copy as fallback. | S |
| 8 | **Global nopes ignore context.** "laurier" on `city-laurier` ("Name something UW students know about Laurier") answers "Wrong side of University Ave." Players will read it as a bug. | `r5` log Q6 | Skip a global nope when its key appears in the prompt text, and add a prompt nope ("That's the whole question. Something *about* it."). | S |
| 9 | **Typo tolerance misses common transpositions.** "on teh rocks" is rejected (T1 answer, thumb-typer). "on the rcoks" passes. "goose that tolerates me" misses "A goose that tolerates you". | `r2` log Q1, probes | Fuzzy: treat "teh→the" (and any Damerau transposition) in stop words; let me/you/my/your be interchangeable stop words. | S |
| 10 | **Text overflow nits.** (a) Home teaser wraps "· 1 / city" onto its own line at 390 and 1440 (`r2-00`, `vp-1440x900-1-home`). (b) A played Past-rides tile clips "Thanked by Mr. G" with no ellipsis (`s-14`). (c) The practice header shows "PRACTICE · LORE DE…" (`s-04`). (d) In landscape, the home tagline and the "7 questions" line sit on busy art with no backing (`vp-844x390-1-home`). | shots | `white-space:nowrap` per count, ellipsis on `.tile-title`, a shorter practice kicker ("Practice · Lore"), a text-shadow band in landscape. | S |
| 11 | **Results panel lets the scene's sign bleed through** ("UNIVERSITY OF WATERLOO" ghosted behind "BEST FIND"). | `r3-10`, `vp-1440x900-4-results` | Raise `.best` panel opacity, or blur and dim the stage on results. | S |
| 12 | **Ride middle is one composition.** p 0–0.85 is the same campus block growing, with no Kitchener beat (round-2 art #3/#10 not done). It isn't wrong, but Seatillion sells a destination from second one and we sell the same view 12 times. | `shots/sc-sheet.png` | One side-billboard sprite per station band: the market hall, the City Hall clock tower, the Public Square rink, Silver Lake. | M |
| 13 | Lore Book "Tool Bearer 0 / 624" next to "Goose answers 7 / 190" is still a big number. | `s-10` | Show the chapter you're closest to finishing first. | S |
| 14 | The wrench tier icon reads as a razor or squeegee at 16 px. | `shots/z-tier-icons.png` | Open-ended jaw on the head (a C shape), not a solid grey block. | S |

---

## Regression table (round-2 play critic)

| Item | Status | Evidence |
|---|---|---|
| B1 daily repeats 2–3 days apart | **FIXED** | 120-day sim: min gap 11, no gap < 11 (`test-engine` asserts a 12-day guarantee on 102 prompts) |
| B2 practice deals today/upcoming | **PARTLY** | Today is never dealt. Next 3 days are shielded except Co-op Grind (2.4/ride). Days 4–10: 5–6 per ride (should-fix #1) |
| B3 replay share unmarked | **FIXED** | `Waterlillion #17 (replay) · …`, `#5 (past ride)` |
| B4 "beat 100 %" | **FIXED** | 590 → "99%" (`r3-11`) |
| B5 Queen on northbound route | **FIXED** | `STATIONS[5]` = Frederick |
| B6 ION prompt spoils its rare answers | **FIXED** | On-route stops T3; Queen T5, Northfield/Victoria Park T4 |
| B7 chips cut to 3 letters | **FIXED** | Full words, 3 chips, newest first (`r1-07`, `vp-320x568-2`) |
| B8 wordmark collides at 320 | **FIXED** | 320 header shows the icon plus "#19 · DEC 19" only |
| B9 logo clips | **FIXED** | `logo fits` true at 320/844/1440 |
| B10 repeated nope | **FIXED** | "laurier" twice → "Already tried that one." |
| B11 bubble covers chips | **FIXED** | Bubble sits above the chip row at 320 and landscape |
| B12 best find can be T1 | **FIXED** | All-T1/T2 ride → "The one that got away" card (`r1-11`) |
| B13 Lore Book farmable by replay | **FIXED** | Replay newFinds 0. Practice→daily is still possible via #1 |
| B14 double goose / unreadable poses | **FIXED** | One goose; idle/hiss/slump/proud all read (`z-goose-poses.png`) |
| B15 typed alias not echoed | **FIXED** | "You said e7 4th floor", "You said frosh 15" |
| #1 bank too small | **PARTLY** | 68 → 94 (102 after merge); still a 13-day cycle |
| #2 normal play never leaves Kitchener | **FIXED** | 270 → Allen, 145 → City Hall ("Halfway there. Ish.") |
| #3 joke answers score T4/T5 | **FIXED** | "thank mr goose" and "pink tie" on exam season are now nopes. Spam audit leaves only real deep cuts |
| #4 answer + filler | **PARTLY** | "e7 4th floor", "king warrior guy", "attack students" pass. "dp 4th floor", "dc 2nd floor", "goose attacks" fail (should-fix #4) |
| #5 "Close: which one?" | **PARTLY** | Built in engine/UI, but rarely triggered (should-fix #5) |
| #6 Lore Book denominator | **FIXED** | Chapters, Goose/Tool split, "+14 more" collapse |
| #7 best find in share | **FIXED** | `⭐ Best find: Q3 🪿` |
| #8 native Share | **NOT FIXED** | Copy only |
| #9 deflating first reveal | **FIXED** | "+1 stop · At Block Line" on a 20-pt hit |
| #10 keyhole goose icon | **FIXED** | Profile goose head with cheek patch (`z-goose-icon.png`) |
| #11 identical Past-rides tiles | **FIXED** | Category glyphs, tier squares, score + title (title clips, #10b) |
| #12 home teaser / busy dock | **FIXED** | "Today's line" pips, one CTA, quiet links (wrap nit #10a) |
| #13 intro needs scroll at 320 | **FIXED** | Button bottom 506 < 568 (`i320-intro.png`) |
| #14 self-referential facts | **FIXED** | Per the r3 audit, 1 left |
| #15 source-name crutches | **FIXED** | Per r3: mathNEWS 43 → 13, r/uwaterloo 40 → 13 |
| #16 untypeable Deeper cut | **PARTLY** | `bestMissed` prefers typeable answers. Display names like "Balsillie School (shared)" still surface |
| #17 no urgency under 5 s | **FIXED** | Red ring, red dock edge, goose cranes (`lt-a.png`) |
| #18 short screens drop Deeper cut | **FIXED** | Shown at 320 and 844×390 (clamped) |
| #19 flat rarity line | **FIXED** | "Only 3 answers score this high. You found one." |
| #20 practice share lacks theme | **FIXED** | `Waterlillion · Lore Deep-Dive practice · … · relaxed timer` |
| #21 duplicated kicker on results | **FIXED** | |
| #22 "Mr. Goose has been informed" twice | **FIXED** | Track says "End of the line. Mind the geese." |
| #23 Lore filter chips overflow | **FIXED** | Two chips, no overflow |
| Round-1 #23 relaxed timer | **FIXED** | How-to switch, 45 s from the next ride, marked in share |

Round-2 art top fixes:
- **FIXED:** backlit home skyline, stack as hero, tram on a dark band, pink tie on MC, campus visible from p=0 and growing, home sky in the ride, calmer wires, UW sign uncropped at p=1.
- **PARTLY:** p=1 bed (should-fix #6), clouds still stamped, home animation only 0.7 % of pixels changing per 0.5 s.
- **NOT DONE:** Kitchener landmark beats (should-fix #12).

---

## Content notes from play (non-x prompts)

- **life-watcard:** "Buy university surplus" as the Deeper cut (T5) is a perfect deep cut. "free laundry" is rejected while "laundry" passes. Fine.
- **city-student-housing:** ICON T1 with the hotel fact is great. Hammar (WCRI 1966) is a lovely T5.
- **campus-study-spots:** "e7 4th floor" → E7 with "You said…" is great. "dp 3rd/4th floor" and "carrels" are rejected (should-fix #4). The Earth Sciences Museum fact ("don't shush anyone") is great.
- **lore-bird-courses:** "geese" → "Wrong bird." Best nope of the run.
- **life-flex:** "goose that tolerates me" misses. Consider aliasing me/my. The timeout pair ("Co-op money" / "Making the ICPC team") works.
- **campus-residences / food-shawarma:** clean. "Choose your side." is good voice.
- **food-lazeez:** "on teh rocks" is rejected (should-fix #9).
- **life-nesting-season:** "geese hissing" → Getting hissed at T1 ✓. The UW-warning Deeper cut is great.
- **lore-memes:** riot-proof MC → "a myth, not a meme" (fair, and lore-myths now *accepts* it T1 ✓). "gender ratio" and "cs kids dont shower" get kind nopes ✓. Upgeese T5 is delightful. "Laurier is a high school" at T1 (and city-laurier "The high school down the street" T1) is the one place we *reward* the Laurier dunk. That's within the affectionate rule, but consider T2 with a fact that winks back.
- **life-coop-cities:** "the bay" → San Francisco ✓. "london" → London, Ontario T4. A player typing "London" for a co-op probably means the UK (T5): return close.
- **lore-myths:** "riot proof", "v1 prison" and "prison architect" are all accepted ✓ (round-2 trust-breaker fixed).
- **campus-res-quirks:** REV Moustache T4 with "No further explanation is available, or needed." Keep it.
- **food-plaza / city-known-for / lore-eng-traditions / city-kitchener-has:** the lore-nerd ride hit 5 T5s ("east side marios", "insurance", "pin day", "mackenzie king") and got 590 and arrival. Tiers felt earned. "insurance" alone → T5 "Insurance companies" is fine.
- **lore-profs:** "ragde" (surname only) → T2 ✓. Bare first names (brad, dave) are rejected, which is correct.
- **life-first-year-mistakes:** "frosh 15" → The freshman 15 T2 with a debunk fact ✓. "crying in dc" gets a nope ("DC keeps secrets") ✓.
- **food-legendary-order:** "lazeez" and "campus pizza" get "Right spot! Now name the order." ✓, then "pizza" is accepted as "Pizza slice · Campus Pizza". A little inconsistent: the place-name nope fires on "campus pizza" but the bare dish passes. Fine, but expect a "huh".
- **campus-dp:** "ghost" → the April Fool's nope is great. "the ghost" → "Already tried that one." ✓ (normalised repeat).
- **life-exam-season:** "thank mr goose" → "Bit early." ✓. "pink tie" → hint toward the calculator. Good, kind.
- **campus-food:** "cafe" → Residence dining hall T1 ✗ (should-fix #5). "williams" → Ev3rgreen Café T3. Verify that the alias is right and explain it in the fact.
- **lore-mascots:** "king warrior guy" passes ✓. Verify the spelling of **"Fuschia the Tie"** (vs "Fuchsia"): if it's MathSoc's own spelling, say so in the fact, or a student will report it as a typo.
- **lore-visitors:** the Drake nope and the Elon nope pointing at "a prime minister who arrived by helicopter" are excellent.
- **city-laurier:** the "laurier" global nope fires (should-fix #8). The "Balsillie School (shared)" display name leaks a parenthetical into the Deeper cut.
- **city-getting-to-toronto:** "megabus" is rejected. Coach Canada/Megabus ran Waterloo–Toronto for years. Verify, then add at T3–T4.

**Schedule:** with the current file, the first repeat comes 11 days after Dec 17 (Dec 28). Min gap 11, median 13. Category mix per day looks balanced (no day had three prompts from one category).

---

## Interaction and system checks (all passed unless noted)

- **First visit:** explainer card, engine idle until "Got it — start the ride", dismissal remembered, fits at 320.
- **Home states:** fresh (teaser plus one CTA), in progress ("Back on board → · The clock kept running while you were away."), other mode in progress ("Continue your Dec 5 ride →"), done (title, score, station, countdown).
- **Reload mid-question (archive):** resumes the same question with chips intact. The clock kept running (24.1 s → 20.8 s), so a reload can't be used to buy time.
- **Keyboard only:** Tab ×5 reaches Board. Enter starts and focus lands in the input. Enter submits and focus moves to Next. Enter returns focus to the input. Focus rings are visible on buttons; the input relies on its gold border.
- **Reduced motion:** the reveal is final at 120 ms (1.5 % pixel change afterwards, from the ambient scene). The board already matches the track.
- **Share texts** (all spoiler-free):
  - Daily: `Waterlillion #18 · 270/700 · WaterlooWorks Survivor / ⬛☕🪿☕☕☕🔧 / 🚊 Got off at Allen / ⭐ Best find: Q3 🪿`
  - Replay: `#17 (replay)`
  - Archive: `#5 (past ride)`
  - Themed practice: `· Lore Deep-Dive practice`
  - Relaxed: `· relaxed timer`
- **Perf** (headless, local; `perf.mjs`):

  | | Home rAF (median / worst) | Question rAF (median / worst) | Nav → interactive Board |
  |---|---|---|---|
  | 390×844 | 16.7 / 16.8 ms | 16.7 / 16.8 ms | 210 ms |
  | 1440×900 | 16.7 / 16.8 ms | 16.7 / 16.8 ms | 175 ms |
  | 390×844, CPU ×4 throttle | 16.7 / 16.8 ms | 16.7 median, p95 33, worst 50 ms | 600 ms |

  Transfer is ~1.2 MB uncompressed, 570 KB of it `questions.json`. Make sure the host gzips JSON.

---

## What is genuinely great (don't break it)

1. **The nope writing.** "Wrong bird.", "Wrong side of University Ave. Lovely neighbours, though.", "Mr. Goose gets thanked after the marks come out. Bit early.", "We don't do hygiene audits here.", the Drake and Jeff Dean lines. This is the game's voice and the reason to play.
2. **Deeper cut / "The one that got away" / timeout "Easy one + Deep cut you missed".** Every miss teaches a piece of lore.
3. **The re-spaced line.** 145 → "Kitchener City Hall. Halfway there. Ish."; 270 → Allen; 480+ → "End of the line. Mind the geese." The station sentence is now the brag.
4. **The home view at phone size** (`r2-00`): backlit skyline, the stack, the tram on the dark spruce band, the geese V. It's now in Seatillion's league.
5. **The desktop arrival station** (`sc-1440-p1.png`): the sign, glass shelters, red-coated riders, the bridge. The quality bar.
6. **Matcher kindness:** "the bay" → SF, "ragde", "frosh 15", "king warrior guy", "e7 4th floor", "riot proof" → all accepted with "You said…".
7. **Honesty mechanics:** the clock keeps running across reloads, replays don't fill the Lore Book, the estimate is clamped to 1–99 % and labelled, and share text is spoiler-free and marks every non-daily mode.
8. **The goose:** four readable poses, and the low-time crane plus red ring.
