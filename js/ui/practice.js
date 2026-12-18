// Practice picker: a small sheet with a mixed ride and the five themed rides (one per category).
// Each option starts engine.startRide({ mode: 'practice', theme }). Practice never touches the
// streak, but every rare find still goes in the Lore Book.

import { CATEGORIES } from '../config.js';
import { h, icon, openDialog } from '../ui.js';
import { COPY } from './copy.js';

const THEME_BLURBS = {
  campus: 'Buildings, tunnels, statues, the Ring Road.',
  food: 'Lazeez, late-night eats, C&D soup days.',
  lore: 'Pranks, mascots, the TOOL and the Pink Tie.',
  life: 'Co-op, WaterlooWorks, exams, sublets.',
  city: 'Uptown, the ION, Kitchener and beyond.',
};

export function openPractice(ctx, { onClose } = {}) {
  const lb = (() => { try { return ctx.engine?.lorebook?.() ?? null; } catch { return null; } })();
  const counts = new Map((lb?.cats ?? []).map((c) => [c.cat, c]));
  const ip = ctx.engine?.inProgress?.();
  const ipTheme = ip && ip.mode === 'practice' ? (ip.theme ?? null) : undefined;

  return openDialog({
    label: 'Practice ride',
    cls: 'dlg-practice',
    onClose,
    build: (close) => {
      const start = (theme) => { close(); ctx.ride({ mode: 'practice', theme }); };
      const option = ({ theme, name, sub, aside }) => h('li', {},
        h('button', { class: `pick${theme === null ? ' pick-mixed' : ''}`, type: 'button', 'data-autofocus': theme === null, on: { click: () => start(theme) } },
          h('span', { class: 'pick-main' },
            h('span', { class: 'pick-name', text: name }),
            h('span', { class: 'pick-sub', text: sub })),
          aside ? h('span', { class: 'pick-aside', text: aside }) : null,
          h('span', { class: 'pick-go', 'aria-hidden': 'true', text: '→' })));
      const cats = Object.entries(CATEGORIES).map(([cat, c]) => {
        const lc = counts.get(cat);
        const going = ipTheme === cat;
        return option({
          theme: cat,
          name: c.theme,
          sub: THEME_BLURBS[cat] || c.label,
          aside: going ? 'In progress' : lc && lc.total ? `${lc.found}/${lc.total} found` : null,
        });
      });
      return [
        h('div', { class: 'dlg-headrow' },
          h('h2', { class: 'dlg-title', text: 'Practice ride' }),
          h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close', on: { click: () => close() } }, icon('close', { px: 2 }))),
        h('p', { class: 'dlg-text', text: COPY.practiceSub }),
        h('ul', { class: 'picks' },
          option({ theme: null, name: 'Mixed ride', sub: 'Seven random questions from everywhere.', aside: ipTheme === null ? 'In progress' : null }),
          h('li', { class: 'picks-k', 'aria-hidden': 'true' }, h('span', { class: 'kicker', text: 'Themed rides' })),
          ...cats),
      ];
    },
  });
}
