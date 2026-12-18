import { upd, fact, add, rm, nope, nopeEdit, nopeRm, prompt, P, A } from './lib.mjs';
// ---------- life-geese
upd('life-geese', 'Visit Laurier', { t: 2, why: '"laurier" is a cheap reflex: T5 → T2 (critic #3)' });
fact('life-geese', 'Stare you down', "Goose Watch's official advice: keep eye contact, chest toward the goose, and back away slowly.", 'dup with lore-reddit');
fact('life-geese', 'Become memes', 'Mr. Goose, upgeese, cobra chickens: one bird, a whole subreddit dialect.', 'dup Maclean\'s mascot line (kept in lore-mascots)');
upd('life-geese', 'Chase people', { alt: ['attack students', 'attack people', 'chase students'] });
// ---------- life-complaints
upd('life-complaints', 'LEARN', { rmAlt: ['piazza'], why: 'alias "piazza" fuzzy-matched "pizza" for T4' });
upd('life-complaints', 'Freezing PAC exams', { t: 3, f: 'Hundreds of desks in a gym built for basketball. The draft is free.', why: '"pac" reflex T4 → T3; dup Registrar line' });
upd('life-complaints', '59.5%', { t: 4, why: 'lore-memes has it T3; T4 here' });
fact('life-complaints', 'Group projects', 'Four people, one Google Doc, and one teammate who joins the call at 11:58 p.m.', 'dup CS 246 line');
fact('life-complaints', 'Buses and the ION', 'The U-Pass is in your fees. The bus being on time is not.', 'dup "Complain about the 19"');
fact('life-complaints', 'No study space', 'Finals week: DC at 10 a.m. looks like a sold-out concert with laptops.', 'dup outlet line');
fact('life-complaints', 'Concrete buildings', "Brutalism is named for béton brut, raw concrete — not for how it feels in February.", 'Beaverton/V1 line moved to lore-myths');
fact('life-complaints', 'The university slogan', "The old slogan 'Ideas Start Here' inspired more subreddit parodies than it did ideas. Allegedly.", 'dup with lore-memes');
nopeEdit('life-complaints', 'gender ratio', { say: "Not a stat we score. Try something everyone can grumble about, like the wind on Ring Road.", alt: ['the gender ratio', 'no girls', 'no women'] });
// ---------- life-late-to-class
fact('life-late-to-class', 'Bike trouble', 'Bike racks by MC fill up by 9. A dropped chain takes care of the rest.', 'dup Laurel Trail shovelling (kept in city-fun-things)');
fact('life-late-to-class', 'Took the tunnels', 'The tunnel route is warm and dry, and it always comes out at the wrong door.', 'dup WATisRain line');
upd('life-late-to-class', 'Still on co-op time', { a: 'Co-op jet lag', alt: ['still on co-op time', 'jet lag', 'jetlag', 'time zone', 'cali time'], why: '#16 typeable name' });
// ---------- life-exam-season
upd('life-exam-season', 'Eat Lazeez', { t: 2, why: 'cheap reflex T4 → T2 (critic #3); keeps the mathNEWS pro tip, the one place it is the joke' });
upd('life-exam-season', 'Pull an SLC all-nighter', { t: 3, f: 'The SLC never closes, which during finals is less a feature than a dare.', why: '"slc" reflex T4 → T3; dup Maclean\'s worst-study-spot line' });
upd('life-exam-season', 'Write exams in the PAC', { t: 3, f: 'Find your row on Odyssey, then try not to hear 400 calculators click at once.', why: '"pac" reflex T4 → T3; dup Registrar line' });
fact('life-exam-season', 'Rub Porcellino’s snout', 'A snout rub before the final: free, fast and statistically unproven.', 'dup boar description (kept in campus-art)');
fact('life-exam-season', 'Nap', 'The 20-minute power nap: officially a study technique, unofficially two hours.', 'dup Comfy/Maclean\'s line (kept in campus-mc)');
fact('life-exam-season', 'Buy a calculator', 'One week before finals, everyone discovers whether their calculator is exam-approved.', 'Pink Tie rule now lives in lore-math-traditions');
upd('life-exam-season', 'Pray to the curve gods', { t: 3, why: 'T3 in lore-memes; consistent tier' });
upd('life-exam-season', 'Live on junk food', { alt: ['pizza', 'order pizza', 'eat pizza'], why: '"pizza" was fuzzy-matching Piazza' });
fact('life-exam-season', 'Wear something lucky', "The W Store sells 'Mr Goose lucky socks.' Whether they work is between you and the goose.");
// ---------- life-coop-process
upd('life-coop-process', 'Rankings', { alt: ['ranked', 'rank one', 'rank 1', 'employer ranking', 'employer rankings', 'ranking'], why: 'critic: rejected' });
upd('life-coop-process', 'Work-term report', { alt: ['wtr', 'wtrs', 'work term reports'], why: 'critic: "wtr" rejected' });
upd('life-coop-process', 'CECA', { alt: ['cecca', 'ceca office', 'co-op office', 'coop office'], f: 'The co-op office’s old name: Co-operative Education & Career Action. It has had a few since.', why: 'critic: "cecca" rejected; dup mathNEWS line (kept in lore-memes)' });
upd('life-coop-process', 'Tatham Centre', { t: 3, f: 'Co-op’s home base, where in-person interviews happen in rows of small, nervous rooms.', why: 'tier contradiction (T2 in buildings); dup $1.76B line' });
fact('life-coop-process', 'Cover letter', 'One page, tailored, and rewritten for the 40th posting at midnight.', 'dup GIVE JOB line (kept in lore-memes)');
// ---------- life-first-year-mistakes
add('life-first-year-mistakes', { a: 'The freshman 15', t: 2, alt: ['freshman 15', 'frosh 15', 'freshman fifteen', 'gaining weight', 'weight gain', 'gaining the freshman 15', 'eating too much'], f: 'Mostly a myth: studies find first-years gain a few pounds on average, not fifteen.' }, 'critic: T1-level answer rejected');
upd('life-first-year-mistakes', 'Procrastinating', { alt: ['leaving everything last minute', 'leaving it last minute', 'last minute everything', 'cramming'] });
nopeEdit('life-first-year-mistakes', 'partying', { alt: ['partying too much', 'too much partying', 'going out too much'] });
nope('life-first-year-mistakes', ['crying in dc', 'crying', 'crying in the library', 'crying in mc'], 'Happens to the best of us, and DC keeps secrets. Not a mistake, though.', 'critic: kind nope');
fact('life-first-year-mistakes', 'Bringing the wrong calculator', 'The fancy graphing calculator stays home: Math exams want the plain, approved model.', 'dup Pink Tie line');
fact('life-first-year-mistakes', 'Not using the tunnels', 'First-years discover the indoor routes in March, right as the snow melts.', 'dup 642 m line');
fact('life-first-year-mistakes', 'Not checking UW Flow', 'Thousands of student course reviews, free to read, and somehow skipped every September.', 'dup Liked/Easy/Useful line');
// ---------- life-thank-mr-goose
upd('life-thank-mr-goose', 'A full night’s sleep', { t: 2, why: '"sleep" reflex T4 → T2 (critic #3)' });
fact('life-thank-mr-goose', 'Good marks', 'Marks day: half the subreddit thanks Mr. Goose, the other half pleads with him.', 'dup 286-upvote line (kept in lore-reddit)');
fact('life-thank-mr-goose', 'The curve', 'A class average of 52 becomes a 68 overnight. Mr. Goose works in mysterious ways.', 'dup with lore-memes');
fact('life-thank-mr-goose', 'The Bomber coming back', 'Closed in 2019, mourned for years, back as The Bomber in 2025. Some prayers take six years.', 'dup with campus-rip');
fact('life-thank-mr-goose', 'Nice weather', 'Shorts at 8 °C: the traditional Waterloo response to a sunny day.', 'dup "first warm day" line');
upd('life-thank-mr-goose', 'A goose plushie interview', { a: 'Goose plushie', alt: ['goose plushie interview', 'plushie', 'goose plush'], why: '#16 typeable name' });
// ---------- life-interview-fails
upd('life-interview-fails', 'Bad interview spot', { a: 'Noisy interview spot', t: 3, f: 'An SLC couch at noon is a bold choice of interview room. Tatham has actual ones.', why: '#16 typeable; "dc"/"slc" reflex T4 → T3' });
upd('life-interview-fails', 'Thanking Mr. Goose too early', { t: 2, why: '"thank mr goose" reflex T5 → T2 (critic #3)' });
upd('life-interview-fails', 'The GIVE JOB approach', { a: 'GIVE JOB', f: "As an interview strategy, saying 'give job' on repeat remains untested.", why: '#16 typeable; dup 2021 letter line' });
// ---------- life-course-selection
upd('life-course-selection', 'Cross-listed confusion', { a: 'Cross-listed courses', alt: ['cross listed confusion', 'cross listing'], why: '#16 typeable name' });
upd('life-course-selection', 'You’re in Engineering', { t: 3, why: '"engineering" reflex T4 → T3' });
// ---------- life-coop-miss-campus
upd('life-coop-miss-campus', 'Residence', { t: 3, why: '"v1"/"rev" reflex T4 → T3' });
upd('life-coop-miss-campus', 'Pi Day pies', { t: 4, f: 'Free pie in MC every Pi Day. No office has ever matched it.', why: '"pi day" reflex T5 → T4; dup MathSoc events line' });
upd('life-coop-miss-campus', 'mathNEWS', { t: 4, why: '"mathnews" reflex T5 → T4' });
fact('life-coop-miss-campus', 'Bubble tea', 'A taro milk tea from the Plaza costs less than a Seattle latte and is twice as chewy.', 'dup Sweet Dreams founding line');
fact('life-coop-miss-campus', 'C&D', 'A samosa, a coffee and a society volunteer who knows your order. No office cafeteria compares.', 'dup C&D specials line');
fact('life-coop-miss-campus', 'The library', "DP's 10th-floor view of campus. Your cubicle faces a parking lot.", 'dup silent-floors line');
fact('life-coop-miss-campus', 'The Comfy Lounge', "MC's couches never asked you to badge in at 9.", 'dup Maclean\'s nap line');
fact('life-coop-miss-campus', 'Uptown', 'Cafés, the Princess and a 10-minute ION ride. Your co-op commute is 45 minutes each way.', 'dup Princess/Casablanca line');
fact('life-coop-miss-campus', 'The Arts Quad', 'Frisbee and ping pong on the Quad in April. The office ping-pong table is not the same.', 'dup "first warm day" line');
fact('life-coop-miss-campus', 'Warriors games', "The Warriors Band never holds auditions. Its motto: 'Loud is good, fast is better.'", 'dup King Warrior 2001 line');
// ---------- life-websites
fact('life-websites', 'ChatGPT', 'Launched in late November 2022, just in time for that term’s finals.', 'dup "3 a.m. study" line');
fact('life-websites', 'Odyssey', "UW's exam-seating site. The name suits a walk to the far end of the PAC.", 'dup with exam-season');
fact('life-websites', 'Waddleloo', 'A first-year’s AI goose map that racked up about 200,000 views in its first 10 days.', 'dup with life-geese');
fact('life-websites', 'r/uwaterloo', 'Goose sightings and chance-me posts since 2009. The busiest UW room has no building code.', 'dup "largest subreddit" line');
fact('life-websites', 'Möbius', 'Online math homework where one missing bracket costs you the mark.', 'dup Maple-born-at-UW line');
// ---------- life-languages
fact('life-languages', 'C', 'CS 136 swaps Racket for C, and pointers enter the chat.', 'dup mathNEWS line (kept in lore-courses)');
fact('life-languages', 'C++', 'CS 246 is where most UW CS students write their first serious C++.', 'dup final-project line');
fact('life-languages', 'Java', 'Write once, run anywhere — including in half the co-op postings you’ll ever read.', 'dup Joos line');
// ---------- life-coop-cities
fact('life-coop-cities', 'Mississauga', 'Corporate head offices along Hurontario, and a GO bus straight back to campus on Fridays.', 'dup GO 25 line');
fact('life-geese', 'Get a statue', "Wings spread outside the PAC since 2024. Imprint's photo caption once called it an eagle.", 'dup cost line (kept in campus-art)');
upd('life-exam-season', 'Deep-clean their room', { t: 4, why: 'rare-tier balance after re-tiering reflex answers down' });
fact('life-coop-miss-campus', 'Warriors games', "The Warriors Band never holds auditions. Its motto starts 'Loud is good,' and it means it.");
upd('life-interview-fails', 'Thanking Mr. Goose too early', { alt: ['thank mr goose', 'thanked mr goose', 'thanking mr goose', 'thank mr goose early', 'praise mr goose'] });
