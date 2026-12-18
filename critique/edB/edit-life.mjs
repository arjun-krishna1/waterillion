import { load, save, P, ed, add, rm, nope, rmNope, edNope, prompt, stats } from './lib.mjs';
const F = 'data/packs/life.json';
const D = load('critique/edB/orig/life.json');
let p;
const GEESE = "The geese get their own question. Give them the day off and try another.";

// ── life-geese
p = P(D, 'life-geese');
ed(p, 'Nest', { f: "Nests are protected under federal migratory-bird law, so UW can't move them. You move instead." });
ed(p, 'Smack you in the head', { f: "A 2017 r/uwaterloo post: a goose 'collided with the back of my head.' No further questions." });
ed(p, 'Become memes', { t: 3 });
ed(p, 'Hiss', { add: ['hiss at everyone', 'hisssss'] });
ed(p, 'Poop everywhere', { add: ['poop on the sidewalk', 'leave droppings'] });

// ── life-complaints
p = P(D, 'life-complaints');
rm(p, 'Not enough sleep');
ed(p, 'Construction', { rm: ['the bridge', 'mc dc bridge'] });
ed(p, 'Housing and rent', { f: "Co-op means a new sublet every four months — and a new landlord, a new lease and a new deposit." });
ed(p, 'Exams and midterms', { add: ['evening exams', 'exam schedule'] });

// ── life-late-to-class
p = P(D, 'life-late-to-class');
rm(p, 'Geese in the way');
nope(p, ['geese', 'goose', 'goose in the way', 'goose attack', 'chased by a goose', 'goose blocking the path', 'nesting goose', 'geese attack', 'goose chased me'], GEESE);
rm(p, 'The Plaza lineup');
nope(p, ['plaza', 'lazeez', 'lazeez line', 'getting lazeez', 'plaza line'], "Lazeez is worth being late for. Still not an excuse we're accepting.");
ed(p, 'Snow and weather', { t: 1 });
ed(p, 'Room change', { t: 4 });

// ── life-exam-season
p = P(D, 'life-exam-season');
rm(p, 'Thank Mr. Goose');
add(p, { a: 'Pray to the curve gods', t: 5, alt: ['pray', 'praying', 'curve gods', 'pray to the curve', 'pray for a curve', 'hope for a curve'], f: "The r/uwaterloo exam-season liturgy, recited in every pre-exam thread. Results vary." });
nope(p, ['thank mr goose', 'mr goose', 'pray to mr goose', 'praise mr goose'], "Mr. Goose gets thanked after the marks come out. Bit early.");
rm(p, 'Check for the Pink Tie logo');
nope(p, ['pink tie', 'pink tie logo'], "The Pink Tie belongs on your calculator. Try 'check my calculator'.");
ed(p, 'Buy a calculator', { f: "Math exams allow only calculators with the Pink Tie sticker, so suddenly everyone checks theirs.", add: ['pink tie calculator', 'approved calculator', 'pink tie sticker', 'check calculator'] });
ed(p, 'Go home', { f: "Exam season ends in a mass exodus: GO buses, Flix and parents' cars lining up on Ring Road." });
ed(p, 'Write exams', { f: "Finals land wherever rows of desks fit: the PAC, CIF, or a lecture hall you never had a class in." });

// ── life-coop-process
p = P(D, 'life-coop-process');
prompt(p, p.prompt, null);
ed(p, 'Matched', { f: "Match results land on a set morning, and the whole subreddit hits refresh at once." });
ed(p, 'Not Interested', { f: "The polite WaterlooWorks way of saying: please don't match me there." });
ed(p, 'Full-Cycle Service', { t: 4 });
ed(p, 'Tatham Centre', { f: "Co-op's headquarters since 2003, named for alum Bill Tatham, who sold Janna Systems for $1.76 billion." });
ed(p, 'Interviews', { f: "Interview period squeezes dozens of interviews into a few weeks — right on top of midterms." });

// ── life-coop-cities
p = P(D, 'life-coop-cities');
prompt(p, p.prompt, null);
ed(p, 'Santa Monica', { t: 4 });
add(p, { a: 'Amsterdam', t: 5, alt: ['amsterdam netherlands', 'ams'], f: "Home base of Optiver and IMC, the trading firms that fly Waterloo co-ops to Chicago and back." });
add(p, { a: 'Brampton', t: 4, alt: ['brampton ontario'], f: "Loblaw, Canada's biggest grocer, runs its head office out of Brampton." });
add(p, { a: 'Hamilton', t: 4, alt: ['hamilton ontario', 'hamont', 'steeltown'], f: "Steeltown, home of McMaster. A co-op here means four months in rival territory." });
add(p, { a: 'Richmond Hill', t: 4, alt: ['richmond hill ontario', 'rhill'], f: "Fed Bus runs here along the 407, so even a Richmond Hill co-op gets a ride from campus." });
add(p, { a: 'Sarnia', t: 4, alt: ['sarnia ontario', 'chemical valley'], f: "Its 'Chemical Valley' of refineries and plants is a classic chemical-engineering co-op stop." });
add(p, { a: 'Pittsburgh', t: 4, alt: ['pittsburgh pa', 'pgh'], f: "Home of Carnegie Mellon and of Duolingo's headquarters." });
ed(p, 'Kitchener', { f: "Google's K-W office fills the Breithaupt Block, an old factory in downtown Kitchener — a short ION ride away." });

// ── life-websites
p = P(D, 'life-websites');
prompt(p, p.prompt, null);
ed(p, 'LEARN', { f: "LEARN runs on Brightspace by D2L — a company founded by a UW student." });
ed(p, 'r/uwaterloo', { f: "Goose sightings and chance-me posts since 2009; a 2018 post celebrated it becoming the largest university subreddit." });
ed(p, 'LinkedIn', { f: "Where every co-op match becomes an 'Incoming Intern' headline before day one." });
ed(p, 'LeetCode', { f: "Where Big N hopefuls grind interview problems between midterms, one 'Medium' at a time." });
ed(p, 'Möbius', { f: "Online math courseware from the Maple family — and Maple itself was born at UW in 1980." });
ed(p, 'Course perceptions', { t: 4 });

// ── life-languages
p = P(D, 'life-languages');
prompt(p, p.prompt, null);
ed(p, 'ARM64 assembly', { a: 'Assembly', f: "CS 241 starts at the bottom: you write an assembler before you ever write a compiler.", add: ['arm64 assembly'] });
ed(p, 'MIPS assembly', { f: "CS 241's classic target: student WLP4 compilers spat out MIPS. Alumni still dream in jr $31." });

// ── life-first-year-mistakes
p = P(D, 'life-first-year-mistakes');
rm(p, 'Messing with the geese');
nope(p, ['geese', 'goose', 'feeding geese', 'feeding the geese', 'petting geese', 'approaching geese', 'underestimating geese', 'messing with the geese'], "The geese get their own question. They teach this lesson in person anyway.");
rm(p, 'Staying in their room');
rm(p, 'Leasing in an unfinished tower');
rm(p, 'Pulling all-nighters');
ed(p, 'Procrastinating', { add: ['all nighters', 'all nighter', 'pulling all nighters', 'staying up late', 'cramming'] });
ed(p, 'Bringing the wrong calculator', { rm: ['pink tie'], add: ['pink tie calculator'] });
ed(p, 'Ignoring UW email', { f: "The room-change email went to your UW inbox. You were checking Gmail." });
add(p, { a: 'Skipping the design recipe', t: 4, alt: ['design recipe', 'no design recipe', 'ignoring the design recipe', 'no check expects', 'skipping check expect'], f: "CS 135 marks the design recipe — contracts, examples, tests — not just whether your code runs." });

// ── life-thank-mr-goose
p = P(D, 'life-thank-mr-goose');
rm(p, 'A short Tims line');
nope(p, ['tims', 'short tims line', 'tim hortons', 'timmies', 'short line'], "Even Mr. Goose can't shorten the Tims line. Try a smaller miracle.");
rm(p, 'Hack the North');
nope(p, ['hack the north', 'htn', 'getting into hack the north'], "Hack the North acceptances are earned, not prayed for. Mr. Goose takes no credit.");
ed(p, 'The Bomber coming back', { f: "After stints as a study lounge and SmashBites, the SLC pub came back as The Bomber in 2025. Prayers answered." });

// ── life-interview-fails
p = P(D, 'life-interview-fails');
rm(p, 'Geese honking outside');
nope(p, ['geese', 'goose', 'honking', 'goose honking', 'goose noise'], "A honk mid-interview? Every Waterloo employer forgives that. Try another.");
ed(p, 'Bombing the LeetCode', { f: "The two-sum you've solved 40 times, gone the moment the interviewer says to start whenever you're ready." });
ed(p, 'Bad interview spot', { f: "An SLC couch at noon is a bold choice of interview room. Tatham has actual ones." });

// ── life-course-selection
p = P(D, 'life-course-selection');
rm(p, 'The Wi-Fi drops');
nope(p, ['wifi', 'wi fi', 'eduroam', 'internet', 'bad wifi'], "Eduroam gets blamed for plenty, but Quest crashes all on its own.");

// ── life-coop-miss-campus
p = P(D, 'life-coop-miss-campus');
rm(p, 'The geese');
nope(p, ['geese', 'goose', 'mr goose', 'honking', 'goslings'], "Nobody misses the geese. They'll be waiting by the door when you get back.");
rm(p, 'Campus Tims');
nope(p, ['tims', 'tim hortons', 'timmies', 'campus tims'], "There's a Tims on every corner of Canada. Name something only campus has.");
ed(p, 'Free time', { rm: ['sleeping in', 'sleep in', 'skipping class'] });
ed(p, 'Bubble tea', { f: "Sweet Dreams has poured bubble tea beside campus since 1999; a fourth-year econ student founded it." });
ed(p, 'The residence caf', { f: "The V1-vs-REV caf debate is older than everyone currently having it." });
ed(p, 'The MC–DC bridge', { f: "Students gave the demolished MC–DC bridge a send-off in 2025: flowers and a notepad of goodbyes." });

save(F, D);
console.log(JSON.stringify(stats));
// second pass: aliases found by the guess test
{
  const D2 = load(F);
  let q = P(D2, 'life-geese');
  ed(q, 'Chase people', { add: ['they chase you', 'run after people', 'run after you', 'chase me'] });
  ed(q, 'Honk', { add: ['honk at 6am', 'honk early', 'honk all night'] });
  ed(q, 'Block the path', { add: ['stand in the path', 'stand on the path', 'sit on the path'] });
  ed(q, 'Stare you down', { add: ['look at you', 'watch people', 'side eye'] });
  ed(q, 'Bite', { add: ['peck you', 'peck people', 'nibble'] });
  ed(q, 'Smack you in the head', { add: ['hit you with wings', 'hit you with their wings', 'wing attack'] });
  ed(P(D2, 'life-late-to-class'), 'Got lost', { add: ['pas maze', 'lost in pas', 'lost in mc'] });
  ed(P(D2, 'life-thank-mr-goose'), 'Getting a co-op', { add: ['got a co-op', 'got a coop', 'getting matched to a job', 'got a job'] });
  save(F, D2);
}
// third pass: cross-prompt overlap trims (critique/edB/overlap.mjs)
{
  const D3 = load(F);
  let q = P(D3, 'life-late-to-class');
  ed(q, 'A co-op interview', { rm: ['interview at tatham', 'tatham'] });
  ed(q, 'Applying to jobs', { rm: ['waterlooworks'] });
  rm(q, 'It’s an 8:30');
  nope(q, ['830', '8:30', '8 30', '8:30 class', '8:30s', 'early class', 'morning class', 'too early'], "An 8:30 explains a lot, but it isn't a reason. Why were you late to it?");
  q = P(D3, 'life-websites');
  ed(q, 'Transit app', { rm: ['grt'] });
  q = P(D3, 'life-thank-mr-goose');
  rm(q, 'An on-time bus');
  nope(q, ['ion', 'bus', 'grt', 'ion on time', 'bus on time'], "An on-time bus is beyond even Mr. Goose. Try a smaller miracle.");
  q = P(D3, 'life-complaints');
  rm(q, 'Laurier');
  rm(q, 'Quest');
  nope(q, ['quest', 'course selection', 'quest crashing', 'enrolment', 'class full'], "Fair, but course selection gets its own question. Try another gripe.");
  save(F, D3);
}
{
  const D4 = load(F);
  const q = P(D4, 'life-thank-mr-goose');
  ed(q, 'Upgeese', { a: 'Upvotes', t: 4, f: "Upvotes were once 'upgeese' on r/uwaterloo. Mr. Goose collects his tithe in karma.", add: ['upgeese'] });
  ed(q, 'JobMine retiring', { t: 5 });
  save(F, D4);
}
{
  const D5 = load(F);
  ed(P(D5, 'life-interview-fails'), 'Thanking Mr. Goose too early', { rm: ['mr goose', 'thank mr goose'] });
  save(F, D5);
}
