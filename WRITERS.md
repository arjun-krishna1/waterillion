# Waterlillion question bank, round 2 — writer's brief (shared)

The owner's verdict on round 1: the questions and answers must become "really good", "much more
tied into UWaterloo lore" and "a lot more fun". Two critics agreed: a quarter of the bank could be
about any Ontario town, 190+ fact lines are filler, tiers measure obscurity instead of recall, and
obvious guesses get rejected. You are rewriting one pack to fix that. Quality per prompt is
everything; a smaller bank of great prompts beats a big mixed one.

## Read before writing
1. `SPEC.md` §2–4 and `ROUND2.md` (decisions, the new tier ladder, the `nope` field, length limits).
2. `critique/round1-content.md` — the whole "Eight rules" section, the scorecard rows and the
   "Matching failures" and "Fact-line problems" entries for your prompts, and the 20 new prompt ideas.
3. The lore bibles `data/lore/memes.md`, `data/lore/traditions.md`, `data/lore/life.md` — sourced
   lore items, prompt ideas with seed answers, one-liners. This is your raw material; mine it hard.
   Items marked low-confidence or "verify"/⚠️/FC need a check before use, or leave them out.
4. Your pack's round-1 file in `data/packs/` (verified in round 1 — reuse what is good).

## The eight rules (from the critique) — every prompt must pass all of them
1. Waterloo-only hook: if a student from Western could fill the list, cut it.
2. Closed, knowable answer space: the player should know they're right before hitting Enter.
3. Tier = recall by a student today: "of 20 UW students, how many type this within 25 s?"
   T1 Tims Line ≥ 6 of 20 · T2 Cali or Bust 3–5 · T3 Lazeez Lifer 1–2 · T4 Tool Bearer ~1 in 50 ·
   T5 Mr. Goose ~1 in 200. Closed venues and brand-new things are never T1–2. Every T5 must be
   famous-once lore a real student could dredge up — never administrative obscurity. Aim for
   T1 3–6 answers, T5 2–4 answers, and a fat middle.
4. Generic words go to the common answer ("calculator" is never a rare answer).
5. Vibe prompts need every everyday noun: ≥ 30 answers with generous aliases, including the boring
   obvious ones. Rejecting "phone" breaks trust for the rest of the ride.
6. Every fact line is a "huh!" you'd repeat at the Plaza — a date, a name origin, a prank, a number,
   a wink. ≤ 120 chars. Never an address, a tautology or "a popular spot". Rare answers (T4–T5)
   deserve the best facts: that line is the player's reward.
7. One arena per prompt: don't let the same answer carry several of your prompts.
8. Words that invite argument and identity. Prompts ≤ 64 chars, plain and punchy. A `note` only
   when scope truly needs it (≤ 60 chars) — never legalese.

## Also required
- `nope`: 3–6 entries per prompt — witty, kind replies to wrong guesses players WILL type (the
  near-miss, the trap, the rival, the thing that used to be true). e.g. on an alumni prompt:
  `{"alt":["jim balsillie","balsillie"],"say":"Co-ran BlackBerry, but he's a U of T grad. So close."}`.
  ≤ 90 chars, never mocking the player or any group, Laurier jokes affectionate, facts verified.
- Aliases: think like a thumb-typing student — codes, nicknames, half-names, old names. The matcher
  handles case, punctuation, spacing, plurals, a leading "the", stop-words, word order, generic
  suffixes (street/ave/building/north…) and 1–2 letter typos in words of 5+ letters; list everything
  else. An alias may belong to only one answer in a prompt.
- Category key `cat` is given in your assignment. `kind` is `fact` or `vibe`.
- Accuracy over volume: never invent a place, person, date, quote or meme. The lore bibles carry
  sources; use WebFetch/WebSearch sparingly for spot checks (search budget is limited — prefer
  fetching a known URL from the lore file). Unsure → leave it out.
- Keep it kind and clean: nothing about deaths, crimes, scandals, memorials, mental-health crises,
  sex or alcohol excess; no mocking identifiable private people or any group; facts about named
  people are neutral-to-positive public record.
- Nothing that will be stale in a year (fees, "newest", "currently") unless phrased durably.

## Checks before you finish
- `node tools/validate.mjs data/packs/<your-file>.json` → `OK: 0 errors` (fix warnings too).
- Write `critique/guess-<your-pack>.mjs`: for every prompt, 20+ guesses a hurried student would
  type (sloppy common answers, nicknames, plausible valid answers, each nope, 3 clearly wrong),
  run through `matchAnswer` from `js/engine.js` (another programmer is editing that file right now;
  if an import fails, wait a minute and retry). Fix every valid-but-rejected guess by adding the
  alias or answer; make sure nothing wrong is accepted. Report the final counts.
- Read your finished pack top to bottom once as a player: would you screenshot these facts?

Final report to the lead: ≤ 150 words — prompt ids with answer counts, what you cut/added, anything
unverified you left out. Do not ask questions.

## Addendum — lessons from the round-2 editors and play critic (apply all of these)
- **No joke or universal answers in rare tiers.** "laurier", "thank mr goose", "pink tie", "lazeez",
  "sleep", "geese" must never score T4–T5 on a prompt where they're a cheap reflex. Rare tiers are
  for real deep cuts.
- **Rare answers must be typeable.** A T4–T5 answer is a name or a short, obvious phrase a player
  could actually type ("Seagram Stadium"), never a description ("Cross-listed confusion").
- **Accept the answer everyone types.** If the most-typed answer to your prompt is a myth or a
  half-truth, accept it and let the fact line set the record straight. A nope must never reject
  the top answer.
- **Parenthetical trap:** anything in parentheses in a display name is auto-accepted as an alias
  ("Warrior Zone (PAC)" would accept "pac"). Only put a code in parentheses when it is that
  answer's own code.
- **Facts:** at most one self-referential "in Waterlillion…" fact per pack; cite a source
  (mathNEWS, r/uwaterloo, Maclean's) only when the citation is the joke; never reuse the same fact
  in two prompts.
- **Tier consistency across the bank:** the same thing should not be T1 in one prompt and T5 in
  another unless the prompts really differ; check `data/questions.json` for how existing prompts
  tier it.
- **No near-duplicate prompts.** Read the prompt list in `data/questions.json` (id + prompt) before
  choosing yours; a new prompt must open a new arena, not re-ask an existing one.
- The game's route stops (Fairway, Block Line, Mill, Borden, Kitchener Market, Frederick, Kitchener
  City Hall, Central Station, Grand River Hospital, Allen, Waterloo Public Square,
  Laurier–Waterloo Park, University of Waterloo) are shown on screen every ride — never treat
  them as rare knowledge.
