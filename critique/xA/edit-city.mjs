// Round-3 final edit of data/packs/x-city.json. Run: node critique/xA/edit-city.mjs
import { load, save, log, prompt, promptOnly, noteSet, tier, fact, alt, unalt, rename, add, del, nopeAdd, nopeDel, nopeSay, nopeAlt, dropPrompt } from './lib.mjs';
load('x-city');

// ---------- city-blackberry-money: DELETED (near-duplicate of x-lore's lore-blackberry-money, 10 of 12 answers shared) ----------
dropPrompt('x-city', 'city-blackberry-money');

// ---------- city-oktoberfest ----------
let id = 'city-oktoberfest';
fact(id, 'Beer', "K-W's Oktoberfest began in 1969 to celebrate the region's German roots. Beer was always invited.");
fact(id, 'The parade', 'Thanksgiving Monday, down King St through both cities, and broadcast on TV.');
fact(id, 'Crowds', 'About 700,000 visitors a year, by the festival\'s count. Plan your ION ride accordingly.');
fact(id, 'Dirndls', 'Tradition says the side of the apron bow tells you whether the wearer is taken.');
fact(id, 'Schnitzel', "Wiener schnitzel means 'Viennese cutlet': Austrian food, at a Bavarian party, in Kitchener.");
fact(id, 'Festhallen', "Mostly run by Kitchener's German clubs, each with its own festhalle and its own loyalists.");
unalt(id, 'Festhallen', 'alpine club');
fact(id, 'Keg tapping', 'The festival officially opens when the first keg is tapped, mallet in hand, before the cameras.');
fact(id, 'Concordia Club', "Billed as Canada's largest ethnic German club. Its festhalle is the classic Oktoberfest stop.");
fact(id, 'Miss Oktoberfest', 'The festival has crowned a Miss Oktoberfest since its early years. Sash included.');
fact(id, 'Gemütlichkeit', "German for cosy good cheer: the festival's official mood, and hard to spell after a stein.");
fact(id, 'Willkommen Platz', "Downtown Kitchener's festival square. The name just means 'welcome square'.");
del(id, 'Rocktoberfest');
del(id, 'Keg-rolling race');
del(id, 'Turkey Trot');
fact(id, 'Beer steins', 'Hoisted in unison every time the band plays the toast song. Heavier than they look.');
fact(id, 'Gemütlichkeit', "German for cosy good cheer: the festival's official mood, and its hardest word to spell.");
add(id, 'Alpine Club', 4, ['alpine club of kitchener', 'alpine', 'alpine festhalle'],
  'One of the German-club festhallen, alongside Concordia, Schwaben, Transylvania and Hubertushaus.');

// ---------- city-waterloo-park ----------
id = 'city-waterloo-park';
prompt(id, 'Name something in Waterloo Park, past or present.');
fact(id, 'Silver Lake', "By the '90s, locals were calling it 'Mud Lake'. A long clean-up made it Silver again.");
fact(id, 'Laurel Trail', 'During ION construction, a UW cyclist shovelled 300 m of this trail himself.');
fact(id, 'Animal farm', 'For decades the park kept animals: it began as a 1960s Lions Club zoo with deer, and later bears.');
fact(id, 'Wonders of Winter', 'Running since 1993: 100,000-plus bulbs strung through the park every December.');
fact(id, 'Perimeter Institute', 'It stands on the site of the old Waterloo Memorial Arena, facing Silver Lake.');
fact(id, 'Boardwalk and gazebos', 'Added in 2000, the payoff of a seven-year plan to clean up Silver Lake.');
fact(id, 'Peacocks', "For years the Eby Farmstead kept peacocks. They screamed louder than any goose.");
del(id, 'Pow wow');

// ---------- city-old-factories ----------
id = 'city-old-factories';
fact(id, 'Kaufman Lofts', "A 1907 shoe factory by Albert Kahn, Detroit's car-plant architect. Now it's lofts.");
del(id, 'Princess Cinemas');
add(id, 'Huether Hotel (Lion Brewery)', 4, ['huether hotel', 'huether', 'lion brewery', 'lion brewery museum', 'lions brewery', 'the huether'],
  "Uptown's Lion Brewery dates to the 1850s. Its old Huether building now pours for a restaurant and a pub.");
add(id, 'Southworks', 5, ['southworks mall', 'southworks outlet', 'southworks outlet mall', 'goldie and mcculloch', 'goldie mcculloch', 'southworks antiques', 'gaslight district', 'gaslight'],
  "Goldie & McCulloch built engines, boilers and water wheels here in Galt. Now: antiques and the Gaslight District.");
nopeSay(id, 'electrohome', "Electrohome's plant never got a second act. Try a shoe, shirt or button factory.");
fact(id, 'Breithaupt Block (Google)', "A century-old factory block, rebuilt as Google's Canadian engineering HQ in 2016.");
fact(id, 'Lot42', 'An old industrial site turned event campus. It soft-opened during Oktoberfest 2017.');

// ---------- city-kitchener-has ----------
id = 'city-kitchener-has';
tier(id, 'Grand River Hospital', 2);
fact(id, 'Grand River Hospital', 'Most UW students know it as an ION stop. Keep it that way.');
del(id, 'Google');
del(id, 'Communitech');
del(id, 'D2L, Vidyard and ApplyBoard');
add(id, 'Tech HQs: Google, D2L & co.', 2, ['google', 'google office', 'google canada', 'google hq', 'google kitchener', 'd2l', 'desire2learn',
  'desire to learn', 'brightspace', 'vidyard', 'applyboard', 'apply board', 'communitech', 'communitech hub', 'the tannery', 'tannery',
  'tech hqs', 'tech headquarters', 'tech companies', 'startups', 'tech offices'],
  "D2L's Brightspace runs UW's LEARN, and it's built in Kitchener. Google's engineering office is here too.");
rename(id, "Mackenzie King's birthplace", "Mackenzie King's Woodside");
fact(id, "Mackenzie King's Woodside", 'His boyhood home is a National Historic Site. He was born in Berlin; MKV is named for him.');
fact(id, 'Bingemans', 'A water park, go-karts and a giant event hall by the Grand River. Waterloo has the Bomber.');

// ---------- city-older-than-uw ----------
id = 'city-older-than-uw';
noteSet(id, 'UW opened in 1957.');
fact(id, 'Seagram', 'Its Waterloo distillery opened in 1857, a full century before UW.');
tier(id, 'Sun Life (Mutual Life)', 2);
fact(id, 'Sun Life (Mutual Life)', 'Its Waterloo roots: Mutual Life, founded here in the 1860s and folded into Sun Life in 2002.');
fact(id, 'Schneiders', 'Kitchener-made sausages for over a century before Maple Leaf Foods took over the brand.');
fact(id, 'Dare Foods', 'Bear Paws, Viva Puffs and Breton crackers come from a Kitchener firm founded in 1892.');
fact(id, 'Kaufman Rubber (Sorel)', 'Kitchener\'s Kaufman created Sorel boots. Columbia Sportswear owns the name now.');
fact(id, 'Lang Tannery', "Reinhold Lang founded it in 1848: 109 years before UW's first class.");
fact(id, 'Economical Insurance', "Founded in Berlin (now Kitchener) in 1871. Today it's part of Definity.");
unalt(id, 'Economical Insurance', 'waterloo mutual', 'waterloo mutual insurance');
fact(id, 'Electrohome', "Arthur Pollock founded it in 1907. His son Carl is the Pollock in UW's Carl Pollock Hall.");
tier(id, 'Equitable Life', 5);
del(id, 'Pilot Insurance');
del(id, 'Waterloo Manufacturing');
add(id, 'Lion Brewery', 4, ['lion brewery waterloo', 'huether', 'huether hotel', 'lions brewery', 'barley works'],
  'Brewing in Uptown Waterloo since the 1850s, a century before UW, and still pouring next to the Huether.');
nopeSay(id, 'google', 'Google came to K-W decades after UW. Its Kitchener office building is older, though.');

// ---------- de-duplication against facts elsewhere in the bank ----------
fact('city-waterloo-park', 'Laurel Trail', "The walk from campus to Uptown runs straight through the park. Geese have right of way.");
fact('city-waterloo-park', 'Animal farm', 'For decades, a petting-farm stop on every K-W school trip. The llamas were the stars.');
fact('city-waterloo-park', 'Wonders of Winter', 'Running since 1993, free, and the reason the whole park glows every December.');
fact('city-kitchener-has', "Mackenzie King's Woodside", 'A National Historic Site, restored to look as it did in the 1890s, when young Mackenzie King lived there.');
fact('city-oktoberfest', 'Crowds', 'Students, families, tourists and lederhosen rookies, all on the same ION platform.');
// ---------- aliases from the adversarial guess pass ----------
alt('city-waterloo-park', 'Animal farm', 'bears', 'bear', 'deer', 'zoo animals');
alt('city-kitchener-has', 'A German name (Berlin)', 'berlin', 'berlin ontario');
fact('city-waterloo-park', 'Cyclists', "In 1895, about 10,000 people passed through the gates for Canada's national cycling races here.");
fact('city-old-factories', 'Arrow Lofts', "Downtown Kitchener's old Arrow shirt factory, now condos. Collars not included.");
// trim nopes to six per prompt
nopeDel('city-waterloo-park', 'uptown'); nopeDel('city-waterloo-park', 'seagram stadium');
nopeDel('city-kitchener-has', 'nothing'); nopeDel('city-kitchener-has', 'blackberry');
nopeDel('city-older-than-uw', 'toyota'); nopeDel('city-older-than-uw', 'oktoberfest');
tier('city-older-than-uw', 'Sun Life (Mutual Life)', 1); tier('city-older-than-uw', 'Schneiders', 1);
tier('city-old-factories', 'Seagram distillery', 1);
save('x-city');
console.log('x-city', JSON.stringify(log));
