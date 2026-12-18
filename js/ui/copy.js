// Waterillion — the game's voice. Every player-facing line that isn't data lives here.
// Voice: dry, affectionate, specific to UW. Short sentences. Never mock the player or any group;
// Laurier jokes stay affectionate. No exclamation-mark spam, no streak guilt.

import { TIERS } from '../config.js';

/** Rotating home taglines (picked by date so they change daily, not per reload). */
export const TAGLINES = [
  'Say what the Tims line won’t.',
  'The obvious answer gets you to Kitchener.',
  'Rare answers ride farther. Mr. Goose rides free.',
  'Seven questions. Twenty-five seconds. One goose watching.',
  'Everyone says MC. Dig deeper.',
  'For people who know where the tunnels go.',
  'Trivia for people who know which floor of DP is silent.',
  'Thank Mr. Goose, then board.',
  'Your co-op interview was harder. Probably.',
  'A daily ride up the ION, powered by lore.',
];

/** Month-keyed lines that occasionally replace the tagline (index 0 = January). */
export const SEASONAL = [
  ['Winter term. Ring Road is now a skating rink.', 'New term, new sublet, same geese.'],
  ['Reading week is not for reading.', 'It’s cold. The ION is heated. Board.'],
  ['Co-op rankings are out. Breathe. Then ride.', 'Spring is coming. So is nesting season.'],
  ['Exam season. The PAC is full of desks.', 'Last lectures. Thank Mr. Goose.'],
  ['Nesting season. Give the geese the sidewalk.', 'Goslings on Ring Road. Brake accordingly.'],
  ['Spring term. The campus is quiet and the geese are loud.', 'Somewhere a gosling is learning to hiss.'],
  ['Summer on campus: patio weather, still co-op stress.', 'Canada Day. The geese consider it theirs.'],
  ['Finals again. The ION doesn’t write exams.', 'Sublet season. Check the fridge before you sign.'],
  ['Welcome back. Mind the geese.', 'Orientation week. Ask a hard hat for directions.'],
  ['Midterm season. Thank Mr. Goose before every exam.', 'Homecoming. Warriors gold, everywhere.'],
  ['Co-op interviews. Good luck. The geese believe in you.', 'Dark by five. The ION lights the way.'],
  ['Exam season. The PAC is full of desks. The ION isn’t.', 'Winter is here. So is the Tims line.'],
];

export function taglineFor(dateKey) {
  const [y, m, d] = (dateKey || '2026-01-01').split('-').map(Number);
  const n = y * 372 + m * 31 + d;
  // Roughly one day in three gets the seasonal line.
  if (n % 3 === 0) { const s = SEASONAL[m - 1]; return s[Math.floor(n / 3) % s.length]; }
  return TAGLINES[n % TAGLINES.length];
}

/** Second line of the wrong-guess toast (the bold first line is TOAST.wrong). Rotates. */
export const WRONG = [
  'The geese saw that.',
  'Try it sideways.',
  'Keep going. Plenty of clock.',
  'Mr. Goose shakes his head.',
  'Think like a fourth-year.',
  'Somebody in DC knows this one.',
  'Dig a floor deeper.',
];
/** The toast above the dock: bold line + quiet line. A nope's own line replaces the quiet one. */
export const TOAST = {
  wrong: 'Not on the list.',
  close: 'Close — be more specific.',
  closeSub: 'That fits more than one answer.',
  repeat: 'Already tried that one.',
  repeatSub: 'Same guess, same geese.',
};
export const REPEAT = TOAST.repeat;
export const CLOSE = TOAST.close;
export const TIMEOUT = 'Time’s up';

/** The rarity line under a hit, from engine `rarity` ({inTier, total}). Honest counts only. */
export function rarityLine(tier, rarity) {
  const n = rarity && Number.isFinite(rarity.inTier) ? rarity.inTier : null;
  const name = TIERS[tier] ? TIERS[tier].name : '';
  if (!n) return null;
  if (tier === 1) return n === 1 ? 'The one answer everyone gives.' : `One of ${n} answers everyone gives.`;
  if (tier === 5) {
    if (n === 1) return 'Only one answer scores this high. You found it.';
    return n <= 6 ? `Only ${n} answers score this high. You found one.` : `1 of ${n} Mr. Goose answers. Top shelf.`;
  }
  if (tier === 4) {
    if (n === 1) return 'The only Tool Bearer answer here. You found it.';
    return n <= 6 ? `Only ${n} Tool Bearer answers here. You found one.` : `1 of ${n} Tool Bearer answers. Deep lore.`;
  }
  if (n === 1) return `The only ${name} answer to this one.`;
  return `1 of ${n} ${name} answers.`;
}

/** "Today: 2 campus · 1 food · 3 lore · 1 life" from a list of category keys. */
export const CAT_SHORT = { campus: 'campus', food: 'food', lore: 'lore', life: 'life', city: 'city' };

/** Results-screen sentence for where the tram stopped. */
export function stationSentence(st) {
  if (!st) return { head: '', line: '' };
  if (st.arrived) return { head: 'Rode all the way to campus.', line: st.line };
  if (st.index === 0) return { head: 'Never left Fairway.', line: st.line };
  return { head: `Got off at ${st.name}.`, line: st.line };
}

export const COPY = {
  boarding: 'Boarding…',
  loadError: 'Signal problem at the station. The questions didn’t load.',
  retry: 'Try again',
  start: 'Start →',
  continue: 'Continue →',
  seeResult: 'See today’s result →',
  homeMeta: '7 questions · 25 seconds each',
  homeHint: 'Rarer answers take you farther.',
  resumeTag: 'The clock kept running while you were away.',
  doneTag: 'Next train leaves at midnight, Waterloo time.',
  nextQuestion: 'Next question →',
  lastQuestion: 'See your result →',
  placeholder: 'Type an answer',
  copy: 'Copy result',
  copied: 'Copied. Paste it in the group chat — it spoils nothing.',
  copiedBtn: 'Copied',
  copyHint: 'Paste it in the group chat. It spoils nothing.',
  copyManual: 'Your browser said no. Select the text below and copy it.',
  sealedNote: 'Practice keeps the full answer lists sealed. They open after the daily.',
  replayL: 'Return ticket',
  replayR: 'Replay ↺',
  newPractice: 'Another practice ride →',
  ridesHead: 'Missed a ride? The archive never closes. Scores count; streaks don’t.',
  ridesEmpty: (n) => `${n} rides waiting. The archive never closes.`,
  noAnswer: 'No answer in time',
  nextNote: 'Next train leaves at midnight, Waterloo time.',
  practiceSub: 'Nothing here touches your streak. Every rare find still goes in the Lore Book.',
  replayNote: 'Replays never change your recorded score or streak, and don’t add to the Lore Book.',
  arrivalLine: 'End of the line. Mind the geese.',
};
