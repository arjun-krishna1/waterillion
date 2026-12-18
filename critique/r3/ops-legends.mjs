import { upd, fact, add, rm, nope, nopeEdit, nopeRm, prompt, P, A } from './lib.mjs';
// ---------- lore-mascots: residence mascots (critic: "REV moustache" rejected though the prompt says "official or not")
add('lore-mascots', { a: 'V1 Groundhog', t: 3, alt: ['groundhog', 'the groundhog', 'v1 groundhog', 'village 1 groundhog', 'v1 mascot'], f: 'Village 1’s mascot. Groundhogs really do live on campus, so it’s method acting.' }, 'residence mascot');
add('lore-mascots', { a: 'REV Moustache', t: 3, alt: ['moustache', 'mustache', 'rev mustache', 'the moustache', 'rev mascot', 'ron eydt moustache'], f: 'REV’s mascot is a moustache. The res once nicknamed Habitat ’69 has always done its own thing.' }, 'residence mascot');
add('lore-mascots', { a: 'UWP Unicorn', t: 4, alt: ['unicorn', 'the unicorn', 'uwp unicorn', 'cmh unicorn', 'uw place unicorn', 'uwp mascot'], f: 'UW Place’s mascot, which it shares with Claudette Millar Hall. Two residences, one horn.' }, 'residence mascot');
add('lore-mascots', { a: 'MKV Crown', t: 4, alt: ['crown', 'the crown', 'mkv crown', 'mkv mascot', 'mackenzie king crown'], f: 'A crown for the village named after Canada’s longest-serving prime minister.' }, 'residence mascot');
upd('lore-mascots', 'King Warrior', { alt: ['king warrior guy', 'warrior guy', 'warrior mascot'] });
upd('lore-mascots', 'The Big Banana', { alt: ['big banana fan', 'the big banana fan', 'banana suit'] });
nopeEdit('lore-mascots', 'skule cannon', { say: "U of T's cannon. In 1982 it was photographed sitting on top of our stolen Tool." });
// ---------- lore-pranks
nopeEdit('lore-pranks', 'skule cannon', { say: "Wrong school's cannon. Our side of that story is the 1982 Tool heist." });
// ---------- lore-eng-traditions
fact('lore-eng-traditions', 'The Chall-ENG-e', "Engineering's inter-department sports competition: discipline pride, now with a scoreboard.", 'critic: dull tautology');
add('lore-eng-traditions', { a: 'Pin Day', t: 5, alt: ['engineering pin day', 'eng pin day', 'pins'], f: 'Engineering Pin Day only began in 2023. Every tradition has a first year.' }, 'new deep cut (traditions.md #27)');
fact('lore-eng-traditions', 'Junior (the mini-TOOL)', "EngSoc Council's stand-in wrench. Even a mascot needs a body double.", 'dup with lore-mascots');
fact('lore-eng-traditions', 'Bus Push', "It's been pulled with ropes for decades. Nobody ever updated the name.", 'dup 1977 line (kept in lore-pranks)');
nopeEdit('lore-eng-traditions', 'calculator', { say: "Right idea, wrong faculty: the Pink Tie calculator is Math's thing." });
// ---------- lore-math-traditions: accept the Pink Tie calculator (critic)
add('lore-math-traditions', { a: 'Pink Tie calculators', t: 3, alt: ['pink tie calculator', 'pink tie sticker', 'calculator sticker', 'approved calculator', 'calculator', 'calculators', 'pink tie on calculator', 'math calculator'], f: 'Math exams allow only calculators bearing the Pink Tie. Fashion and policy, united.' }, 'critic: the Pink Tie calculator is the meme — accept it');
fact('lore-math-traditions', 'Math C&D', "MathSoc's coffee shop on MC's third floor, with a balcony and very loyal regulars.", 'dup with campus-mc');
fact('lore-math-traditions', 'Comfy Lounge', "MathSoc's MC lounge, where a couch becomes a reserved seat if you never get up.", 'dup Maclean\'s nap line');
fact('lore-math-traditions', 'mathNEWS production night', 'Every other week, writers gather to lay out the issue. The deadline is the party.', 'dup free-pizza line (kept in food-cheap-hacks)');
// ---------- lore-myths: accept the myths everyone types, debunk in the fact
nopeRm('lore-myths', 'riot proof', 'replaced by an accepted answer');
nopeRm('lore-myths', 'v1 prison', 'replaced by an accepted answer');
add('lore-myths', { a: 'Riot-proof MC', t: 1, alt: ['riot proof', 'riot proof mc', 'riot proof building', 'riot proof buildings', 'mc is riot proof', 'riot proof campus', 'mc riot proof', 'riot proof design', 'designed to stop riots', 'mc was designed to be riot proof'], f: 'Told about brutalist campuses across North America. Snopes files it under urban legend.' }, 'critic: most-typed UW myth was being noped');
add('lore-myths', { a: 'V1’s prison architect', t: 2, alt: ['v1 prison', 'prison architect', 'v1 was a prison', 'designed by a prison architect', 'v1 designed by prison architect', 'v1 prison architect', 'v1 looks like a prison', 'prison', 'v1 is a prison'], f: 'It started as a Beaverton satire. Imprint’s 2026 myth-buster stood up for V1.' }, 'critic: accept and debunk');
// ---------- lore-firsts
upd('lore-firsts', 'Hack the North', { t: 2, why: 'T1 here vs T3 elsewhere; T2' });
fact('lore-firsts', 'Turnkey Desk, open 24/7', 'A help desk that has almost never closed since 1968. Students ask it everything, at every hour.', 'dup with campus-slc');
fact('lore-firsts', 'Computerizing the OED', 'In 1984 Oxford picked UW to put the entire Oxford English Dictionary on computer.', 'dup with campus-dp');
// ---------- lore-wat
fact('lore-wat', 'Watcom', 'UW’s first software spinoff (1981), grown out of the WATFOR compiler crew.', 'dup Doom line (kept in lore-founders)');
fact('lore-wat', 'WATisRain', 'Proof the WAT naming habit survived into the app era: a student map built to keep you indoors.', 'dup with life-websites');
// ---------- lore-inventions (facts that duplicated lore-founders / lore-alumni)
fact('lore-inventions', 'BlackBerry', "The keyboard phone so habit-forming that 'crackberry' was a 2006 word of the year.", 'dup enrolment line (kept in lore-alumni)');
fact('lore-inventions', 'Kik', 'A messenger that let teens chat without handing out a phone number.', 'dup with lore-founders');
fact('lore-inventions', 'QNX', 'QNX once squeezed an operating system, a GUI and a web browser onto one floppy disk.', 'dup with lore-founders');
fact('lore-inventions', 'Maple', 'A computer algebra system named, fittingly, after a very Canadian tree.', 'dup with lore-founders/life-languages');
fact('lore-inventions', 'Apache Spark', "A big-data engine from Berkeley's AMPLab, created by a UW CS alum.", 'dup with lore-founders/lore-alumni');
fact('lore-inventions', 'Myo armband', 'It read your forearm muscles so you could control a computer with a gesture.', 'dup with lore-founders');
fact('lore-inventions', 'Prodigy math game', 'The fantasy math game that got a generation of kids doing arithmetic voluntarily.', 'dup with lore-founders');
fact('lore-inventions', 'Focals smart glasses', 'Smart glasses that projected messages into one lens, prescriptions included.', 'dup with lore-founders');
fact('lore-inventions', 'Sedra/Smith textbook', "In print since the early 1980s and still ECE's circuits bible.", 'dup with lore-namesakes/lore-profs');
fact('lore-inventions', 'Pebble smartwatch', 'Raised $10.3M on Kickstarter in 2012, a record for the site at the time.', 'dup "started as a SYDE student" line');
rm('lore-inventions', 'Computerized OED', 'the same story is a lore-firsts answer and the lore-founders OpenText fact');
nope('lore-inventions', ['oed', 'oxford english dictionary', 'computerized oed', 'the oed'], 'Computerizing the OED is a UW first, not an invention. Its spinoff OpenText is a company.');
// ---------- lore-namesakes: merged with campus-named-after (critic: near-duplicate prompts)
prompt('lore-namesakes', { prompt: 'Name someone a UW building, road or college is named for.' });
upd('lore-namesakes', 'Mike & Ophelia Lazaridis', { alt: ['mike & ophelia', 'mike and ophelia', 'quantum-nano centre', 'quantum nano center'], why: 'critic: "Mike & Ophelia" rejected' });
upd('lore-namesakes', 'Ron Eydt', { alt: ['ronedyt', 'ron eydt village'], f: 'Warden of residences from 1964 to 1996: 32 years of fire drills.', why: 'dup Habitat ’69 line' });
upd('lore-namesakes', 'Bill Tatham', { f: 'A UW alum and software founder. His name now greets every nervous co-op interviewee.', why: 'dup $1.76B line (kept in lore-founders)' });
upd('lore-namesakes', 'Adel Sedra', { f: "He was U of T's provost before he became Waterloo's engineering dean. We won that trade.", why: 'dup Sedra/Smith line' });
upd('lore-namesakes', 'Douglas Wright', { alt: ['douglas wright engineering', 'doug wright building'] });
upd('lore-namesakes', 'Burt Matthews', { alt: ['bc matthews hall', 'b c matthews hall'] });
upd('lore-namesakes', 'Mackenzie King', { alt: ['mackenzie king village'] });
upd('lore-namesakes', 'Pearl Sullivan', { alt: ['pearl sullivan engineering', 'pearl sullivan engineering building', 'pse building'] });
upd('lore-namesakes', 'Lyle Hallman', { alt: ['lyle s hallman institute', 'hallman institute'] });
upd('lore-namesakes', 'Rod Coutts', { alt: ['coutts lecture hall', 'jr coutts engineering lecture hall'] });
add('lore-namesakes', { a: 'W. T. Tutte', t: 4, alt: ['tutte', 'bill tutte', 'william tutte', 'william tutte way', 'tutte way', 'wt tutte'], f: 'William Tutte Way honours the Bletchley Park codebreaker who cracked Germany’s Lorenz cipher.' }, 'merged from campus-named-after');
add('lore-namesakes', { a: 'Wes Graham', t: 4, alt: ['wes graham way', 'j wesley graham', 'wesley graham', 'graham'], f: 'Wes Graham Way honours the father of computing at Waterloo, whose team built WATFOR.' }, 'merged from campus-named-after');
add('lore-namesakes', { a: 'Frank Tompa', t: 5, alt: ['frank tompa drive', 'tompa', 'tompa drive'], f: 'Frank Tompa Drive is named for the CS prof who helped put the OED on computer.' }, 'merged from campus-named-after');
add('lore-namesakes', { a: 'Peter Russell', t: 4, alt: ['peter russell rock garden', 'rock garden', 'russell'], f: 'His name is on the 80-plus boulders gathered between MC and QNC since 1982.' }, 'merged from campus-named-after');
add('lore-namesakes', { a: 'Robert Dorney', t: 5, alt: ['dorney', 'dorney ecology garden', 'dorney garden', 'bob dorney'], f: 'The planning prof behind the 1988 Dorney Ecology Garden, planted with native plant communities.' }, 'merged from campus-named-after');
add('lore-namesakes', { a: 'St. Paul', t: 5, alt: ['st pauls', 'st paul', 'saint paul', 'st pauls college', 'st. paul\'s', 'paul'], f: 'United College was St. Paul’s for 60 years, until its 2022 rename.' }, 'merged from campus-named-after; critic: "St Paul\'s" rejected');
nope('lore-namesakes', ['jim balsillie', 'balsillie', 'balsillie school'], "His school of international affairs is at CIGI in Uptown. No UW building, though.", 'critic suggestion');
nope('lore-namesakes', ['ring road', 'columbia', 'columbia icefield', 'federation hall', 'fed hall'], 'Named for a shape, a street or a student union. No person attached, sadly.', 'from campus-named-after');
// ---------- lore-orientation
fact('lore-orientation', 'A Bird Dance world record', 'Ask your parents what the Bird Dance is. Then picture 1,334 frosh doing it on the Village green in 1985.', 'dup with lore-firsts');
fact('lore-orientation', 'Campus tour', 'Leaders show you the shortcut through the tunnels. You will forget it by Thursday.', 'dup 642 m line');
fact('lore-orientation', 'The Big Banana', 'Environment’s mascot, still working Orientation Week even after the faculty voted in a bee.', 'dup with lore-mascots');
nopeRm('lore-inventions', 'telephone', 'nope cap (8)');
upd('lore-namesakes', 'St. Paul', { t: 4, why: 'tier-5 cap' });
