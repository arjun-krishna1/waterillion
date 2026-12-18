import { upd, fact, add, rm, nope, nopeEdit, nopeRm, prompt, P, A } from './lib.mjs';
const S = 'city-ion-stations';
// B5/B6: every stop shown on the ride (Fairway … University of Waterloo) is ≤ T3; rare = direction partners + north end. No self-reference.
fact(S, 'University of Waterloo', 'The stop beside DC. On a weekday morning, half the train empties onto the platform at once.', 'self-reference removed');
fact(S, 'Conestoga', 'The north end of the line, at Conestoga Mall. Despite the name, Conestoga College is nowhere near it.', 'self-reference removed');
fact(S, 'Laurier–Waterloo Park', "Two names, one platform: Laurier's front door and Waterloo Park's back gate.", 'self-reference + dup "since 1890" removed');
upd(S, 'Fairway', { t: 2, f: "The south end of the line, beside Fairview Park Mall. Fairview is the mall; Fairway is the stop.", why: 'self-reference removed' });
fact(S, 'Waterloo Public Square', "Uptown's northbound stop, steps from King Street's cafés. Heading south, you want Willis Way.");
fact(S, 'Central Station', "The ION's handoff to GO and VIA trains, a short walk across the tracks.", 'self-reference removed');
fact(S, 'Grand River Hospital', 'The hospital stop on King St W, about halfway between Uptown and downtown Kitchener.', 'self-reference removed');
upd(S, 'Willis Way', { t: 3, f: "Uptown's southbound-only stop. Northbound riders who wait here wait a long time." });
fact(S, 'Allen', 'Named for Allen Street, at the south end of Uptown, where Waterloo starts to blur into Kitchener.', 'self-reference removed');
upd(S, 'Northfield', { t: 4, f: 'The last stop before Conestoga, at Northfield Drive, where office parks outnumber students.', why: 'self-reference removed' });
upd(S, 'Frederick', { t: 3, f: 'Northbound-only, in downtown Kitchener. Its southbound twin is Queen.', why: 'on-route stop, max T3' });
upd(S, 'Queen', { t: 5, f: "Southbound-only, so a northbound ride never sees it. Frederick is its other half.", why: 'never shown on the ride → the true deep cut' });
upd(S, 'Victoria Park', { t: 4, f: 'The southbound twin of Kitchener City Hall, named for the park a block away.' });
upd(S, 'Mill', { t: 3, f: 'South Kitchener stop on Mill Street, a couple of minutes from the Fairway end.', why: 'on-route stop, max T3; self-reference removed' });
upd(S, 'Borden', { t: 3, f: 'Named for Borden Avenue, between Kitchener Market and Mill.', why: 'on-route stop, max T3; self-reference removed' });
upd(S, 'Block Line', { t: 3, f: 'The first stop north of Fairway, named for Block Line Road. Two words, whatever your thumbs think.', why: 'on-route stop, max T3; self-reference removed' });

// grt routes
fact('city-grt-routes', '19 Hazel', 'Named for Hazel Street, the spine of Northdale. The 19A detours out to St. Jacobs Market.', 'dup "Complain about the 19" (kept in lore-reddit)');
fact('city-grt-routes', '30 Ring Road', "Named for the loop it drives: Ring Road, campus's main street.", 'dup bus-shelter fact (kept in campus-rip)');
fact('city-grt-routes', 'FlixBus', 'Green bus, no route number, and often the cheapest seat to Toronto if you book early.', 'dup with getting-to-toronto');
nope('city-grt-routes', ['7', 'route 7', '7 king', 'the 7', 'king bus'], 'The 7 runs up King St, a few blocks east. Campus is the ION’s job now.', 'critic: "7 King" typed');

// known-for
fact('city-known-for', 'BlackBerry', "At its peak, BlackBerry's maker was briefly Canada's most valuable company.", 'dup founding line (kept in lore-founders)');
fact('city-known-for', 'ION light rail', "Opened in 2019, years before Toronto's Eglinton Crosstown. Waterloo won that race.", 'dup 19 km/19 stops');
upd('city-known-for', 'Kik', { t: 4, f: 'The messenger app that put Waterloo in every teen’s phone around 2010.', why: 'tier contradiction with lore-founders (T1): vibe prompt, low recall → T4 not T5' });
fact('city-known-for', 'Pebble smartwatch', "The smartwatch that started as a UW student's project and became a Kickstarter legend.", 'dup Kickstarter numbers (kept in lore-firsts)');
fact('city-known-for', 'Kitchener Rangers', 'The OHL Rangers are community-owned by their season-ticket holders, a rarity in junior hockey.', 'dup "plays at the Aud"');
fact('city-known-for', 'Busker Carnival', 'Uptown hands its streets to jugglers and fire-eaters for a few days every summer.', 'dup with city-fun-things');
fact('city-known-for', 'St. Jacobs Market', 'Mennonite baking, apple fritters and buggies in the parking lot, just north of Waterloo.', 'dup with city-fun-things');

// getting to toronto
fact('city-getting-to-toronto', 'ION to Central, then GO train', 'Ride the ION south to Central Station and catch the train: no 401 traffic involved.', 'dup with ion-stations');
fact('city-getting-to-toronto', 'GO 30 to Bramalea', 'Bus to Bramalea GO, train the rest of the way. Two vehicles, zero 401.', 'dup with grt-routes');

// streets
// (Batavia "If you typed it" kept; Block Line no longer uses it)

// laurier
fact('city-laurier', '"The high school down the street"', 'The classic UW jab, lobbed affectionately across University Ave. Laurier has heard worse.', 'dup with lore-memes');
fact('city-laurier', 'Laurier–Waterloo Park station', "Waterlillion riders who stall one stop short of campus get off here. Laurier students do it on purpose.", "the city pack's single self-referential fact; point value removed (stations were re-spaced)");

// fun things
fact('city-fun-things', 'Go out to bars and clubs', "Phil's Grandson's Place has a DJ every night. Yes, every night.", 'dup with city-laurier');
fact('city-fun-things', 'Waterloo Park', 'Silver Lake and the Laurel Trail, a short walk down from campus.', 'dup "since 1890"');
fact('city-fun-things', 'Movies', 'A cult classic at the Princess or a blockbuster at the mall: both an ION ride away.', 'dup Casablanca/1985');
fact('city-fun-things', 'St. Jacobs Market', "Saturday stalls just north of the city. GRT's 19A gets you there without a car.");
fact('city-fun-things', 'Paddle the Grand River', 'A lazy canoe on the Grand: the best way to spend a spring-term Saturday.', 'dup Heritage River');
fact('city-fun-things', 'Kitchener Rangers game', 'OHL hockey at the Aud, where the crowd is louder than any PAC exam hall.', 'dup with known-for');
// transit late
upd('city-transit-late', 'Geese', { t: 2, why: 'cheap reflex answer, T3 → T2' });
nopeEdit('city-transit-late', 'overslept', { say: 'Honest. GRT accepts no responsibility.' });
fact('city-transit-late', 'Freight train', 'Freight trains may use the ION track, but only overnight. At 8:20 a.m., nice try.');
fact(S, 'Kitchener Market', 'The Saturday-morning market stop. Kitchener has held a farmers’ market since the 1800s.');
