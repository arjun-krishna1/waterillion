// Waterillion — shared constants. Every module imports from here; do not duplicate these values.

export const GAME = {
  name: 'Waterillion',
  tagline: 'Daily Waterloo trivia',
  storageKey: 'waterlillion:v1',
  timeZone: 'America/Toronto',   // the daily ride flips at midnight Waterloo time
  epoch: '2026-12-01',           // Ride #1. Rides exist for every date from here to today.
  questionsPerRide: 7,
  secondsPerQuestion: 25,
  maxScore: 700,
};

// Rarity tiers, common → rare. `t` in the question data is the tier id (1–5).
// A tier is set by recall, not obscurity: "of 20 UW students, how many would type this in 25 s?"
export const TIERS = [
  null,
  { id: 1, key: 'tims',   name: 'Tims Line',    points: 20,  emoji: '☕', color: '#9fb0c8', blurb: 'You and everyone else in line.' },
  { id: 2, key: 'cali',   name: 'Cali or Bust', points: 45,  emoji: '✈️', color: '#5fd4e8', blurb: 'Seen a co-op term or two.' },
  { id: 3, key: 'lazeez', name: 'Lazeez Lifer', points: 70,  emoji: '🥙', color: '#ff7a6b', blurb: 'On the rocks, extra garlic.' },
  { id: 4, key: 'tool',   name: 'Tool Bearer',  points: 90,  emoji: '🔧', color: '#b79bff', blurb: 'Knows where the Tool sleeps.' },
  { id: 5, key: 'goose',  name: 'Mr. Goose',    points: 100, emoji: '🪿', color: '#ffd54f', blurb: 'One in a Waterillion.' },
];
export const MISS = { emoji: '⬛', color: '#f7a8b8', name: 'No points' };
export const RARE_TIER = 4;   // tiers ≥ this are "rare finds" and go in the Lore Book

// The ride: ION light rail northbound, Fairway → University of Waterloo. `at` is the score needed
// to reach the stop (not linear: a typical ride reaches Waterloo, a great one reaches campus).
export const STATIONS = [
  { name: 'Fairway',                at: 0,   line: 'You never left the mall.' },
  { name: 'Block Line',             at: 20,  line: 'A long, long way from a Lazeez.' },
  { name: 'Mill',                   at: 45,  line: 'The train has barely warmed up.' },
  { name: 'Borden',                 at: 65,  line: 'Kitchener is lovely. Campus is that way.' },
  { name: 'Kitchener Market',       at: 90,  line: 'Come back Saturday morning. Keep riding today.' },
  { name: 'Frederick',              at: 115, line: 'Downtown Kitchener. The geese are still waiting.' },
  { name: 'Kitchener City Hall',    at: 145, line: 'Halfway there. Ish.' },
  { name: 'Central Station',        at: 180, line: 'Change here for the GO bus home.' },
  { name: 'Grand River Hospital',   at: 220, line: 'Nothing is broken. Keep going.' },
  { name: 'Allen',                  at: 270, line: 'Waterloo at last. You can almost smell Uptown.' },
  { name: 'Waterloo Public Square', at: 330, line: 'Uptown. Campus is two stops away.' },
  { name: 'Laurier–Waterloo Park',  at: 400, line: 'One stop short. You got off at Laurier.' },
  { name: 'University of Waterloo', at: 480, line: 'Mr. Goose has been informed.' },
];
export function stationFor(score) {
  let i = 0;
  while (i + 1 < STATIONS.length && score >= STATIONS[i + 1].at) i++;
  const next = STATIONS[i + 1] || null;
  return { index: i, name: STATIONS[i].name, line: STATIONS[i].line, arrived: i === STATIONS.length - 1,
    next: next ? { name: next.name, at: next.at, toGo: next.at - score } : null };
}
/** 0..1 position of a score along the line (stops evenly spaced on screen, score interpolated between them). */
export function progressFor(score) {
  const s = stationFor(score);
  if (!s.next) return 1;
  const span = s.next.at - STATIONS[s.index].at;
  return (s.index + (score - STATIONS[s.index].at) / span) / (STATIONS.length - 1);
}

// Results headline by score band (highest `min` ≤ score wins).
export const SCORE_TITLES = [
  { min: 0,   title: 'Wrong Platform' },
  { min: 120, title: 'Tims Line Regular' },
  { min: 220, title: 'WaterlooWorks Survivor' },
  { min: 320, title: 'Plaza Local' },
  { min: 420, title: 'Ring Road Regular' },
  { min: 520, title: 'Keeper of Lore' },
  { min: 620, title: 'Thanked by Mr. Goose' },
  { min: 700, title: 'One in a Waterillion' },
];
export function titleFor(score) {
  let t = SCORE_TITLES[0];
  for (const band of SCORE_TITLES) if (score >= band.min) t = band;
  return t.title;
}

// Modelled field of riders: a weighted mix of rider types, each with a chance of landing each
// outcome on one question. Used only to draw the estimated score curve on the results screen
// (there is no server and no live player data).
export const FIELD_MODEL = [
  { name: 'first ride', weight: 0.30, miss: 0.28, 1: 0.50, 2: 0.16, 3: 0.05, 4: 0.01, 5: 0.00 },
  { name: 'regular',    weight: 0.45, miss: 0.13, 1: 0.40, 2: 0.27, 3: 0.14, 4: 0.05, 5: 0.01 },
  { name: 'local',      weight: 0.25, miss: 0.06, 1: 0.22, 2: 0.28, 3: 0.24, 4: 0.14, 5: 0.06 },
];

// Question categories. `theme` is the name of the practice ride drawn only from that category.
export const CATEGORIES = {
  campus: { label: 'Campus',          theme: 'Campus Crawl' },
  food:   { label: 'Food & drink',    theme: 'Plaza Crawl' },
  lore:   { label: 'Lore & legends',  theme: 'Lore Deep-Dive' },
  life:   { label: 'Student life',    theme: 'Co-op Grind' },
  city:   { label: 'City & transit',  theme: 'Around Town' },
};
