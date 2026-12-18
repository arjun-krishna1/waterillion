import { upd, fact, add, rm, nope, nopeEdit, nopeRm, prompt, P, A, retire } from './lib.mjs';
// ---------- campus-buildings
fact('campus-buildings', 'Mathematics & Computer (MC)', 'Home of Math and CS since 1968, couches and C&D included. Also the most-typed answer here.', 'dup Red Room line (kept in lore-firsts)');
fact('campus-buildings', 'Student Life Centre (SLC)', 'Open 24/7, with a food court, a pub and the longest Tims line on campus.', 'dup Turnkey/Campus Centre lines');
fact('campus-buildings', 'Dana Porter Library (DP)', "The 'sugar cube.' The DP-versus-DC study war has no ceasefire.", 'sinking myth lives in lore-myths');
fact('campus-buildings', 'Pearl Sullivan Engineering (E7)', "Engineering's newest building since 2018, with an atrium big enough to study in.", 'dup rename line (kept in campus-rip / lore-namesakes)');
fact('campus-buildings', 'Science Teaching Complex (STC)', "Science's teaching hub, with one of campus's two Starbucks downstairs.", 'dup Maclean\'s study-spot line');
fact('campus-buildings', 'Tatham Centre (TC)', 'Co-op headquarters: small interview rooms, long hallways and a lot of borrowed blazers.', 'dup with lore-firsts');
fact('campus-buildings', 'Engineering 3 (E3)', 'Labs and machine shops at the engineering end of Ring Road.', 'dup bridge line');
fact('campus-buildings', 'Village 1 (V1)', 'Four quads, 26 houses numbered 1 to 8 in each. Every frosh gets lost in it once.', 'prison-architect line moved to lore-myths; dup with residences');
fact('campus-buildings', 'Ron Eydt Village (REV)', 'Opened in 1969: four quads around a central caf.', 'dup Habitat ’69 line');
upd('campus-buildings', 'Ron Eydt Village (REV)', { alt: ['ronedyt', 'ron edyt'] , why: 'critic: "ronedyt" typo' });
fact('campus-buildings', 'Claudette Millar Hall (CMH)', 'Opened in 2017 with 539 beds, the newest res until the 2027 one opens.', 'dup AC line');
fact('campus-buildings', 'Chemistry 2 (C2)', 'Chemistry’s home, and one end of a path r/uwaterloo treats as goose territory.', 'dup goose-pair quote');
fact('campus-buildings', 'Environment 1 (EV1)', 'Built in 1966 as Arts II, renamed Environment 1 in 2008, and home of the ES Coffee Shop.', 'removed the Isaiah Bowman naming (UW Archives notes his racist views; plaque removed 2022)');
fact('campus-buildings', 'Psych, Anthro & Soc (PAS)', 'Famous on r/uwaterloo as a maze. Even the floor plan looks lost.', 'sculpture line moved to campus-art');
fact('campus-buildings', 'Columbia Lake Village (CLV)', 'Townhouses on north campus, a whole lake away from Ring Road.', 'dup mathNEWS line (kept in campus-residences)');
fact('campus-buildings', 'Lyle S. Hallman Institute (LHI)', "Applied Health Sciences' research building, named for a Kitchener home builder.", 'removed unverified $6.5M claim');
fact('campus-buildings', 'University Club (UC)', "Built as the Faculty Club; today it's a restaurant and event space.", 'critic: dull & used twice');
// ---------- campus-residences
rm('campus-residences', "St. Jerome's halls (Finn, Siegfried)", 'hall names unverified (editor A flag)');
rm('campus-residences', 'Habitat ', 'same story is a lore-pranks answer and the campus-rip Village 2 fact');
upd('campus-residences', 'Waterloo Court', { t: 5 });
fact('campus-residences', 'Village 1 (V1)', 'UW’s first residence (1965): interconnecting rooms, a Great Hall and a groundhog mascot.');
fact('campus-residences', 'Ron Eydt Village (REV)', '960 beds, all doubles. mathNEWS files it as the social res.', 'mascot line moved to lore-mascots');
upd('campus-residences', 'Ron Eydt Village (REV)', { alt: ['ronedyt', 'ron edyt', 'ron eydt'] });
fact('campus-residences', 'UW Place (UWP)', '1,650 students in courts named for local townships, and the closest res to Lazeez.', 'mascot line moved to lore-mascots');
fact('campus-residences', 'Claudette Millar Hall (CMH)', 'Six lounges on every floor, and the only traditional-style res with AC.', 'dup with campus-buildings');
fact('campus-residences', 'Mackenzie King Village (MKV)', 'Four-bedroom suites with AC between REV and V1. Reputedly the quietest res.', 'mascot line moved to lore-mascots');
fact('campus-residences', 'Minota Hagey Residence (MHR)', 'About 70 upper-years, in a res named for the wife of UW’s founding president.', 'dup with campus-buildings');
fact('campus-residences', 'United College (UTD)', 'Formerly St. Paul’s, renamed in 2022. Its residence comes with a nightly snack tradition.', 'dup Toast Time line (kept in lore-mascots)');
// ---------- campus-named-after: merged into lore-namesakes (critic: near-duplicate)
retire('campus-named-after', 'merged into lore-namesakes, which now accepts building/road names as aliases and gained Tutte, Wes Graham, Frank Tompa, Peter Russell, Robert Dorney and St. Paul');
// ---------- campus-landmarks: statues moved to the new campus-art prompt
prompt('campus-landmarks', { prompt: "Name a campus landmark that isn't a building or a statue." });
for (const n of ['Porcellino', 'The MC Egg', 'Goose statue', 'Pickle Forks', 'Early Morning Dream', 'Triad', 'Walking Girl']) rm('campus-landmarks', n, 'moved to campus-art');
nope('campus-landmarks', ['porcellino', 'boar', 'pig', 'mc egg', 'egg', 'break', 'goose statue', 'statue', 'sculpture', 'pickle forks', 'early morning dream', 'walking girl', 'triad', 'goose', 'the goose statue'], 'Statues get their own question. Out here, think grass, water and paths.');
nopeEdit('campus-landmarks', 'clock tower', { say: 'UW has no clock tower. It has a fibreglass egg and a lot of geese instead.' });
nopeEdit('campus-landmarks', 'geese', { say: 'They move, hiss and file no permits. Try somewhere they nest.' });
upd('campus-landmarks', 'Healing Forest', { t: 5 });
upd('campus-landmarks', 'EV3 wetland', { t: 5 });
fact('campus-landmarks', 'Laurel Trail', "Campus's walking route to Uptown, running beside the ION tracks.", 'dup heron line (kept in city-ion-stations)');
fact('campus-landmarks', 'Village Green', 'The lawn between the villages: frisbees in September, snow forts in January.', 'dup Bird Dance line');
fact('campus-landmarks', 'Laurel Lake', 'The pond below Grebel, fed by Laurel Creek. The geese treat it as a private beach.', 'dup April Fool\'s legend (kept in lore-myths)');
// ---------- campus-satellite → campus-art (see ops-new.mjs)
// ---------- campus-study-spots
upd('campus-study-spots', 'Dana Porter Library (DP)', { alt: ['dp 9th floor', 'dp 7th floor', 'dp 8th floor', 'dp 6th floor', 'silent floor', 'silent floors', 'dp silent floor', 'dp silent study', '10th floor', 'dp tenth floor'], why: 'critic: "dp 9th floor", "silent floor" rejected' });
upd('campus-study-spots', 'Environment 3 (EV3)', { a: 'Environment buildings (EV)', alt: ['ev3', 'ev', 'ev2', 'environment 3', 'environment 2', 'environment', 'environment building', 'env building'], f: 'EV3 was built to LEED Platinum, so the study rooms are greener than you are.', why: 'critic: bare "EV" rejected; dup green-roof line' });
fact('campus-study-spots', 'Comfy Lounge', "MathSoc's lounge beside the C&D: couches, a microwave queue and the occasional study session.", 'dup Maclean\'s nap line (kept in campus-mc)');
fact('campus-study-spots', 'Arts Quad', 'Grass, sun and a laptop at 2% battery: the spring study spot.', 'dup "first warm day" line');
fact('campus-study-spots', 'CEIT / EIT', 'A Maclean’s study-spot pick, steps from the Earth Sciences Museum.', 'trimmed');
// ---------- campus-slc
fact('campus-slc', 'Turnkey Desk', 'Lost WatCard, borrowed board game, booked room: Turnkey handles all of it, at any hour.', 'dup with lore-firsts');
fact('campus-slc', 'Tim Hortons', 'The SLC Tims line has its own microclimate: warm, slow and highly caffeinated.', 'dup five-locations line (kept in campus-food)');
fact('campus-slc', 'Brubakers (food court)', 'The SLC food court. At 12:05 p.m., lunch is a contact sport.', 'dup with campus-food');
fact('campus-slc', 'Flock Stop', 'WUSA’s 24/7 shop: about 750 sq ft and up to 2,100 sales a day.', 'dup lineage line (kept in campus-rip)');
fact('campus-slc', 'Link to the PAC', 'Walk from the food court to the gym without a coat, then regret lunch.', 'dup with bridges-tunnels');
fact('campus-slc', 'Black & Gold Room', 'Named for UW’s colours. Its official art is a flock of geese, naturally.', 'Great Gaggle details moved to campus-art');
fact('campus-slc', 'Multi-Faith Room', 'The quietest room in a building that never closes.', 'critic: dull fact');
fact('campus-slc', "Women's Centre", 'A student-run WUSA service centre with its own library. Everyone is welcome.', 'critic: dull fact');
// ---------- campus-food
rm('campus-food', 'University Club', 'critic: dull fact used twice; unverifiable');
fact('campus-food', 'Grad House', 'Pub food in an 1898 farmhouse, a few steps from DP. Undergrads are welcome.', 'dup Maclean\'s cheap-lunch line (kept in food-cheap-hacks)');
fact('campus-food', 'Browsers Café', 'DP’s ground-floor café, named for what you do in a library.', 'dup with campus-dp');
fact('campus-food', 'CEIT Café', 'The café in the EIT building, for studiers who have given up on the C&D line.', 'dup museum line');
// ---------- campus-bridges-tunnels
fact('campus-bridges-tunnels', 'MC–DC bridge (RIP)', 'Closed on Oct 25, 2024, after decades of ferrying mathies to DC without a coat.', 'funeral told once in lore-pranks');
fact('campus-bridges-tunnels', 'DC–EIT bridge', 'Lets DC regulars reach EIT without stepping into the snow.', 'dup museum line');
// ---------- campus-mc
fact('campus-mc', 'Bridge to QNC', "MC's last surviving bridge. Mathies treat it with appropriate reverence.", 'dup with bridges-tunnels');
fact('campus-mc', 'Quasar (wooden sculpture)', 'Six carved wooden squares on the wall by the QNC bridge entrance. Most people walk right past.', 'artist details in campus-art');
upd('campus-mc', 'Quasar (wooden sculpture)', { a: 'Quasar', alt: ['quasar sculpture', 'wooden sculpture', 'sculpture'], why: 'parenthetical trap: "(wooden sculpture)" was an alias' });
// ---------- campus-dp
fact('campus-dp', 'OED Centre (1980s)', "A 1980s research centre in DP's basement helped put the whole OED on computer.", 'dup with lore-firsts');
// ---------- campus-creatures: alive or fossil (statues moved to campus-art)
prompt('campus-creatures', { prompt: 'Name an animal on campus, alive or fossil.' });
for (const n of ['Porcellino', 'Goose statue', 'The Great Gaggle']) rm('campus-creatures', n, 'statue/art → campus-art');
nope('campus-creatures', ['porcellino', 'boar', 'pig', 'goose statue', 'great gaggle', 'statue', 'bronze boar'], "That one's bronze or paint. Statues have their own question; this one breathes.");
fact('campus-creatures', 'Canada geese', "About 1,000 'I survived nesting season' shirts and mugs sold in their first year.", 'dup Maclean\'s mascot line (kept in lore-mascots)');
fact('campus-creatures', 'Groundhogs', 'Spot one on a grassy bank and it has already spotted you.', 'V1 mascot line moved to lore-mascots');
fact('campus-creatures', 'Raccoons', "Masked and nocturnal: Columbia Lake's late-night crowd.", 'dup pet-raccoon line (kept in lore-myths)');
fact('campus-creatures', 'Peacocks', 'UW’s first director of buildings and grounds brought in peacocks. The geese outlasted them.', 'verified on UW\'s legends page');
fact('campus-creatures', 'Bald eagles', 'Real ones, logged in BioBlitz 2026. Not to be confused with the goose statue Imprint once called an eagle.');
// ---------- campus-rip
for (const n of ['Joy statues', 'Convolution', 'David of Sassoun', 'Pickle Forks (moved)']) rm('campus-rip', n, 'moved to campus-art');
rm('campus-rip', 'Isaiah Bowman Building', 'namesake removed (UW Archives: racist views, plaque removed 2022)');
rm('campus-rip', 'Co-op Café', 'same answer and fact as campus-food');
nope('campus-rip', ['joy', 'joy statue', 'convolution', 'david of sassoun', 'pickle forks', 'sculpture', 'statue'], 'Gone sculptures have their own question. Here, think rooms, bridges and buildings.');
fact('campus-rip', 'MC–DC bridge', 'Torn down in Dec 2024 to make room for Math 4, which promises a replacement.', 'funeral told once in lore-pranks');
fact('campus-rip', 'DC Bytes', 'Gone with the M4 construction that also took the MC–DC bridge.', 'dup with campus-food');
fact('campus-rip', 'Main Path (now Two Row Path)', 'If your campus map says Main Path, it was printed before 2025.', 'dup with campus-landmarks');
fact('campus-rip', 'The Festival Room', 'South Campus Hall’s original 1960s dining room, long since turned into other space.', 'dup with food-bars');
// parenthetical-trap warnings from the updated validator
upd('campus-bridges-tunnels', 'MC–DC bridge (RIP)', { a: 'MC–DC bridge', why: 'parenthetical "(RIP)" was a shared auto-alias' });
upd('campus-bridges-tunnels', 'MC–M3 bridge (RIP)', { a: 'MC–M3 bridge', why: 'parenthetical "(RIP)" was a shared auto-alias' });
upd('campus-bridges-tunnels', 'RCH tunnels (E2, DWE)', { a: 'RCH tunnels to E2 and DWE', why: 'parenthetical collided with the DWE–E2 bridge' });
upd('campus-creatures', 'Albertosaurus (fossil)', { a: 'Albertosaurus', alt: ['fossil', 'albertosaurus fossil'], why: 'parenthetical trap: "(fossil)" auto-alias' });
upd('campus-creatures', 'Cave bear (fossil)', { a: 'Cave bear skeleton', alt: ['cave bear fossil'], why: 'parenthetical trap' });
upd('campus-creatures', 'T. rex (fossil)', { a: 'T. rex', alt: ['t rex fossil'], why: 'parenthetical trap' });
upd('campus-creatures', 'Coelophysis (fossil)', { a: 'Coelophysis', alt: ['coelophysis fossil'], why: 'parenthetical trap' });
fact('campus-creatures', 'Great blue herons', 'Tall, patient and grey: the one campus bird that ignores students entirely.', 'dup heron line (kept in city-ion-stations)');
