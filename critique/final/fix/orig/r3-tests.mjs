// Round-3 guess-test patch, applied by every critique/guess-*.mjs after its own EXTRA blocks.
// drop: guesses whose expectation changed on purpose (re-added in `add` with the new expectation where relevant).
// retired: prompt ids that no longer exist. add: new guesses ("text|expect": substring of answer, X = rejected, N = prompt nope).
export const retired = ['campus-satellite', 'campus-named-after', 'food-king-university', 'lore-coop-dream'];
export const drop = {
  'campus-residences': ['habitat 69', 'habitat', 'finn', 'siegfried hall'],
  'campus-landmarks': ['porcellino', 'the boar', 'the pig', 'mc egg', 'the egg', 'fountain', 'break', 'goose statue', 'the goose', 'triad', 'pickle forks', 'early morning dream', 'walking girl', 'porcelino', 'bronze pig', 'ml boar', 'goose', 'bronze goose', 'cracked egg'],
  'campus-study-spots': ['ev3'],
  'campus-slc': ['jim carrey', 'comedian'],
  'campus-food': ['u club'],
  'campus-creatures': ['porcellino', 'boar', 'pig', 'goose statue', 'great gaggle', 'bronze boar'],
  'campus-rip': ['isaiah bowman', 'david of sassoun', 'pickle forks', 'co-op cafe', 'convolution', 'joy', 'sculpture garden'],
  'life-late-to-class': ['jet lag'],
  'lore-myths': ['riot proof mc', 'riot proof', 'v1 prison'],
  'lore-inventions': ['oed', 'telephone'],
  'lore-firsts': ['engineering council', 'engsoc'],
};
export const add = {
  'campus-residences': ['habitat 69|X', 'finn|X', 'ronedyt|Ron Eydt'],
  'campus-landmarks': ['porcellino|N', 'mc egg|N', 'goose statue|N', 'triad|N', 'walking girl|N', 'ring road|Ring Road', 'columbia lake|Columbia Lake', 'laurel creek|Laurel Creek', 'healing forest|Healing', 'village green|Village Green'],
  'campus-art': ['porcellino|Porcellino', 'the boar|Porcellino', 'porcelino|Porcellino', 'bronze pig|Porcellino', 'goose statue|Goose statue', 'the goose|Goose statue', 'pac goose|Goose statue', 'mc egg|MC Egg', 'the egg|MC Egg', 'break|MC Egg', 'cracked egg|MC Egg', 'early morning dream|Early Morning', 'pickle forks|Pickle', 'sculpture garden|Pickle', 'walking girl|Walking Girl', 'great gaggle|Gaggle', 'rainbow geese|Gaggle', 'man and woman|Man and Woman', 'pas figures|Man and Woman', 'quasar|Quasar', 'triad|Triad', 'joy|Joy', 'joy statue|Joy', 'david of sassoun|Sassoun', 'convolution|Convolution', 'pink tie|N', 'the tool|N', 'rock garden|N', 'king warrior|N', 'geese|N', 'albertosaurus|N', 'statue of liberty|X', 'the thinker|X', 'mona lisa|X'],
  'campus-study-spots': ['ev3|Environment buildings', 'ev|Environment buildings', 'ev2|Environment buildings', 'ev1|EV1 courtyard', 'dp 9th floor|Dana Porter', 'silent floor|Dana Porter', '10th floor|Dana Porter'],
  'campus-food': ['u club|X'],
  'campus-slc': ['jim carrey|N', 'comedian|X'],
  'campus-creatures': ['porcellino|N', 'goose statue|N', 'great gaggle|N', 'fossil|Albertosaurus', 'cave bear|Cave bear', 't rex|T. rex', 'coelophysis|Coelophysis', 'geese|geese'],
  'campus-rip': ['joy|N', 'convolution|N', 'david of sassoun|N', 'pickle forks|N', 'isaiah bowman|X', 'mc dc bridge|MC–DC', 'bombshelter|Bombshelter'],
  'campus-bridges-tunnels': ['rip|X', 'mc dc bridge|MC–DC', 'mc m3 bridge|MC–M3', 'rch tunnels|RCH'],
  'city-ion-stations': ['queen|Queen', 'victoria park|Victoria', 'northfield|Northfield', 'block line|Block Line', 'borden|Borden', 'mill|Mill', 'fairview|Fairway', 'willis way|Willis'],
  'city-grt-routes': ['7|N', '7 king|N', 'route 7|N', '201|201', '19|Hazel'],
  'city-transit-late': ['overslept|N', 'geese|Geese'],
  'food-cheap-hacks': ['free food events|Free food', 'info sessions|Free food'],
  'life-geese': ['laurier|Laurier', 'visit laurier|Laurier', 'attack students|Chase'],
  'life-complaints': ['pizza|X', 'gender ratio|N', 'pac exams|PAC'],
  'life-late-to-class': ['jet lag|jet lag', 'still on co-op time|jet lag'],
  'life-exam-season': ['pizza|junk food', 'pink tie calculator|calculator', 'lazeez|Lazeez', 'slc|SLC', 'pac|PAC', 'porcellino|Porcellino'],
  'life-coop-process': ['wtr|Work-term report', 'cecca|CECA', 'ranked|Rankings', 'rank one|Rankings', 'employer ranking|Rankings', 'tatham|Tatham'],
  'life-first-year-mistakes': ['freshman 15|freshman 15', 'frosh 15|freshman 15', 'gaining weight|freshman 15', 'cramming|Procrastinating', 'leaving everything last minute|Procrastinating', 'crying in dc|N', 'partying too much|N'],
  'life-thank-mr-goose': ['sleep|sleep', 'goose plushie|Goose plushie'],
  'life-interview-fails': ['dc|Noisy', 'slc|Noisy', 'thank mr goose|Mr. Goose', 'give job|GIVE JOB'],
  'life-course-selection': ['cross listed|Cross-listed', 'engineering|Engineering'],
  'life-coop-miss-campus': ['pi day|Pi Day', 'v1|Residence'],
  'life-winter': ['coat|coat', 'parka|coat', 'winter jacket|coat', 'boots|boots', 'layers|Layers', 'hoodie|Layers', 'coffee|Hot drinks', 'tims|Hot drinks', 'hot chocolate|Hot drinks', 'tunnels|tunnels', 'bridges|tunnels', 'stay inside|Never go outside', 'hibernate|Never go outside', 'toque|Toque', 'mitts|Toque', 'gloves|Toque', 'canada goose|Canada Goose', 'ion|ION or bus', 'bus|ION or bus', 'uber eats|delivery', 'live close|Live close', 'skip class|lectures online', 'stay in dc|one building', 'soup|Hot soup', 'ramen|Hot soup', 'cali|winter co-op', 'winter co-op|winter co-op', 'penguin walk|penguin', 'skating|Skating', 'watisrain|WATisRain', 'slc|SLC', 'flock stop|Flock Stop', 'hand warmers|Hand warmers', 'snow pants|Snow pants', 'wool socks|socks', 'thermos|Thermos', 'balaclava|Neck warmer', 'vitamin d|Vitamin D', 'wonders of winter|Wonders', 'hot pot|Hot pot', 'sledding|Tobogganing', 'chicopee|Chicopee', 'skiing|Chicopee', 'winter biking|Bike', 'concrete toboggan|Concrete', 'snow day|snow day', 'thank mr goose|snow day', 'geese|N', 'drop out|N', 'nothing|N', 'drinking|N', 'shovel|N', 'sunscreen|X', 'air conditioning|X', 'beach volleyball|X'],
  'lore-mascots': ['rev moustache|Moustache', 'moustache|Moustache', 'mustache|Moustache', 'groundhog|Groundhog', 'v1 groundhog|Groundhog', 'unicorn|Unicorn', 'uwp unicorn|Unicorn', 'crown|Crown', 'king warrior guy|King Warrior', 'big banana fan|Banana', 'skule cannon|N'],
  'lore-eng-traditions': ['pin day|Pin Day', 'calculator|N'],
  'lore-math-traditions': ['pink tie calculator|calculators', 'calculator|calculators', 'pink tie sticker|calculators', 'pink tie|Pink Tie'],
  'lore-myths': ['riot proof mc|Riot-proof', 'riot proof|Riot-proof', 'mc is riot proof|Riot-proof', 'v1 prison|prison architect', 'prison architect|prison architect', 'v1 designed by a prison architect|prison architect', 'sinking library|sinking', 'mit of the north|N'],
  'lore-firsts': ['hack the north|Hack the North', 'engineering council|Engineering Council', 'engsoc|Engineering Council', 'first student society|Engineering Council'],
  'lore-inventions': ['oed|N', 'telephone|X', 'blackberry|BlackBerry'],
  'lore-namesakes': ['davis centre|Davis', 'mike & ophelia|Lazaridis', 'mike and ophelia|Lazaridis', 'st pauls|St. Paul', 'st paul|St. Paul', 'tutte|Tutte', 'william tutte way|Tutte', 'wes graham way|Wes Graham', 'frank tompa drive|Tompa', 'rock garden|Russell', 'dorney|Dorney', 'balsillie|N', 'jim balsillie|N', 'ring road|N', 'fed hall|N', 'ronedyt|Eydt', 'hamdullahpur field house|Feridun'],
  'lore-alumni': ['jeff dean|N', 'balsillie|N'],
  'lore-profs': ['prabhakar ragde|Ragde', 'ragde|Ragde', 'nomair naeem|Naeem', 'naeem|Naeem', 'jeff zarnett|Zarnett', 'zarnett|Zarnett', 'ian munro|Munro', 'alice gao|N', 'kevin lanctot|N', 'lhotak|N', 'donna strickland|Strickland'],
  'lore-programs': ['planning|Planning', 'urban planning|Planning', 'math business|Double Degree', 'mathbus|Double Degree', 'softy|Software Engineering', 'softie|Software Engineering', 'physics|N'],
  'lore-memes': ['riot proof mc|N', 'cs kids dont shower|N', 'gender ratio|N', 'se vs cs|SE: Engineering', 'beijing paninos|Paninos'],
  'lore-reddit': ['laurier|Laurier', 'thank mr goose|Thank Mr. Goose'],
  'lore-visitors': ['bill gates|Gates', 'gates|Gates', 'stephen hawking|Hawking', 'hawking|Hawking', 'elton john|Elton', 'elton|Elton', 'vitalik|Vitalik', 'bee gees|Bee Gees', 'the bee gees|Bee Gees', 'stevie wonder|Stevie', 'joni mitchell|Joni', 'the clash|Clash', 'clash|Clash', 'margaret atwood|Atwood', 'atwood|Atwood', 'jim carrey|Carrey', 'jim carey|Carrey', 'chuck berry|Chuck Berry', 'bb king|B.B. King', 'b.b. king|B.B. King', 'frank zappa|Zappa', 'cat stevens|Cat Stevens', 'joe cocker|Cocker', 'tina turner|Tina', 'ike and tina|Tina', 'steppenwolf|Steppenwolf', 'iron butterfly|Iron Butterfly', 'brian mulroney|Mulroney', 'mulroney|Mulroney', 'tiny tim|Tiny Tim', 'johnny winter|Johnny Winter', 'leslie frost|Frost', 'drake|N', 'trudeau|N', 'hadfield|N', 'obama|N', 'elon musk|N', 'the queen|N', 'geese|N', 'beyonce|X', 'the beatles|X', 'einstein|X'],
};
export function apply(G, ids, nMode = true) {
  const here = new Set(ids);
  for (const k of retired) delete G[k];
  for (const k in drop) if (G[k]) G[k] = G[k].filter((g) => !drop[k].includes(g.slice(0, g.lastIndexOf('|'))));
  for (const k in add) if (here.has(k)) G[k] = [...(G[k] || []), ...add[k].map((g) => (nMode ? g : g.replace(/\|N$/, '|X')))];
  return G;
}
