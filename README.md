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
