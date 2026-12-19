# Waterillion

Daily University of Waterloo trivia in the style of Krillion and Seatillion: seven open-ended
"Name a…" prompts, 25 seconds each, and rarer correct answers carry your ION train farther toward
campus (Fairway → University of Waterloo).

An unofficial fan-made game. Not affiliated with the University of Waterloo, Grand River Transit,
Krillion or Seatillion.

## Run locally
Static site, no build step. Serve the repo root with any static server:

    python3 -m http.server 8000

## Deploy (Vercel)
Import the repo as an "Other" framework project with no build command and the root as the output
directory, then add the domain. `vercel.json` and `.vercelignore` are already set up.

## Layout
- `index.html`, `css/`, `js/` — the game (plain ES modules).
  - `js/engine.js` — rules, answer matching, daily schedule, persistence (runs in Node for tests).
  - `js/scene.js`, `js/scene/` — procedural pixel-art scenes.
  - `js/ui/` — screens. `js/config.js` — tiers, stations, names.
- `data/packs/*.json` — the question bank by pack; `tools/merge.mjs` builds `data/questions.json`.
- `data/nopes.json` — replies to specific wrong guesses.
- `data/lore/` — sourced research the questions were written from.
- `tools/` — `validate.mjs` (data rules), `test-engine.mjs` (engine tests), `shot.mjs` (screenshots).
- `critique/` — the review rounds and the writers' guess tests.

## Editing questions
Edit a pack, then:

    node tools/validate.mjs data/packs/*.json
    node tools/merge.mjs
    node tools/test-engine.mjs

`WRITERS.md` is the standard every prompt is held to.

## Dated quizzes

The scheduled author prepares tomorrow's seven questions using the Waterloo date
(America/Toronto). A dated quiz takes priority at local midnight. A date without
an edition uses the original seeded rotation. Practice still uses the original
pool, so publishing new quizzes does not shuffle old rides.

1. Create `data/daily/YYYY-MM-DD.json` as a pack of seven new prompts in play
   order. Follow `WRITERS.md`. Use globally unique IDs and fresh questions.
   Include at least four categories and start with a fact question.
2. Add the matching `data/lore/daily/YYYY-MM-DD.json` keyed by prompt ID.
   Record the primary source URLs and selection criteria in `urls` and `scope`.
   Include at least three realistic guesses mapped to display names in `accept`
   and three clear counterexamples in `reject`, plus the pack’s near-miss replies.
   Check every page of directories and remove duplicates. Check the actual
   source content separately from the automated checks.
3. Aim for complete lists. The publication minimum is 1,900 distinct answers
   per quiz, ten times the original average of 2,600 answers across 96 prompts
   scaled to seven questions. Aliases do not count. Choose broader topics if
   necessary. Never pad a closed list. Large directories may have more than 70
   answers. Reserve rare tiers for memorable finds. Use `"match": "code"` for
   closed code lists to allow formatting differences without fuzzy matches.
4. From the repository root, run all three checks before publishing.

       node tools/daily.mjs
       node tools/validate.mjs data/packs/*.json
       node tools/test-engine.mjs

The first command rebuilds `data/daily/index.json` after checking every edition.
It includes the prompt headers and rare finds needed to keep history and the
Lore Book intact. Full lists load only for today and any past day a player
opens. Publish the quiz, source notes and index together. Leave previous
editions unchanged. The website needs no build step or API credentials.
