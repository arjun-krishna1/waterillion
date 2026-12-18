// How to play (#how): five short lines, the tier ladder, the relaxed-timer switch and the credits.

import { GAME, TIERS, STATIONS } from '../config.js';
import { h, icon, openDialog } from '../ui.js';
import { tierIcon } from './icons.js';

export const INTRO_KEY = 'waterlillion:seen-intro';
export const INTRO_TITLE = 'Everyone says the obvious one. Dig deeper.';
export const INTRO_LINES = [
  `Seven questions about UW and Waterloo. ${GAME.secondsPerQuestion} seconds each.`,
  'Guess as often as you like. Any right answer counts.',
  'The rarer your answer, the more it scores and the farther the ION carries you toward campus.',
];

/** The five tiers, common → rare, each with its pixel icon, name, blurb and points. */
export function tierLadder({ compact = false } = {}) {
  return h('ol', { class: `ladder${compact ? ' is-compact' : ''}`, 'aria-label': 'Rarity tiers, most common first' },
    ...TIERS.slice(1).map((t) => h('li', { class: 'ladder-row', style: { '--c': t.color } },
      tierIcon(t.id, { size: compact ? 24 : 32, cls: 'ladder-ico' }),
      h('span', { class: 'ladder-main' },
        h('span', { class: 'ladder-name', text: t.name }),
        h('span', { class: 'ladder-blurb', text: t.blurb })),
      h('span', { class: 'ladder-pts', text: `+${t.points}` }))));
}

export function introLines() {
  return h('ol', { class: 'intro-lines' }, ...INTRO_LINES.map((t) => h('li', { text: t })));
}

/**
 * "Relaxed timer (45 s)" switch. Only shown when the engine supports it (engine.setRelaxed).
 * It applies from the next question; the daily's score counts the same either way.
 */
function relaxedSwitch(ctx) {
  const engine = ctx && ctx.engine;
  if (!engine || typeof engine.setRelaxed !== 'function') return null;
  const isOn = () => {
    try {
      if (typeof engine.relaxed === 'boolean') return engine.relaxed;
      const st = engine.state();
      return !!(st && st.relaxed);
    } catch { return false; }
  };
  const knob = h('span', { class: 'switch-knob', 'aria-hidden': 'true' });
  const btn = h('button', {
    class: 'switch', type: 'button', role: 'switch', id: 'relaxed-switch',
    'aria-checked': String(isOn()), 'aria-describedby': 'relaxed-note',
  }, h('span', { class: 'switch-track', 'aria-hidden': 'true' }, knob),
  h('span', { class: 'switch-label', text: 'Relaxed timer (45 s)' }));
  btn.addEventListener('click', () => {
    const next = !isOn();
    try { engine.setRelaxed(next); } catch { /* engine refused */ }
    btn.setAttribute('aria-checked', String(isOn()));
  });
  return h('div', { class: 'how-relaxed' }, btn,
    h('p', { class: 'how-note', id: 'relaxed-note', text: '45 seconds a question, from your next ride. Same points. The geese will wait.' }));
}

export function openHow({ onClose, ctx } = {}) {
  const last = STATIONS[STATIONS.length - 1];
  return openDialog({
    label: 'How to play',
    cls: 'dlg-how',
    onClose,
    build: (close) => [
      h('div', { class: 'dlg-headrow' },
        h('h2', { class: 'dlg-title', text: 'How to play' }),
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close', 'data-autofocus': true, on: { click: () => close() } }, icon('close', { px: 2 }))),
      h('ul', { class: 'how-lines' },
        h('li', { text: `${GAME.questionsPerRide} questions about UW and Waterloo, ${GAME.secondsPerQuestion} seconds each.` }),
        h('li', { text: 'Guess as often as you like. Typos and nicknames usually work.' }),
        h('li', { text: `Rarer answers score more and carry the ION farther. ${last.at}+ reaches campus.` }),
        h('li', { text: 'Rare finds go in your Lore Book. Practice rides help fill it.' }),
        h('li', { text: 'A new ride leaves at midnight, Waterloo time.' })),
      tierLadder({ compact: true }),
      relaxedSwitch(ctx),
      h('p', { class: 'how-foot', text: 'A fan-made game, not affiliated with the University of Waterloo or Grand River Transit. The results curve is an estimate from answer rarity; there’s no live player data.' }),
    ],
  });
}
