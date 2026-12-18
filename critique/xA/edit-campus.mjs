// Round-3 final edit of data/packs/x-campus.json. Run: node critique/xA/edit-campus.mjs
import { load, save, log, prompt, noteSet, tier, fact, alt, unalt, rename, add, del, nopeAdd, nopeDel, nopeSay, nopeAlt } from './lib.mjs';
load('x-campus');

// ---------- campus-davis-centre ----------
let id = 'campus-davis-centre';
fact(id, 'Tim Hortons', "DC's Tims is the one line on campus where everyone in it is holding an open laptop.");
fact(id, 'Study carrels', 'Rows of carrels on every floor. The upper ones double as the unofficial winter nap zone.');
fact(id, 'Group study rooms', 'Bookable online, and booked solid from about week 10 until the last exam.');
fact(id, 'Math 4 (M4)', "Math 4's plans: five storeys, a solar chimney, and new bridges back to MC and M3.");
fact(id, 'Glass walls', 'IKOY designed DC so that every one of its 400 offices gets a window. Profs see daylight.');
// Red Room lives on campus-mc / campus-rip / lore-firsts already: fold it into the museum here.
del(id, 'Red Room exhibit');
alt(id, 'Computer Museum', 'red room', 'the red room', 'ibm 360', 'computer history');
tier(id, 'Computer Museum', 5);
fact(id, 'Computer Museum', "UW's Computer Museum shows off old machines in DC's halls, including relics of MC's 1960s Red Room.");
nopeSay(id, 'bill davis', "Premier Bill Davis is the name on the door, not something inside. Try the library.");

// ---------- campus-e7 ----------
id = 'campus-e7';
fact(id, 'The atrium', 'The atrium pulls in students from well beyond Engineering. UW lists it as a campus landmark.');
fact(id, 'Engineering students', 'E7 opened in 2018 for a faculty of 8,500-plus engineering students. It still fills up.');
fact(id, 'The piano', "In 2024 someone locked a bike lock through it. r/uwaterloo confirmed the piano was unharmed.");
unalt(id, 'Bridges to E5 and E6', 'e5', 'e6');
fact(id, 'Hack the North', "Canada's biggest hackathon takes over E7 every September. Sleep is optional.");
fact(id, 'RidgidWare', "Nuts, bolts, LEDs and free tool loans, by the Ideas Clinic. Spelled like the TOOL's maker.");
unalt(id, 'RidgidWare', 'novelties', 'engsoc store');
alt(id, 'RidgidWare', 'hardware store', 'engsoc hardware store', 'tool library', 'tool lending');
del(id, 'Pitch area');
del(id, 'Outreach office');
tier(id, 'TALOS the humanoid robot', 5);
tier(id, 'Capstone garages', 4);
nopeAlt(id, 'sdc', 'e5', 'e6');
nopeSay(id, 'sdc', "E5 and E6 are next door, over the bridges. Name the bridge, or something in E7.");
nopeSay(id, 'chamath', "A UW alum, but the name on the door is Pearl Sullivan's. Now name something inside.");

// ---------- campus-pac-cif ----------
id = 'campus-pac-cif';
fact(id, 'Pool', 'Lane swims between lectures: the only cardio on campus with no geese in your lane.');
fact(id, 'Final exams', "The doors open just 15 minutes before an exam, so the Registrar says dress warmly outside.");
fact(id, 'CIF Arena', "CIF is short for Columbia Icefield, like the glacier in the Rockies. It's on Columbia St.");
fact(id, 'CIF Field House', 'Opened in 2019; renamed in 2021 for president Feridun Hamdullahpur. Praise Feridun.');
alt(id, 'CIF Field House', 'feridun hamdullahpur field house', 'feridun field house');
fact(id, 'Climbing wall', 'Climbing and bouldering in the PAC: the one height on campus no goose has claimed.');
fact(id, 'Goose statue', "Outside the PAC since 2024. Unlike the live ones, it has never blocked the door.");
del(id, 'Golf simulator');
del(id, 'Baseball diamond');
del(id, 'Three-row bleachers');
del(id, 'Vending machines');
fact(id, 'Retired numbers & banners', "Retired Warriors numbers hang over CIF's ice. Look up between whistles.");
unalt(id, 'Retired numbers & banners', 'university cup', 'queens cup');
fact(id, 'Space-frame roof', "Billed in 1967 as Canada's largest free-span roof of its kind. Look up during your exam.");
tier(id, 'Squash courts', 4);
nopeAdd(id, ['vending machine', 'vending machines', 'vending'], "Every building has those. Name something only the PAC or CIF has.");

// ---------- campus-design-teams ----------
id = 'campus-design-teams';
noteSet(id, undefined);
tier(id, 'WATonomous', 2);
tier(id, 'WARG', 3);
tier(id, 'UWAFT', 3);
fact(id, 'Midnight Sun', 'Since 1988. In 2007, locals phoned radio stations to report one of its cars as a UFO.');
fact(id, 'UW Formula Electric', 'An electric open-wheel race car, built from scratch every year for Formula SAE.');
fact(id, 'UW Robotics Team (UWRT)', 'Builds Mars rovers for the University Rover Challenge, held in the Utah desert.');
fact(id, 'UWAFT', 'Re-engineers a real production car to run cleaner, for the EcoCAR student challenge.');
fact(id, 'Engineers Without Borders', "UW's chapter of the national engineering charity that tackles poverty.");
fact(id, 'Waterloo Rocketry', 'In Aug 2026 its rocket hit 63,497 ft: a world record for an amateur liquid-fuel rocket.');
nopeAdd(id, ['sdc', 'sedra', 'sedra design centre', 'sedra student design centre'], "That's the building. Now name one of the dozens of teams inside.");

// ---------- campus-colleges ----------
id = 'campus-colleges';
fact(id, 'Residence', "Grebel is the smallest college, and its residence application comes with a group interview.");
fact(id, 'Classes', "College courses count toward a UW degree. St. Jerome's was teaching them 92 years before UW.");
fact(id, 'Reni the Moose', "Renison's namesake was Bishop of Moosonee, so the mascot was always going to be a moose.");
fact(id, 'Conrad the Cookie', "A nod to Grebel's famous cookies. The college's namesake was the 'Father of Anabaptists'.");
tier(id, 'Toast & Toast Time', 3);
fact(id, 'Toast & Toast Time', "Every evening a trolley of bread, toasters and toppings rolls into United's caf. Hence: Toast.");
fact(id, 'Dons', "Renison claims the lowest student-to-don ratio of any residence at UW. Sneak carefully.");
fact(id, 'Moose Room', "Renison's lounge. When your mascot is a moose, the lounge names itself.");
fact(id, 'Grebel musical', 'Grebel has staged a full musical every two years since 2003.');
unalt(id, 'Grebel musical', 'clockmakers daughter', 'the clockmakers daughter');
fact(id, 'Snack Nights', 'A Grebel residence ritual, right up there with Community Supper and the cookies.');
del(id, 'Finn & Siegfried halls');
fact(id, 'Grad apartments', 'United and Grebel both run apartment buildings for grad and upper-year students.');
fact(id, 'Chapel of St. Bede', "Renison's Anglican chapel, named for Bede, the monk who made 'AD' dates catch on.");

// ---------- campus-res-quirks ----------
id = 'campus-res-quirks';
noteSet(id, 'V1, REV, UWP, CMH, MKV or CLV.');
fact(id, 'Small rooms', "V1 gets roasted for looking like a prison. Its rooms don't argue the point.");
fact(id, 'The walk from CLV', "CLV's townhouses sit up by Columbia Lake. Every 8:30 starts with a hike.");
nopeDel(id, 'habitat 69');

// ---------- campus-w-store ----------
id = 'campus-w-store';
fact(id, 'Hoodies & sweaters', 'The unofficial uniform of a Waterloo winter, sold in every faculty colour going.');
fact(id, 'Textbooks', 'Course materials get their own section. Your wallet gets its own cry.');
fact(id, 'T-shirts', "Shirts for students, plus 'proud parent' lines for the family photo at move-in.");
fact(id, 'Calculators', 'Buy the exam-approved one before the exam, not during. The Pink Tie is watching.');
fact(id, 'Lanyards & WatCard holders', 'For the WatCard that opens doors, buys lunch and pays for laundry. Do not lose it.');
fact(id, 'Lab supplies', 'Lab coats and goggles: the first-year chem uniform, right beside the pens.');
fact(id, 'Backpacks & bags', 'Backpacks and totes, often with geese on them. Of course with geese on them.');
fact(id, 'Warriors gear', 'Black and gold, for the fan section at the PAC. King Warrior approves.');
fact(id, 'Tech accessories', 'Chargers, cables and headphones, for the outlet you finally found in DC.');
fact(id, 'Pins & stickers', 'Laptop-lid real estate, sold by the square centimetre.');
fact(id, 'Thank Mr Goose pin', 'An enamel pin with the UWaterloo adage. Wear it to midterms; it cannot hurt.');
fact(id, 'Roots or Nike collabs', 'UW has done Roots and Nike collaboration lines: the hoodie that has to look good in Toronto.');
fact(id, 'Baby & kids\' gear', "Onesies and kids' tees. Future co-op student, maybe.");
fact(id, 'W Print', 'The W Store runs a print shop, W Print. Club hoodies have to come from somewhere.');
fact(id, 'Goose ornaments', "The W Store has sold goose ornaments for the holidays. The geese stay all winter on your tree too.");
fact(id, 'Mr Goose lucky socks', "'Thank Mr Goose' socks, pitched as luck from exams to co-op interviews.");
fact(id, 'Hat tile collection', "Merch for 'the hat', the 2023 aperiodic tile co-discovered by UW CS prof Craig Kaplan.");
for (const [from, to, alts] of [
  ['Grad goose plush', 'Plush goose', ['grad goose', 'graduation goose', 'convocation goose', 'grad plush', 'grad plushie']],
  ['Goose key tag', 'Plush goose', ['plush goose key tag', 'goose keychain', 'goose key chain', 'goose keyring', 'goose key tag']],
  ['Pride goose sticker', 'Pins & stickers', ['pride goose', 'pride sticker', 'rainbow goose', 'goose sticker']],
]) { del(id, from); alt(id, to, ...alts); }
tier(id, 'Goose ornaments', 4);
tier(id, 'Roots or Nike collabs', 4);

// ---------- de-duplication against facts elsewhere in the bank ----------
fact('campus-davis-centre', 'School of Computer Science (CS)', "CS has called DC home since it opened in 1988. Office-hours lines form in the hallways.");
fact('campus-davis-centre', 'ION station', "Half of Ring Road's bus shelters were pulled out to make room for it. The geese did not object.");
fact('campus-davis-centre', 'MC–DC bridge (RIP)', "One r/uwaterloo mourner said the bridge was 'like a son to me'. DC has been colder since.");
fact('campus-davis-centre', 'Glass walls', "UW's own history likened DC's glass walls to computer screens, and its interior to screen-savers.");
fact('campus-e7', 'The atrium', "E7's living room: tables, a piano, and a lot of people who aren't even in Engineering.");
fact('campus-e7', 'The piano', 'Free to play and impossible to ignore: the atrium soundtrack, for better or worse.');
fact('campus-e7', 'Hack the North', 'Every September it takes over E7. Sleeping bags turn up in places sleeping bags should not be.');
fact('campus-pac-cif', 'Space-frame roof', 'Hoisted over the main gym in 1967. It now looms over thousands of exam desks every April.');
fact('campus-pac-cif', 'Goose statue', 'The only goose by the PAC doors that has never once hissed at anybody.');
fact('campus-colleges', 'Reni the Moose', 'A moose mascot, for a college in a city with zero moose. That is commitment.');
fact('campus-colleges', 'Conrad the Cookie', "Grebel's namesake was the 'Father of Anabaptists'. Its mascot is a cookie. Both are beloved.");
fact('campus-colleges', 'Toast & Toast Time', 'When St. Paul\'s became United College in 2022, Toast kept its job. Some things are sacred.');
fact('campus-colleges', 'Classes', 'College courses count toward a UW degree, and any UW student can enrol in them.');
fact('campus-colleges', 'GreenHouse', "United's social-impact incubator: student founders live, work and pitch under one roof.");
nopeSay('campus-pac-cif', 'geese', 'The live ones stay outside. Try the statue by the door.');
fact('campus-davis-centre', 'Bytes', "DC's own food counter, now gone. A pun only a CS building could love.");
fact('campus-w-store', 'Hats', 'Toques for February, caps for the one warm week in April.');
fact('campus-w-store', 'Mugs & water bottles', 'Mugs, travel mugs and bottles, for coffee that has to outlast a three-hour lab.');
// ---------- aliases and answers from the adversarial guess pass ----------
alt('campus-davis-centre', 'DC–EIT bridge', 'eit', 'bridge to eit building');
alt('campus-e7', 'Conrad School of Entrepreneurship', 'conrad');
add('campus-pac-cif', 'Warriors Fuel café', 4, ['warriors fuel', 'cif cafe', 'cif café', 'warrior fuel', 'cif coffee'],
  "CIF's own café counter, one of the Food Services outlets. Protein not guaranteed.");
alt('campus-pac-cif', 'CIF Arena', 'columbia icefield', 'cif rink');
nopeAdd('campus-pac-cif', ['pac', 'cif', 'the pac', 'physical activities complex', 'columbia icefield complex'], "That's the building. Now name something inside it.");
save('x-campus');
console.log('x-campus', JSON.stringify(log));
