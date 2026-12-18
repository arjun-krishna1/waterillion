// The reactive goose: the game's face. A pixel Canada goose (48 px, drawn at exactly 2×) that
// stands on the answer dock's top edge. One base pose (idle / crane / slump) plus short reactions:
// hiss (wrong guess), flap + hop (tier 4–5), hop (other hits), peek (a "close" guess).
// Purely decorative (aria-hidden); everything it "says" is also in the live region.

import { h } from '../ui.js';
import { gooseSprite } from './icons.js';

export function createGoose({ onPoke } = {}) {
  const el = h('div', { class: 'goose', 'aria-hidden': 'true', dataset: { pose: 'idle' } }, gooseSprite({ size: 48 }));
  let base = 'idle';
  let timer = 0;
  let reacting = false;

  const show = (pose) => { el.dataset.pose = pose; };

  /** Base pose: 'idle' | 'crane' | 'slump'. Applied now unless a reaction is playing. */
  function setBase(pose) {
    if (pose === base) return;
    base = pose;
    if (!reacting) show(base);
  }

  /** Short reaction: 'hiss' (wrong guess), 'flap' (tier 4–5), 'hop' (any other hit), 'peek' (close). */
  function react(kind) {
    clearTimeout(timer);
    reacting = true;
    el.classList.remove('is-hiss', 'is-flap', 'is-hop', 'is-peek');
    void el.offsetWidth; // restart the CSS animation
    const pose = kind === 'hop' ? base : kind === 'peek' ? 'crane' : kind;
    show(pose === 'slump' ? 'idle' : pose);
    el.classList.add(`is-${kind}`);
    const ms = kind === 'flap' ? 1300 : kind === 'hiss' ? 700 : kind === 'peek' ? 900 : 450;
    timer = setTimeout(() => {
      reacting = false;
      el.classList.remove('is-hiss', 'is-flap', 'is-hop', 'is-peek');
      show(base);
    }, ms);
  }

  el.addEventListener('click', () => { react('flap'); if (onPoke) onPoke(); });

  return {
    el,
    setBase,
    react,
    dispose() { clearTimeout(timer); },
  };
}
