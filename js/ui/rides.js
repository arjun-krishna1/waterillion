// Past rides (#rides): a plain list, newest first, with practice as the first entry. A played ride
// shows its seven tier squares and score; an unplayed one says "Play". Tap: unplayed past date →
// archive ride · played date → its results · today → start/continue the daily.

import { GAME, MISS } from '../config.js';
import { h, icon, fmtDate, tierInfo } from '../ui.js';

export function mountRides(ctx, host) {
  const { engine } = ctx;
  if (!engine) { ctx.go('home'); return () => {}; }
  const cal = engine.calendar();
  const hist = engine.history();
  const ip = engine.inProgress();

  const rows = cal.map((d) => {
    const rec = hist[d.dateKey];
    const continuing = ip && ((ip.mode === 'daily' && d.isToday) || (ip.mode === 'archive' && ip.dateKey === d.dateKey));
    const action = rec
      ? () => ctx.ride({ mode: d.isToday ? 'daily' : 'archive', dateKey: d.dateKey })
      : d.isToday ? () => ctx.ride({ mode: 'daily' }) : () => ctx.ride({ mode: 'archive', dateKey: d.dateKey });
    const when = d.isToday ? 'Today' : fmtDate(d.dateKey, { year: true });
    const label = `Ride ${d.rideNo}, ${when}: ${rec ? `${rec.score} points. View results.` : continuing ? 'continue.' : 'play.'}`;
    return h('li', {},
      h('button', { class: `ride-row${rec ? ' is-played' : ''}${d.isToday ? ' is-today' : ''}`, type: 'button', 'aria-label': label, on: { click: action } },
        h('span', { class: 'ride-no', text: `#${d.rideNo}` }),
        h('span', { class: 'ride-date', text: when }),
        rec ? squares(rec.tiers) : h('span', { class: 'ride-sq-gap' }),
        rec ? h('span', { class: 'ride-score', text: String(rec.score) })
          : h('span', { class: 'ride-go', text: continuing ? 'Continue →' : 'Play →' })));
  });

  const section = h('section', { class: 'screen screen-rides', 'aria-labelledby': 'rides-title' },
    h('div', { class: 'rides-top' },
      h('button', { class: 'btn-back', type: 'button', 'aria-label': 'Back home', on: { click: () => ctx.go('home') } }, icon('back', { px: 2 })),
      h('h1', { class: 'rides-title', id: 'rides-title', text: 'Past rides' })),
    h('button', { class: 'ride-row ride-practice', type: 'button', on: { click: () => ctx.practice() } },
      h('span', { class: 'ride-no' }, icon('tram', { px: 1 })),
      h('span', { class: 'ride-date' }, h('strong', { text: 'Practice ride' }), h('span', { class: 'ride-sub', text: ' · pick a theme' })),
      h('span', { class: 'ride-sq-gap' }),
      h('span', { class: 'ride-go', text: 'Ride →' })),
    h('p', { class: 'rides-note', text: 'Missed a day? Ride it here. Scores count; streaks don’t.' }),
    h('ol', { class: 'ride-list', 'aria-label': 'Rides, newest first' }, ...rows));
  host.append(section);
  return () => {};
}

/** Seven tier squares in tier colours (outlined for a miss): the ride at a glance. */
function squares(tiers) {
  const list = Array.from({ length: GAME.questionsPerRide }, (_, i) => tiers[i] ?? 0);
  return h('span', { class: 'sq', 'aria-hidden': 'true' },
    ...list.map((t) => h('span', { class: `sq-i${t ? '' : ' is-miss'}`, style: { '--c': t ? tierInfo(t).color : MISS.color } })));
}
