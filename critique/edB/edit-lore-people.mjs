import { load, save, P, ed, add, rm, nope, rmNope, edNope, prompt, stats } from './lib.mjs';
const F = 'data/packs/lore-people.json';
const D = load('critique/edB/orig/lore-people.json');
let p;

// ── lore-alumni
p = P(D, 'lore-alumni');
ed(p, 'Disguised Toast', { f: "Streamer Jeremy Wang finished a three-year UW math degree in 2013, then Hearthstone videos made him famous." });
ed(p, 'Rupi Kaur', { f: "Studied rhetoric and English at UW, then self-published 'milk and honey' — a global bestseller.", add: ['rupi kaur poet'] });
ed(p, 'David Eby', { t: 4 });
ed(p, 'David Morrell', { t: 4 });
ed(p, 'Heather Moyse', { t: 4 });
ed(p, 'Michael Litt', { t: 4 });
ed(p, 'Mike Silagadze', { t: 4 });
ed(p, 'John Baker', { add: ['baker', 'john baker d2l'] });
ed(p, 'Stephen Lake', { add: ['steve lake', 'stephen lake north'] });
ed(p, 'Glenn Howard', { f: "A multiple world curling champion who studied environmental studies at UW.", add: ['howard', 'glen howard'] });
ed(p, 'Celeste Anderson', { add: ['celeste', 'anderson'] });
ed(p, 'Beckie Scott', { f: "Studied English at UW and became Canada's first Olympic champion in cross-country skiing (2002).", add: ['becky scott', 'beckie'] });
ed(p, 'Rick Green', { t: 5, f: "Comedian from the sketch troupe The Frantics, who studied at UW before 'Mr. Canoehead' made him cult-famous.", add: ['frantics'] });
ed(p, 'William Reeves', { add: ['reeves', 'bill reeves pixar'] });
ed(p, 'Garth Gibson', { t: 4 });
ed(p, 'Chamath', { add: ['chamath palihapitiya', 'palihapitiya chamath'] });
ed(p, "Kevin O'Leary", { add: ['kevin o leary', 'oleary kevin', 'shark tank guy'] });
ed(p, 'Vitalik', { add: ['vitalik buterin', 'buterin vitalik', 'ethereum guy', 'vitalek'] });
ed(p, 'Mike Lazaridis', { add: ['lazaridis mike', 'blackberry guy', 'mike lazardis', 'lazardis'] });
nope(p, ['stephen hawking', 'hawking'], "He cut QNC's ribbon in 2012, but he was Perimeter's guest, not a UW student.");
nope(p, ['bill gates', 'gates'], "Visited three times and got a tree outside DC. Still a Harvard dropout, though.");
nope(p, ['tobi lutke', 'lutke', 'tobias lutke'], "Shopify's founder skipped university entirely. Hires plenty of us, though.");

// ── lore-founders
p = P(D, 'lore-founders');
ed(p, 'Miovision', { f: "Its cameras count cars and pedestrians at intersections; founded by UW grads in Kitchener." });
ed(p, 'Granite Systems', { f: "David Cheriton's startup with Andy Bechtolsheim; Cisco bought it in 1996. Both later backed Google early." });
ed(p, 'Faire', { f: "Wholesale marketplace co-founded by Waterloo alum Marcelo Cortes — hence its big Kitchener office." });
ed(p, 'Kik', { add: ['kik app'] });
ed(p, 'Ethereum', { add: ['ether'] });
add(p, { a: 'Mappedin', t: 4, alt: ['mapped in', 'mappedin maps'], f: "Indoor-mapping company started by UW students; it maps malls, airports and campuses from Waterloo." });
add(p, { a: 'Bridgit', t: 5, alt: ['bridgit bench', 'bridget'], f: "Construction-workforce software founded by UW grads Mallorie Brodie and Lauren Lake out of Velocity." });

// ── lore-profs
p = P(D, 'lore-profs');
ed(p, 'Dave Tompkins', { f: "Ran r/uwaterloo AMAs and keeps a profQUOTES archive; he once called Waterloo a 'reddit school'." });
ed(p, 'Larry Smith', { t: 2 });
ed(p, 'Brad Lushman', { f: "The CS 246 name: object-oriented C++ that ends in a group-project game like Chess or Watopoly." });
for (const n of ['Carmen Bruni', 'Troy Vasiga', 'Lesley Istead', 'Gregor Richards', 'Anton Mosunov', 'Diana Skrzydlo']) rm(p, n);
ed(p, 'Alfred Menezes', { f: "Co-wrote the 'Handbook of Applied Cryptography' and co-designed the MQV key-agreement protocol." });
ed(p, 'Douglas Stebila', { f: "Post-quantum cryptographer who co-founded the Open Quantum Safe project; a CS Class of 2024 favourite." });
ed(p, 'Therese Biedl', { f: "Graph-drawing researcher — how to lay out networks so they're readable — and a CS Class of 2024 favourite." });
ed(p, 'Jeff Avery', { f: "Teaches user interfaces and app development, and made the CS Class of 2024's favourite-prof list." });
ed(p, 'Eric Blais', { f: "Theory prof who studies property testing — checking huge objects by peeking at a few bits. A CS '24 favourite." });
ed(p, 'Ric Holt', { f: "Co-created Turing at U of T — many Ontario teens' first language — and later taught CS at UW." });
ed(p, 'Gordon Cormack', { f: "Co-invented Dynamic Markov Compression and pioneered spam filtering; a CS Class of 2024 favourite." });
add(p, { a: 'David Jao', t: 4, alt: ['jao', 'djao', 'dave jao'], f: "Math prof who co-invented the SIDH post-quantum key exchange; the old subreddit wiki called him a campus celebrity." });

// ── lore-courses
p = P(D, 'lore-courses');
prompt(p, 'Name a UW course people warn you about.', null);
ed(p, 'CS 452', { f: "Build a real-time OS that drives Märklin model trains in the MC trains lab. The wiki calls it 'birdiest', sarcastically." });
ed(p, 'ECE 240', { f: "Taught from Sedra/Smith, co-written by a future Waterloo engineering dean; E7 has a bookcase honouring it." });
ed(p, 'ECE 106', { f: "First-year ECE electricity and magnetism — physics, but now it's your major's problem." });
ed(p, 'ECE 150', { t: 4 });
ed(p, 'AFM 101', { t: 4 });
ed(p, 'CS 251', { t: 4 });
add(p, { a: "AFM 131 (Mike's Bikes)", t: 5, alt: ['afm 131', 'mikes bikes', 'mike s bikes', 'mikes bike'], f: "The Mike's Bikes business simulation, voted 'least useful AFM course' by the old subreddit wiki." });

// ── lore-programs
p = P(D, 'lore-programs');
prompt(p, 'Name a UW program by its nickname or acronym.', null);
ed(p, 'Software Engineering', { f: "The rare program run jointly by two faculties: SE students belong to both Engineering and Math." });
ed(p, 'Electrical & Computer', { f: "Mike Lazaridis enrolled in UW electrical engineering in 1979 — then left early to found RIM." });
ed(p, 'Geomatics', { t: 3, f: "Maps the world with GIS, GPS and satellite imagery, from the Faculty of Environment." });
ed(p, 'Environment, Resources', { f: "Formerly Environment and Resource Studies — the 'ERS' code survived the rename." });
ed(p, 'Architectural Eng', { f: "Engineering for buildings — structure, envelope, light and air — under Waterloo Engineering's roof." });
ed(p, 'Biostatistics', { t: 4 });
ed(p, 'Bioinformatics', { t: 4 });
add(p, { a: 'Geography & Aviation', t: 5, alt: ['aviation', 'geography and aviation', 'geog aviation', 'pilot program', 'flight program'], f: "A UW degree that comes with flight training: students work toward a commercial pilot licence." });
nope(p, ['physics', 'chemistry', 'english', 'history', 'philosophy', 'sociology', 'political science', 'poli sci', 'geography', 'planning', 'fine arts', 'anthropology', 'french', 'earth sciences', 'honours math', 'biochemistry', 'biochem', 'chemistry major'], "Real program, plain name. Try one with a nickname or acronym: Tron, SYDE, KI…");

// ── lore-bird-courses
p = P(D, 'lore-bird-courses');
prompt(p, 'Name a UW bird course.', null);
ed(p, 'ECON 101', { f: "Intro Microeconomics: an easy-elective-list regular that half your friends need for their degree anyway." });
ed(p, 'ENGL 108P', { t: 4 });
ed(p, 'CLAS 104', { add: ['clas', 'classics 104', 'classical myth', 'myth course'] });

// ── lore-cemc
p = P(D, 'lore-cemc');
prompt(p, 'Name a Waterloo math or coding contest you wrote as a kid.', null);
ed(p, 'Euclid', { f: "Grade 12's April contest — the one Waterloo Math and CS applicants hear about all winter." });

// ── lore-reddit
p = P(D, 'lore-reddit');
ed(p, 'Pre-exam crying thread', { a: 'Pre-exam thread', f: "Each exam season the sub opens a communal pre-exam thread, with prayers to the curve gods included." , add: ['pre exam thread'] });
ed(p, 'Marks / grades post', { f: "When Quest posts marks, the whole sub refreshes together — then the screenshots start." });
ed(p, 'Sublet / housing post', { f: "Sublet season peaks at every term switch: four months on campus, four months away, one lease." });
ed(p, 'Job-offer flex', { f: "'Got Cali!' posts land hardest in February, read from under a Waterloo snowbank." });
ed(p, '"To everyone in my 8:30…"', { t: 4, f: "2024's open-letter format: 'To everyone in my 8:30 today, I was NOT…' Fill in the blank." });
ed(p, 'E7 piano drama', { f: "Nov 2024: someone bike-locked the E7 lobby piano. The official statement: 'Piano is unharmed.' Phew." });
ed(p, '"To the guy who…" post', { a: '"To the person who…" post', f: "Thank-you notes to strangers: the one who lent a calculator mid-exam, the one who held the door." , add: ['to the person who', 'thank you to the stranger'] });
ed(p, 'Goose sighting', { add: ['goose sightings', 'geese pics', 'goose pics'] });
ed(p, 'Meme / shitpost', { add: ['shitposting', 'memes post', 'humour', 'humor'] });

// ── lore-memes
p = P(D, 'lore-memes');
rm(p, 'The geese are out to get you');
nope(p, ['geese', 'goose', 'goose attacks', 'goose attack', 'cobra chicken', 'cobra chickens', 'angry geese', 'killer geese'], "The geese aren't a joke; they're management. Their meme has a 'Mr.' in it.");
ed(p, 'SE isn', { a: 'SE: Engineering or Math?', f: "SE belongs to both Engineering and Math, so mathNEWS calls its students 'hybrid creatures'.", add: ['se eng or math', 'se is math', 'se vs eng'] });
ed(p, 'ECE is suffering', { a: 'ECE is the hardest', f: "The old subreddit wiki: ECE is 'often considered the hardest engineering program'." , add: ['ece hardest', 'ece is hardest'] });
ed(p, 'The student ID meme', { f: "A smiling 1A ID photo beside a tired 2A one. It went viral in 2023, and again in 2025 with 218k likes." });
ed(p, 'Beijing Paninos', { add: ['mr paninos beijing', 'mr paninos beijing house', 'panino', 'paninos challenge'] });

// ── lore-rivals
p = P(D, 'lore-rivals');
ed(p, 'Toronto Metropolitan', { f: "Ryerson until 2022 — downtown Toronto's tech-and-engineering school, and a GTA applicant's other option." });
ed(p, 'Conestoga', { f: "The local college: Conestoga and UW students share the ION, the GRT and the K-W rental market." });

// ── lore-coop-dream
p = P(D, 'lore-coop-dream');
const F2 = {
  'Google': "Google's Waterloo office began in 2005, when it bought local mobile-browser startup Reqwireless.",
  'Shopify': "Ottawa-born; in 2020 it went 'digital by default', so its co-ops can work from almost anywhere.",
  'OpenAI': "The San Francisco lab that launched ChatGPT in November 2022.",
  'NVIDIA': "Its name riffs on 'invidia', Latin for envy. GPU makers have a sense of humour.",
  'Jump Trading': "Chicago trading firm founded in 1999 by two former floor traders.",
  'Optiver': "Market maker founded in Amsterdam in 1986, with a big trading floor in Chicago.",
  'IMC Trading': "Amsterdam-born market maker, founded in 1989, with a large Chicago office.",
  'Snowflake': "Cloud data warehouse whose 2020 IPO was the biggest software IPO ever at the time.",
  'Uber': "Co-founder Garrett Camp grew up in Calgary and studied at the University of Calgary.",
  'Airbnb': "Began in 2007 as air mattresses on a San Francisco apartment floor.",
  'Robinhood': "Trading app founded by Baiju Bhatt and Vlad Tenev, who met at Stanford.",
  'Wealthsimple': "Toronto investing app founded by Michael Katchen in 2014.",
  'D. E. Shaw': "Jeff Bezos worked here before leaving to start Amazon in 1994.",
  'Tower Research': "Founder Mark Gorton also created LimeWire, the 2000s file-sharing app.",
  'Citadel': "Ken Griffin started trading from his Harvard dorm room; Citadel followed in 1990.",
  'Netflix': "Famous for its 'freedom and responsibility' culture memo and top-of-market pay.",
  'Hudson River Trading': "New York algorithmic trading firm whose name is shortened, by everyone, to HRT.",
  'Amazon': "Born as an online bookstore in 1994; the internship that comes with a rainy Seattle summer.",
};
for (const [k, f] of Object.entries(F2)) ed(p, k, { f });
add(p, { a: 'Palantir', t: 3, alt: ['palantir technologies'], f: "Named for the seeing-stones in The Lord of the Rings." });
add(p, { a: 'AMD', t: 4, alt: ['advanced micro devices', 'ati'], f: "Its big Markham campus was ATI, the Canadian graphics-chip maker AMD bought in 2006." });
add(p, { a: 'Bloomberg', t: 4, alt: ['bloomberg lp', 'bloomberg terminal'], f: "Michael Bloomberg founded it in 1981 with his payout from Salomon Brothers." });
add(p, { a: 'Notion', t: 4, alt: ['notion labs'], f: "Its founders rebuilt the whole app from scratch in Kyoto in 2015." });
add(p, { a: 'Coinbase', t: 4, alt: ['coin base'], f: "Founded in 2012 by Brian Armstrong, a former Airbnb engineer." });

save(F, D);
console.log(JSON.stringify(stats));
// second pass: overlap trims
{
  const D2 = load(F);
  ed(P(D2, 'lore-founders'), 'Bridgit', { rm: ['bridget'] });
  ed(P(D2, 'lore-coop-dream'), 'OpenAI', { rm: ['chatgpt'] });
  const q = P(D2, 'lore-courses');
  rm(q, 'PD courses');
  nope(q, ['pd', 'pd 1', 'pd 20', 'pd 19', 'professional development', 'watpd'], "PD isn't hard, just eternal. People warn you about scarier things.");
  save(F, D2);
}
{
  const D3 = load(F);
  ed(P(D3, 'lore-memes'), 'Pray to the curve gods', { f: "Always paired with 'thank Mr Goose' in the pre-exam threads." });
  save(F, D3);
}
{
  const D4 = load(F);
  prompt(P(D4, 'lore-alumni'), 'Name a famous person who went to UW.', null);
  prompt(P(D4, 'lore-founders'), 'Name a company founded by UW students or alumni.', null);
  save(F, D4);
}
