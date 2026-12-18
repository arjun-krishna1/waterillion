// x-life edits (round 3, editor xB).
import { P, A, set, del, add, dropAlt, addAlt, f, t } from './lib.mjs';

export default function opsLife(pack) {
  // ───────── life-watcard ─────────
  let p = P(pack, 'life-watcard');
  addAlt(p, 'Spend meal plan dollars', 'buy tims', 'tims run');
  f(p, 'Spend meal plan dollars', 'Meal plan dollars cover every Food Services café on campus, including the Tims counters.');
  addAlt(p, 'Ride the bus and ION (U-Pass)', 'tap on the ion', 'tap on the bus', 'tap for the bus', 'take the ion', 'free transit');
  f(p, 'Ride the bus and ION (U-Pass)', 'One tap covers every GRT bus and the ION, all term: the U-Pass is built into the card.');
  f(p, 'Prove you\'re a student', 'UW calls it the official student ID. The photo is also official, and it lasts your whole degree.');
  f(p, 'Get into the gym', 'It swipes you into the PAC and CIF, and flex pays for drinks, gear and rec classes there.');
  addAlt(p, 'Get into the gym', 'swipe into the pac', 'swipe into the gym', 'get into the pac', 'towel', 'borrow a towel', 'gym equipment', 'borrow equipment', 'rent equipment', 'equipment', 'buy a drink at the pac');
  del(p, 'Borrow a towel or gym gear');
  f(p, 'Shop at the W Store', 'Textbooks, laptops, software and crested hoodies: the W Store takes flex for all of it.');
  f(p, 'Shop at Flock Stop', 'WUSA\'s SLC convenience counter takes flex. A snack run that never touches your bank account.');
  dropAlt(p, 'Shop at Flock Stop', 'international news');
  f(p, 'Get student discounts', 'Off campus it\'s simply your student ID, and plenty of KW shops knock a bit off if you ask.');
  f(p, 'Pay at Plaza Flex Partners', 'Williams Fresh Café, Farah Foods and Izna Poké Plus in the Plaza take flex. Lazeez is not on the list.');
  f(p, 'Buy Campus Pizza', 'Campus Pizza is an official Flex Partner, so a large pepperoni technically counts as campus dining.');
  set(p, 'Eat at Wok Stop or Smarty Pants', { alt: ['wok stop', 'smarty pants', 'slc food court', 'wusa food', 'turnkey', 'turnkey desk'],
    f: 'Wok Stop, Smarty Pants and even the Turnkey Desk all take flex: WUSA runs the whole SLC on it.' });
  set(p, 'Buy Score Pizza', { a: 'Buy Score or Gino\'s Pizza', alt: ['score pizza', 'score', 'ginos', 'ginos pizza', 'gino', 'king street pizza'],
    f: 'Score on King St. S. and Gino\'s on King St. N. both take flex. Pizza by ION, paid by WatCard.' });
  t(p, 'Buy Sweet Lou\'s cookies', 5);
  f(p, 'Buy Sweet Lou\'s cookies', 'Flex dollars, but make it cookies: Sweet Lou\'s on Weber St. N. takes WatCard.');
  f(p, 'Pay at a residence front desk', 'Residence front desks take flex too, for all the little things you forgot to pack.');
  f(p, 'Order a transcript', 'The Centre in Needles Hall takes WatCard for transcripts and proof of enrolment, two things co-op loves.');
  f(p, 'Buy university surplus', 'Central Stores in East Campus Hall sells off university surplus. Old office chairs, flex accepted.');
  p.nope.push({ alt: ['lazeez', 'buy lazeez', 'lazeez shawarma'], say: 'Not a Flex Partner, sadly. Its Plaza neighbours Williams and Farah Foods are.' });

  // ───────── life-acronyms ─────────
  p = P(pack, 'life-acronyms');
  f(p, 'WUSA', 'The Federation of Students became WUSA on July 30, 2019. Upper-years still say Feds.');
  f(p, 'PD (Professional Development)', 'Professional Development: the online courses that ride along on work terms, run by WatPD.');
  f(p, 'WW (WaterlooWorks)', 'Built with Orbis to replace JobMine. Its big upgrade on day one: the site stayed up 24 hours a day.');
  f(p, 'C&D', 'Coffee & Donuts: student-society counters in Math, Engineering, Science and more. Cash once, WatCard now.');
  f(p, 'WKRPT (work-term report)', 'Engineers file WKRPT 200, 300 and 400: a report course for nearly every work term.');
  f(p, 'CECA, CEE or CCD', 'The co-op office has worn three acronyms. Upper-years still say CECA out of habit.');
  del(p, 'HtN (Hack the North)', 'TMG (Thank Mr. Goose)', 'SSO (Student Success Office)');
  f(p, 'MathSoc', 'The Mathematics Society runs the Math C&D and puts out mathNEWS, which it would like you to read.');
  f(p, 'DNW (Did Not Write)', 'Did Not Write the final: no credit, and it goes into your average as a 32.');
  f(p, 'CR / NCR', 'CR earns the credit and NCR counts as a fail, but neither touches your average.');
  f(p, 'WD / WF', 'Drop after week three: WD, no harm to your average. Drop after week ten: WF, which counts as 32.');
  f(p, 'INC (Incomplete)', 'INC can sit on a transcript for up to a year before it turns back into a real grade.');
  f(p, 'WEEF', 'Engineering\'s student-run endowment. Students vote on which teams and labs their refundable fee funds.');
  f(p, 'WCRI', 'Waterloo Co-operative Residence: student-owned since 1964, 1,300-plus residents, chores on the rota.');
  f(p, 'FASS', 'Faculty, Alumni, Staff & Students: a theatre troupe since the 1960s, famous for pun-titled shows.');
  add(p, { a: 'WPIRG', t: 5, alt: ['waterloo public interest research group', 'public interest research group', 'pirg'],
    f: 'The Waterloo Public Interest Research Group: student-funded activism on campus since the 1970s.' });
  // nopes: fold residences into the building line, add TMG / HtN / UW lines (8 max)
  p.nope = p.nope.filter((n) => !n.alt.includes('rev'));
  p.nope[0].alt.push('rev', 'v1', 'mkv', 'uwp', 'cmh', 'clv');
  p.nope[0].say = 'A building or residence! Those are out. Think offices, grades, societies.';
  p.nope.find((n) => n.alt.includes('grt')).alt.push('wlu');
  p.nope.push(
    { alt: ['tmg', 'thank mr goose'], say: 'A blessing, not an acronym. Mr. Goose prefers his full name.' },
    { alt: ['htn', 'hack the north'], say: 'An event with a nickname, not an office or a grade. Try the bureaucracy.' },
    { alt: ['uw', 'uwaterloo', 'waterloo'], say: 'That\'s the whole university. Name one of its many, many acronyms.' },
  );

  // ───────── life-warm-day ─────────
  p = P(pack, 'life-warm-day');
  del(p, 'Spot a heron', 'Study on the V1 roof');
  f(p, 'Walk around Columbia Lake', 'North campus\'s lake loop fills with walkers the moment the ice goes out.');
  set(p, 'Hit the Grad House patio', { a: 'Hit a patio', alt: ['patio', 'grad house patio', 'grad house green', 'rooftop', 'grad house rooftop', 'patio season', 'slc patio', 'sit on a patio'],
    f: 'Grad House\'s patio is open to every student, not just grads, and spring proves it.' });
  f(p, 'Walk the creek trails', 'North campus\'s Environmental Reserve has trails most students never find until spring.');
  dropAlt(p, 'Walk the creek trails', 'laurel creek');
  addAlt(p, 'Play frisbee or catch', 'frisbee on the field', 'throw a frisbee', 'toss a frisbee', 'play soccer');
  addAlt(p, 'Wear shorts', 'wear sandals', 'wear sunglasses', 'wear a t-shirt', 'wear flip flops', 'shorts weather');
  f(p, 'Play frisbee or catch', 'Columbia Icefield\'s first frisbee toss of the year usually happens in parkas. Optimism is free.');
  f(p, 'Fly a kite', 'Open fields plus Waterloo\'s endless wind: kite conditions on north campus are elite.');
  add(p, { a: 'Laurel Creek Conservation Area', t: 5, alt: ['laurel creek', 'laurel creek conservation area', 'conservation area', 'laurel creek beach', 'laurel creek park', 'laurel creek ca'],
    f: 'Just past north campus: trails, a reservoir and a beach, all a bike ride from Columbia Lake.' });
  p.nope.push({ alt: ['grad house', 'gradhouse', 'go to grad house'], say: 'Right place. Now the activity: it has a patio, and it\'s finally warm.' });

  // ───────── life-flex ─────────
  p = P(pack, 'life-flex');
  f(p, 'A Cali co-op', '\'Cali or bust\' is so Waterloo that this very game named a tier after it.');
  f(p, 'Co-op money', 'Co-op pay: the flex that quietly funds every other flex on this list.');
  set(p, 'Winning Hack the North', { a: 'Winning a hackathon', f: 'Thirty-six sleepless hours, condensed into one résumé line and a novelty cheque.' });
  f(p, 'Grinding LeetCode', 'The solved-problems counter: the one stat some people check more often than their average.');
  f(p, 'All 1s in rankings', 'Several employers ranked you 1 at once: the rare co-op round where the student holds the cards.');
  addAlt(p, 'No 8:30s', 'no 8:30 classes', 'no 830 classes', 'no 8 30 classes', 'no early classes');
  f(p, 'No 8:30s', 'A term that starts at 10 a.m. and ends Thursday afternoon. Screenshot it for posterity.');
  f(p, 'Running a startup', 'Velocity began in 2008 as a residence floor for would-be founders. Now it\'s where the pitch decks live.');
  f(p, 'An Outstanding work-term rating', 'The top rung of seven: Unsatisfactory, Marginal, Satisfactory, Good, Very Good, Excellent, Outstanding.');
  dropAlt(p, 'Going viral on r/uwaterloo', 'upgeese');
  f(p, 'Going viral on r/uwaterloo', 'Hit the top of r/uwaterloo and your post becomes every faculty\'s group-chat screenshot.');
  del(p, 'The Iron Ring', 'Surviving CS 452 (Trains)');
  f(p, 'Making the ICPC team', 'Waterloo won the ICPC World Finals in 1994 and again in 1999. The team still carries serious weight.');
  add(p,
    { a: 'A Putnam score', t: 5, alt: ['putnam', 'putnam competition', 'putnam ranking', 'putnam fellow', 'scored on the putnam', 'putnam exam'],
      f: 'The Putnam\'s median score is often 0 or 1 out of 120, so any score at all is a flex.' },
    { a: 'Making a design team', t: 3, alt: ['design team', 'design teams', 'midnight sun', 'rocketry', 'waterloo rocketry', 'formula electric', 'watonomous', 'solar car', 'robotics team'],
      f: 'Solar cars, rockets, self-driving race cars: student-built, and the first thing recruiters ask about.' },
  );
  p.nope.push(
    { alt: ['iron ring', 'the iron ring', 'iron ring ceremony'], say: 'Every Canadian engineer gets one. Name a flex only Waterloo hands out.' },
    { alt: ['cs 452', 'cs452', 'trains', 'passed trains', 'survived trains'], say: 'Survivors earn respect, but Trains already rules our course-warning question. Try another.' },
  );

  // ───────── life-sublet ─────────
  p = P(pack, 'life-sublet');
  dropAlt(p, 'A scam listing', 'catfished');
  f(p, 'Signed before getting a job', 'Sign first, match later, and you might pay Waterloo rent from a desk in Seattle.');
  f(p, 'The building isn\'t finished', 'Northdale\'s tower boom brought move-in delays in 2014, 2016 and 2017. Ask whether it\'s built yet.');
  set(p, 'Freight trains at 3 a.m.', { t: 5, f: 'Freight trains share the ION\'s tracks after the last LRT of the night. Light sleepers, choose carefully.' });
  set(p, 'Starting the year in a hotel', { f: 'In 2016 two brand-new 25-storey towers missed move-in day, so tenants started the year in hotels.' });
  f(p, 'Constant construction noise', 'Northdale has been rebuilding itself into towers for years. Earplugs are a sublet amenity.');

  // ───────── life-term-quirks ─────────
  p = P(pack, 'life-term-quirks');
  del(p, 'Exams in the PAC', 'Reading week', 'Winter term starts in early January', 'Exams until right before Christmas');
  set(p, 'A-Soc and B-Soc', { t: 5, f: 'Engineering runs two societies, A-Soc and B-Soc, so one is on campus while the other is at work.' });
  add(p,
    { a: 'Exams in August', t: 4, alt: ['august exams', 'exams in august', 'spring exams', 'spring term exams', 'finals in august', 'short summer break'],
      f: 'Spring-term finals run into August, so the break before fall term can be under three weeks.' },
    { a: 'Term codes (1259)', t: 5, alt: ['term code', 'term codes', 'quest term code', 'quest term codes', '1259', '1261', '1249', '1265'],
      f: 'Quest codes a term as 1, the year, then the start month: Fall 2025 is 1259, Winter 2026 is 1261.' },
  );
  f(p, 'Co-op in first year', 'Stream 4 students head to work after a single academic term. Hello, résumé at 18.');
  f(p, 'An empty campus in spring term', 'Spring term on campus: shorter lines everywhere, and the goslings out in force.');
  f(p, 'Classes start at :30', 'First lectures start at 8:30, not 8:00. UW\'s day runs half an hour off everyone else\'s.');
  p.nope = p.nope.filter((n) => !n.alt.includes('exams'));
  p.nope.push(
    { alt: ['exams', 'midterms', 'finals', 'reading week', 'reading break', 'december exams', 'exams before christmas', 'january start', 'winter term'],
      say: 'Every school has that. What makes UW\'s calendar weird?' },
    { alt: ['pac exams', 'exams in the pac', 'exams in a gym', 'gym exams'], say: 'A venue, not a calendar quirk. Very UW, though. Try the schedule.' },
  );

  // ───────── life-lineups ─────────
  p = P(pack, 'life-lineups');
  set(p, 'Tim Hortons', { a: 'Coffee at Tims', f: 'The campus Tims line is a landmark: long, famous, and somehow moving faster than it looks.' });
  set(p, 'Lunch at the Plaza', { a: 'The lunch rush' });
  f(p, 'The bus or ION', 'At 5 p.m. the UW Station platform fills up before the train does.');
  f(p, 'Fed Bus or GO home', 'Friday afternoon\'s homebound line: Fed Bus riders, GO 25 regulars, and every laundry bag on campus.');
  f(p, 'Free food', 'Free food at an info session: the only line students join without asking what it\'s for.');
  f(p, 'Move-in day', 'Carts, parents, borrowed dollies, and an orientation leader cheering at every single car.');
  f(p, 'Clubs Days sign-ups', 'WUSA lists 200-plus clubs. Clubs Days is how you join twelve mailing lists before lunch.');
  f(p, 'A course override', 'The advising office in week one: a queue of override forms and hope.');
  f(p, 'Bubble tea', 'Waterloo has enough boba shops for a question of its own, and every one of them has a 4 p.m. line.');
  f(p, 'Elevators', '8:20 a.m. in a high-rise residence lobby: the elevator line that teaches you to love stairs.');
  addAlt(p, 'Free food', 'pancakes', 'pancake breakfast', 'free pancakes', 'free breakfast', 'welcome week breakfast');
  del(p, 'Hack the North check-in', 'The pancake breakfast', 'Weekend brunch at Mel\'s', 'Lunch at Grad House', 'Bomber Wednesdays');
  f(p, 'A Cake Shake at ML\'s Diner', 'Blending an entire slice of chocolate cake into a vanilla shake takes a minute. Hence the line.');
  t(p, 'The Turnkey Desk', 4);
  add(p, { a: 'Interview check-in at Tatham', t: 4, alt: ['tatham', 'tatham centre', 'tatham center', 'tc', 'interview check in', 'interviews', 'interview', 'co-op interviews', 'coop interviews', 'interview waiting room'],
    f: 'Tatham Centre\'s interview rooms run on a schedule. The waiting area runs on nerves and new blazers.' });
  set(p, 'A concert at the PAC', { alt: ['concert', 'concert at the pac', 'pac concert', 'show at the pac', 'concert tickets', 'campus concert'],
    f: 'From the late \'60s, big-name acts played the PAC, and students sat right on the gym floor to watch.' });
  p.nope = p.nope.filter((n) => !n.alt.includes('waterlooworks'));
  p.nope.push(
    { alt: ['waterlooworks', 'quest', 'course selection', 'jobmine'], say: 'Those queues are virtual. You refresh; you don\'t stand.' },
    { alt: ['bomber', 'the bomber', 'bomber wednesday', 'bomber wednesdays'], say: 'Bomber Wednesday lines were legendary, and ended in 2019. Name a line you can join today.' },
    { alt: ['hack the north', 'htn', 'mels', 'mels diner', 'grad house'], say: 'A real line, and already a regular in our other questions. Name a different queue.' },
  );

  // ───────── life-nesting-season: re-scoped to "how to get past a nesting goose" ─────────
  p = P(pack, 'life-nesting-season');
  p.prompt = 'Name a way to get past a goose in nesting season.';
  p.answers = [
    { a: 'Take another route', t: 1, alt: ['detour', 'detours', 'long way', 'take the long way', 'walk around', 'go around', 'go around it', 'avoid it', 'avoid the goose', 'avoid the path', 'different route', 'alternate route', 'another route', 'other door', 'another door', 'use another door', 'use a different door', 'side door', 'different entrance', 'other entrance', 'reroute'],
      f: 'The far door adds ninety seconds to your walk. The near door adds a goose.' },
    { a: 'Run', t: 1, alt: ['run away', 'run past', 'sprint', 'sprint past', 'sprinting', 'running', 'flee', 'book it', 'run for it', 'run fast', 'speed walk', 'walk fast', 'walk quickly'],
      f: 'Nesting season is the only time a sprint across the Arts Quad needs no explanation.' },
    { a: 'Back away slowly', t: 2, alt: ['back away', 'back off', 'walk backwards', 'eye contact', 'maintain eye contact', 'keep eye contact', 'face the goose', 'dont turn your back', 'stare it down', 'stare at it', 'stay calm', 'slowly back away', 'retreat'],
      f: 'The official move is the slow retreat: face the goose, keep your eyes on it and give it room.' },
    { a: 'Use an umbrella or backpack', t: 2, alt: ['umbrella', 'umbrellas', 'use an umbrella', 'use a backpack', 'use your backpack', 'umbrella shield', 'open an umbrella', 'shield', 'backpack', 'backpack shield', 'bag', 'hold up a bag', 'hold up your backpack', 'binder', 'use a shield'],
      f: 'An open umbrella is Waterloo\'s most popular goose shield. Effectiveness unconfirmed by science.' },
    { a: 'Skip class or stay inside', t: 2, alt: ['skip class', 'skip', 'stay inside', 'stay home', 'stay in', 'stay indoors', 'hide', 'hide inside', 'dont go', 'stay in bed', 'online class', 'watch the recording'],
      f: '\'A goose was guarding the door\' is not yet a recognized academic accommodation.' },
    { a: 'Check the goose map', t: 2, alt: ['goose watch', 'goosewatch', 'goose map', 'goose watch map', 'nest map', 'check the map', 'map', 'waddleloo', 'waddleloo map', 'ai goose map', 'goose app'],
      f: 'CBC once declared it spring because UW\'s Goose Watch map was back. Science has accepted worse evidence.' },
    { a: 'Walk with friends', t: 2, alt: ['walk in a group', 'walk in groups', 'group', 'buddy system', 'safety in numbers', 'travel in packs', 'friends', 'bring a friend', 'use a friend as a shield', 'hide behind a friend', 'sacrifice a friend', 'send a friend first'],
      f: 'Safety in numbers is the theory. In practice, the plan is to not be the slowest friend.' },
    { a: 'Follow the caution tape', t: 3, alt: ['caution tape', 'tape', 'warning signs', 'signs', 'read the signs', 'follow the signs', 'cones', 'pylons', 'barricade', 'fence', 'goose sign', 'nesting goose sign'],
      f: 'Maclean\'s counted nests in \'dozens of places\' on campus. That\'s a lot of tape.' },
    { a: 'Go through the tunnels', t: 3, alt: ['tunnels', 'tunnel', 'use the tunnels', 'take the tunnels', 'use the bridges', 'underground', 'go underground', 'bridges', 'use the bridges', 'go inside', 'walk through buildings', 'indoor route', 'cut through a building', 'stay indoors route'],
      f: 'Underground and indoor routes: the one path on campus no goose has ever claimed.' },
    { a: 'Make yourself big', t: 3, alt: ['look big', 'look bigger', 'spread your arms', 'arms out', 'wave your arms', 'be big', 'puff up', 'make yourself bigger'],
      f: 'Some swear by looking big. Geese invented looking big, so results vary.' },
    { a: 'Wait it out', t: 3, alt: ['wait', 'wait for it to leave', 'wait for it to move', 'be patient', 'stand still', 'freeze', 'wait for the goose to leave', 'wait until it leaves'],
      f: 'A nesting goose isn\'t moving for about 28 days of incubation. Your class starts in five minutes.' },
    { a: 'Warn your friends', t: 3, alt: ['warn friends', 'warn people', 'warnings', 'group chat', 'group chat warning', 'text friends', 'heads up', 'discord', 'post on reddit', 'tell people', 'word of mouth'],
      f: 'Group chats in April: half exam panic, half warnings about the DC side door.' },
    { a: 'Walk your bike past', t: 3, alt: ['walk your bike', 'bike', 'bike past', 'ride past', 'cycle past', 'dismount', 'get off your bike', 'cyclists', 'scooter', 'ride a bike'],
      f: 'Even cyclists dismount near a nest. Two wheels are no match for one furious gander.' },
    { a: 'Dress like a goose', t: 3, alt: ['goose costume', 'disguise', 'disguise yourself', 'canada goose jacket', 'wear a canada goose', 'dress as a goose', 'blend in', 'pretend to be a goose', 'honk back'],
      f: 'A Canada Goose parka will not fool them. They know their own branding.' },
    { a: 'Wear a hard hat', t: 4, alt: ['hard hat', 'hardhat', 'helmet', 'bike helmet', 'purple hard hat', 'wear a helmet', 'head protection'],
      f: 'Engineering\'s Orientation hard hats, finally put to practical use.' },
    { a: 'Call Plant Ops', t: 4, alt: ['plant ops', 'plant operations', 'call plant ops', 'report it', 'report the nest', 'call campus police', 'call security', 'report the goose', 'email plant ops'],
      f: 'Plant Ops can\'t move a nest, but it can tape off the area and warn the building.' },
    { a: 'Watch for the gander', t: 4, alt: ['gander', 'the gander', 'find the gander', 'watch the male', 'avoid the male', 'look for the gander', 'guard goose', 'the other goose', 'spot the guard goose'],
      f: 'The goose sits on the eggs; the gander stands guard nearby, and he\'s the one who charges.' },
    { a: 'Read UW\'s goose advisory', t: 5, alt: ['goose advisory', 'daily bulletin', 'uw email', 'goose email', 'goose safety tips', 'read the advisory', 'goose safety', 'campus email'],
      f: 'The Daily Bulletin\'s 2025 goose-season headline: \'Step softly and watch your back.\' Sound advice.' },
    { a: 'Bring a goose dog', t: 5, alt: ['dog', 'bring a dog', 'goose dog', 'molson', 'border collie', 'herding dog', 'get a dog', 'sheepdog'],
      f: 'Molson, UW\'s 2013 goose-herding dog, patrolled campus daily. You, sadly, are not Molson.' },
  ];
  p.nope = [
    { alt: ['feed it', 'feed the goose', 'feed the geese', 'bribe it', 'bread', 'throw bread', 'give it food', 'lazeez'], say: 'Please don\'t. A goose that\'s been fed once only gets bolder.' },
    { alt: ['fight it', 'fight', 'kick it', 'punch it', 'hit it', 'hiss back', 'assert dominance', 'stand your ground', 'charge it'], say: 'Please don\'t. It\'s federally protected, and it has backup.' },
    { alt: ['thank mr goose', 'pray to mr goose', 'pray'], say: 'Mr. Goose grants marks, not safe passage. Try a detour.' },
    { alt: ['pet it', 'pet the goose', 'befriend it', 'make friends'], say: 'Bold. Wrong season for it, though. Try keeping your distance.' },
    { alt: ['move the nest', 'remove the nest', 'take the eggs'], say: 'Not allowed: nests are federally protected until the goslings hatch.' },
    { alt: ['fly', 'fly over it', 'jump over it'], say: 'They have the wings. You have the stairs. Try another route.' },
  ];
}
