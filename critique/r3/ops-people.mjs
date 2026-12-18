import { upd, fact, add, rm, nope, nopeEdit, nopeRm, prompt, P, A } from './lib.mjs';
// ---------- lore-alumni
nope('lore-alumni', ['jeff dean', 'dean'], 'Wrong UW: his PhD is from the University of Washington. Same initials, fewer geese.', 'critic suggestion');
fact('lore-alumni', 'Eric Migicovsky', 'Built his first smartwatch as a SYDE student and went on to break Kickstarter records.', 'dup numbers (kept in lore-firsts)');
fact('lore-alumni', 'Matei Zaharia', 'Started Apache Spark as a Berkeley PhD project; today it runs wherever big data lives.', 'dup with founders/inventions');
fact('lore-alumni', 'Bill Tatham', 'Built a CRM company, sold it to Siebel, and put his name on UW’s co-op building.', 'dup $1.76B line (kept in lore-founders)');
fact('lore-alumni', 'Rod Coutts', 'Teklogix founder and an early UW electrical engineering grad; RCH is his lecture hall.', 'dup phrase');
// ---------- lore-profs
upd('lore-profs', 'Donna Strickland', { t: 2, why: 'critic: T1 in 2018, less so now' });
fact('lore-profs', 'Dave Tompkins', 'A CS lecturer famous enough on campus to field questions from the whole subreddit.', 'dup "reddit school" line (kept in lore-memes)');
fact('lore-profs', 'Brad Lushman', 'The CS 246 name: C++, design patterns and the Rule of Three, repeated until it sticks.', 'dup final-project line');
fact('lore-profs', 'Adel Sedra', "Co-wrote 'Microelectronic Circuits' with K.C. Smith: Sedra/Smith to every ECE student.", 'dup E7 bookcase line (kept in lore-courses)');
fact('lore-profs', 'Avery Broderick', 'Astrophysicist on the Event Horizon Telescope team, the people who photographed a black hole.', 'dup with lore-firsts');
add('lore-profs', { a: 'Prabhakar Ragde', t: 2, alt: ['ragde', 'prabhakar', 'prof ragde'], f: 'A long-time UW CS professor whose name is on years of CS 135 and CS 145 course material.' }, 'critic: typed by real students');
add('lore-profs', { a: 'Nomair Naeem', t: 3, alt: ['naeem', 'nomair'], f: 'A familiar name to CS 241 students, the course that ends with a compiler for WLP4.' }, 'critic; verified on his teaching page');
add('lore-profs', { a: 'Jeff Zarnett', t: 3, alt: ['zarnett', 'jzarnett'], f: 'His ECE 459, Programming for Performance, publishes its lecture notes openly online.' }, 'critic');
add('lore-profs', { a: 'Ian Munro', t: 4, alt: ['munro', 'j ian munro'], f: 'A pioneer of succinct data structures, at UW since the early 1970s.' }, 'critic');
nope('lore-profs', ['alice gao', 'kevin lanctot', 'ondrej lhotak', 'lhotak', 'lanctot', 'gao'], "A real name from the timetable! We don't have a fact we can vouch for yet. No points, all respect.", 'critic named them; not verifiable from the lore bibles');
// ---------- lore-courses
fact('lore-courses', 'CS 444', "One of the old wiki's CS 'big 3', ending in a team-built compiler.", 'dup Joos line (kept in life-languages)');
// ---------- lore-programs
nopeEdit('lore-programs', 'physics', { rmAlt: ['planning'] });
add('lore-programs', { a: 'Planning (PLAN)', t: 3, alt: ['planning', 'urban planning', 'plan', 'school of planning'], f: "Environment's planning school. Its students have professional opinions about Waterloo's cranes." }, 'critic: real UW school was noped');
upd('lore-programs', 'Double Degree (DD)', { alt: ['math business', 'mathbus', 'math bus', 'math/business', 'math and business'], why: 'critic: rejected' });
upd('lore-programs', 'Software Engineering (SE)', { alt: ['softy', 'softie', 'softies', 'softys'], f: 'Known for tight cohorts: the same classmates, term after term, all the way to the iron ring.', why: 'critic: "softy" rejected; dup with lore-memes' });
fact('lore-programs', 'Computer Science (CS)', 'Officially the David R. Cheriton School of Computer Science, named for an alum and early Google investor.', 'dup mathNEWS line (kept in campus-mc)');
fact('lore-programs', 'Optometry (OD)', 'Graduates earn an OD: Doctor of Optometry. Bring your own eye-chart jokes.', 'dup with lore-firsts');
fact('lore-programs', 'Electrical & Computer Eng (ECE)', "ECE's first-years meet Sedra/Smith early. The textbook outlasts most of them.", 'dup Lazaridis line');
// ---------- lore-reddit
upd('lore-reddit', 'Laurier joke', { t: 2, why: 'cheap reflex; consistent with lore-memes' });
upd('lore-reddit', '"Thank Mr. Goose" thread', { t: 2, why: 'cheap reflex; T1 in lore-memes' });
fact('lore-reddit', 'PSA', 'PSAs cover everything from nesting geese to lost WatCards waiting at Turnkey.', 'dup DP silent-study line');
fact('lore-reddit', 'Residence question', 'Every spring, the same thread: V1 singles or REV socials? Nobody has ever changed their mind.', 'dup mathNEWS res line');
fact('lore-reddit', 'Meme / shitpost', "The sub's native tongue, best spoken in goose.", 'dup "largest subreddit" line');
fact('lore-reddit', 'Gru-mobile', 'Despicable Me on Ring Road: the Oct 2024 post everybody screenshotted.', 'dup with lore-pranks');
// ---------- lore-memes
fact('lore-memes', 'Thank Mr. Goose', "So canon that the W Store sells a 'Thank Mr Goose' pin.", 'socks line kept in life-exam-season');
upd('lore-memes', 'Beijing Paninos', { t: 3, why: 'critic: T4 here vs T3 for Mr. Panino\'s in food-plaza' });
upd('lore-memes', 'SE: Engineering or Math?', { alt: ['se vs cs', 'cs vs se', 'se vs math'], why: 'critic: "SE vs CS" rejected' });
nope('lore-memes', ['riot proof mc', 'riot proof', 'sinking library', 'v1 prison'], 'Great legend, but a myth, not a meme. This one wants a running joke.');
nope('lore-memes', ['cs kids dont shower', 'cs students dont shower', 'engineers dont shower', 'shower', 'no showers'], "We don't do hygiene audits here. Try a joke with a goose in it.", 'critic: kind nope');
nope('lore-memes', ['gender ratio', 'the gender ratio', 'no girls', 'no women'], 'Not a joke we score. The geese, for the record, are evenly split.', 'critic: kind nope');
// ---------- lore-rivals
fact('lore-rivals', 'University of Toronto', 'Bigger, older, downtown. In 1982 their engineers held our Tool for two months.', 'heist told once in full (lore-pranks); consistent');
fact('lore-rivals', 'MIT', "UW gets called the 'MIT of the North.' MIT has never called itself the Waterloo of the South.", 'dup Demaine line (kept in lore-alumni)');
fact('lore-rivals', 'University of Cambridge', 'Not to be confused with Cambridge, Ontario, 20 minutes down Highway 8.', 'dup architecture-school line');
// ---------- lore-founders
fact('lore-founders', 'Databricks', 'Data and AI company co-founded by Spark creator Matei Zaharia, a UW CS grad.');
rm('lore-founders', 'Netskope', 'unverified UW link (editor B flag)');
fact('lore-programs', 'Civil Eng (Civ)', 'Bridges, water and roads — and the people who design for snow loads while living under them.', 'concrete toboggan moved to life-winter');
nopeRm('lore-alumni', 'tobi lutke', 'nope cap (8); the same joke lives in lore-founders');
nopeEdit('lore-profs', 'alice gao', { say: 'A real name from the timetable! No fact we can vouch for yet, so no points.' });
