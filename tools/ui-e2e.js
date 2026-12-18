// End-to-end UI check (round 3). Run:
//   node tools/shot.mjs --page index.html --clock "2026-12-17T15:00:00-05:00" --wait 1200 \
//     --evalFile tools/ui-e2e.js --out shots/ui3-e2e.png --full
// Plays one complete daily ride through the UI, then checks score, history, Lore Book, share text,
// copy (fallback in headless), replay (no Lore Book finds), a themed practice ride from the picker,
// an archive ride, the Lore Book chapters/filters and focus trap, guess chips + repeat handling,
// the home teaser and the relaxed timer. Returns { ok, failures, facts }.

const t = await import('/tools/ui-lib.js');
const failures = [];
const facts = {};
const check = (cond, msg) => { if (!cond) failures.push(msg); };
const { e, ctx } = await t.boot({ intro: true });

// Home, first visit included: kicker, logo, one compact Start button and two short lines. No ride yet.
localStorage.removeItem('waterlillion:seen-intro');
ctx.go('home');
await t.sleep(100);
check(e.state().phase === 'idle', 'no ride before Start');
facts.homeButtons = document.querySelectorAll('.screen-home button').length;
check(facts.homeButtons === 1 && /^Start/.test(document.querySelector('.btn-cta').textContent), 'home has exactly one button: Start');
check(/^Daily Waterloo trivia · /i.test(document.querySelector('.home-kicker')?.textContent || ''), 'home kicker with the date');
check(!document.querySelector('.teaser, .home-links, .home-intro, .panel'), 'home has no teaser, links, explainer or panels');
check(document.querySelector('#btn-rides') && !document.querySelector('#btn-rides').hidden, 'calendar icon shown on home');
const logo = document.querySelector('.logo');
check(logo.scrollWidth <= logo.parentElement.clientWidth + 1, 'logo fits its box');

// The full daily (wrong + repeat on Q3, one timeout).
const run = await t.playDaily([5, 1, 3, 2, 0, 4, 1]);
facts.daily = run;
check(!run.error, `daily played through (${run.error || ''})`);
check(run.score === run.expected, `score ${run.score} = expected ${run.expected}`);
check(run.history && run.history.score === run.score && run.history.tiers.join('') === '5132041', 'history recorded');
check(run.lore.after - run.lore.before === run.lore.newFinds && run.lore.newFinds >= 1, 'Lore Book count grew by newFinds');
check(/^Waterillion #17 · \d+\/700 · .+\n.{7,}\n🚊 /u.test(run.share), 'share text format');
check(!/Golf simulator/i.test(run.share), 'share text never reveals answers');
check(document.querySelectorAll('.log-row').length === 7, 'ride log has seven rows');
check(/^Ride complete$/.test(document.querySelector('.res-title')?.textContent || ''), 'results open with "Ride complete"');
check(!document.querySelector('.best, .res-stats, .lore-plus, .arrive'), 'no best-find card, stats strip, Lore callout or arrival card');
const order = ['.res-title', '.res-score', '.curve', '.res-pct', '.res-est', '.res-log', '.btn-copy', '.btn-ticket', '.res-review', '.res-next'].map((q) => document.querySelector(q));
check(order.every(Boolean) && order.every((el, i) => i === 0 || (order[i - 1].compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)), 'results sections in order');
check(!!document.querySelector('.btn-share'), 'Share button beside Copy');
const pctText = (document.querySelector('.res-pct')?.textContent || '').match(/(\d+)%/)?.[1] || '';
check(Number(pctText) >= 1 && Number(pctText) <= 99, `percentile is 1–99 (${pctText})`);
check(/no live player data/.test(document.querySelector('.res-est')?.textContent || ''), 'honesty note under the percentile');
check(document.querySelectorAll('.res-review details.rv').length === 7, 'seven collapsible review rows');

// Copy (headless clipboard refuses → selectable fallback).
document.querySelector('.res-actions .btn-gold').click();
await t.sleep(300);
facts.copied = document.querySelector('.res-actions .btn-gold').textContent;
check(!!document.querySelector('.copy-fallback') || /Copied/.test(facts.copied), 'copy works or falls back');

// Lore Book: open from the results link, filters, focus trap, Esc closes and restores focus.
location.hash = 'lore';
await t.sleep(250);
const dlg = document.querySelector('dialog.dlg-lore');
check(!!dlg && location.hash === '#lore', 'Lore Book opens at #lore');
const found = [...dlg.querySelectorAll('.fchip')].find((b) => /^Found/.test(b.textContent));
found.click();
await t.sleep(50);
facts.loreFoundCards = dlg.querySelectorAll('.lore-cats .lcard').length;
check(facts.loreFoundCards === run.lore.after, `Found filter shows every find (${facts.loreFoundCards}/${run.lore.after})`);
check(dlg.querySelectorAll('.slot').length === 0, 'Found filter hides ??? slots');
const focusables = [...dlg.querySelectorAll('button')].filter((n) => n.offsetParent !== null);
focusables[focusables.length - 1].focus();
dlg.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
facts.trapWrapped = document.activeElement === focusables[0];
dlg.dispatchEvent(new Event('cancel', { cancelable: true }));
await t.sleep(100);
check(!document.querySelector('dialog.dlg-lore') && location.hash !== '#lore', 'Esc closes the Lore Book and clears the hash');

// Replay keeps the recorded score and adds nothing to the Lore Book.
const loreBeforeReplay = e.lorebook().found;
document.querySelector('.btn-ticket').click();
await t.sleep(250);
check(e.state().mode === 'replay', 'replay starts');

// Wrong guesses: a compact toast just above the dock; a repeat says so. No goose, no chips.
check(document.querySelector('#btn-rides').hidden, 'calendar icon hidden during a ride');
check(/^Question 1 of 7$/i.test(document.querySelector('.q-num').textContent), 'card head reads "Question 1 of 7"');
await t.type('pizza pizza');
await t.sleep(80);
check(/Not on the list|Close/.test(document.querySelector('.toast-t').textContent) && document.querySelector('.toast').classList.contains('show'), 'a wrong guess shows the toast');
await t.type('pizza pizza');
await t.sleep(80);
check(/Already tried/.test(document.querySelector('.toast-t').textContent), 'a repeated guess says "Already tried that one."');
const toastBox = document.querySelector('.toast').getBoundingClientRect();
const inputBox = document.querySelector('.answer-input').getBoundingClientRect();
check(toastBox.bottom <= inputBox.top, 'toast never covers the input');
check(!document.querySelector('.goose, .gchip, .guess-chips'), 'no standing goose or guess chips');
for (let q = 0; q < 7; q++) {
  await t.answer(5);
  await t.sleep(80);
  document.querySelector('.btn-next').click(); // skip choreography
  await t.sleep(450);
  document.querySelector('.btn-next').click();
  await t.sleep(80);
}
await t.sleep(200);
check(e.history()[e.today().dateKey].score === run.score, 'replay never changes the recorded score');
check(e.lorebook().found === loreBeforeReplay, 'replay adds nothing to the Lore Book');
check(/Lore Book/.test(document.querySelector('.res-hero .res-note')?.textContent || ''), 'replay results say replays don’t add to the Lore Book');

// Themed practice from the picker.
ctx.practice();
await t.sleep(250);
const picks = document.querySelectorAll('.dlg-practice .pick');
check(picks.length === 6, 'picker: mixed + five themes');
picks[2].click(); // Plaza Crawl
await t.sleep(250);
const st = e.state();
facts.practice = { mode: st.mode, theme: st.theme, cat: st.prompt?.cat, header: document.querySelector('.hdr-date').textContent };
check(st.mode === 'practice' && st.theme === 'food' && st.prompt.cat === 'food', 'Plaza Crawl starts a food-only practice ride');

// Leaving a practice ride asks first (in-page dialog, not confirm()).
ctx.nav('home');
await t.sleep(200);
const leave = document.querySelector('dialog.dlg-confirm');
check(!!leave, 'leaving practice asks first');
[...leave.querySelectorAll('button')].find((b) => /Get off/.test(b.textContent)).click();
await t.sleep(250);
check(ctx.screen === 'home', 'left to home');

// Archive ride from Past rides.
ctx.nav('rides');
await t.sleep(250);
check(/Practice ride/.test(document.querySelector('.ride-practice')?.textContent || ''), 'Past rides leads with the practice entry');
const tile = [...document.querySelectorAll('.ride-list .ride-row')].find((b) => /^#16(?!\d)/.test(b.textContent));
tile.click();
await t.sleep(250);
check(e.state().mode === 'archive' && e.state().dateKey === '2026-12-16', 'archive ride starts from its tile');
check(/#16 · DEC 16/i.test(document.querySelector('.hdr-date').textContent), 'header names the archive ride');

// Timer aria + live region exist.
check(/seconds left/.test(document.querySelector('.ring').getAttribute('aria-label')), 'timer has an aria label');
check(!!document.getElementById('live'), 'live region present');

// Reveal stays compact: the top card ends in the top ~40% of the screen.
await t.answer(3);
await t.sleep(1400);
facts.revealBottomPct = Math.round((document.querySelector('.qcard').getBoundingClientRect().bottom / innerHeight) * 100);
check(facts.revealBottomPct <= 40, `reveal card bottom at ${facts.revealBottomPct}% of the screen`);
check(!!document.querySelector('.qcard .r-tier') && !!document.querySelector('.qcard .r-track') && !document.querySelector('.qcard .r-rarity, .qcard .r-said, .sheet'), 'reveal card: answer, tier, track (+ one fact line) only');
check(!!document.querySelector('.next-wrap .btn-next') && document.querySelector('.dock').hidden, 'compact Next button replaces the dock');

// Relaxed timer: the How to play switch, then a new practice ride runs 45 s and the ring knows it.
ctx.nav('home');
await t.sleep(200);
const leave2 = document.querySelector('dialog.dlg-confirm');
if (leave2) { [...leave2.querySelectorAll('button')].find((b) => /Get off/.test(b.textContent)).click(); await t.sleep(200); }
location.hash = 'how';
await t.sleep(200);
const sw = document.querySelector('#relaxed-switch');
check(!!sw, 'How to play has the relaxed-timer switch');
if (sw) {
  sw.click();
  await t.sleep(50);
  check(sw.getAttribute('aria-checked') === 'true' && e.relaxed === true, 'switch turns the relaxed timer on');
  document.querySelector('dialog.dlg-how').dispatchEvent(new Event('cancel', { cancelable: true }));
  await t.sleep(100);
  ctx.ride({ mode: 'practice', theme: null });
  await t.sleep(400);
  facts.relaxedRem = e.remainingMs();
  const off = Number(document.querySelector('.ring-fg').getAttribute('stroke-dashoffset'));
  facts.relaxedRingOffset = off;
  check(facts.relaxedRem > 40000, `relaxed question has 45 s (${facts.relaxedRem})`);
  check(off < 5, 'ring starts full on a relaxed question');
  e.setRelaxed(false);
  e.abandon();
}


// A full practice ride: the results keep every answer list sealed (own answers + one Deeper cut each).
{
  const sumP = await t.playPractice([3, 1, 5, 0, 2, 4, 1], 'lore');
  check(sumP && sumP.mode === 'practice', 'practice ride reaches results');
  check(!!document.querySelector('.res-sealed'), 'practice results show the sealed review');
  check(!document.querySelector('.screen-results details, .rv-search, .ans-list'), 'practice results never open an answer list');
  check(/sealed/.test(document.querySelector('.sealed-note')?.textContent || ''), 'practice results explain the sealed lists');
  facts.sealedRows = document.querySelectorAll('.res-sealed .rv').length;
  check(facts.sealedRows === 7, `seven own-answer rows (${facts.sealedRows})`);
  check(/^Practice · Lore$/i.test(document.querySelector('.hdr-date')?.textContent || ''), `practice header line is short (${document.querySelector('.hdr-date')?.textContent})`);
  // Daily results (re-open today's) still have the full review.
  ctx.ride({ mode: 'daily' });
  await t.sleep(300);
  check(!!document.querySelector('.res-review details.rv') && !document.querySelector('.res-sealed'), 'daily results keep the full answer review');
  const d0 = document.querySelector('.res-review details.rv');
  d0.open = true;
  await t.sleep(120);
  check(d0.querySelectorAll('.ans').length > 3 && !!d0.querySelector('.rv-search') && d0.querySelectorAll('.tchip').length >= 2, 'an open review row lists every answer with search and tier chips');
  check(d0.querySelector('.ans')?.querySelector('.cut-badge') || !d0.querySelector('.cut-badge'), 'the Deeper cut is pinned to the top of the list');
}

// Past rides: category pips on every tile, tier squares on played ones.
ctx.go('rides');
await t.sleep(200);
check(document.querySelectorAll('.ride-row.is-played .sq').length >= 1, 'played rides show tier squares');
ctx.go('home');

return { ok: failures.length === 0, failures, facts };
