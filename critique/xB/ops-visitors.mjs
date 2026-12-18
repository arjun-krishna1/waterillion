// lore-visitors (lore-people.json): fold in the x-lore writer's verified visitors (critique/xB/orig/visitors-draft.json).
import { P, add } from './lib.mjs';

export default function opsVisitors(pack) {
  const p = P(pack, 'lore-visitors');
  add(p,
    { a: 'Justin Trudeau', t: 2, alt: ['trudeau', 'justin trudeau', 'pm trudeau', 'prime minister trudeau', 'justin'],
      f: 'Toured the Sedra Student Design Centre in 2014 as Liberal leader, and sat in the students\' race cars.' },
    { a: 'Dillon Francis', t: 3, alt: ['dillon francis', 'dillon', 'dillon frances'],
      f: 'The DJ headlined a 2024 campus concert: UW\'s first in 13 years.' },
    { a: 'Dutch King & Queen', t: 4, alt: ['king willem alexander', 'willem alexander', 'king willem', 'queen maxima', 'maxima', 'king of the netherlands', 'queen of the netherlands', 'dutch king', 'dutch queen', 'dutch royals', 'dutch royal family', 'king and queen of the netherlands', 'dutch king and queen'],
      f: 'King Willem-Alexander and Queen Máxima of the Netherlands toured the Quantum-Nano Centre in May 2015.' },
    { a: 'Chicago', t: 4, alt: ['chicago', 'chicago transit authority', 'the band chicago'],
      f: 'Played Waterloo as the little-known Chicago Transit Authority. The showcase led to 30 Canadian dates.' },
    { a: 'Robert Munsch', t: 4, alt: ['munsch', 'robert munsch', 'robert munch'],
      f: 'Read his books at UW\'s Canada Day party, after student volunteers turned up at his house to ask him.' },
    { a: 'Steven Page', t: 4, alt: ['steven page', 'stephen page'],
      f: 'Sang at the Canada Day party on Columbia Lake\'s fields in 2014, the party\'s 30th year.' },
  );
  const fx = (n, text) => { const a = p.answers.find((x) => x.a === n); if (!a) throw new Error(n); a.f = text; };
  fx('B.B. King', 'The King of the Blues, booked back when a Waterloo concert ticket could cost two dollars.');
  fx('Joni Mitchell', 'A Canadian legend, and one of 13 names on UW\'s \'That band played here?\' list.');
  fx('Stevie Wonder', 'Proof that Waterloo\'s student concert promoters of the \'60s and \'70s had serious reach.');
  p.nope = p.nope.filter((n) => !n.alt.includes('justin trudeau'));
  for (const n of p.nope) {
    if (n.alt.includes('the queen')) n.say = 'No British royal visit on record. A different king and queen did tour QNC, though.';
  }
  p.nope.push({ alt: ['barenaked ladies', 'bnl', 'the barenaked ladies'], say: 'Their former singer played Canada Day here in 2014. Name him.' });
}
