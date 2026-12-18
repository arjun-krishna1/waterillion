# Waterlillion — Round 1 design critique

Critic: game design / UX. I played today's ride (#17, 2026-12-17) at 390×844 and checked the 70 prompts and 1,869 answers in `data/questions.json`. The scene art is being rebuilt, so I don't critique it here. Screenshots are in `critique/shots/`: `home.png`, `question.png`, `wrong.png`, `question-kbd.png` (keyboard up), `hit.png`, `timeout.png`, `results.png`, `results-full.png`, `review.png`, `how.png`, `rides.png`, `home-done.png`. The Seatillion references are in `ref/`.

---

## 1. Verdict

It plays like a careful, accessible copy of Seatillion with the place names changed: the engine, timer, review and archive are solid, but nothing on screen makes a Waterloo student grin. The best answers carry no surprise. I hit Mr. Goose with "Golf simulator" and the reward line was "An indoor golf simulator inside the PAC", which is a catalogue entry where a punchline should be (`hit.png`). Wrong guesses all get the same grey "Wrong answer · Try another guess", so typing "Laurier" or "Balsillie" earns no wink at all. The journey ends in Kitchener for nearly everyone ("You made it to Central Station" at 415 points, `results.png`), which is lore-neutral at best. The data is big but uneven: about a fifth of the facts are filler ("One of the salads on the menu."), and the tiers read like "how obscure is this to the author", not "how few players would say it". That is the main reason the game isn't fun yet.

---

## 2. Top problems, ranked

| # | Problem | Evidence | Why it hurts | Fix | Size |
|---|---|---|---|---|---|
| 1 | **Rare hits pay off with dull facts.** Rare-answer games live on the "wait, *that* counted?!" moment. | `hit.png`: "Golf simulator · Mr. Goose +100 · An indoor golf simulator inside the PAC." About 403 of 1,869 facts are short or templated: "One of the salads on the menu." (food-lazeez), "One of the SLC franchise counters.", "Franchise counter in the SLC." | The fact line is the only thing that makes a rare answer feel earned and the review worth reading. Filler facts turn the review into a phone book. | Rewrite every T3–T5 fact as a hook: a date, a superlative, a scandal, a number or a "you've walked past it" detail. Any answer that can't support a good fact is cut. Target: no fact under 50 characters, none starting "One of", "Listed", "Offered", "Sold". | M (data) |
| 2 | **Tiers measure obscurity, not recall, and they contradict each other.** | Chainsaw is T1 in food-bars but T5 in food-uptown. Dairy Queen is T1 in dessert, T5 in fast-food. Williams Fresh Cafe is T1 in the Plaza, T4 in campus-food. Mr. Panino's (a Plaza institution) is T5. Canada Goose jacket (the joke *everyone* makes) is T5 in winter survival. "Geese" is T2 in city-known-for. The Pink Tie calculator is T5 in three prompts. | Players who give a well-known answer and get +100 feel the game is random. Players who give a "deep cut" and get +20 feel cheated. Both kill trust in the rarity premise. | Re-tier every prompt with one test: "out of 20 UW students given 25 seconds, how many type this?" (≥8 → T1, 4–7 → T2, 2–3 → T3, 1 → T4, <1 but they'd go "oh, of course!" → T5). Write an audit script that flags the same answer more than 1 tier apart across prompts. Every flag gets a deliberate decision. | M |
| 3 | **T5 answers nobody can find are dead content.** | people-alumni T5: Tom Duff, Celeste Anderson, Vaclav Chvatal. people-institutes T5: Hellenistic Studies Institute, Waterloo Centre for German Studies. city-streets T5: Lodge Street, Amos Avenue. | A Mr. Goose answer should be *findable by the obsessed*. If no living player types it, it only pads the review and makes the top tier feel like an author's flex. | Every T5 must pass the "I could have got that!" test when read in the review. Replace with lore-y deep cuts: Seagram Stadium is a good T5, MOSS is good, Celeste Anderson is not. Each prompt needs 2–3 T5s that a lore nerd *can* reach. | M |
| 4 | **Too many prompts are generic city directories, not UW lore.** | city-streets, city-water, city-nearby-towns, city-neighbourhoods, city-shopping, food-groceries, campus-roads, campus-tunnels-bridges, food-lazeez (menu items: Garden Salad, Tropical Nectar Juice). | "Name a river in Waterloo Region" could be any regional quiz. The owner's ask is *UWaterloo lore*, and these prompts produce no stories, memes or in-jokes. | Cut or merge 10–12 directory prompts and replace them with lore prompts (see §4 #10 for a starter list). Aim for at least 70% of prompts that only make sense to someone who has been a UW student. | L (data) |
| 5 | **Wrong guesses get one generic toast, with no near-miss help and no personality.** | `wrong.png`: "✕ Wrong answer · Try another guess." for "banana phone". My probes: "Jim Balsillie" (alumni) ✗, "Donna Strickland" (alumni) ✗, "laurier" (complaints) ✗, "ChatGPT" (websites) ✗. All of them get the identical toast. | The 25 seconds of guessing are the core of the game and currently the deadest part. Krillion players' top complaint is not knowing *why* an answer was rejected ("didn't recognize Gyro Gearloose"). | Add a per-prompt `nope` map plus a global one: `{ "jim balsillie": "Built BlackBerry, but studied at U of T. So close." }`. Also give "close" feedback when a guess is fuzzy-near an answer but rejected for ambiguity ("Close — be more specific"), and an "already tried" toast. | M |
| 6 | **Obvious answers are missing, so fair guesses get rejected.** | life-websites: no ChatGPT in 2026, which is likely the #1 answer. food-plaza: "Burrito Boyz", "Gol's Lanzhou" ✗ (Gol's was a Plaza staple; check it). food-pizza: "Pizza Hut" ✗. life-complaints: "Laurier" ✗. | One unfair rejection on a T1-level answer ruins a whole ride. That is the #1 trust breaker in this genre. | Run each prompt past three people (or Opus "naive student" sessions) who type their first 10 answers. Anything typed by 2+ that's true goes in as T1/T2. Keep a `rejected.log` of plausible misses in practice playtests. | M |
| 7 | **The journey ends in Kitchener for almost everyone, and the stations carry no meaning.** | `results.png`: 415/700, "beat 93%", "You made it to Central Station". With FIELD_MODEL the median ride is about 250, i.e. Kitchener Market/Queen. The list also skips real stops such as Victoria Park and Willis Way, and mixes direction-only stops (verify Queen/Frederick, Borden for a northbound trip). | The results headline is the most-screenshotted line in the game. "Central Station" says nothing about UW. Players at 250 are told they're in downtown Kitchener, which is accurate transit and zero lore. | Keep ION, but give **every station a UW-flavoured line** (§4 #4). Check the station order and direction against GRT's map. Consider non-linear spacing so the Waterloo stops (Allen → UW) cover 350–700, where better scores land. | S–M |
| 8 | **Common answers teach nothing at the reveal.** | `timeout.png`: "One you could have said: **Basketball**". The T1 reveal shows only your own answer. | The reveal is the best place to dangle the rare stuff. Showing the most common answer is the least interesting choice. | On every reveal, show "Deeper cut: **Seagram Stadium** 🪿", the rarest answer with a fact. On timeout, show one easy and one deep. This is the single cheapest way to make players want tomorrow's ride. | S |
| 9 | **The results headline is generic and doesn't vary with score.** | `results.png`: "Ride complete" at every score. | A share-worthy screen needs a line you'd paste into a group chat. Seatillion has the same weakness, so beating it here is cheap. | Score-band titles plus a station line (§5). Add a "best find" card: your rarest answer of the day, with its fact, big. | S |
| 10 | **The share text is thin.** | Engine `shareText`: `Waterlillion #17 · 415/700\n🪿🎒🍜💼🔧🍜🎒\n🚊 Made it to Central Station`. | It has no title, no hook and no reason for a friend to tap. The 🪿 emoji (Unicode 15) renders as tofu on Windows 10 and older Android, so the *top* tier can vanish from shares. | Add the score title, the best find and a link if a canonical URL exists. Use 🦆 or 🥇 as a fallback, or avoid 🪿 in share squares (see §3). Example in §5. | S |
| 11 | **Onboarding: first-timers don't understand "rarer is better" until it's too late.** | `home.png`: only "Rarer answers take you farther." Start begins the clock immediately. How-to is behind a "?" icon. | A new player's natural move is the *most* obvious answer (Family-Feud instinct). They get 20s, finish in Kitchener and don't know why. | On the first visit, auto-open a 3-panel primer with an untimed demo prompt ("Name a UW building"): type MC → "🎒 +20, everyone says MC"; then show "Brubacher House 🪿 +100". Keep it to 10 seconds. | S–M |
| 12 | **The home screen repeats itself and has no hook.** | `home.png`: "Waterlillion" twice, date and ride number twice (header and kicker). Nothing on home hints at today's content. | Home gets about 3 seconds of attention. Wasting it on duplicates and an abstract tagline loses the chance to tease. | Drop the header logo on home or the kicker date. Add a teaser: "Today: 🍜 Food · 🏛 Campus · 🪿 Lore …" (category icons only, no prompts). Add a rotating lore tagline. | S |
| 13 | **No guess history while typing.** | `play.js` keeps only the selected input after a wrong guess. | Under time pressure, players retype the same wrong answer. Seeing your misses is also part of the fun and the tension. | Show small struck-through chips of wrong guesses under the input (max 4 visible), plus the "already tried" toast. | S |
| 14 | **Prompts are compound and wordy, and the notes are legalese.** | "Name a Warriors varsity sport or a campus athletics facility." + "Sports or facilities. Current and former count." "Current and former count." appears in about 30 notes. | "X or Y" prompts split attention and make tiers incoherent. Repetitive notes are skimmed and then ignored, so fairness cues get lost. | One subject per prompt. Notes ≤ 40 chars, only when they change behaviour, and with personality: "RIP spots count too." / "Codes like E7 work." | S (data) |
| 15 | **No lore-collection or meta-progression.** | Nothing persists except score/streak (`results-full.png` stats row). | Daily games retain through streaks *and* collection. Rare finds are the best collectible this genre has, and we throw them away. | Lore Book (§4 #3). | M |
| 16 | **The ride log doesn't say what you answered.** | `results-full.png` ride log: bars + points only. Answers are hidden in the collapsed review. | The log is the scannable summary. Without answer names it's a bar chart of your own past. | Put the answer name on each bar ("Golf simulator 🪿 100"), and show "Doors closed" on misses. | S |
| 17 | **The question card takes up too much of the screen.** | `question.png`: the card is about 270 px for a 3-line prompt at about 28 px. Seatillion's (`ref/seatillion-question.jpg`) is about 100 px. | It leaves less room for the scene and for the keyboard on small phones (`question-kbd.png` is OK at 470 px but tight). | Prompt at about 22 px with a 2-line target. Move the note inline under it at 13 px. Turn the strip into thin pips. | S |
| 18 | **Points vs progress look out of sync at the reveal.** | `hit.png`: +100, "Now passing: Block Line", tram moved one notch. | The biggest moment moves the train a hair, which deflates the payoff. | Animate the tram with overshoot, flash the station names it passes ("Mill · Borden →"), and only name new stations. Rare hits should feel like an express. | S |
| 19 | **Practice and Past rides are functional but joyless.** | `rides.png`: 16 identical "Play →" tiles. | The archive is a backlog with no pull. | Show each tile's category icons and your tier squares. Add themed rides (§4 #6) as the "Practice" upgrade. | M |
| 20 | **Emoji tier icons are fragile and off-style.** | 🪿 (Unicode 15) and 🪺 render as tofu on older OSes. Emoji clash with the pixel UI. | The goose is the brand, and it may be a blank box for some players. | Draw 5 pixel tier icons (16×16, 2× scale) for UI. Keep emoji only in share text, with a tofu-safe choice. | M |
| 21 | **Copy voice is polite and generic.** | "Rarer answers take you farther.", "Ride complete", "Got it", "Past rides record a score…" | Nothing here would be screenshotted by a UW student. | See §5. | S |
| 22 | **The rarity info stops at the tier.** | The reveal shows the tier only. | Krillion players love context like "only N% said this". We can't use real numbers, but we can be honest and evocative. | "1 of 2 Mr. Goose answers for this question." This is true and needs no invented stats. | S |
| 23 | **Accessibility is decent, with small gaps.** | Timer aria every 5 s (good). Tier conveyed by colour + emoji + name (good). Wrong-guess shake only; toast is `role=status` (good). | Missing: a "more time" option (an accessibility setting: 40 s, records "relaxed" on share), visible focus on the review chips, and high-contrast check on `.q-note` grey. | Add a Relaxed timer setting (doesn't affect streak; marks share with 🐢). Audit contrast. | S |

---

## 3. Tier ladder

Points stay 20 / 45 / 70 / 90 / 100. "Frosh" fails for three reasons. It's generic Canadian campus slang with nothing UW-specific in it. It reads as a mild put-down of the player for giving a normal answer. And it collides with the prompt life-frosh-mistakes.

**A. "Who says that?": campus archetypes, common to rare**
| | Name | Emoji | Blurb |
|---|---|---|---|
| 20 | Tims Line | ☕ | You and everyone else. |
| 45 | Co-op Kid | 💼 | Been through a term or two. |
| 70 | Lazeez Lifer | 🥙 | On the Rocks, extra garlic. |
| 90 | Tool Bearer | 🔧 | Keeper of deep lore. |
| 100 | Mr. Goose | 🪿 | One in a Waterlillion. |

Concept: the bottom tier is a *place everyone stands*, the famous campus Tims line, so the joke is on the crowd, never on a person. It climbs through recognisable UW lives to the TOOL's keepers and the goose.

**B. "1A to 4B": the degree as a ladder**
| 20 🦺 1A Hard Hat · 45 💼 2A Co-op Kid · 70 🥙 3B Plaza Lifer · 90 💍 4B Iron Ring · 100 🪿 Mr. Goose |

Concept: uses UW's unique term codes (1A…4B), so it reads instantly to insiders. Cons: engineering-tilted (Hard Hat, Iron Ring), and "4B Iron Ring +90" is clunky on the reveal.

**C. "The pecking order": goose hierarchy**
| 20 🐣 Gosling · 45 📢 Honker · 70 😤 Hisser · 90 🪺 Nest Guard · 100 🪿 Mr. Goose |

Concept: a single-mascot ladder with very shareable lines ("I'm a Hisser today"). Cons: it says nothing about knowledge, it's one joke five times, and there are two Unicode-15 emoji.

**D. "Ring Road to the tunnels": where the answer lives**
| 20 🛣️ Ring Road · 45 🏢 SLC Crowd · 70 🛋️ Comfy Lounge · 90 🚇 Arts Tunnel · 100 🪿 Mr. Goose |

Concept: common answers are out on Ring Road, and deep cuts are found underground. Cons: places don't read as "you", and Comfy is Math-specific.

**Pick: A.** "Tims Line +20" explains itself on first sight (everyone's in it), is affectionate and targets no group. Every name is a real UW archetype a student would recognise. It keeps the two names that already work (Tool Bearer, Mr. Goose), and it reads cleanly on the reveal and in share text. Draw pixel icons for the UI (a cup, a briefcase, a shawarma, a wrench, a goose) and keep emoji for sharing only.

---

## 4. Fun features to add (ranked by fun per effort)

1. **Witty near-miss and "nope" responses (S–M).** *Player sees:* typing "Laurier" anywhere gives "Laurier? Wrong side of University Ave. Affectionately: no." "Jim Balsillie" for alumni gives "Co-ran BlackBerry, but studied at U of T. So close." "Waterloo" for rivals gives "Bold of you." A goose answer on a non-goose prompt gives "The geese appreciate the thought." *Why fun:* it turns dead time into discovery and screenshots, and every player will hunt for easter eggs. *Work:* add `nope: {key: line}` per prompt plus `data/nopes.json` global; engine returns `{ok:false, reason:'nope', line}`; toast shows the line (keep "Not accepted" in sr text). Write about 3 per prompt plus about 40 global. All jokes must be kind; Laurier lines affectionate. **Trap:** making nope lines hint at the right answer is fine, but never make them mock the player.
2. **"Deeper cut" on every reveal (S).** *Sees:* under your answer, "Deeper cut: Seagram Stadium 🪿 · Warriors football's home until 2008" (verify the fact). *Why:* it dangles the rare stuff at the moment of highest attention and teaches the meta. *Work:* `engine.review()` already sorts; pick the rarest tier above yours, skipping answers you gave. UI only.
3. **Lore Book: a persistent collection (M).** *Sees:* a 📖 button with "You've found 23 of 140 Tool Bearer and Mr. Goose answers". Pages by category, each found rare answer is a card with its fact, and unfound ones are silhouettes ("??? · Campus · 🪿"). New finds get a "NEW in your Lore Book" ribbon on the reveal. *Why:* collection gives practice and the archive a purpose, and makes rare answers precious beyond one day. *Work:* `localStorage` set of `promptId:answerIdx` for T3+ hits (all modes, practice included); a new screen; a count on results.
4. **Station lines and score titles (S).** *Sees:* "🚊 Allen: close enough to smell the Lazeez." / "Laurier–Waterloo Park: you can hear the honking." / "University of Waterloo: Mr. Goose has been informed." *Why:* it makes the journey *mean* something and gives the most-shared line some personality. *Work:* `STATIONS` becomes `{name, line}`; 13 lines; results headline by band.
5. **Best Find card on results (S).** *Sees:* a big card with your rarest answer today, its tier icon and its fact. *Why:* this is the brag. *Work:* UI only; include it in the share text.
6. **Themed rides (M).** *Sees:* in Past rides, "Plaza Crawl 🍜", "Engineering Ride 🔧", "Math Ride 👔", "Goose Season 🪿", "Co-op Grind 💼". Each is 7 prompts from a tagged subset, replayable, and records a best score per theme. *Why:* it gives a reason to play past the daily and lets faculty identity shine. *Work:* add a `tags` field to prompts; deterministic theme sets; a mode `'theme'` (like practice, with its own best).
7. **Reactive goose in the dock (M).** *Sees:* a 24 px pixel goose beside the timer. It cranes its neck when time is low, hisses (shakes) on a wrong guess, honks and flaps on T4/T5, and on a timeout walks off with the input text. *Why:* a mascot with reactions makes the waiting moments alive and gives the brand a face. *Work:* a CSS sprite (4 frames), a state hook in play.js, `audio.play('honk')`. Respect reduced motion.
8. **Better share text (S).** See §5. Add the score title and best find.
9. **Express mode (hard) (S).** *Sees:* "🚄 Express: Tims Line answers score 0, and you get 20 seconds." It's a separate best score and never touches the streak. *Why:* lore nerds get a real challenge; Krillion fans ask for it. *Work:* a mode flag, a tier remap and the timer constant.
10. **Lore prompts to replace directory prompts (L, data).** Verify each before use:
    - Name something you'd see posted on r/uwaterloo. (vibe: "chance me", rate-my-schedule, co-op salary, goose photos, lost WatCard…)
    - Name something with "Wat" in its name. (WatCard, WatIAM, WATFOR, WATonomous, WatStreet, WatSPEED, Waterloop, Watcom…)
    - Name a UW prank, heist or stunt. (TOOL stolen by U of T 1982, Porcellino kidnappings, Convolution blown up 1976, Pink Tie …)
    - Name a UW acronym everyone uses. (SLC, PAC, DC, CECA, WUSA, LEARN, CEE, PD, WKRPT, MOSS…)
    - Name something in the MC building. (Comfy, C&D, MathSoc office, the Pink Tie, the 3rd-floor maze…)
    - Name a UW campus legend or myth. (MC "riot-proof", tunnels everywhere, the Pink Tie's size… mark legend vs fact in `f`)
    - Name something every UW engineer gets or does. (hard hat, Iron Ring, purple dye, TOOL, leather jacket, WKRPT…)
    - Name a reason a WaterlooWorks interview goes wrong. (vibe)
    - Name something the Pink Tie or the TOOL has been through.
    - Name a UW mascot (each faculty/college: TOOL, Pink Tie, Porcellino, Big Banana, Cobalt, Conrad the Cookie, King Warrior…), moved out of traditions.
11. **Seasonal home lines (S).** *Sees:* in December, "Exam season: the PAC is closed. The ION isn't." In September, "Welcome back. Mind the goslings." in May (nesting). *Why:* the game feels alive and local. *Work:* a month-keyed string table.
12. **Friend compare by paste (S–M).** *Sees:* "Paste a friend's result" shows a side-by-side tier row and "you out-goosed them on Q3". *Why:* social without a server. *Work:* parse the share text. Nice-to-have.

**Traps (don't build):**
- **Real leaderboards, player counts or "X% said this".** There's no server, and inventing them breaks trust and the spec. Stay with honest "1 of 2 Mr. Goose answers" style facts.
- **Multiplayer/party mode.** No server; a pass-and-play version is weak and expensive.
- **Hints or skips.** They dilute the rarity tension. Unlimited guesses already are the mercy.
- **Letting players pick their best of several hits.** This changes the genre; first accepted answer locks.
- **"Laurier Kid" as a bottom tier.** It's funny once, then it's a group being the punchline every single day.
- **Streak shame or punitive streak freezes.** Keep streaks light (the archive doesn't count, which is fine).
- **More prompts for volume.** 70 good prompts beat 120 mixed ones. Quality per prompt is the bottleneck.
- **LLM answer judging.** No network, so it's unpredictable and unfair.

---

## 5. Copy rewrite samples

| Where | Now | Rewrite |
|---|---|---|
| 1. Home tagline (rotating) | Rarer answers take you farther. | "Everyone says MC. Be the one who says Brubacher House." / "Say what the Tims line won't." |
| 2. Home meta | 7 questions · 25s each | 7 questions · 25 seconds each · guess as much as you want |
| 3. Wrong toast (default, rotate 3) | ✕ Wrong answer · Try another guess. | "✕ Not on the list. Keep going." · "✕ Nope. The goose is unimpressed." · "✕ Not accepted. Try another." |
| 4. Already tried | (none) | "You tried that one. The geese noticed." |
| 5. Near-match ambiguous | (none) | "Close! Be a bit more specific." |
| 6. Laurier (global nope) | ✕ Wrong answer… | "Laurier? Right street, wrong school. ❤️" |
| 7. Time's up title | ⏱ Time's up · 0 points | "🔔 Doors closing · 0 points" |
| 8. Time's up hint | One you could have said: Basketball | "Easy one: **Basketball**. Deep cut: **Seagram Stadium** 🪿" |
| 9. Results 0–149 | Ride complete | "Still in Kitchener. Even the geese have off days." |
| 10. Results 150–349 | Ride complete | "Made it to {station}. Solid 1A energy." |
| 11. Results 350–549 | Ride complete | "{station}! You've clearly survived a winter here." |
| 12. Results 550–699 | Ride complete | "{station}. Close enough to hear the honking." |
| 13. Results 700 | Ride complete | "Perfect ride. Mr. Goose has been informed. 🪿" |
| 14. How to play (rules) | 5 rules, neutral | "1. Seven questions about UW and Waterloo, new every midnight. 2. 25 seconds each. Guess as often as you like. 3. Any right answer counts, but the one nobody else thinks of scores most. 4. Typos, codes (E7, DC) and nicknames usually work. 5. Missed a day? Past rides never close (unlike the PAC during exams)." |
| 15. Past rides header | Missed a day? Ride it here. Past rides record a score but don't count toward your streak. | "Missed a ride? The archive never closes. Scores count; streaks don't." |
| 16. Copy button success | Copied ✓ | "Copied. Go flex in the group chat." |
| 17. Loading / error | Loading… / Couldn't load the questions. Check your connection and try again. | "Boarding…" / "Signal problem at the station. Tap to try again." |
| 18. Review: no answer | No accepted answer | "Doors closed before you answered." |
| 19. Next ride note | New ride at midnight, Waterloo time. | "Next train leaves at midnight, Waterloo time." |

**Share text:**
```
Waterlillion #17 · 415/700 🚊
"You've clearly survived a winter here."
🪿☕🥙💼🔧🥙☕
Best find: Golf simulator (Mr. Goose)
```
(Add a link line only if a canonical URL is known. If 🪿 support is a concern, test on Windows/Android before shipping.)

---

## 6. What NOT to change

- **The engine and its fairness rules.** Normalisation, code auto-aliases from parentheses, digit-safe fuzzy matching, ties → no match. My probes ("dominoes", "mr. panino's", "e7", "scheme" → Racket, "rim" → BlackBerry) all behaved well.
- **Unlimited guesses with no penalty, the 25 s wall-clock deadline that survives reloads, and the 400 ms reveal key guard.**
- **The honest "estimated field" with the info button.** Never fake player counts.
- **The answer review UX:** tier chips with counts, search, the YOU badge, rare→common order (`review.png`). It's better than Seatillion's.
- **The fact line on the reveal.** Seatillion doesn't have one, so this is our edge. It just needs better facts.
- **Return ticket · Replay, the split-flap countdown, the stats row.** Good and on-brand.
- **The ION ride concept, the pixel-panel UI and the gold primary button.**
- **Accessibility groundwork:** live-region announcements, timer aria cadence, reduced-motion respect, keyboard Enter to advance, focus kept in the input on wrong guesses (with the text selected for fast retyping).
- **Tool Bearer and Mr. Goose** as tier names.
- **Archive rides counting for score but not streak, and practice recording nothing.**
