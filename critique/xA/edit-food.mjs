// Round-3 final edit of data/packs/x-food.json. Run: node critique/xA/edit-food.mjs
import { load, save, log, prompt, noteSet, tier, fact, alt, unalt, rename, add, del, nopeAdd, nopeDel, nopeSay, nopeAlt, dropPrompt } from './lib.mjs';
load('x-food');

// ---------- food-tims-order: DELETED (fails rule 1: a Western student fills a Tims menu just as well) ----------
dropPrompt('x-food', 'food-tims-order');

// ---------- food-cnd-menu ----------
let id = 'food-cnd-menu';
fact(id, 'Coffee', "A 2015 Iron Warrior called EngSoc's C&D the 'lowest prices on campus'. Cash only, back then.");
tier(id, 'Chili', 2);
fact(id, 'Chili', "The Math C&D's Friday special, with garlic bread stix 'sold separately', as the menu stresses.");
fact(id, 'Soup', 'Soup every day. Regulars can tell which weekday it is by the soup alone.');
fact(id, 'Mac and cheese', "The Math C&D's Monday special. Imprint's advice: specials sell out, so go early.");
tier(id, 'Hot entrees', 3);
tier(id, 'Ice cream', 3);
tier(id, 'Garlic bread stix', 4);
fact(id, 'Clam chowder', "The Math C&D's Thursday soup is Boston clam chowder, a long way from Boston.");
fact(id, 'Chicken stew', "Wednesday's special: midweek, midterms, chicken stew. The C&D's quietest regular.");

// ---------- food-st-jacobs ----------
id = 'food-st-jacobs';
fact(id, 'Apple fritters', 'The Fritter Co. line has formed for three decades: apple fritters, fried while you wait.');
fact(id, 'Pies', "Shoofly pie is the Pennsylvania-Dutch classic: molasses, crumbs, and a name that blames the flies.");
fact(id, 'Jams', 'Strawberry in June, peach in August: the jam table follows the Ontario season jar by jar.');
fact(id, 'Meat', 'Smoked chops and summer sausage, Mennonite-style, at the butcher counters. Bring a cooler bag.');
fact(id, 'Waterloo Central Railway', 'A heritage railway linking Waterloo, the market and Elmira. The tracks predate UW.');
fact(id, 'Sweet corn', 'Peaches and cream: the yellow-and-white Ontario corn that every farm-stand sign brags about.');

// ---------- food-local-brands ----------
id = 'food-local-brands';
fact(id, 'Seagram', "Seagram's VO, its ginger ale and its coolers all trace back to one Waterloo distillery.");
fact(id, 'Schneiders', "J.M. Schneider began making sausages at home in Berlin (now Kitchener) in 1890, after a factory injury.");
tier(id, 'Dare', 2);
fact(id, 'Dare', "Charles Doerr started baking in Berlin (now Kitchener) in 1892. 'Dare' is Doerr, spelled how it sounds.");
unalt(id, 'Waterloo Brewing', 'landshark');
del(id, 'Zehrs');
tier(id, 'Piller\'s', 3);
tier(id, 'Shawerma Plus', 2);
tier(id, 'Sweet Dreams Teashop', 2);
fact(id, 'Sweet Dreams Teashop', 'A Plaza original that has outlasted a whole generation of boba chains, Chatime included.');
del(id, 'Kitchen Kuttings');
tier(id, 'Conestoga Meats', 5);
unalt(id, 'Conestoga Meats', 'conestoga');
nopeSay(id, 'lazeez', "The Plaza's favourite, but the chain's roots are in the GTA. Shawerma Plus is homegrown.");
nopeAdd(id, ['zehrs', "zehr's", 'zehrs markets'], 'Kitchener-born in 1950, but a grocer, not a brand. Think sausages, cookies or beer.');
nopeAdd(id, ['tim hortons', 'tims', 'timbits'], "Tim Horton's first shop opened in Hamilton in 1964. Waterloo just has the longest line.");
nopeAdd(id, ['blackberry', 'rim'], "Born here, but you can't eat it. Name a food or a drink.");
nopeDel(id, 'kraft');
nopeDel(id, 'oktoberfest');
add(id, "Together We're Bitter", 4, ['twb', 'together were bitter', 'twb brewing', 'together we are bitter', 'twb co-op'],
  "Kitchener's TWB rotates its taps constantly. The name sounds like a group-project chat.");
add(id, 'Block Three Brewing', 4, ['block three', 'block 3', 'block 3 brewing', 'block three brewery'],
  "Brewed in St. Jacobs village, a short walk from the market's fritter line.");
add(id, 'Willibald', 5, ['willibald farm', 'willibald distillery', 'willibald gin', 'willibald farm distillery'],
  "A farm distillery and brewery out in Ayr, pitched as 'farm-to-glass'. Township-made.");

// ---------- food-coop-snacks ----------
id = 'food-coop-snacks';
fact(id, 'Ketchup chips', 'Canadian shelves have carried them since the 1970s. US co-op teammates will ask if you are okay.');
fact(id, 'Coffee Crisp', "Launched by Rowntree's in 1938, and still hard to find south of the border.");
fact(id, 'Maple syrup', "Elmira, just up the road from UW, bills its Maple Syrup Festival as the world's largest one-day one.");
fact(id, 'Smarties', 'Candy-coated chocolate here. Ask for Smarties in the US and you get chalky sugar tablets.');
fact(id, 'Caramilk', "Cadbury built a whole ad campaign on how the caramel gets inside. Officially, it's still a secret.");
fact(id, 'Butter tarts', "Ontario's own pastry. The raisins-or-no-raisins fight has outlasted every co-op term.");
fact(id, 'Hawkins Cheezies', 'Still made in Belleville, Ontario, the same crunchy way since the 1950s.');
fact(id, 'Old Dutch', 'The company began in Minneapolis, but its ketchup chips are a Canadian thing.');
fact(id, 'Montreal bagels', 'Boiled in honey water, then baked in a wood-fired oven. Sturdier than a carry-on suggests.');
fact(id, 'Rockets', "Canada's Rockets are America's Smarties. Pack both and confuse your whole team.");

// ---------- food-groceries ----------
id = 'food-groceries';
fact(id, 'Zehrs', "Kitchener's own grocery chain since 1950, and the default run for anyone with a car.");
fact(id, 'T&T', 'Founded in Vancouver in 1993. Its hot-food counter has fed many a weekend study group.');
fact(id, 'Sobeys', 'It began in 1907 as a meat delivery business in Stellarton, Nova Scotia.');
fact(id, 'Costco', "Kirkland Signature is named for Kirkland, Washington, Costco's early hometown.");
fact(id, 'Food Basics', "Metro's discount banner: the flyer-hunting move when the Zehrs bill stings.");
fact(id, 'Kitchener Market', 'Saturday-morning produce, one ION ride from campus. The stop is named after it.');
fact(id, 'Flock Stop', "The SLC's convenience store, for when the res fridge holds only condiments.");
unalt(id, 'Flock Stop', 'international news');
del(id, 'New City Supermarket');
del(id, 'Valu-mart');
del(id, "Martin's Orchard Market");
tier(id, "UW Farmers' Market", 5);
fact(id, "UW Farmers' Market", 'UW has hosted a weekly farmers\' market on campus in warmer months. Bring your own bag.');
add(id, "Vincenzo's", 5, ['vincenzos', 'vincenzo', 'vincenzos waterloo', 'vincenzos uptown'],
  "Uptown Waterloo's Italian grocer, on Caroline St. Every fancy-cheese night in res starts here.");
nopeSay(id, 'loblaws', 'Close: Loblaw owns Zehrs, No Frills, T&T and Shoppers. Name one of those.');

// ---------- de-duplication against facts elsewhere in the bank ----------
fact('food-cnd-menu', 'Coffee', 'The C in C&D: society-run, priced for students, and brewed all day long.');
fact('food-cnd-menu', 'Donuts', 'The D in C&D. Coffee gets top billing; the donuts do the heavy lifting.');
fact('food-cnd-menu', 'Chili', 'Chili Friday is a Math C&D institution. Bring a spoon and an appetite.');
fact('food-cnd-menu', 'Mac and cheese', "Imprint's advice on C&D specials like this one: they sell out, so go early.");
fact('food-cnd-menu', 'Clam chowder', 'Boston clam chowder, served in Waterloo, about as far from an ocean as Ontario gets.');
fact('food-cnd-menu', 'Potato bacon soup', "Creamy potato with bacon, and MathSoc's menu swears it's 'always available'.");
fact('food-cnd-menu', 'Muffins', "On Imprint's 2025 list, beside the pastries: a full C&D lunch for under $10.");
nopeDel('food-local-brands', 'seagram stadium'); nopeDel('food-local-brands', 'blackberry');
tier('food-local-brands', 'Shawerma Plus', 1);
save('x-food');
console.log('x-food', JSON.stringify(log));
