// Final content pass (release QA + final editors). Re-runnable:
//   node critique/final/fix/fix.mjs   (reads critique/final/fix/orig/, writes data/packs/ and data/nopes.json)
import fs from 'node:fs';
import { P, A, upd, fact, add, rm, nope, nopeEdit, nopeRm, prompt, retire, setPrompt, save, writeLog, note } from './lib.mjs';

const HERE = new URL('./', import.meta.url).pathname;

// ───────────────────────── 1. city-blackberry-money (full edit, merged with x-lore's duplicate)
setPrompt('city-blackberry-money', {
  id: 'city-blackberry-money', cat: 'city', kind: 'fact',
  prompt: 'Name something BlackBerry money built or funded.',
  answers: [
    { a: 'Perimeter Institute', t: 1, alt: ['perimeter', 'pi', 'perimeter institute for theoretical physics', 'perimeter institute of theoretical physics', 'physics institute', 'theoretical physics institute', 'perimeter institute physics', 'psi', 'perimeter scholars international'],
      f: "Lazaridis's $100M, announced in 2000, was called Canada's biggest private gift yet. The facade is blackboard-black." },
    { a: 'Quantum-Nano Centre (QNC)', t: 1, alt: ['quantum nano centre', 'quantum nano center', 'mike and ophelia lazaridis quantum nano centre', 'lazaridis quantum nano centre', 'lazaridis centre', 'lazaridis building', 'quantum nano', 'nano building', 'quantum building'],
      f: '285,000 sq ft of quantum and nano labs, opened Sept 21, 2012, with Mike and Ophelia’s names over the door.' },
    { a: 'RIM Park', t: 1, alt: ['research in motion park', 'rimpark', 'millennium recreation park', 'millennium park', 'rim park waterloo'],
      f: 'It was going to be Millennium Recreation Park, until RIM employees chipped in $2 million in 2001.' },
    { a: 'Inst. for Quantum Computing (IQC)', t: 2, alt: ['institute for quantum computing', 'quantum computing institute', 'quantum institute', 'quantum computing'],
      f: "Founded at UW in 2002 with Lazaridis's vision and money. He and Ophelia have since given it over $100M." },
    { a: 'Lazaridis Hall', t: 2, alt: ['lazaridis', 'lazaridis hall laurier', 'laurier lazaridis hall', 'laurier business building', 'laz'],
      f: "Laurier's building carries the name of a man who left UW early in 1984 and came back as its chancellor." },
    { a: 'CIGI', t: 2, alt: ['centre for international governance innovation', 'center for international governance innovation', 'cigi campus', 'new economy institute', 'seagram museum'],
      f: "Balsillie's $20M started it in 2001 as the New Economy Institute. Lazaridis added $10M, and Ottawa matched both." },
    { a: 'Balsillie School', t: 3, alt: ['balsillie', 'balsillie school of international affairs', 'bsia', 'balsillie school of international relations'],
      f: 'A $50M Balsillie gift in 2007 launched it as a three-way school: UW, Laurier and CIGI.' },
    { a: 'East Campus buildings', t: 3, alt: ['east campus', 'ec1', 'ec2', 'ec3', 'ec4', 'ec5', 'blackberry buildings', 'old blackberry buildings', 'blackberry campus', 'rim buildings', 'blackberry offices', 'east campus 1'],
      f: 'Built for BlackBerry right next to campus. UW bought the land and five of its buildings in December 2013.' },
    { a: 'Lazaridis School of Business', t: 3, alt: ['lazaridis school', 'lazaridis school of business and economics', 'lazaridis business school', 'laurier business school', 'lazaridis sbe'],
      f: "A $20M gift in 2015 renamed Laurier's whole business school. A UW legend's name on every Laurier BBA." },
    { a: 'Stephen Hawking Centre', t: 4, alt: ['hawking centre', 'hawking center', 'stephen hawking center', 'stephen hawking building', 'hawking building', 'perimeter expansion'],
      f: "Perimeter's 2011 expansion. Hawking couldn't travel to open it, so he sent a video greeting instead." },
    { a: 'Quantum Valley Investments', t: 4, alt: ['qvi', 'quantum valley', 'quantum valley investment', 'quantum valley fund'],
      f: 'Lazaridis and BlackBerry co-founder Doug Fregin launched it in 2013 with a $100M fund for quantum startups.' },
    { a: 'Tom Patterson Theatre', t: 5, alt: ['tom patterson', 'tom patterson theater', 'stratford festival', 'stratford festival theatre', 'stratford theatre'],
      f: 'Mike and Ophelia gave $10M in 2018 to help rebuild this Stratford Festival stage. Phone money, Shakespeare.' },
    { a: 'Arctic Research Foundation', t: 5, alt: ['arctic research', 'hms terror', 'franklin expedition', 'franklin search', 'franklin ships', 'the terror'],
      f: "Balsillie co-founded it in 2011 to hunt Franklin's lost ships. In 2016 its crew found HMS Terror." },
  ],
  nope: [
    { alt: ['blackberry', 'rim', 'research in motion', 'blackberry hq', 'blackberry headquarters', 'rim headquarters'], say: 'BlackBerry built BlackBerry, sure. Name something its money paid for.' },
    { alt: ['manulife sportsplex', 'manulife', 'sportsplex'], say: "Right park, wrong sponsor: Manulife's name is on the arena inside RIM Park." },
    { alt: ['laurier', 'wlu', 'wilfrid laurier'], say: 'Warm: Laurier did get Lazaridis money. Name the building or the school.' },
    { alt: ['mike lazaridis', 'jim balsillie', 'doug fregin', 'ophelia lazaridis', 'mike and ophelia'], say: 'The people, not the projects. Name something their money paid for.' },
    { alt: ['velocity', 'velocity incubator', 'velocity garage'], say: "UW's own incubator, born in a residence in 2008. Not a BlackBerry build." },
    { alt: ['mc', 'math building', 'dc', 'davis centre', 'davis center'], say: 'Older than the BlackBerry fortune. QNC is the Lazaridis building on campus.' },
  ],
}, 'edited to WRITERS.md standard; merged x-lore duplicate (Tom Patterson, Arctic Research Foundation; HQ → nope)');

// ───────────────────────── 2. QA content notes
// campus-food: "cafe" must not score the dining hall; "williams" was an unverified alias.
upd('campus-food', 'Ev3rgreen Café', { rmAlt: ['williams', 'williams fresh cafe'], f: "EV3's café, spelled with a 3 to match its building. Proofreaders, stand down.", why: '"williams" alias unverified (UW Food Services page has no Williams history)' });
// The engine stems "cafe" to "caf", so a nope can't catch it: give the generic word its own generic answer.
add('campus-food', { a: 'A campus café', t: 2, alt: ['cafe', 'cafes', 'campus cafe', 'campus cafes', 'a cafe on campus', 'coffee shop', 'coffee shops', 'campus coffee shop', 'cafe on campus'],
  f: 'Browsers, Liquid Assets, Ev3rgreen, CEIT: nearly every corner of campus has its own café. Name one for more.' }, 'bare "cafe" used to score Residence dining hall (T1)');
nope('campus-food', ['williams', 'williams fresh cafe', 'williams cafe', 'williams coffee'], "That one's in the Plaza, across University Ave. Name a café on this side.");

// life-coop-cities: bare "london" is ambiguous.
upd('life-coop-cities', 'London, Ontario', { rmAlt: ['london', 'london on'], alt: ['london ont', 'ldn ontario'] });
upd('life-coop-cities', 'London, UK', { alt: ['london gb', 'london great britain', 'london u k', 'uk london'] });
nope('life-coop-cities', ['london', 'london on'], 'Which London? Ontario or the UK? Say which.', 'bare "london" silently scored London, Ontario');

// life-flex: me/you phrasings
upd('life-flex', 'A goose that tolerates you', { alt: ['a goose that tolerates me', 'goose that tolerates me', 'goose tolerates me', 'a goose that likes me', 'goose that likes me', 'goose tolerated me', 'a goose tolerates me', 'goose that tolerates you', 'goose friend me'] });

// Laurier dunk: T2 with a wink back.
upd('city-laurier', '"The high school down the street"', { t: 2, f: "The classic UW jab. Laurier's comeback: it's older than UW by 46 years, and it gets out more." });
upd('city-laurier', 'Purple and gold', { t: 1 });
upd('city-laurier', 'Balsillie School (shared)', { a: 'Balsillie School', why: 'parenthetical leaked into the Deeper cut' });
nope('city-laurier', ['laurier', 'wlu', 'laurier university', 'wilfrid laurier university', 'wilfred laurier'], "That's the whole question. Name something about it.", 'global nope answered the prompt itself');
upd('lore-memes', 'Laurier is a high school', { t: 2, f: "The old wiki's core jab. Laurier's reply: a 1911 founding date and much better parties." });
upd('lore-memes', 'PD is useless', { t: 1 });

// city-fun-things: durable animals line
fact('city-fun-things', 'Waterloo Park animal farm', 'For decades the park kept animals: a 1960s Lions Club zoo, then a petting farm from 1990.', 'animals reportedly rehomed; now durable');

// lore-mascots: Fuschia spelling
fact('lore-mascots', 'Fuschia the Tie', "Pinky's bride, spelled 'Fuschia' in Imprint's telling. They 'wed' in 2000 at Niagara Casino; Stanton officiated.");

// city-getting-to-toronto: megabus could not be verified for a Waterloo stop
nope('city-getting-to-toronto', ['megabus', 'mega bus', 'coach canada'], "We can't vouch for a megabus stop near campus today. GO and Flix are the sure bets.");

// ───────────────────────── 3. weakest prompts
retire('campus-w-store', 'generic campus-store merch (rule 1); the goose/hat-tile deep cuts could not carry a whole prompt');
retire('city-older-than-uw', 'shared its reflex answers (Seagram, Schneiders, Dare) with food-local-brands; insurers folded into city-known-for');
upd('city-known-for', 'Insurance companies', { alt: ['mutual life', 'dominion life', 'economical', 'economical insurance', 'equitable life', 'definity', 'sun life financial', 'insurers'] });

// campus-design-teams: tier by recall; only story-carrying teams in T5
for (const [n, t] of [['WAT.ai', 3], ['UW Orbital', 3], ['Concrete Canoe', 3], ['Steel Bridge', 4], ['Electrium Mobility', 4], ['Hacker Fab', 4], ['UW Reality Labs', 4], ['iGEM', 4], ['Wat Street', 4], ['UWSiO', 4], ['WATOLINK', 4]]) upd('campus-design-teams', n, { t, why: 're-tier by recall' });
fact('campus-design-teams', 'Waterloop', "Student-built hyperloop pods: Waterloo's attempt at a commute to Toronto in minutes.", 'GOOSE pod names unverified');

// life-watcard: things students actually do, not a vendor list
prompt('life-watcard', { prompt: "Name something you've actually used your WatCard for." });
upd('life-watcard', 'Pay at Plaza Flex Partners', { a: 'Use flex off campus', alt: ['chef on call', 'delivery', 'food delivery', 'order delivery', 'score pizza', 'score', 'ginos', 'ginos pizza', 'gino', 'king street pizza', 'off campus', 'flex off campus'],
  f: 'Flex Partners off campus include Plaza spots like Williams and Farah Foods, plus pizza and delivery. Not Lazeez.' });
rm('life-watcard', 'Order Chef on Call', 'folded into "Use flex off campus"');
rm('life-watcard', 'Buy Score or Gino', 'folded into "Use flex off campus"');
fact('life-watcard', "Prove you're a student", 'Your official student ID, and one more name in the WAT family: WATFOR, WATFIV, Watcom, WatCard.');

// life-lineups: real deep cuts
add('life-lineups', { a: 'Free pie on Pi Day', t: 4, alt: ['pi day', 'pie', 'pies', 'free pie', 'pi day pie', 'pi day pies', 'pie day'], f: 'Every March 14, MC grows a queue for free pie. The only line on campus that celebrates a number.' });
add('life-lineups', { a: 'Eng Day burgers', t: 5, alt: ['eng day', 'engineering day', 'eng day bbq', 'engineering day burgers', 'dunk tank', 'dunk a prof', 'dunk tank line'], f: 'Every July since 2016, Engineering Day brings time off class, burger lines and a dunk tank for profs.' });

// life-warm-day: second T5 and a fatter rare band
upd('life-warm-day', 'Sit in the Rock Garden', { t: 4 });
add('life-warm-day', { a: 'Ping pong in the Arts Quad', t: 5, alt: ['ping pong', 'ping-pong', 'table tennis', 'outdoor ping pong', 'play ping pong', 'quad ping pong', 'arts quad ping pong'], f: "Ping pong on the Arts Quad: campus's spring sport, with geese as the only spectators who heckle." });

// lore-tool-heist: tell the story through the facts, in order
prompt('lore-tool-heist', { note: "The Tool: Engineering's giant mascot wrench." });
const heist = [
  ['Welcome Back Stag', "Jan 6, 1982: EngSoc's Welcome Back Stag wraps up, and that same night the Tool vanishes."],
  ['Bingemans', 'The scene: UW’s own history puts the grab at Bingemans in Kitchener. Imprint said the car was tailed from a plaza.'],
  ["The Tool Bearer's car trunk", "The Tool rode home chained in the lead Tool Bearer's trunk. Chains, it turned out, can be cut."],
  ['A sub sandwich stop', 'The fatal pit stop: the lead Tool Bearer stopped for a sub on the drive home. The Tool waited in the trunk.'],
  ['Bolt cutters', "Four-foot bolt cutters went through the trunk chains. Imprint's telling says 'chain cutters'."],
  ['An offer to pay for the car', 'The car was damaged in the grab. The thieves later offered to pay for it: gentlemen to the end.'],
  ['U of T engineers', "The culprits: U of T's Skule. They phoned EngSoc's president to open negotiations."],
  ['Brute Force Committee', "U of T's engineering prank squad: it hid the Tool and staged the hostage photos."],
  ['Skule Cannon photos', "Proof of life: hostage photos, one with U of T's Skule Cannon perched on the Tool."],
  ['"U of T" engraved on it', "The thieves engraved 'U of T' into it. Waterloo later re-chromed the Tool to hide the scars."],
  ["'Paul Lampart' letters", "A letter to Imprint claimed the deed, signed 'Paul Lampart' at a Bloor St. W. address. A pen name."],
  ['Montreal postmark', "Toronto thieves, Montreal postmarks: their letters to EngSoc's president came via Quebec."],
  ['Two months', 'The standoff ran from January 6 to March 4: two months of letters, photos and phone calls.'],
  ['Back for Iron Ring', "March 4, 1982: the Tool comes home, just in time for Waterloo's Iron Ring ceremony."],
  ['A drum of concrete', 'The final twist: it came back sealed in a drum of concrete. Tool Bearers worked through the night.'],
  ['Sledgehammers', "Freeing it took about six hours of sledgehammer work. Concrete: U of T's parting gift."],
];
for (const [n, f] of heist) fact('lore-tool-heist', n, f, 'story pass');
upd('lore-tool-heist', 'Back for Iron Ring', { t: 1 });

// ───────────────────────── 4. risky facts: confirmed, softened or replaced
fact('lore-founders', 'Faire', 'Wholesale marketplace co-founded by UW math alum Marcelo Cortes, and it set up a big office in Kitchener.', 'verified: uwaterloo.ca "Bringing a unicorn to life", UW Math profile, BetaKit');
fact('food-shawarma', 'Lazeez Shawarma', "No. 1 in the 2024 class profile's shawarma ranking, garlic sauce and all.", 'removed unverified "the Rocks were born here"');
nopeEdit('food-local-brands', 'lazeez', { say: 'Plaza royalty, but a chain with spits across Ontario. Think made-in-K-W.' });
upd('campus-pac-cif', 'CIF Field House', { f: 'Opened in 2019 and named for president Feridun Hamdullahpur. Praise Feridun.' });
fact('campus-buildings', 'Toby Jenkins Building', 'Formerly TechTown. Renamed for alumna Toby Jenkins, it now houses applied health research.', 'donor/year unverified; rename + use confirmed on uwaterloo.ca');
upd('lore-profs', 'Prabhakar Ragde', { t: 3, f: "Now emeritus, he writes 'flâneries': long online essays grown out of his inventive UW courses.", why: 'verified on cs.uwaterloo.ca/~plragde' });
fact('lore-profs', 'Jeff Zarnett', "ECE 459's lecture notes live in a public GitHub repo: Programming for Performance, open to all.", 'verified: github.com/jzarnett/ece459');
fact('lore-profs', 'Ian Munro', 'A University Professor and ACM Fellow, known for packing data structures into the least space possible.', 'verified: Wikipedia (succinct data structures, ACM Fellow 2008)');
upd('lore-profs', 'Donna Strickland', { t: 1 });
upd('lore-profs', 'Larry Smith', { t: 1 });
// course languages
fact('life-languages', 'MATLAB', 'Numerical-computation and engineering courses have long leaned on it, matrices first.', 'CS 370 claim unverified');
fact('life-languages', 'Kotlin', 'CS 346, the app-development course, has built its projects around Kotlin.');
fact('life-languages', 'VHDL', 'Code that becomes circuits: ECE digital-hardware courses have used it to describe chips.', 'ECE 327 edge-detector claim unverified');
rm('life-languages', 'Go', 'CS 452 "Golang" claim unverified');
nope('life-languages', ['go', 'golang', 'go lang'], "Big at co-op, but we can't pin it to a UW syllabus. Try another.");
// TypeScript (CS 349) verified on student.cs.uwaterloo.ca/~cs349; Rust (ECE 459) kept.
// BlackBerry models (checked against Wikipedia's List of BlackBerry products)
fact('lore-blackberry-phones', 'Bold', "2008's Bold brought 3G and Wi-Fi to RIM's flagship keyboard phone. Executives clung to it for years.", 'leather-back claim not supported');
fact('lore-blackberry-phones', 'BlackBerry 8800', "2007's slim 8800 swapped the old scroll wheel for the new trackball.");
fact('lore-blackberry-phones', 'BlackBerry 5810', '2002: a BlackBerry that could make calls, but only through a headset. It had no earpiece.', '"first" contradicted');
fact('lore-blackberry-phones', 'BlackBerry 850', "1999: one of the first devices sold as a BlackBerry, made by Waterloo's RIM. It was still a pager.");
// xA / xB / r3 general-knowledge lists
fact('campus-pac-cif', 'SLC–PAC link', "The SLC expansion stitched the two buildings together: coffee to cardio without a coat.", '$41M unverified');
fact('campus-e7', 'TALOS the humanoid robot', 'A full-size humanoid robot that E7 showed off at its 2018 opening.', '$1M unverified');
fact('city-old-factories', 'Kaufman Lofts', "Kaufman's old rubber-footwear works, where Sorel boots began. Now it's lofts.", 'Albert Kahn attribution unverified');
fact('city-old-factories', 'Button Factory', 'It really did make buttons. Today it’s an arts centre with no button quota.', '1886–1946 dates unverified');
rm('city-old-factories', 'BlackBerry factory', 'Factory Square / Phillip St plant unverified');
nope('city-old-factories', ['blackberry factory', 'blackberry plant', 'factory square', 'rim factory', 'blackberry building', 'blackberry buildings', 'blackberry assembly plant', 'blackberry', 'rim'], 'Too young for this one. Think 1800s: shoes, shirts, buttons, beer.');
nopeEdit('city-old-factories', 'ec1', { say: "UW's East Campus came from BlackBerry, but it was built as offices. Think older." });
fact('food-coop-snacks', 'Hawkins Cheezies', 'Made in Belleville, Ontario. Crunchy, bright orange, and a taste of home on a US term.', 'since-1950s unverified');
fact('food-coop-snacks', "Miss Vickie's", 'Kettle chips with an Ontario farm-kitchen origin story. PepsiCo owns the brand now.', 'New Lowell/1987 unverified');
fact('food-groceries', 'T&T', 'Founded in BC in 1993. Its hot-food counter has fed many a weekend study group.');
fact('city-known-for', 'ION light rail', "Opened in 2019. Toronto was still waiting on its Eglinton Crosstown years later.", 'no claim about the Crosstown opening date');
fact('lore-media', 'Chem 13 News', "UW's long-running chemistry newsletter for high-school teachers: a deep cut even for chem majors.", 'Grade 13 etymology unverified');
fact('lore-media', 'The Free Chevron', "During the Chevron's 1976 fight with Feds, its staff kept publishing anyway, under this name.", 'traditions.md #159');
fact('lore-visitors', 'Dillon Francis', "The DJ headlined a big UW campus concert in 2024: Waterloo's EDM moment.", '"first in 13 years" single-source');
fact('life-exam-season', 'Wear something lucky', "The W Store has sold 'Thank Mr Goose' socks. Whether they work is between you and the goose.");

// ───────────────────────── 5. bank sweep
// "frosh" only as a typeable alias
fact('campus-buildings', 'Village 1', 'Four quads, 26 houses numbered 1 to 8 in each. Every first-year gets lost in it once.');
fact('lore-eng-traditions', 'POETS', "EngSoc's CPH lounge: couches, pool, foosball and decades of Orientation shirts on the walls.");
fact('lore-orientation', 'Orientation T-shirt', "Your faculty's colour, your team's signatures, and a lifetime spot in your pyjama drawer.");
upd('lore-orientation', 'Swag and frosh kits', { a: 'Swag and O-Week kits', alt: ['swag and frosh kits', 'frosh kit', 'frosh kits', 'o week kits', 'o week kit', 'o week swag', 'orientation kit', 'orientation kits'] });
fact('lore-orientation', 'The Bird Dance record', 'Ask your parents what the Bird Dance is. Then picture 1,334 first-years doing it on the Village green in 1985.');
fact('lore-reddit', 'Microwave question', "The AutoMod joke sums up first-year questions: 'Microwave… Residence… Eduroam'.");
// route stops never above T3
upd('city-fun-things', 'Kitchener Market', { t: 3, why: 'route stop' });
upd('food-cheap-hacks', 'Kitchener Market', { t: 3, why: 'route stop' });
// T1 between 3 and 7
upd('campus-buildings', 'Engineering 5', { t: 2 });
upd('city-fun-things', 'Sleep', { t: 2 });
for (const [id, n] of [['campus-bridges-tunnels', 'MC–DC bridge'], ['campus-creatures', 'Ducks'], ['campus-art', 'The MC Egg'], ['city-grt-routes', '201 iXpress'],
  ['city-student-housing', 'Sage'], ['food-shawarma', "Osmow's"], ['food-legendary-order', 'Pizza slice · Campus Pizza'], ['food-bubble-tea', 'The Alley'],
  ['food-late-night', 'Campus Pizza'], ['food-bars', 'Graduate House'], ['lore-pranks', 'The Tie Liberation Organization'], ['lore-pranks', 'The DC–MC bridge funeral'],
  ['lore-math-traditions', 'mathNEWS'], ['lore-firsts', 'Hack the North'], ['lore-wat', 'WATonomous'], ['lore-inventions', 'Maple'], ['lore-bird-courses', 'SCI 238'],
  ['lore-visitors', 'Justin Trudeau'], ['life-nesting-season', 'Back away slowly'], ['lore-media', 'The Iron Warrior']]) upd(id, n, { t: 1, why: 'T1 floor (3): most-typed T2' });
// T5: 2–4 per prompt (the rest are justified in critique/final/content-fix.md)
for (const [id, n] of [['campus-residences', 'Wellesley Court'], ['campus-slc', 'Black & Gold Room'], ['campus-mc', 'The Red Room'], ['campus-dp', 'Floor 5'],
  ['campus-art', 'David of Sassoun'], ['city-grt-routes', '200 iXpress'], ['city-known-for', 'Quantum Valley'], ['food-bubble-tea', 'Lait Night'],
  ['food-uptown', 'Café 1842'], ['food-student-staples', 'Samosas'], ['food-cheap-hacks', 'Write for mathNEWS'], ['life-complaints', 'Marmoset release tests'],
  ['life-winter', 'WATisRain'], ['lore-orientation', 'Scavenger hunt'], ['city-old-factories', 'Huether Hotel']]) upd(id, n, { t: 5, why: 'T5 floor (2): best-lore T4' });

save();

// ───────────────────────── 6. global nopes: kindness and wit pass
const nopes = JSON.parse(fs.readFileSync(HERE + 'orig/nopes.json', 'utf8'));
const say = (key, s) => { const n = nopes.find((x) => x.alt.includes(key)); if (!n) throw new Error('no global nope ' + key); note('nopes.json', `[${key}] "${n.say}" → "${s}"`); n.say = s; };
say('lazeez', "Always the right answer to 'what's for dinner?'. Not to this.");
say('tims', 'The Tims line moves faster than this guess. Try again.');
say('nothing', 'Nothing scores nothing. Name something.');
say('waterlooworks', 'Application received. Ranking: not this question.');
say('math', 'Very Waterloo. Too broad. Narrow it down, like a good proof.');
say('engineering', 'Very Waterloo. Too broad. Spec it down a little.');
say('kitchener', 'Lovely city, one ION ride south. The answer is somewhere else.');
say('gender ratio', "Not a stat we score here. Try something with a goose in it.");
say('the plaza', 'The Plaza has a lot of things. Sadly, not this answer.');
say('ezra', 'A street by Laurier, famous for porches. Not this answer.');
const J = JSON.stringify;
fs.writeFileSync(new URL('../../../data/nopes.json', import.meta.url).pathname,
  '[\n' + nopes.map((n) => `  { "alt": [${n.alt.map(J).join(', ')}], "say": ${J(n.say)} }`).join(',\n') + '\n]\n');
writeLog(HERE + 'changes.json');
console.log('done');
