// x-lore edits (round 3, editor xB).
import { P, A, set, del, add, dropAlt, addAlt, f, t } from './lib.mjs';

export default function opsLore(pack) {
  // Lead's decisions + mine: blackberry-money duplicates city-blackberry-money; leaders shares half its
  // answers with lore-namesakes and its chancellors are archivist-only; renamed can't reach 12 strong
  // non-place answers once the media overlap (Chevron/Imprint, CKMS, Waterloo Magazine) is removed.
  for (const id of ['lore-blackberry-money', 'lore-leaders', 'lore-renamed']) {
    const i = pack.findIndex((p) => p.id === id);
    if (i < 0) throw new Error('missing ' + id);
    pack.splice(i, 1);
  }

  // ───────── lore-media ─────────
  let p = P(pack, 'lore-media');
  f(p, 'Imprint', 'Born in 1978 after a two-year fight between the Chevron and Feds. Students voted for the new paper.');
  f(p, 'mathNEWS', 'About 750 copies every two weeks, and most of its writers publish under pen names.');
  f(p, 'The Iron Warrior', 'EngSoc\'s paper. In 2018 it reported the Bomber\'s closure: about $1M lost over five years.');
  f(p, 'The Chevron', 'The Coryphaeus became The Chevron in 1966. Its last years overlapped with Imprint\'s first.');
  dropAlt(p, 'The Chevron', 'free chevron');
  f(p, 'UW Gazette', 'UW\'s staff paper from 1960 to 2004. Yes, Western\'s student paper has the same name.');
  f(p, 'Waterloo Magazine', 'The alumni magazine began in 1970 as the Alumni Courier. UW announced its final issue in 2025.');
  del(p, 'UW Quarterly');
  f(p, 'Arts Lion', 'Arts\' own paper from 1981 to 1985. Arts\' unofficial mascot ended up a bronze boar, not a lion.');
  add(p,
    { a: 'Chem 13 News', t: 4, alt: ['chem 13', 'chem 13 news', 'chem13', 'chem 13 newsletter'],
      f: 'UW\'s chemistry newsletter for high-school teachers, named for Ontario\'s old Grade 13 chemistry.' },
    { a: 'The Free Chevron', t: 5, alt: ['free chevron', 'the free chevron'],
      f: 'When Feds shut the Chevron in 1976, its staff kept publishing anyway, under this name.' },
  );
  p.nope = p.nope.map((n) => n.alt.includes('omguw') ? { alt: ['omguw', 'omg uw'], say: 'The old anonymous confession page. Plenty of readers, but not a paper.' } : n);

  // ───────── lore-founding ─────────
  p = P(pack, 'lore-founding');
  p.prompt = 'Name a thing, place or year from UW\'s founding story.';
  f(p, 'The first 74 students', 'UW\'s whole student body in July 1957: about 74 engineers. Today it\'s over 40,000.');
  f(p, 'Portables', 'Lectures on wheels, more or less: UW taught its first classes before it had a single building.');
  f(p, 'Farmland', 'Campus was farms, including the Wyzinski and Amos W. Martin farms. Horses and buggies still used the roads.');
  f(p, 'Associate Faculties', 'UW\'s first identity. The 1959 University of Waterloo Act turned the Associate Faculties into a university.');
  set(p, 'Schweitzer farmhouse', { alt: ['schweitzer farmhouse', 'farmhouse', 'schweitzer farm', 'the farmhouse', 'old farmhouse'],
    f: 'UW\'s oldest building is a pub: the farmhouse beside the first construction site survives as Grad House.' });
  f(p, 'The first building', 'Chemistry & Chemical Engineering, finished in December 1958 with unusual precast-concrete walls.');
  f(p, 'Seagram Stadium', 'Seagram\'s and the city gave UW a stadium in 1958, with seats salvaged from a racecourse.');
  f(p, 'St. Jerome\'s federates', 'Founded in 1865, St. Jerome\'s federated with the new university and moved its campus next door.');
  f(p, 'The Dec. 1955 meeting', 'About 17 business leaders met at 4 p.m. in Waterloo College\'s boardroom and voted to start what became UW.');
  f(p, 'The first degree', 'Ron Mullin earned UW\'s first degree in 1960. In 1964 he modelled the brand-new PhD gown.');
  p.nope = [
    { alt: ['ira needles', 'needles', 'gerry hagey', 'hagey', 'gerald hagey', 'siegfried', 'corky siegfried', 'father siegfried'], say: 'A founder, so a someone. Name a thing, a place or a year from their story.' },
    { alt: ['mike lazaridis', 'lazaridis', 'blackberry', 'rim'], say: 'A later chapter. The founding story runs 1955 to 1960.' },
    { alt: ['the tool', 'tool', 'pink tie'], say: 'Mascots came later. The Tool showed up in 1968.' },
    { alt: ['geese', 'goose'], say: 'They were probably here first. Not officially part of the founding.' },
    { alt: ['grad house', 'graduate house'], say: 'That\'s its pub name today. What was the building in 1958?' },
  ];

  // ───────── lore-blackberry-phones ─────────
  p = P(pack, 'lore-blackberry-phones');
  f(p, 'The keyboard', 'The BlackBerry name came from a naming firm that thought the tiny keys looked like the fruit\'s seeds.');
  f(p, 'BBM', 'BlackBerry Messenger arrived in 2005 and outlived the Waterloo-designed phones. Consumer BBM shut in 2019.');
  addAlt(p, 'Bold', 'bold 9780', 'bold 9650', 'bold 9930', 'bold 9790', 'bold 9810', 'blackberry 9000', 'blackberry 9700', 'blackberry 9900');
  f(p, 'Bold', 'The 2008 Bold 9000 launched with a leather-look back: RIM\'s business phone in a suit.');
  addAlt(p, 'Curve', 'curve 8310', 'curve 8320', 'curve 8330', 'curve 8900', 'curve 9300', 'curve 9320', 'curve 9360', 'curve 8530', 'blackberry 8520', 'blackberry 8310');
  f(p, 'Curve', '2007\'s cheaper consumer model. The Curve 8520 later swapped the trackball for an optical trackpad.');
  addAlt(p, 'Pearl', 'pearl 8110', 'pearl 8120', 'pearl 8130', 'pearl 9100', 'pearl 8220', 'blackberry 8100');
  f(p, 'Pearl', '2006: RIM\'s slim phone squeezed two letters onto most keys. RIM called the trick SureType.');
  f(p, 'Trackball', 'Debuted on the 2006 Pearl, and the little ball was the \'pearl\' in its name.');
  addAlt(p, 'Storm', 'storm 9500', 'storm 9530', 'storm 2', 'storm2', 'storm 9550');
  addAlt(p, 'Torch', 'torch 9810', 'torch 9850', 'torch 9860');
  set(p, 'KEYone', { a: 'KEYone or KEY2', alt: ['keyone', 'key one', 'key1', 'key2', 'key 2', 'blackberry keyone', 'blackberry key2', 'key2 le'] });
  f(p, 'Push email', 'Email that showed up on its own, no refresh: the original killer feature, years before the iPhone.');
  f(p, 'QNX', 'Founded in 1980 by two UW students. RIM bought it in 2010 to run the PlayBook and BlackBerry 10.');
  f(p, 'BlackBerry 850', '1999: the first device sold under the BlackBerry name, made by Waterloo\'s RIM. It was still a pager.');
  f(p, 'Porsche Design P\'9981', 'A 2011 luxury Bold with a stainless-steel frame and a leather back. Very not-a-student phone.');
  add(p,
    { a: 'Tour', t: 4, alt: ['tour', 'blackberry tour', 'tour 9630'],
      f: '2009\'s Tour was a \'world phone\' that worked on both CDMA and GSM networks. Road warriors loved it.' },
    { a: 'BlackBerry 8800', t: 4, alt: ['8800', 'blackberry 8800', '8820', '8830'],
      f: '2007\'s slim 8800 traded the old scroll wheel for a trackball and a full QWERTY keyboard.' },
    { a: 'DTEK50 or DTEK60', t: 4, alt: ['dtek', 'dtek50', 'dtek 50', 'dtek60', 'dtek 60', 'blackberry dtek'],
      f: '2016 Android phones with no keyboard at all, built by TCL as BlackBerry wound down its own hardware.' },
    { a: 'BlackBerry Hub', t: 4, alt: ['hub', 'blackberry hub', 'unified inbox', 'bb hub'],
      f: 'BlackBerry 10\'s single inbox for email, texts, BBM and social, one swipe from any app.' },
  );

  // ───────── lore-convocation ─────────
  p = P(pack, 'lore-convocation');
  del(p, 'The seal', 'Geese');
  p.nope.push({ alt: ['geese', 'goose', 'canada geese', 'goslings'], say: 'Probably there, uninvited. Name something UW actually puts on.' });
  f(p, 'Gowns', 'Bachelor\'s and master\'s gowns are black, in the Oxford cut and trim.');
  f(p, 'Diplomas', 'Graduates who got their diploma through the early-degree process cross the stage without one.');
  f(p, 'Families', 'Stay for the exit. UW says its final send-off is \'best experienced, not explained.\' We agree.');
  t(p, 'Hoods', 2); t(p, 'Graduates', 2); t(p, 'Speeches', 2);
  f(p, 'Photos', 'The red carpet under the convocation arch is where thousands of selfies and family photos happen.');
  f(p, 'Crossing the stage', 'Bachelor\'s grads collect their hoods at the side of the stage and wear them across it.');
  f(p, 'Speeches', 'The convocation address usually comes from that day\'s honorary-degree recipient.');
  f(p, 'Handshakes', 'Master\'s degrees are conferred three at a time, by the president, the chancellor and a dean.');
  f(p, 'The chancellor', 'Chancellor Jagdeep Singh Bachher, a three-time UW grad, matches his turban and tie to each faculty.');
  f(p, 'The president', 'The president and chancellor wear Oxford-cut gowns in colours no graduate gets.');
  f(p, 'Academic procession', 'The Eagle Staff leads it, and the academics follow in full regalia and colour.');
  f(p, 'The mace', 'Silver and ebony, from 1965. Its crown\'s points reach for each other but never quite touch: harmony.');
  addAlt(p, 'Red-and-green PhD gowns', 'clown gown', 'clown gowns');
  f(p, 'Red-and-green PhD gowns', 'Red with green facings and green lower sleeves. The PhD hood is patterned on Cambridge\'s.');
  f(p, 'The red carpet', 'Graduands take one last walk down it \'as students, in fine style\' before the stage.');
  f(p, 'Coat of arms', 'In use since 1961, but only registered with Scotland\'s Court of the Lord Lyon in 1987.');
  f(p, 'Black, gold and white', 'The black and white in the chevron are Prussia\'s colours, a nod to Waterloo County\'s German settlers.');
  f(p, 'Honorary degrees', 'Honorary hoods get their own colours: a Doctor of Laws hood is pink silk lined in magenta.');
  f(p, 'Tassels', 'Only the PhD hat has one, and it goes to the left once the degree is conferred.');
  set(p, 'Beefeater hats', { t: 5, f: 'PhDs carry a black velvet \'beefeater\' hat across the stage and only put it on once conferred.' });
  f(p, 'The ovum', 'The mace ends in a silver egg instead of the usual orb: an \'ovum\', for creativity.');
  f(p, 'The motto', '\'Concordia cum veritate\': in harmony with truth, adopted in October 1961.');

  // ───────── lore-tool-heist ─────────
  p = P(pack, 'lore-tool-heist');
  p.prompt = 'Name a detail of the 1982 Tool heist.';
  f(p, 'U of T engineers', 'Skule did it. The thieves later phoned EngSoc\'s president to open negotiations.');
  f(p, 'A drum of concrete', 'It came home sealed in concrete, turning a celebration into an all-nighter for Tool Bearers and frosh.');
  f(p, 'Back for Iron Ring', 'Returned March 4, 1982, just before Waterloo\'s Iron Ring ceremony. Timing is everything.');
  f(p, 'Bolt cutters', 'Four-foot bolt cutters went through the chains. Imprint\'s version says \'chain cutters\'.');
  f(p, 'The Tool Bearer\'s car trunk', 'The Tool rode home chained inside the lead Tool Bearer\'s trunk. Chains, it turns out, can be cut.');
  f(p, 'Sledgehammers', 'Freeing it from the concrete took about six hours of sledgehammer work.');
  f(p, 'A sub sandwich stop', 'The lead Tool Bearer stopped for a sub on the drive home. The Tool waited in the trunk.');
  f(p, 'Skule Cannon photos', 'The hostage photos include one with U of T\'s Skule Cannon sitting on top of the Tool.');
  f(p, '"U of T" engraved on it', 'The thieves engraved \'U of T\' into it. Waterloo re-chromed the Tool to hide the scars.');
  f(p, 'Two months', 'Talks ran from January 6 to March 4. The Tool hasn\'t been stolen since.');
  f(p, '\'Paul Lampart\' letters', 'A letter to Imprint claimed the deed, signed \'Paul Lampart\' with a Bloor St. W. address. A pen name.');
  f(p, 'Montreal postmark', 'Toronto thieves, Montreal postmarks: letters to EngSoc\'s president came via Quebec.');
  f(p, 'Brute Force Committee', 'U of T\'s engineering prank squad kept the Tool hidden and took the hostage photos.');
  f(p, 'Welcome Back Stag', 'It vanished on January 6, 1982, right after EngSoc\'s Welcome Back Stag.');
  f(p, 'Bingemans', 'UW\'s own history puts the theft at Bingemans in Kitchener. Imprint said the car was tailed from a plaza.');
  del(p, 'EngPlay 2025');
  add(p, { a: 'An offer to pay for the car', t: 5, alt: ['pay for the car', 'paid for the car', 'car damage', 'damaged car', 'offered to pay', 'pay for damages', 'damages', 'car repairs'],
    f: 'The car was damaged in the grab. The pranksters offered to pay for it, gentlemanly thieves to the end.' });
  dropAlt(p, 'The Tool Bearer\'s car trunk', 'car');
}
