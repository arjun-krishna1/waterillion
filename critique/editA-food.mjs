// Editor A — final edit of data/packs/food.json. Run: node critique/editA-food.mjs  (reads critique/orig-A/)
import { load, save, prompt, tier, fact, alt, unalt, rename, add, del, nopeDel, nopeAdd, nopeSay, nopeAlt, nopeUnalt, log } from './editA-lib.mjs';
load('food');

// ── food-plaza ────────────────────────────────────────────────────────────────────────────────
{
  const id = 'food-plaza';
  tier(id, 'Mr. Panino\'s Beijing House', 2);
  tier(id, 'Williams Fresh Cafe', 3);
  tier(id, 'Kismet', 3);
  tier(id, 'Shinwa Asian Cuisine', 3);
  tier(id, 'East Side Mario\'s', 5);
  alt(id, 'Lazeez Shawarma', 'lazeez shawarma plaza', 'lazeez plaza');
  alt(id, 'Mr. Panino\'s Beijing House', 'mr paninis', 'paninis', 'mr panini', 'mr. panino');
  alt(id, 'Sweet Dreams Teashop', 'sweet dream', 'sweet dreams bubble tea', 'sweet dreams teahouse');
  alt(id, 'Shawerma Plus', 'shawarma plus plaza');
  alt(id, 'Gol\'s Lanzhou Noodle', 'gols noodle', 'lanzhou', 'lanzhou noodles', 'gol');
  alt(id, 'Burger King', 'burger king plaza');
  alt(id, 'D Spot Desserts', 'dspot desserts', 'd-spot');
  alt(id, 'Pho Anh Vu', 'pho', 'pho place');
  fact(id, 'Kismet', "'Kismet' means fate in Urdu, Turkish and Persian. Here, fate is Bangladeshi curry.");
  fact(id, 'Shinwa Asian Cuisine', "Indo-Chinese, halal. Chicken Manchurian was invented in 1970s Mumbai, not Manchuria.");
  fact(id, 'Molly Bloom\'s Irish Pub', "Named for the heroine of Joyce's Ulysses, whose famous last word is 'yes'.");
  fact(id, 'Hakka Nation', "Hakka-style Indian Chinese food was born in Kolkata's Chinese community.");
  fact(id, 'Rani Chettinad', "Chettinad cooking, from Tamil Nadu, is famous for black pepper and star anise heat.");
  fact(id, 'Pita Factory', "A build-your-own pita line, for the days Lazeez's queue reaches Phillip St.");
  fact(id, 'Chen\'s Restaurant', "Old-school Chinese takeout that a student guide lists beside Mr. Panino's and Campus Pizza.");
  fact(id, 'Indian Sweet Master', "Gulab jamun, jalebi and barfi: the Plaza's sweetest counter not named Sweet Dreams.");
  fact(id, 'Grace and Healthy Dumplings', "A dumpling house on UW's own list of where to send visiting mathematicians.");
  fact(id, 'Chungchun Rice Hotdog', "A Korean chain: hot dogs in chewy rice batter, some rolled in diced potato.");
  fact(id, 'Marble Slab Creamery', "Founded in Houston in 1983. Mix-ins get folded into your scoop on a frozen stone slab.");
  fact(id, 'Waterloo Star', "A Plaza Chinese kitchen, now gone. Upper-years still mention its crispy chili chicken.");
  fact(id, 'East Side Mario\'s', "Gone since April 30, 2020. The owner said COVID wasn't the reason.");
  fact(id, 'Kickoff Sports Bar', "The sports bar that lets you carry in food from the rest of the Plaza. Lazeez included.");
  nopeAdd(id, ['popeyes', 'burrito boyz', 'smokes', 'mortys'], "That's King and University, by Laurier. The Plaza is the UW end.");
}

// ── food-lazeez ───────────────────────────────────────────────────────────────────────────────
{
  const id = 'food-lazeez';
  prompt(id, 'Name something on the menu at Lazeez Shawarma.');
  tier(id, 'Baklava', 4);
  tier(id, 'Tropical Nectar Juice', 4);
  tier(id, 'Pop', 2);
  alt(id, 'On the Rocks', 'chicken rocks', 'beef rocks', 'falafel rocks', 'the rocks', 'rock', 'on the rock', 'rocks bowl');
  alt(id, 'On the Sticks', 'chicken sticks', 'beef sticks', 'stick', 'on the stick');
  alt(id, 'Half and Half', 'half rocks', 'half sticks', 'rocks and sticks');
  alt(id, 'Garlic Sauce', 'garlic sauce', 'white sauce', 'toom');
  alt(id, 'Chicken Shawarma Wrap', 'chicken pita', 'shawarma pita', 'pita wrap');
  alt(id, 'Hot Sauce', 'hot', 'spicy sauce', 'chilli sauce', 'chili', 'mild');
  alt(id, 'Pop', 'coke', 'pepsi', 'canada dry', 'ginger ale', 'water', 'bottled water');
  alt(id, 'Fattoush', 'fatoosh');
  alt(id, 'Platter', 'plate', 'shawarma plate', 'chicken plate');
  fact(id, 'Pop', "Cans in the fridge by the till. The Lunch Box comes with one.");
  fact(id, 'Barbican', "The non-alcoholic malt drink in the fridge, popular across the Middle East.");
  fact(id, 'Tropical Nectar Juice', "Lazeez sells its own branded nectar juices. Yes, the shawarma place has drinkable merch.");
}

// ── food-shawarma ─────────────────────────────────────────────────────────────────────────────
{
  const id = 'food-shawarma';
  prompt(id, 'Name a shawarma spot in KW. Choose your side.');
  tier(id, 'Ace Shawarma', 4);
  alt(id, 'Lazeez Shawarma', 'lazeez plaza', 'lazeez king');
  alt(id, 'Shawerma Plus', 'shawarmaplus', 'shawerma plus king');
  alt(id, 'Osmow\'s', 'osmows shawarma', 'osmos', 'osmow');
  alt(id, 'Shawarma Hub', 'slc shawarma hub', 'campus shawarma');
  fact(id, 'Eastside Shawarma', "'Shawarma' comes from the Turkish çevirme: 'turning', as in the spit.");
  fact(id, 'Arabesque', "Named for the swirling Islamic art style; a Kitchener pick in CBC K-W's shawarma round-up.");
  fact(id, '1001 Nights Shawarma', "Scheherazade survived 1,001 nights on cliffhangers. A garlic-sauce coma takes one.");
  fact(id, 'Shawarma Royale', "A name from older r/uwaterloo shawarma-war threads. Veterans of the war remember.");
  fact(id, 'Lazeez Shawarma', "No. 1 in the 2024 class profile's shawarma ranking. The Rocks were born here.");
  nopeAdd(id, ['pita factory', 'pita land', 'pita'], "Pitas, yes. A rotating spit, no. The war has rules.");
}

// ── food-legendary-order ──────────────────────────────────────────────────────────────────────
// Sharpened to dishes only: "the dish or the spot" made it a sixth "name a restaurant" prompt.
// Display names go from "Dish (Spot)" to "Dish · Spot" (a parenthetical is an auto-alias), bare spot
// names leave the alias lists, and one nope catches them with a nudge.
{
  const id = 'food-legendary-order';
  prompt(id, 'Name a legendary order from a spot near UW.', 'Name the dish, not just the place.');
  tier(id, 'Cake Shake (ML\'s Diner)', 3);
  tier(id, 'Infinite rice (Mr. Panino\'s)', 3);
  tier(id, 'Hashtag fries (the Bomber)', 5);
  tier(id, 'Steak on a kaiser (Sonny\'s)', 4);
  fact(id, 'Double-double (Tim Hortons)', "Two cream, two sugar. 'Double-double' entered the Canadian Oxford Dictionary in 2004.");
  fact(id, 'Falooda (Royal Paan)', "Rose syrup, vermicelli, basil seeds and ice cream in one glass: dessert you drink with a spoon.");
  fact(id, 'Hashtag fries (the Bomber)', "A Bomber Wednesday classic, alongside trivia night. Gone with the old pub in 2019.");
  fact(id, 'Ramen (Kinton)', "Toronto-born ramen chain where you pick the pork and the broth. Uptown's go-to bowl.");
  fact(id, 'Wood-fired pizza (Famoso)', "Neapolitan-style: one pizza per person, out of the wood oven in about 90 seconds.");
  fact(id, 'Soup and chili (Math C&D)', "MathSoc's daily specials: Monday mac 'n cheese, Friday chili with garlic bread stix.");
  fact(id, 'Loukoumades (Mr. Puffs)', "Greek honey puffs. Legend says ancient Olympic winners were rewarded with them.");
  fact(id, 'Cheeses Murphy\'s late melt', "Maclean's 2018 pick: Uptown grilled cheese, served midnight to 3 a.m. on weekends.");
  rename(id, 'Cheeses Murphy\'s late melt', 'Late grilled cheese (Cheeses Murphy)');
  alt(id, 'Late grilled cheese (Cheeses Murphy)', 'late night grilled cheese', 'cheeses murphy grilled cheese');
  unalt(id, 'On the Rocks (Lazeez)', 'shawarma');
  alt(id, 'On the Rocks (Lazeez)', 'chicken rocks', 'large rocks', 'lazeez on the rocks');
  alt(id, 'Infinite rice (Mr. Panino\'s)', 'eat the whole menu', 'whole menu challenge', 'the menu challenge');
  alt(id, 'Breakfast at Mel\'s', 'mels diner breakfast', 'hangover breakfast', 'breakfast at mels diner');
  alt(id, 'Soup and chili (Math C&D)', 'chili friday', 'garlic bread stix', 'garlic bread sticks', 'cnd soup', 'math cnd soup');
  alt(id, 'Hand-pulled noodles (Gol\'s)', 'beef noodles', 'gols noodles', 'gols beef noodles');
  alt(id, 'Pizza slice (Campus Pizza)', 'campus pizza slice', 'a slice');
  alt(id, 'Burrito (Burrito Boyz)', 'burrito boyz burrito', 'big burrito');
  alt(id, 'Poutine (Smoke\'s)', 'smokes poutine');
  alt(id, 'Hot-N-Ready (Little Caesars)', 'little caesars pizza', 'hot n ready pizza');
  alt(id, 'Matcha cheesecake (Funcken)', 'matcha cheesecake', 'funcken cheesecake');
  alt(id, 'Taco Tuesday (Ethel\'s)', 'ethels tacos');
  alt(id, 'Hashtag fries (the Bomber)', 'bomber hashtag fries');
  alt(id, 'Dessert waffles (Settlement Co.)', 'dessert waffles', 'waffle');
  alt(id, 'Tater Kegs (Hop House)', 'hop house tater kegs');
  const SPOTS = ['lazeez', 'lazeez shawarma', 'tims', 'timmies', 'tim hortons', 'mels', 'mels diner', 'sweet dreams', 'campus pizza',
    'mortys', 'mls', 'mls diner', 'ml diner', 'c&d', 'cnd', 'c and d', 'math cnd', 'math c&d', 'eng c&d', 'gols', 'gols lanzhou', 'gol',
    'burrito boyz', 'burrito boys', 'flock stop', 'smokes', 'smokes poutinerie', 'little caesars', 'little caesar', 'seoul soul', 'sowon',
    'kabob hut', 'yummy chongqing', 'shinwa', 'grad house', 'graduate house', 'gradhouse', 'the alley', 'alley', 'royal paan', 'paan',
    'sweet lous', 'sweet lou', 'famoso', 'famoso pizza', 'kinton', 'ethels', 'ethels lounge', 'bomber', 'bombshelter', 'funcken', 'funken',
    'funcken cafe', 'mr panino', 'mr paninos', 'paninos', 'panino', 'beijing house', 'beijing paninos', 'fantastic wok', 'mr puffs',
    'settlement', 'settlement co', 'settlement coffee', 'champa', 'champa kitchen', 'daldongnae', 'pho dau bo', 'hop house',
    'matter of taste', 'sonnys', 'sonnys drive in', 'cheeses murphy', 'cheesus murphy'];
  const p = (await import('./editA-lib.mjs')).packs.food.find((x) => x.id === id);
  for (const a of p.answers) {
    const m = a.a.match(/^(.*) \(([^()]*)\)$/);
    a.alt = (a.alt || []).filter((x) => !SPOTS.includes(x));
    if (m) { a.a = `${m[1]} · ${m[2]}`; if (!a.alt.includes(m[1].toLowerCase())) a.alt.unshift(m[1].toLowerCase()); }
  }
  nopeDel(id, 'uber eats');
  nopeAdd(id, ['dummy'], "Right spot! Now name the order. Legends are made of dishes.");
  p.nope.find((q) => q.alt[0] === 'dummy').alt = [...SPOTS];
  nopeAdd(id, ['shawarma', 'chicken shawarma'], "Whose shawarma, and which order? You know the one.");
}

// ── food-bubble-tea ───────────────────────────────────────────────────────────────────────────
{
  const id = 'food-bubble-tea';
  prompt(id, 'Name a Waterloo bubble tea shop, past or present.');
  tier(id, 'Now Tea', 2);
  tier(id, 'Sharetea', 3);
  alt(id, 'Chatime', 'chatimes', 'chat time');
  alt(id, 'Sweet Dreams Teashop', 'sweet dream', 'sweet dreams teahouse');
  alt(id, 'CoCo Fresh Tea & Juice', 'coco juice');
  alt(id, 'Gong Cha', 'gongcha tea');
  alt(id, 'Xing Fu Tang', 'xingfu tang', 'xing fu tang tea');
  alt(id, 'Real Fruit Bubble Tea', 'real fruit bubble');
  alt(id, 'Machi Machi', 'machi machi tea');
  fact(id, 'Xing Fu Tang', "Brown sugar boba, its pearls stirred by hand in a wok where the line can watch.");
  fact(id, 'Together Boba', "Its Albert St storefront has worn several boba brands. Waterloo boba turnover is a sport.");
  fact(id, 'Lait Night', "'Lait' is French for milk: milk tea after dark, from a short-lived Albert St brand.");
  fact(id, 'I Heart Boba', "Bridgeport Rd boba for east Waterloo, a long way from the Phillip St boba strip.");
  fact(id, 'Sharetea', "A Taiwanese chain, founded in 1992, on Phillip St among the student towers.");
  nopeSay(id, 'boba', "Name the shop! Waterloo has one on nearly every block.");
}

// ── food-late-night ───────────────────────────────────────────────────────────────────────────
{
  const id = 'food-late-night';
  prompt(id, 'Name a place near UW to eat after midnight, past or present.');
  tier(id, 'Royal Paan', 3);
  alt(id, 'Lazeez Shawarma', 'lazeez plaza', 'rocks');
  alt(id, 'Flock Stop', 'slc store', 'flockstop', 'the slc');
  alt(id, 'Campus Pizza', 'campus pizza slice');
  alt(id, 'Smoke\'s Poutinerie', 'smokes poutinerie', 'poutine');
  alt(id, 'Burrito Boyz', 'burrito', 'burritos');
  alt(id, 'Gino\'s Pizza', 'ginos pizza');
  fact(id, 'Royal Paan', "Momos, vada pav and masala fries; its Waterloo shop was listed as open 24 hours in 2024.");
  fact(id, 'Smoke\'s Poutinerie', "Gravy and curds on King St N into the small hours, even later on weekends.");
  fact(id, 'Lazeez Shawarma', "Open past midnight: the 1 a.m. Rocks run is a Plaza rite, garlic breath included.");
}

// ── food-king-university ──────────────────────────────────────────────────────────────────────
{
  const id = 'food-king-university';
  prompt(id, 'Name a place to eat at King and University, by Laurier.');
  tier(id, 'Bhima\'s Warung', 5);
  fact(id, 'Domino\'s', "On University Ave E. The chain was founded in 1960 as DomiNick's, in Michigan.");
  fact(id, 'Papa John\'s', "Shares 220 King St N with Phil's, a very busy address around 2 a.m.");
  fact(id, 'Crabby Joe\'s', "A sit-down tap and grill a block east of King: parents'-visit territory.");
  fact(id, 'Popeyes', "Louisiana fried chicken, a block east of King. Its 2019 chicken sandwich broke the internet.");
  fact(id, 'Menchie\'s', "Pay-by-weight frozen yogurt: every topping is a financial decision.");
  fact(id, 'Williams Fresh Cafe', "Waterloo's other Williams: the Plaza has one too, at the UW end of University Ave.");
  fact(id, 'Jigglepuff Japanese Cheesecake', "Japanese cheesecake jiggles because it's whipped like a soufflé. Hence the name.");
  fact(id, 'Bhima\'s Warung', "Indonesian-inspired cooking, evenings only: the fancy outlier among 2 a.m. burritos.");
  fact(id, 'Noon Moment', "Bubble tea by the corner, for study sessions on the Laurier side.");
  alt(id, 'Morty\'s Pub', 'mortys wings');
  alt(id, 'Burrito Boyz', 'burrito', 'bboys');
  alt(id, 'Smoke\'s Poutinerie', 'poutine', 'smokes poutinerie');
  nopeSay(id, 'campus pizza', "Campus Pizza is in the Plaza. At this corner, the slice is Gino's.");
}

// ── food-bars ─────────────────────────────────────────────────────────────────────────────────
{
  const id = 'food-bars';
  tier(id, 'The Pub on King', 2);
  alt(id, 'Phil\'s Grandson\'s Place', 'phils grandson', 'phils grandsons palace', 'phil s');
  alt(id, 'The Bomber', 'bombshelter pub', 'bomber wednesday', 'bomber wednesdays');
  alt(id, 'The Pub on King', 'pok', 'pub on king street');
  alt(id, 'Fed Hall', 'feds hall');
  alt(id, 'Graduate House', 'grad house pub', 'graduate club');
  fact(id, 'The Pub on King', "A Laurier hangout with a dance floor and a patio. Its name is also its address.");
  fact(id, 'Abe Erb', "Named for Abraham Erb, the miller who founded Waterloo in 1806.");
  fact(id, 'Duke of Wellington', "A pub named for the man who won at Waterloo, in Waterloo. Fair enough.");
  nopeAdd(id, ['ezra', 'ezra avenue', 'ezra ave'], "That's a street by Laurier, not a pub. Name somewhere with bar stools.");
}

// ── food-uptown ───────────────────────────────────────────────────────────────────────────────
{
  const id = 'food-uptown';
  prompt(id, 'Name a place to eat in Uptown Waterloo, past or present.');
  del(id, 'Cheeses Murphy');
  tier(id, 'Daldongnae', 3);
  tier(id, 'Watami Sushi', 3);
  tier(id, 'Masala Bay', 3);
  tier(id, 'The Bauer Kitchen', 3);
  tier(id, 'Jane Bond', 4);
  tier(id, 'Loloan Lobby Bar', 4);
  fact(id, 'Famoso', "Neapolitan-style pizza, one per person, out of the wood oven in about 90 seconds.");
  fact(id, 'Masala Bay', "Indian food on Regina St that one UW dining guide calls 'still reasonably priced'.");
  fact(id, 'Vincenzo\'s', "A gourmet Italian grocer. One student guide's pro move: its build-your-own sandwich counter.");
  fact(id, 'Crystal Palace', "Cantonese dim sum in the heart of Uptown: push your luck with the chicken feet.");
  fact(id, 'Pilot Coffee Roasters', "A Toronto roaster with an Uptown café, one ION ride from campus.");
  fact(id, 'Solé', "Mediterranean food and wine in a former Seagram distillery building.");
  fact(id, 'The Bauer Kitchen', "A big, polished menu in the Bauer Lofts, just south of central Uptown.");
  alt(id, 'Kinton Ramen', 'kinton uptown');
  alt(id, 'Death Valley\'s Little Brother', 'death valleys', 'dvlb cafe');
  alt(id, 'Four All Ice Cream', 'four all ice cream', '4all');
  nopeAlt(id, 'princess cinema', 'movies', 'movie theatre');
  nopeSay(id, 'chainsaw', "Chainsaw served karaoke, not dinner. RIP to the group power ballads.");
  fact(id, 'Scoop du Jour', "A pun on soupe du jour, just off King on Erb St E. It is, thankfully, not soup.");
}

// ── food-student-staples ──────────────────────────────────────────────────────────────────────
{
  const id = 'food-student-staples';
  del(id, 'C&D');                   // C&D lives on campus-food, campus-mc, cheap-hacks, legendary-order
  tier(id, 'Toast', 4);
  tier(id, 'Residence cafeteria', 2);
  alt(id, 'Instant noodles', 'indomie', 'mi goreng', 'nongshim', 'top ramen', 'cup ramen');
  alt(id, 'Kraft Dinner', 'kraft dinner', 'boxed mac and cheese', 'mac');
  alt(id, 'Pasta', 'pasta and sauce', 'spaghetti and sauce', 'macaroni and sauce');
  alt(id, 'Free pizza at events', 'pizza at club events', 'free snacks');
  alt(id, 'Eggs', 'egg and rice', 'eggs and toast');
  alt(id, 'Soup', 'chicken noodle soup', 'lentil soup');
  alt(id, 'Sandwiches', 'subs');
  alt(id, 'Fruit', 'fruits');
  alt(id, 'Frozen pizza', 'frozen pizzas', 'pizza pop');
  fact(id, 'Free pizza at events', "The info-session economy: sit through 20 minutes about a firm, leave with two slices.");
  fact(id, 'Hot dogs', "Costco's hot dog combo has famously held one price since 1985. Membership card required.");
  fact(id, 'Soup', "Math C&D soup days carry MC through winter: Tuesday is creamy potato with bacon.");
  fact(id, 'Toast', "United College's mascot is Toast, named for the nightly Toast Time trolley of bread and toasters.");
  add(id, 'Samosas', 4, ['samosa', 'c and d samosa', 'cnd samosa', 'samosas and patties'],
    "A Math C&D staple, sold beside the patties. Two make a lunch.");
  nopeAdd(id, ['cnd', 'c&d', 'c and d', 'math cnd'], "A place, not a meal. Name the dish: their chili and soup both count.");
}

// ── food-cheap-hacks ──────────────────────────────────────────────────────────────────────────
{
  const id = 'food-cheap-hacks';
  alt(id, 'Free food at club events', 'free snacks', 'events with food', 'free pizza at events');
  alt(id, 'Pack a lunch', 'bring a lunch', 'pack lunch', 'packing lunch');
  alt(id, 'Grocery deals', 'grocery store', 'cheap groceries', 'flyer', 'sale');
  alt(id, 'Go home to your parents', 'go home for the weekend', 'parents house', 'moms food');
  alt(id, 'Half-price sushi at closing', 'sushi discount', 'half price');
  alt(id, 'Free co-op lunch', 'free food at work', 'work snacks', 'free lunch at work');
  fact(id, 'Food bank', "Student food-support services exist so nobody goes without. Using them is smart budgeting.");
  fact(id, 'Muffin with a drink', "Food Services has paired a cheap muffin or cookie with any brewed drink. Breakfast: solved.");
  nopeSay(id, 'lazeez', "A great meal, but not a trick. Unless you count a large Rocks as two lunches.");
}

save('food');
console.log('food', JSON.stringify(log));
