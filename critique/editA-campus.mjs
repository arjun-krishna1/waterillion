// Editor A — final edit of data/packs/campus.json. Run: node critique/editA-campus.mjs  (reads critique/orig-A/)
import { load, save, prompt, tier, fact, alt, unalt, rename, add, del, nopeDel, nopeAdd, nopeSay, nopeAlt, nopeUnalt, log } from './editA-lib.mjs';
load('campus');

// ── campus-buildings ──────────────────────────────────────────────────────────────────────────
{
  const id = 'campus-buildings';
  prompt(id, "Name a building on UW's Waterloo campus.");   // main + north + east campus; satellites are their own prompt
  tier(id, 'Douglas Wright Engineering (DWE)', 3);
  tier(id, 'Engineering 6 (E6)', 3);
  tier(id, 'Engineering 5 (E5)', 1);
  tier(id, 'Graduate House (GH)', 2);
  tier(id, 'Federation Hall (FED)', 2);
  alt(id, 'Mathematics & Computer (MC)', 'mathematics and computers', 'math and comp');
  alt(id, 'Dana Porter Library (DP)', 'dana porter libary', 'dp lib');
  alt(id, 'Quantum-Nano Centre (QNC)', 'quantum nano', 'quantum building', 'mike and ophelia lazaridis');
  alt(id, 'Pearl Sullivan Engineering (E7)', 'pearl sullivan engineering', 'e seven');
  alt(id, 'Engineering 5 (E5)', 'sedra student design centre', 'sedra design centre', 'sdc', 'student design centre');
  alt(id, 'Carl A. Pollock Hall (CPH)', 'pollock');
  alt(id, 'Environment 3 (EV3)', 'env3', 'es3', 'environmental studies 3');
  alt(id, 'Hagey Hall (HH)', 'hagey hall of the humanities', 'humanities');
  alt(id, 'Tatham Centre (TC)', 'tatham center', 'co-op centre');
  alt(id, 'Columbia Icefield (CIF)', 'cif gym', 'columbia icefield gym');
  alt(id, 'Physics (PHY)', 'phys');
  alt(id, 'Optometry (OPT)', 'opto', 'optom', 'optometry clinic');
  alt(id, 'B.C. Matthews Hall (BMH)', 'ahs', 'applied health sciences', 'ahs building', 'kin building', 'kinesiology building');
  alt(id, 'Environmental & Info Tech (EIT)', 'earth sciences museum');
  alt(id, 'Health Expansion (EXP)', 'expansion building', 'exp building');
  alt(id, 'Graduate House (GH)', 'gradhouse', 'graduate house');
  alt(id, 'United College (UTD)', 'united university college');
  alt(id, 'Village 1 (V1)', 'village 1 residence');
  alt(id, 'Brubacher House (BRH)', 'brubacher farmhouse');
  fact(id, 'Quantum-Nano Centre (QNC)', "Its window tables look over the Peter Russell Rock Garden, and students play its basement piano.");
  fact(id, 'Needles Hall (NH)', "The president works here. In 1971, a squirrel staff named Juliet raised her kits on its balcony.");
  fact(id, 'Biology 1 (B1)', "Home of the Science C&D, which mathNEWS rumours is cheaper than Math's.");
  fact(id, 'Village 1 (V1)', "UW's first residence (1965). A Beaverton satire claimed it shares an architect with a prison.");
  fact(id, 'Health Expansion (EXP)', "Applied Health Sciences' add-on, home to one of campus's two Starbucks.");
  fact(id, 'Mathematics 3 (M3)', "Its 392-seat lecture hall is the largest on campus. Opened in 2011.");
  nopeDel(id, 'perimeter');
  nopeSay(id, 'e8', "Not yet. Engineering always seems to be getting one more.");
}

// ── campus-residences ─────────────────────────────────────────────────────────────────────────
{
  const id = 'campus-residences';
  prompt(id, 'Name a UW residence, colleges included.');
  alt(id, 'Village 1 (V1)', 'vill 1', 'v one');
  alt(id, 'Claudette Millar Hall (CMH)', 'claudette miller', 'claudette miller hall', 'millar hall');
  alt(id, 'UW Place (UWP)', 'uw place', 'uwplace');
  alt(id, 'Columbia Lake Village (CLV)', 'clv north', 'clv south', 'clvn', 'clvs');
  alt(id, 'Mackenzie King Village (MKV)', 'mackenzie king residence');
  alt(id, 'United College (UTD)', 'united college', 'st pauls college');
  alt(id, 'St. Jerome\'s (STJ)', 'st js', 'stj residence', 'saint jeromes university');
  alt(id, 'Renison (REN)', 'reni');
  alt(id, 'Conrad Grebel (CGR)', 'cgu', 'grebel college');
  fact(id, 'Beck Hall', "One of UWP's two halls. Lazeez is closer to its front door than most lecture halls.");
  fact(id, 'Waterloo Court', "Waterloo Court, in UW Place, in Waterloo. It's named for the old township, if that helps.");
  fact(id, 'Habitat \'69 (REV\'s old nickname)', "Students' 1968 name for Village 2, after the Chevron found its model in the library.");
  tier(id, 'St. Jerome\'s halls (Finn, Siegfried)', 5);
  nopeSay(id, 'icon', "Private towers across Phillip St. Comfy, but not UW residence.");
}

// ── campus-named-after ────────────────────────────────────────────────────────────────────────
{
  const id = 'campus-named-after';
  prompt(id, 'Name a place on campus named after a person.');
  tier(id, 'Hagey Hall (HH)', 2);
  tier(id, 'Pearl Sullivan Engineering (E7)', 1);
  tier(id, 'Ron Eydt Village (REV)', 2);
  alt(id, 'Davis Centre (DC)', 'william davis');
  alt(id, 'Claudette Millar Hall (CMH)', 'claudette miller', 'claudette miller hall');
  alt(id, 'Pearl Sullivan Engineering (E7)', 'e7', 'engineering 7');
  alt(id, 'Quantum-Nano Centre (QNC)', 'ophelia lazaridis', 'mike and ophelia');
  alt(id, 'Douglas Wright Engineering (DWE)', 'e1', 'engineering 1');
  alt(id, 'Carl A. Pollock Hall (CPH)', 'pollock');
  add(id, 'Sedra Student Design Centre', 3, ['sedra', 'sedra design centre', 'sdc', 'adel sedra', 'student design centre', 'sedra smith'],
    "For Adel Sedra, ex-engineering dean and co-author of the circuits textbook every ECE student lugs around.");
  add(id, 'Peter Russell Rock Garden', 3, ['rock garden', 'peter russell', 'peter russell garden'],
    "Over 80 boulders between MC, ESC, B1 and QNC, gathered since 1982 and named for Peter Russell.");
  add(id, 'Dorney Ecology Garden', 5, ['dorney garden', 'robert dorney', 'dorney', 'robert s dorney ecology garden'],
    "Planted outside EV1 in 1988 for planning prof Robert Dorney, using native plant communities.");
  fact(id, 'Hamdullahpur Field House', "Feridun Hamdullahpur: UW president 2010–2021 and r/uwaterloo meme royalty: 'Praise Feridun'.");
  fact(id, 'Hagey Boulevard', "Gerry Hagey's second name on campus: the road through the north-campus research park.");
  tier(id, 'Hagey Boulevard', 4);
  tier(id, 'William Tutte Way', 4);
}

// ── campus-landmarks ──────────────────────────────────────────────────────────────────────────
{
  const id = 'campus-landmarks';
  prompt(id, "Name a campus landmark that isn't a building.");
  tier(id, 'Porcellino (the boar)', 2);
  
  tier(id, 'BMH Green', 4);
  tier(id, 'Grad House Green', 4);
  tier(id, 'Two Row Path', 4);
  tier(id, 'Indigenous Outdoor Gathering Space', 4);
  tier(id, 'Healing Forest', 4);
  tier(id, 'Triad', 5);
  rename(id, 'Goose statue (PAC)', 'Goose statue');            // "(PAC)" made "pac" an accepted guess
  unalt(id, 'Goose statue', 'geese');
  alt(id, 'Goose statue', 'bronze goose', 'goose monument', 'statue of a goose');
  alt(id, 'Porcellino (the boar)', 'porcelino', 'porchellino', 'bronze pig', 'bronze boar', 'ml pig', 'ml boar');
  alt(id, 'The MC Egg ("Break")', 'the egg', 'mc fountain', 'cracked egg');
  alt(id, 'Columbia Lake', 'columbia fields');
  alt(id, 'Peter Russell Rock Garden', 'rock gardens', 'boulders', 'the rocks');
  alt(id, 'Warrior Field', 'warrior stadium');
  alt(id, 'ION tracks (UW station)', 'lrt station', 'ion stop', 'train station', 'bus terminal', 'uw bus terminal');
  fact(id, 'Laurel Lake', "The pond below Grebel. Its romantic 'legend' was invented for an April Fool's paper.");
  fact(id, 'Indigenous Outdoor Gathering Space', "An outdoor classroom and ceremony space at the end of the renamed Two Row Path.");
  fact(id, 'Ring Road', "Campus's 'main street': nearly every 1960s teaching building was built inside its loop.");
  fact(id, 'Triad', "Ron Baird's 1965 piece by B1, one of campus's first sculptures. Its neighbours: the trash cans.");
  nopeAdd(id, ['geese', 'canada geese', 'live geese'], "They move, hiss and file no permits. Try their bronze cousin by the PAC.");
  nopeAdd(id, ['bridge', 'e5 bridge', 'mc dc bridge', 'tunnel'], "Technically part of the buildings. Try something with grass or water.");
  nopeDel(id, 'pink tie');
}

// ── campus-satellite ──────────────────────────────────────────────────────────────────────────
{
  const id = 'campus-satellite';
  prompt(id, 'Name a UW campus or site off the main campus.');
  tier(id, 'East Campus (EC1–EC5)', 3);
  tier(id, 'Environmental Reserve', 4);
  tier(id, 'Waterloo Dubai', 3);
  tier(id, 'Summit Centre (Huntsville)', 4);
  tier(id, 'TUG Annex (Guelph)', 5);
  tier(id, 'Spongy Lake', 5);
  tier(id, 'Old King St. post office', 5);
  tier(id, 'Rockwood property', 4);
  alt(id, 'School of Architecture (Cambridge)', 'arch', 'cambridge architecture', 'galt', 'silk mill');
  alt(id, 'Health Sciences Campus (Kitchener)', 'pharm', 'kitchener pharmacy', 'downtown kitchener', 'school of pharm');
  alt(id, 'Stratford campus', 'stratford school of interaction design');
  alt(id, 'David Johnston R+T Park', 'r+t', 'r&t park', 'research and tech park', 'tech park');
  alt(id, 'East Campus (EC1–EC5)', 'ec', 'ec4', 'ec2', 'ec3');
  add(id, 'Columbia Lake Village', 3, ['clv', 'columbia lake village', 'clv north', 'clv south'],
    "Townhouses north of Columbia that mathNEWS calls 'super far away from everything you care about'.");
  fact(id, 'Waterloo Dubai', "UW ran a campus in Dubai from 2009 to 2012: Cali or Bust's sunnier cousin.");
  fact(id, 'Summit Centre (Huntsville)', "The Waterloo Summit Centre for the Environment: lab space in Muskoka cottage country.");
  fact(id, 'Health Sciences Campus (Kitchener)', "Pharmacy's downtown Kitchener home since 2008, one ION ride and a world away from the Plaza.");
}

// ── campus-study-spots ────────────────────────────────────────────────────────────────────────
{
  const id = 'campus-study-spots';
  tier(id, 'Engineering 5 (E5)', 3);
  tier(id, 'Mathematics 3 (M3)', 3);
  tier(id, 'Environment 3 (EV3)', 3);
  tier(id, 'Hagey Hall Hub', 3);
  tier(id, 'Pharmacy Library', 4);
  del(id, 'A C&D');                 // a counter, not a study spot; C&D lives on campus-food, campus-mc, cheap-hacks
  nopeAdd(id, ['cnd', 'c&d', 'c and d', 'math cnd'], "That's where you refuel. Now name where you actually sit down.");
  alt(id, 'Home / my room', 'my bed', 'house', 'my house', 'my apartment', 'apt', 'kitchen table', 'my dorm');
  alt(id, 'Dana Porter Library (DP)', 'the library', 'dp floor 10', 'dp 10th floor');
  alt(id, 'Davis Centre Library (DC)', 'dc lib', 'davis library');
  alt(id, 'A campus café', 'coffee', 'tims', 'cafes');
  alt(id, 'Arts Quad', 'grass', 'a bench', 'bench', 'outdoors on campus');
  alt(id, 'Residence study rooms', 'study lounge', 'floor lounges');
  add(id, 'PAS', 3, ['pas building', 'psych building', 'psychology building', 'psychology anthropology sociology'],
    "A Writing Centre pick: its maze-like halls keep distractions out. And, often, you.");
  add(id, 'AHS fireplace lounge', 4, ['fireplace lounge', 'ahs lounge', 'ahs', 'bmh', 'fireplace'],
    "A Maclean's best-study-spot pick: a real fireplace, in a faculty that studies exercise.");
  add(id, 'Earth Sciences Museum', 5, ['earth sciences museum couches', 'dinosaur museum', 'museum', 'by the dinosaurs'],
    "Couches beside an Albertosaurus. The museum's 5,000-plus specimens don't shush anyone.");
  fact(id, 'Grad House', "Campus's oldest building: an 1898 farmhouse with a rooftop. Quiet enough at 2 p.m. to read.");
  fact(id, 'A campus café', "Browsers in DP, Liquid Assets in Hagey, Ev3rgreen in EV3: campus cafés run on puns.");
  fact(id, 'Davis Centre Library (DC)', "Its quiet corners are passed down by word of mouth and 'carefully guarded during exam season'.");
  fact(id, 'Environment 3 (EV3)', "Study under a 1,400 m² green roof whose rain waters a wetland out back.");
  nopeSay(id, 'pac', "You'll write the exam there. Studying in it requires a parka.");
}

// ── campus-slc ────────────────────────────────────────────────────────────────────────────────
{
  const id = 'campus-slc';
  prompt(id, 'Name something in the SLC, past or present.');
  tier(id, 'CIBC / ATMs', 3);
  tier(id, 'Clubs Centre', 3);
  tier(id, 'Fed Bus', 3);
  tier(id, 'Microwaves', 1);
  del(id, 'Rap Room');
  del(id, 'MATES peer support');
  add(id, 'Jim Carrey (once)', 5, ['jim carrey', 'carrey', 'jim carey', 'stand up comedy', 'comedy show', 'comedian'],
    "Imprint's '80s retrospective says a young Jim Carrey did free noon-hour comedy in the Campus Centre.");
  alt(id, 'Turnkey Desk', 'turnkey desk', 'lost and found', 'room booking');
  alt(id, 'Brubakers (food court)', 'brubakers food court', 'shawarma');
  alt(id, 'Flock Stop', 'flockstop', 'convenience', 'icee', 'dippin dots');
  alt(id, 'Great Hall', 'main hall');
  fact(id, 'Multi-Faith Room', "A quiet room for prayer and reflection, inside the busiest building on campus.");
  fact(id, 'WUSA Thrift', "Secondhand clothes inside the student union building: the cheapest outfit change on campus.");
  fact(id, 'Women\'s Centre', "A WUSA service centre with its own lending library.");
  fact(id, 'Graduate Student Association', "Grad students have their own union, and their own office down the hall from WUSA's.");
  fact(id, 'Microwaves', "The lunchtime microwave queue is an SLC rite of passage. Bring a fork and patience.");
  fact(id, 'Flock Stop', "Started as Aussie's Down Under, then International News; Flock Stop since 2022, 24/7.");
}

// ── campus-food ───────────────────────────────────────────────────────────────────────────────
{
  const id = 'campus-food';
  prompt(id, 'Name a place to eat or get coffee on campus, past or present.');
  tier(id, 'Grad House', 3);
  tier(id, 'CEIT Café', 4);
  tier(id, 'DC Bytes', 3);
  tier(id, 'ML\'s Diner', 2);
  alt(id, 'Tim Hortons', 'tim hortons dc', 'tims ml', 'tims sch');
  alt(id, 'ML\'s Diner', 'ml diner', 'mls', 'cake shake', 'the diner');
  alt(id, 'Residence dining hall', 'res cafe');
  add(id, 'Funcken Café (St. Jerome\'s)', 3, ['funcken', 'funken', 'funcken cafe', 'st jeromes cafe', 'sju cafe'],
    "Maclean's 2022 'best campus food': organic coffee, matcha lemonade and house-made matcha cheesecake.");
  add(id, 'Bon Appétit', 5, ['bon appetit', 'bon app', 'dc bon appetit'],
    "Maclean's 2019 picked this Davis Centre counter as the best cheap lunch on campus.");
  add(id, 'Watson\'s Eatery (United)', 4, ['watsons', 'watsons eatery', 'united college cafeteria', 'united caf'],
    "United College's dining hall. Its evening Toast Time trolley even inspired a mascot.");
  fact(id, 'Tim Hortons', "One in DC, EC5, ML, SCH and the SLC. The SLC line is the one with its own weather system.");
  fact(id, 'Rolltation', "The Health Expansion building's food counter, next to campus's second Starbucks.");
  fact(id, 'Science C&D', "In B1. mathNEWS passes on a rumour that it undercuts Math's prices. Mathies remain sceptical.");
  fact(id, 'ES Coffee Shop', "Student-run and non-profit in EV1, with nothing pricier than a sandwich. It doesn't take WatCard.");
  nopeAlt(id, 'lazeez', 'plaza', 'the plaza', 'university plaza');
  nopeSay(id, 'lazeez', "Across the street in the Plaza. Worth the walk, not the points.");
}

// ── campus-bridges-tunnels ────────────────────────────────────────────────────────────────────
{
  const id = 'campus-bridges-tunnels';
  prompt(id, 'Name a campus bridge or tunnel, standing or torn down.', 'Say which buildings it joins.');
  tier(id, 'MC–DC bridge (RIP)', 2);
  tier(id, 'E2–Physics bridge', 5);
  alt(id, 'MC–DC bridge (RIP)', 'dead bridge', 'bridge funeral', 'mc to dc', 'dc to mc', 'rip mc dc bridge');
  alt(id, 'E3–E5 bridge', 'e3 to e5', 'e5 to e3', 'e3e5', 'e5e3');
  alt(id, 'Arts tunnel (SCH–AL)', 'sch to al', 'al to sch', 'arts lecture tunnel');
  alt(id, 'MC–QNC bridge', 'mc to qnc', 'qnc to mc');
  alt(id, 'SLC–PAC link', 'slc to pac', 'pac to slc', 'pac slc');
  fact(id, 'E7–E6 bridge', "A third-floor hop from Pearl Sullivan Engineering to chemical engineering's E6.");
  fact(id, 'EIT–ESC bridge and tunnel', "Joined by a bridge AND a tunnel. Earth scientists like redundancy.");
  nopeSay(id, 'ring road', "Ring Road runs under the E3–E5 bridge. Name the bridge!");
}

// ── campus-mc ─────────────────────────────────────────────────────────────────────────────────
{
  const id = 'campus-mc';
  prompt(id, "Name something you'd find in MC, the math building.");
  del(id, 'A buried stream');
  add(id, 'Tie Guard', 5, ['tie guard', 'pink tie guard', 'guards', 'tie guards'],
    "During Orientation, a 24-hour Tie Guard keeps the pink tie from being 'kidnapped'. Again.");
  add(id, 'Vending machines', 3, ['vending machine', 'vending', 'snack machine'],
    "At 2 a.m., with the C&D long closed, MC's real cafeteria.");
  alt(id, 'Comfy Lounge', 'comfy couches', 'the couches', 'nap spot');
  alt(id, 'Pink tie', 'pink tie on the building', 'giant tie', 'big pink tie');
  alt(id, 'The maze (getting lost)', 'lost', 'confusing', 'hallways', 'confusing halls');
  alt(id, 'Mathies and CS students', 'cs majors', 'math majors', 'nerds', 'mathematicians');
  alt(id, 'CS Club office (MC 3036)', 'cs club fridge', 'mc 3036');
  fact(id, 'CS Club office (MC 3036)', "Pay your membership in person, borrow a book from the shelves, grab a pop from the fridge.");
  fact(id, 'Microwaves', "The C&D's microwaves feed MC's lunch rush. mathNEWS's frosh guide lists them beside the chili.");
  fact(id, 'Profs\' offices', "The Faculty of Mathematics, founded in 1967, was the first of its kind in Canada.");
  nopeAlt(id, 'dc bridge', 'dc', 'davis centre', 'dc library');
  nopeSay(id, 'dc bridge', "Next door, and bridgeless since Dec 2024. Students held the bridge a funeral.");
}

// ── campus-dp ─────────────────────────────────────────────────────────────────────────────────
{
  const id = 'campus-dp';
  add(id, 'Course reserves', 3, ['reserves', 'course reserve', 'textbooks', 'textbook', 'short loans', 'reserve books'],
    "Profs park required textbooks on short loan here, so a whole class shares one copy, in shifts.");
  add(id, 'Water fountain (floor 3)', 4, ['water fountain', 'water', 'fountain', 'water bottle filler'],
    "The library's own floor guide flags the water fountain on floor 3. Hydrate, then climb.");
  alt(id, 'Floor 10', 'tenth', 'floor ten', '10th floor view');
  alt(id, 'Study carrels', 'study carrels', 'wooden carrels', 'study pods');
  alt(id, 'Students cramming', 'cramming', 'stressed students', 'sleeping students');
  alt(id, 'Books (the stacks)', 'library books', 'journals');
  fact(id, 'Elevators', "Ten floors and a lot of waiting. A 'ghost' once haunted them, courtesy of an April Fool's issue.");
  nopeSay(id, 'ghost', "Invented for April Fool's. Night custodians still needed a memo explaining the joke.");
  nopeAdd(id, ['microwave', 'microwaves', 'food court', 'tims'], "No food court in DP. Browsers is the only snack in the stacks.");
}

// ── campus-creatures ──────────────────────────────────────────────────────────────────────────
{
  const id = 'campus-creatures';
  alt(id, 'Canada geese', 'goose family', 'goose nest', 'geese and goslings');
  alt(id, 'Albertosaurus (fossil)', 'dino skeleton');
  alt(id, 'Squirrels', 'grey squirrel', 'gray squirrels');
  alt(id, 'Great blue herons', 'cranes', 'crane');
  fact(id, 'Chipmunks', "Small, striped and, unlike a certain bird, never known to hiss at a first-year.");
  fact(id, 'Ducks', "They share Laurel Creek with the geese and somehow never got a merch line.");
  fact(id, 'Rabbits', "Campus's most polite lawn grazers. Nobody has ever needed a Rabbit Watch map.");
  fact(id, 'Seagulls', "They patrol the Plaza parking lots for dropped fries. Here, though, geese outrank them.");
  fact(id, 'T. rex (fossil)', "The Earth Sciences Museum lists a Tyrannosaurus rex. Most students find the museum by accident.");
  fact(id, 'Dogs', "Therapy dogs visit in exam season. A 2013 dog patrol also tried to talk the geese into leaving.");
}

// ── campus-rip ────────────────────────────────────────────────────────────────────────────────
{
  const id = 'campus-rip';
  prompt(id, "Name a campus place that's gone or been renamed.");
  add(id, 'International News (now Flock Stop)', 3, ['international news', 'intl news', 'international news slc'],
    "The SLC's 24/7 store: Aussie's Down Under, then Federation Express, then International News, Flock Stop since 2022.");
  add(id, 'Main Path (now Two Row Path)', 4, ['main path', 'two row path', 'two row'],
    "Renamed in 2025 to honour the Two Row Wampum, a 1613 treaty belt of two parallel rows.");
  add(id, 'The Festival Room', 5, ['festival room', 'sch festival room', 'festival fare'],
    "South Campus Hall's '60s dining room, where UW's student pub nights ran before Fed Hall.");
  add(id, 'Waterloo Dubai campus', 4, ['dubai', 'uw dubai', 'dubai campus'],
    "UW ran a campus in Dubai, United Arab Emirates, from 2009 to 2012.");
  tier(id, 'The 1957 portables', 4);
  fact(id, 'Ring Road bus shelters', "Half came down for the ION. The survivors on the west side serve only the Fed Bus.");
  rename(id, 'Williams Fresh Cafe (EV3)', 'Williams Fresh Cafe, EV3');   // "(EV3)" accepted a standing building
  rename(id, 'Convolution (sculpture)', 'Convolution');                  // "(sculpture)" accepted any sculpture
  rename(id, 'Joy (sculpture)', 'Joy statues');
  fact(id, 'Williams Fresh Cafe, EV3', "EV3's café until Ev3rgreen took the spot. Note the 3 hiding in the new name.");
  fact(id, 'The Bombshelter', "The SLC's pub opened in 1975, closed in Jan 2019 and came back as The Bomber.");
}

save('campus');
console.log('campus', JSON.stringify(log));
