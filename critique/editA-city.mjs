// Editor A — final edit of data/packs/city.json. Run: node critique/editA-city.mjs  (reads critique/orig-A/)
import { load, save, prompt, tier, fact, alt, unalt, rename, add, del, nopeDel, nopeAdd, nopeSay, nopeAlt, nopeUnalt, log } from './editA-lib.mjs';
load('city');

// ── city-ion-stations ─────────────────────────────────────────────────────────────────────────
{
  const id = 'city-ion-stations';
  prompt(id, 'Name an ION light rail station.');
  tier(id, 'Central Station', 2);
  tier(id, 'Grand River Hospital', 3);
  alt(id, 'University of Waterloo', 'uw ion station', 'university station', 'uwaterloo ion');
  alt(id, 'Laurier–Waterloo Park', 'laurier park', 'wlu waterloo park');
  alt(id, 'Waterloo Public Square', 'public sq', 'wps', 'uptown waterloo');
  alt(id, 'Central Station', 'kitchener station', 'kitchener go', 'go station', 'kitchener central station', 'central kitchener');
  alt(id, 'Kitchener City Hall', 'downtown kitchener', 'kitchener city hall');
  alt(id, 'Research and Technology', 'research & tech', 'r&t station', 'rnt');
  alt(id, 'Conestoga', 'conestoga mall');
  fact(id, 'Laurier–Waterloo Park', "Shared by Laurier and Waterloo Park, the city's park since 1890. Waterlillion's 480-point stop.");
  fact(id, 'Grand River Hospital', "The hospital stop, where the line runs along King St W. In Waterlillion, it's 300 points.");
  fact(id, 'Northfield', "The last stop before Conestoga, at Northfield Drive. Two stops past campus, so no game ever gets here.");
  fact(id, 'Allen', "Named for Allen Street at Uptown's south edge. 350 points into a Waterlillion ride.");
  fact(id, 'Block Line', "The first stop after Fairway: 40 points in Waterlillion. If you typed it, you've ridden the whole line.");
  nopeDel(id, 'king');
}

// ── city-grt-routes ───────────────────────────────────────────────────────────────────────────
{
  const id = 'city-grt-routes';
  prompt(id, 'Name a bus or train route that serves UW.');
  tier(id, '202 iXpress University', 3);
  tier(id, '30 Ring Road', 3);
  alt(id, 'GO 25 Waterloo/Mississauga', '25a', '25c', '25l', 'go 25a', 'go 25c', 'go 25l', 'mississauga bus', 'square one');
  alt(id, '301 ION', 'the ion', 'lightrail', 'route 301 ion');
  alt(id, 'Fed Bus', 'fed bus toronto', 'the fed bus');
  alt(id, '19 Hazel', 'hazel bus', 'the 19 bus');
  fact(id, 'Fed Bus', "WUSA's Friday-to-Sunday bus to the GTA. It still carries the union's old 'Feds' name.");
  fact(id, '202 iXpress University', "The University Ave iXpress: past both schools, out to Westmount Place and The Boardwalk.");
  fact(id, '30 Ring Road', "Named for the loop it drives. Half of Ring Road's old shelters came down for the ION.");
  add(id, 'FlixBus', 4, ['flix', 'flix bus', 'flixbus toronto'],
    "Its Waterloo–Toronto runs began in 2022, with pickups right at UW. Green bus, no route number.");
  nopeSay(id, 'flixbus', "That stops in Kitchener or nowhere near UW. Try a GRT, GO or Fed Bus route.", ['via', 'via rail', 'greyhound', 'megabus']);
  fact(id, '301R ION Replacement Shuttle', "Exists only when the trains don't. If you've ridden one, the ION was having a day.");
}

// ── city-known-for ────────────────────────────────────────────────────────────────────────────
{
  const id = 'city-known-for';
  alt(id, 'Oktoberfest', 'onkel hans', 'sausage', 'sausages', 'bratwurst', 'schnitzel', 'lederhosen');
  alt(id, 'Perimeter Institute', 'stephen hawking', 'hawking', 'perimeter institute for theoretical physics');
  alt(id, 'Tech startups', 'tech hub', 'tech companies', 'software', 'software companies', 'tech city');
  alt(id, 'Mennonites', 'horse and buggy', 'amish country', 'old order mennonites');
  alt(id, 'University of Waterloo', 'waterloo engineering', 'uw math');
  alt(id, 'Insurance companies', 'insurance capital');
  add(id, 'Pebble smartwatch', 5, ['pebble', 'pebble watch', 'eric migicovsky', 'migicovsky'],
    "Eric Migicovsky built its first prototype as a UW engineering student. Its 2012 Kickstarter raised over $10M.");
  fact(id, 'Being boring', "The classic complaint. The rebuttal: 700,000 people come to Oktoberfest every fall.");
  fact(id, 'Geese', "Canada geese nest all over UW and defend every square metre of it each spring.");
  fact(id, 'Snow and long winters', "Three terms a year, and at least one of them is entirely winter. Sometimes two.");
  fact(id, 'Students', "Two universities and a college in one small region: Waterloo's population swings each September.");
  fact(id, 'Farmland', "Leave Waterloo in almost any direction and the fields start fast. So do the buggies.");
  nopeSay(id, 'phils', "Not the line going on the brochure. Try something postcard-worthy.");
}

// ── city-getting-to-toronto ───────────────────────────────────────────────────────────────────
{
  const id = 'city-getting-to-toronto';
  alt(id, 'GO bus', 'gobus', 'go coach', 'double decker bus', 'go 25 bus');
  alt(id, 'GO train', 'kitchener go train', 'go trains', 'kitchener line go');
  alt(id, 'Drive', 'drive myself', 'car ride');
  alt(id, 'Carpool', 'carpools', 'kijiji rideshare', 'rideshare app');
  alt(id, 'Fed Bus', 'the fed bus');
  fact(id, 'GO train', "The Kitchener line runs from Kitchener's station all the way to Union. Bring a book.");
  fact(id, 'GO 25F to York U', "A GO 25 variant, the 25F, has linked UW straight to York University.");
  fact(id, 'Drive', "The 401: the fastest way there, unless it's Friday at 4. Or any day at 4.");
}

// ── city-student-housing ──────────────────────────────────────────────────────────────────────
{
  const id = 'city-student-housing';
  alt(id, 'Sage', 'in8', 'in8 developments', 'sage residences');
  alt(id, 'ICON', 'icon 330 phillip', 'icon building', 'icon phillip');
  alt(id, 'WCRI', 'w c r i', 'phillip st co-op');
  alt(id, 'The Hub', 'the hub waterloo', 'hub waterloo');
  alt(id, 'King Street Towers', 'kst towers');
  fact(id, 'Domus', "Latin for 'house'. A long-running Waterloo student landlord with a very literal name.");
  nopeAdd(id, ['laurier residence', 'bricker', 'waterloo college hall'], "That's Laurier's own residence. Name an off-campus tower instead.");
}

// ── city-streets ──────────────────────────────────────────────────────────────────────────────
{
  const id = 'city-streets';
  prompt(id, 'Name a street in Northdale, borders included.');
  tier(id, 'Columbia Street', 1);
  alt(id, 'Phillip Street', 'philips', 'phillips', 'philip street');
  alt(id, 'University Avenue', 'university avenue', 'uni', 'university av');
  alt(id, 'King Street', 'king street n');
  alt(id, 'Lester Street', 'lester st n');
  alt(id, 'Hawthorn Street', 'hawthorn');
  fact(id, 'Fir Street', "Three letters, one tree, plenty of student towers.");
  fact(id, 'Lester Street', "Northdale's high-rise row, and home of Now Tea, Imprint's best boba near campus.");
}

// ── city-other-waterloos ──────────────────────────────────────────────────────────────────────
{
  const id = 'city-other-waterloos';
  alt(id, 'ABBA\'s "Waterloo"', 'waterloo by abba', 'abba waterloo song');
  alt(id, 'Battle of Waterloo', 'the battle of waterloo', 'napoleonic wars');
  alt(id, 'London Waterloo station', 'waterloo station london');
  alt(id, 'Waterloo, Iowa', 'john deere');
  nopeDel(id, 'kitchener');
  fact(id, 'Waterloo, Sydney', "An inner-city Sydney suburb with its own metro station, opened in 2024.");
}

// ── city-laurier ──────────────────────────────────────────────────────────────────────────────
{
  const id = 'city-laurier';
  del(id, '"What\'s Learn?"');
  add(id, 'Balsillie School (shared)', 5, ['balsillie school', 'balsillie', 'bsia', 'balsillie school of international affairs', 'cigi'],
    "The Balsillie School of International Affairs belongs to both schools, plus CIGI. Peace talks in Uptown.");
  alt(id, 'Sir Wilfrid Laurier', 'five dollar bill', '5 dollar bill', '$5 bill', 'the 5 bill');
  fact(id, 'Sir Wilfrid Laurier', "Canada's 7th prime minister, on the $5 bill. He had no Waterloo ties; the school took his name in 1973.");
  alt(id, 'Golden Hawks', 'laurier hawks', 'hawks football');
  alt(id, '"The high school down the street"', 'high school down the road', 'the highschool');
  alt(id, 'Business school', 'lazaridis business', 'bba program', 'business kids');
  alt(id, 'Purple and gold', 'purple and gold colours');
  fact(id, 'Party school', "A stereotype, mostly. UW's own stereotype involves DC at 3 a.m., so nobody wins.");
}

// ── city-fun-things ───────────────────────────────────────────────────────────────────────────
{
  const id = 'city-fun-things';
  prompt(id, 'Name something fun to do in Waterloo Region. Yes, really.');
  add(id, 'Bowling', 3, ['bowl', 'go bowling', 'five pin', 'five pin bowling', 'bowling alley'],
    "Five-pin bowling is a Canadian invention, born in Toronto in 1909. Waterloo plays it too.");
  add(id, 'Rock climbing', 3, ['climbing', 'bouldering', 'climbing gym', 'boulder', 'rock climb'],
    "Bouldering routes are called 'problems'. Waterloo students feel right at home.");
  alt(id, 'Intramurals', 'ultimate', 'ultimate frisbee', 'frisbee', 'volleyball', 'soccer');
  alt(id, 'Go out to bars and clubs', 'clubs downtown');
  alt(id, 'Eat out', 'try new restaurants', 'eat shawarma');
  alt(id, 'Go to the mall', 'go shopping', 'malls');
  alt(id, 'Video games', 'play video games', 'gamer');
  alt(id, 'Netflix', 'movies at home');
  fact(id, 'Go out to bars and clubs', "Phil's, at King and University, is the closest club to Laurier, with a DJ every night.");
  fact(id, 'Sleep', "Waterloo's most popular extracurricular. Membership is free; attendance is spotty.");
  fact(id, 'Karaoke', "Uptown's Chainsaw karaoke bar ran for 11 years. Hidden talents still surface at 1 a.m.");
  fact(id, 'Escape room', "A locked room, a timer, and a team of engineers refusing every hint on principle.");
}

// ── city-transit-late ─────────────────────────────────────────────────────────────────────────
{
  const id = 'city-transit-late';
  alt(id, 'Delays', 'delay on the line', 'slow service', 'service delay');
  alt(id, 'Bus never showed up', 'bus never came', 'no bus', 'ghost train', 'disappeared from the app');
  alt(id, 'Snow and ice', 'snowfall', 'icy roads', 'snowy');
  alt(id, 'Bus was too full', 'full train', 'packed bus', 'packed train', 'standing room only');
  alt(id, 'The app was wrong', 'transit app wrong', 'google maps lied', 'app said');
  alt(id, 'Geese', 'goose on the road', 'geese crossing');
  alt(id, 'Stopped between stations', 'train stopped between stations');
  fact(id, 'Snow and ice', "Waterloo winters arrive in November and leave whenever they feel like it. Usually April.");
  fact(id, 'Driver change', "The mid-route driver swap: a two-minute ceremony nobody budgets for.");
  nopeAdd(id, ['phone died', 'dead phone', 'no battery'], "Painful, but GRT can't charge your phone. Yet.");
}

save('city');
console.log('city', JSON.stringify(log));
