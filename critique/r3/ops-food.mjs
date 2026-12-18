import { upd, fact, add, rm, nope, nopeEdit, nopeRm, prompt, P, A } from './lib.mjs';
// ---------- food-plaza (critic #15: the same mathNEWS Lazeez tip appeared in three prompts — kept only in life-exam-season)
fact('food-plaza', 'Lazeez Shawarma', 'The Plaza’s anchor tenant. Ask any alum what they miss and it’s on the list.', 'dup mathNEWS pro tip');
fact('food-plaza', 'Sweet Dreams Teashop', 'The Plaza’s original boba shop, pouring since 1999.', 'dup founding line (kept in food-bubble-tea)');
fact('food-plaza', 'Kabob Hut', 'Persian kabobs and rice, piled high, a few doors down from Lazeez.', 'dup free-tea line (kept in legendary-order)');
fact('food-plaza', 'Shawerma Plus', 'Syrian-style shawarma and Lazeez’s next-door rival. Choose your side.', 'dup ranking line (kept in food-shawarma)');
fact('food-plaza', 'Mr. Panino’s Beijing House', 'Plaza Chinese fast food, and the home of r/uwaterloo’s eat-the-whole-menu challenge.', 'dup "infinite rice" line (kept in lore-memes)');
fact('food-plaza', 'Sowon', 'Korean comfort food, locked in a friendly rivalry with Seoul Soul.', 'dup dining-guide line');
fact('food-plaza', 'Fantastic Wok', 'Northern Chinese stir-fries and noodles, flying under the radar.', 'dup Shandong-noodle line');
fact('food-plaza', 'Subway', 'A footlong between lectures: the Plaza’s most predictable lunch.', 'dup 24-hour line (kept in food-late-night)');
fact('food-plaza', 'Williams Fresh Cafe', 'Soup, sandwiches and laptop-friendly tables, a minute from campus.', 'dup King-and-University line');
fact('food-plaza', 'Burger King', 'The Plaza’s other burger counter, for the days Harvey’s line is out the door.', 'source-name crutch removed');
// ---------- food-legendary-order
fact('food-legendary-order', 'On the Rocks · Lazeez', 'Rice, meat, garlic sauce, hot sauce. Osmow’s sells one too; loyalists don’t discuss it.', 'dup mathNEWS pro tip');
fact('food-legendary-order', 'Soup and chili · Math C&D', 'Wednesday is chicken stew; Thursday, clam chowder. Regulars plan their week around it.', 'dup Monday/Friday line (kept in campus-food)');
fact('food-legendary-order', 'Hot-N-Ready · Little Caesars', 'No phone call, no wait: the pizza is already sitting on the counter.', 'dup with cheap-hacks');
fact('food-legendary-order', 'Ramen · Kinton', 'Pick the pork, pick the broth: a choose-your-own-adventure in a bowl.', 'dup with food-uptown');
fact('food-legendary-order', 'Taco Tuesday · Ethel’s', 'Tex-Mex made from scratch at a dive bar. Tuesday is the day.', 'dup Belushi line (kept in food-bars)');
fact('food-legendary-order', 'Jamaican patty · Flock Stop', 'Flaky, spicy and on sale at 3 a.m.: the SLC’s true late-night legend.', 'dup top-seller line');
fact('food-legendary-order', 'Infinite rice · Mr. Panino’s', 'The rice keeps coming. The subreddit made it a religion.', 'dup "patron deity" line');
// ---------- food-shawarma
fact('food-shawarma', 'Mozy’s Shawarma', 'A King St N shawarma shop with a twin in Cambridge.', 'dup 2 a.m. line (kept in food-late-night)');
// ---------- food-late-night
fact('food-late-night', 'Flock Stop', 'Open 24/7 in the SLC: an ICEE at 3 a.m. counts as dinner here.', 'dup sales-figure line (kept in campus-slc)');
fact('food-late-night', 'Smoke’s Poutinerie', 'Poutine into the small hours, and even later on weekends.', 'dup with legendary-order');
fact('food-late-night', 'Hop House', 'Its kitchen stays up late on weekends.', 'dup Tater Kegs line (kept in legendary-order)');
fact('food-late-night', 'Cheeses Murphy', 'Uptown grilled cheese, served midnight to 3 a.m. on weekends. Peak 2 a.m. cuisine.', 'dup Maclean\'s line (kept in legendary-order)');
// ---------- food-bars
fact('food-bars', 'Graduate House', 'The grad students’ pub, but undergrads are welcome. Patio season is the best season.', 'dup Maclean\'s line');
fact('food-bars', 'Hop House', '60-plus beers on tap and in the fridge, and White Rabbit’s sister bar.', 'dup Tater Kegs line');
fact('food-bars', 'Kickoff Sports Bar', 'The Plaza’s sports bar, for nights when the Leafs game matters more than the midterm.', 'dup outside-food line (kept in food-plaza)');
// ---------- food-uptown
fact('food-uptown', 'Famoso', "Uptown's wood-fired pizza: the classic parents'-visit dinner.", 'dup 90-second line');
fact('food-uptown', 'Ethel’s Lounge', 'Uptown’s dive-bar kitchen, best known for Taco Tuesdays.', 'dup Belushi line');
fact('food-uptown', 'Champa Kitchen', 'Southeast Asian cooking, a short walk from the Public Square.', 'dup crispy-duck line');
fact('food-uptown', 'Daldongnae', 'Korean BBQ where you are the cook, ideally with a group.', 'dup dining-guide line');
fact('food-uptown', 'Abe Erb', 'A brewpub with its own beers brewed on site.', 'dup with food-bars');
fact('food-uptown', 'Huether Hotel', 'Pub food, pool tables and live jazz under one historic roof.', 'dup with food-bars');
fact('food-uptown', 'Princess Cafe', 'Dinner and a movie under one roof, at the Princess Twin on King St.', 'dup Casablanca line');
// ---------- food-student-staples
fact('food-student-staples', 'Kraft Dinner', 'Canadians eat more boxed mac and cheese per person than anyone. UW does its part.', 'dup C&D Monday line');
fact('food-student-staples', 'Tim Hortons', 'A bagel and a double-double: the official breakfast of the 8:30 sprint.', 'dup locations line');
fact('food-student-staples', 'Subway', 'Six inches or a footlong: the only decision left after a long day.', 'dup 24-hour line');
fact('food-student-staples', 'Residence cafeteria', 'The caf: unlimited cereal on some plans, and the setting of the V1-vs-REV holy war.', 'dup with campus-food');
fact('food-student-staples', 'Jamaican patty', 'Two patties and a pop: the lunch that fits between back-to-back lectures.', 'dup Flock Stop line');
fact('food-student-staples', 'Little Caesars Hot-N-Ready', 'A whole pizza, no waiting. Four slices tonight, four tomorrow.', 'dup with cheap-hacks');
fact('food-student-staples', 'Toast', 'Butter, jam, repeat. A whole loaf costs less than one Lazeez.', 'dup Toast Time line (kept in lore-mascots)');
fact('food-student-staples', 'Sushi', 'Campus sushi at 4:55 p.m. tastes exactly like a bargain.', 'dup 50%-off line (kept in cheap-hacks)');
fact('food-student-staples', 'Burrito Boyz', 'A burrito that needs two hands and, afterwards, one nap.', 'dup forearm line');
// ---------- food-cheap-hacks
upd('food-cheap-hacks', 'Free food at club events', { alt: ['free food events', 'free food at events', 'club events', 'info sessions', 'free pizza events'], why: 'critic: "free food events" rejected' });
fact('food-cheap-hacks', 'Go home to your parents', "Mom's fridge: the cheapest all-you-can-eat buffet in the GTA.", 'dup GO 25 line');
fact('food-cheap-hacks', 'Toast Time', 'Free toast every evening at United College: the cheapest late snack on campus.', 'dup trolley line');
fact('food-cheap-hacks', 'Plaza cash discounts', 'Some Plaza spots knock a bit off for cash. Keep a twenty behind your WatCard.', 'source-name crutch removed');
