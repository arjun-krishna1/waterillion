// Round-3 xB guess-test patch for critique/guess-x-life.mjs and critique/guess-x-lore.mjs.
// drop: guesses whose expectation changed on purpose; replace: whole list for a re-scoped prompt;
// add: new adversarial guesses ("text|expect": substring of answer, X = rejected, N = a prompt nope).
export const retired = ['lore-blackberry-money', 'lore-leaders', 'lore-renamed', 'life-design-teams', 'life-winter'];

export const drop = {
  'life-watcard': ['towel'],
  'life-acronyms': ['htn', 'hack the north', 'tmg', 'sso'],
  'life-warm-day': ['heron', 'v1 roof', 'grad house', 'patio'],
  'life-flex': ['iron ring', 'cs 452', 'trains', 'hack the north', 'upgeese'],
  'life-term-quirks': ['pac exams', 'december exams', 'reading week', 'january start'],
  'life-lineups': ['waterlooworks', 'interview', 'interviews', 'lazeez', 'shawarma', 'hack the north', 'pancakes', 'mels', 'grad house', 'bomber', 'the clash'],
  'lore-media': ['quarterly'],
  'lore-founding': ['grad house', 'needles', 'hagey', 'gerry hagey', 'ira needles', 'siegfried'],
  'lore-convocation': ['seal', 'geese', 'goose'],
  'lore-tool-heist': ['engplay', 'the tool thief'],
};

export const replace = {
  'life-nesting-season': [
    'detour|another route', 'take the long way|another route', 'go around|another route', 'use another door|another route', 'side door|another route', 'avoid it|another route', 'walk around it|another route',
    'run|Run', 'run away|Run', 'sprint|Run', 'run past it|Run', 'book it|Run', 'walk fast|Run',
    'back away slowly|Back away', 'back away|Back away', 'eye contact|Back away', 'maintain eye contact|Back away', 'walk backwards|Back away', "don't turn your back|Back away", 'stare it down|Back away',
    'umbrella|umbrella', 'open an umbrella|umbrella', 'use an umbrella|umbrella', 'backpack|umbrella', 'shield|umbrella',
    'skip class|Skip', 'stay inside|Skip', 'stay home|Skip', 'hide|Skip',
    'goose watch|goose map', 'goose map|goose map', 'waddleloo|goose map', 'check goose watch|goose map', 'check the map|goose map',
    'buddy system|friends', 'walk in a group|friends', 'safety in numbers|friends', 'sacrifice a friend|friends', 'use a friend as a shield|friends',
    'caution tape|caution tape', 'follow the signs|caution tape', 'warning signs|caution tape',
    'tunnels|tunnels', 'use the tunnels|tunnels', 'go underground|tunnels', 'bridges|tunnels', 'go inside|tunnels',
    'look big|big', 'make yourself bigger|big', 'spread your arms|big', 'wave your arms|big',
    'wait|Wait', 'wait it out|Wait', 'wait for it to leave|Wait', 'freeze|Wait',
    'warn your friends|Warn', 'group chat|Warn', 'warn people|Warn', 'tell people|Warn',
    'walk your bike|bike', 'bike past|bike', 'dismount|bike',
    'goose costume|Dress', 'disguise|Dress', 'canada goose jacket|Dress', 'dress like a goose|Dress',
    'hard hat|hard hat', 'helmet|hard hat', 'wear a helmet|hard hat',
    'plant ops|Plant Ops', 'call plant ops|Plant Ops', 'report the nest|Plant Ops', 'report it|Plant Ops',
    'gander|gander', 'watch for the gander|gander', 'find the gander|gander', 'avoid the male|gander',
    'daily bulletin|advisory', 'goose advisory|advisory', 'goose safety tips|advisory',
    'molson|dog', 'goose dog|dog', 'bring a dog|dog', 'border collie|dog',
    'feed it|N', 'feed the geese|N', 'bread|N', 'bribe it|N', 'lazeez|N', 'fight it|N', 'kick it|N', 'hiss back|N', 'stand your ground|N', 'thank mr goose|N', 'pet the goose|N', 'move the nest|N', 'fly over it|N',
    'hissing|X', 'goslings|X', 'nests|X', 'poop|X', 'honking|X', 'christmas lights|X', 'pumpkins|X', 'call the police on the goose|X',
  ],
};

export const add = {
  'life-watcard': ['tims|meal plan', 'buy tims|meal plan', 'towel|gym', 'borrow a towel|gym', 'ginos|Gino', "gino's pizza|Gino", 'ginos pizza|Gino', 'turnkey|Wok Stop', 'farah foods|Plaza', 'williams|Plaza', 'izna|Plaza', 'lazeez|N', 'buy lazeez|N', 'sweet lous cookies|Sweet Lou', 'pay for laundry|laundry', 'swipe into the pac|gym', 'tap on the ion|U-Pass', 'proof of enrolment|transcript', 'chef on call|Chef', 'unlock my car|X', 'pay rent|X', 'buy beer|X'],
  'life-acronyms': ['htn|N', 'hack the north|N', 'tmg|N', 'thank mr goose|N', 'uw|N', 'uwaterloo|N', 'wlu|N', 'mkv|N', 'cmh|N', 'wpirg|WPIRG', 'waterloo public interest research group|WPIRG', 'sso|X', 'federation of students|WUSA', 'professional development|PD', 'waterloo works|WW', 'coffee and donuts|C&D', 'work term report|WKRPT', 'did not write|DNW', 'withdrew|WD', 'aegrotat|AEG', 'incomplete|INC', 'credit no credit|CR', 'engineering society|EngSoc', 'women in computer science|WiCS', 'computer science club|CSC', 'student design centre|SDC', 'weef|WEEF', 'fass|FASS', 'nhl|X', 'usa|X'],
  'life-warm-day': ['heron|X', 'v1 roof|X', 'grad house|N', 'gradhouse|N', 'patio|patio', 'grad house patio|patio', 'sit on a patio|patio', 'laurel creek|Laurel Creek', 'laurel creek conservation area|Laurel Creek', 'conservation area|Laurel Creek', 'frisbee on the field|frisbee', 'eat lunch outside|picnic', 'wear sandals|shorts', 'take off my jacket|parka/shorts', 'iced coffee|iced', 'ice cream cone|ice cream', 'go for a walk|creek', 'spikeball|frisbee', 'sunscreen|sunburn', 'nap outside|hammock', 'goslings|N', 'study|N', 'shovel snow|X', 'ski|X'],
  'life-flex': ['upgeese|X', 'iron ring|N', 'cs 452|N', 'trains|N', 'hack the north|hackathon', 'won a hackathon|hackathon', 'htn|hackathon', 'putnam|Putnam', 'putnam score|Putnam', 'putnam fellow|Putnam', 'midnight sun|design team', 'waterloo rocketry|design team', 'design team|design team', 'icpc world finals|ICPC', 'jane street offer|quant', 'return offer from google|return', 'google internship|Big Tech', 'deans honours|Dean', 'no 8:30 classes|8:30', 'tool bearer|Tool', 'velocity|startup', 'girlfriend|N', 'pink tie|N', 'sleep|N', 'being tall|X', 'nice car|X'],
  'life-sublet': ['scam listing|scam', 'got scammed|scam', 'catfished|X', 'freight trains|Freight', 'train horn|Freight', 'stayed in a hotel|hotel', 'hotel|hotel', 'building not finished|isn', 'construction delay|isn', 'no keys|keys', 'roommate bailed|roommate bails', 'landlord ghosted me|ghosts', 'rent too high|Rent', 'subletter didnt pay|stops paying', 'utilities not included|Utilities', 'bunk beds|shared room', 'bed bugs|N', 'kijiji|N', 'facebook marketplace|N', 'perfect sublet|X', 'free rent|X'],
  'life-term-quirks': ['pac exams|N', 'exams in the pac|N', 'december exams|N', 'reading week|N', 'january start|N', 'august exams|August', 'exams in august|August', 'spring exams|August', 'term codes|Term codes', '1259|Term codes', 'quest term code|Term codes', 'a soc|A-Soc', 'b soc|A-Soc', 'coop 1|transcript', '8 month co-op|Back-to-back', 'off stream|off-stream', '5 year degree|five-year', 'spring term|summer', '1a|1A', 'semester|N', 'summer break|N', 'midterms|N', 'snow days|X', 'tuition|X'],
  'life-lineups': ['lazeez|lunch rush', 'shawarma|lunch rush', 'lunch rush|lunch rush', 'pancakes|Free food', 'free pancakes|Free food', 'hack the north|N', 'htn|N', 'mels|N', 'grad house|N', 'bomber|N', 'bomber wednesday|N', 'the clash|X', 'concert|concert', 'pac concert|concert', 'tim hortons|Tims', 'double double|Tims', 'quest|N', 'waterlooworks|N', 'jobmine|N', 'interviews|Tatham', 'tatham|Tatham', 'interview check in|Tatham', 'microwave line|Microwave', 'free pizza|Free food', 'ion|bus', 'go bus|Fed Bus', 'boba|Bubble', 'cake shake|Cake', 'turnkey desk|Turnkey', 'textbooks|W Store', 'flu shot|Flu', 'convocation|Convocation', 'the dean|X', 'a parade|X'],
  'lore-media': ['quarterly|X', 'chem 13 news|Chem 13', 'chem 13|Chem 13', 'free chevron|Free Chevron', 'the free chevron|Free Chevron', 'chevron|Chevron', 'omguw|N', 'omg uw|N', 'iron warrior newspaper|Iron Warrior', 'ckms 102.7|CKMS', 'mathnews|mathNEWS', 'the imprint newspaper|Imprint', 'alumni magazine|Waterloo Magazine', 'arts lion|Arts Lion', 'the coryphaeus|Coryphaeus', 'the cord|N', 'the varsity|N', 'the record|N', 'buzzfeed|X', 'the globe and mail|X'],
  'lore-founding': ['grad house|N', 'graduate house|N', 'needles|N', 'hagey|N', 'gerry hagey|N', 'ira needles|N', 'siegfried|N', 'farmhouse|Schweitzer', 'schweitzer farmhouse|Schweitzer', 'the farmhouse|Schweitzer', 'portable classrooms|Portables', 'tin roofs|Portables', 'b f goodrich|Goodrich', 'the waterloo plan|Co-op', 'july 3 1957|1957', 'first class of 74|74', 'waterloo college|Waterloo College', 'the 1959 act|Associate', 'seagram|Seagram', 'st jeromes|Jerome', 'december 1955|1955', 'first graduate|first degree', 'first building|first building', 'tool|N', 'geese|N', 'blackberry|N', 'the internet|X', 'confederation|X'],
  'lore-blackberry-phones': ['bold 9900|Bold', 'blackberry bold 9900|Bold', 'bold 9780|Bold', 'curve 8310|Curve', 'blackberry curve 8520|Curve', 'curve 9300|Curve', 'pearl 8100|Pearl', 'storm 2|Storm', 'storm 9530|Storm', 'torch 9810|Torch', 'tour|Tour', 'blackberry tour|Tour', '8800|8800', 'blackberry 8800|8800', 'dtek50|DTEK', 'dtek 60|DTEK', 'hub|Hub', 'blackberry hub|Hub', 'key2|KEY', 'blackberry key2|KEY', 'keyone|KEY', 'q10|Q10', 'z10|BlackBerry 10', 'bb10|BlackBerry 10', 'scroll wheel|Trackball', 'qnx|QNX', 'brick breaker|Brick', 'bbm pin|PIN', 'playbook|PlayBook', 'blackberry|N', 'iphone|N', 'galaxy|X', 'nokia 3310|X', 'windows phone|X'],
  'lore-convocation': ['seal|X', 'geese|N', 'goose|N', 'goslings|N', 'clown gown|PhD', 'phd gown|PhD', 'red gown|PhD', 'beefeater hat|Beefeater', 'velvet hat|Beefeater', 'tudor bonnet|Beefeater', 'mace|mace', 'the ovum|ovum', 'silver egg|ovum', 'eagle staff|Eagle', 'hood|Hoods', 'graduates|Graduates', 'speech|Speeches', 'convocation address|Speeches', 'honorary doctorate|Honorary', 'land acknowledgement|Drumming', 'coat of arms|Coat', 'black and gold|Black, gold', 'chancellor|chancellor', 'mortarboard|caps', 'tassel|Tassels', 'hard hat|N', 'the tool|N', 'prom|N', 'balloons|X', 'a dj|X'],
  'lore-tool-heist': ['engplay|X', 'the tool thief|X', 'pay for the car|pay for the car', 'offered to pay for damages|pay for the car', 'car damage|pay for the car', 'damaged car|pay for the car', 'car|X', 'skule|U of T', 'university of toronto engineers|U of T', 'drum of concrete|concrete', 'concrete|concrete', 'bolt cutters|Bolt', 'sub|sub', 'subway|X', 'skule cannon|Skule Cannon', 'paul lampart|Lampart', 'montreal|Montreal', 'brute force committee|Brute', 'welcome back stag|Stag', 'bingemans|Bingemans', 'iron ring ceremony|Iron Ring', 'two months|Two months', 'rechromed|engraved', 'sledgehammers|Sledge', 'ransom|N', 'stolen|N', '1982|N', 'laurier|N', 'pink tie|N', 'western|X', 'aliens|X'],
};

export function apply(G, ids) {
  const here = new Set(ids);
  for (const k of retired) delete G[k];
  for (const k in drop) if (G[k]) G[k] = G[k].filter((g) => !drop[k].includes(g.slice(0, g.lastIndexOf('|'))));
  for (const k in replace) if (here.has(k)) G[k] = [...replace[k]];
  for (const k in add) if (here.has(k)) G[k] = [...(G[k] || []), ...add[k]];
  return G;
}

// ── Final content pass (critique/final/content-fix.md): deliberate behaviour changes + new guesses.
const FINAL_DROP = {
  'life-watcard': ['plaza', 'chef on call', 'score pizza', 'ginos', "gino's pizza", 'ginos pizza', 'farah foods', 'williams', 'izna'],
};
const FINAL_ADD = {
  'life-watcard': ['plaza|off campus', 'chef on call|off campus', 'score pizza|off campus', 'ginos|off campus', "gino's pizza|off campus", 'farah foods|off campus', 'williams|off campus', 'izna|off campus', 'delivery|off campus', 'flex off campus|off campus', 'campus pizza|Campus Pizza', 'surplus|surplus', 'sweet lous|Sweet Lou', 'student id|student', 'lazeez|N', 'tuition|N'],
  'life-lineups': ['pi day|Pi Day', 'free pie|Pi Day', 'pie|Pi Day', 'pies|Pi Day', 'eng day|Eng Day', 'engineering day|Eng Day', 'dunk tank|Eng Day', 'concert|concert', 'tims|Tims', 'free pizza|Free food', 'bomber wednesday|N', 'washroom|N'],
  'life-warm-day': ['ping pong|Ping pong', 'table tennis|Ping pong', 'ping-pong|Ping pong', 'rock garden|Rock Garden', 'laurel creek|Laurel Creek', 'disc golf|X', 'shorts|shorts'],
  'life-flex': ['goose that tolerates me|goose', 'a goose that tolerates me|goose', 'a goose that likes me|goose', 'goose tolerates me|goose', 'goose that tolerates you|goose'],
  'lore-tool-heist': ['welcome back stag|Stag', 'bingemans|Bingemans', 'trunk|trunk', 'sub|sub', 'bolt cutters|Bolt', 'u of t|U of T engineers', 'skule|U of T engineers', 'brute force committee|Brute', 'skule cannon|Cannon', 'engraved|engraved', 'paul lampart|Lampart', 'montreal|Montreal', 'two months|Two months', 'iron ring|Iron Ring', 'concrete|concrete', 'sledgehammers|Sledge', 'offered to pay|pay for the car', 'stolen|N', '1982|N', 'ransom|N'],
  'lore-blackberry-phones': ['bold|Bold', '8800|8800', '5810|5810', '850|850', 'pearl|Pearl', 'trackball|Trackball', 'android|N'],
};
for (const [k, v] of Object.entries(FINAL_DROP)) {
  drop[k] = [...(drop[k] || []), ...v];
  if (add[k]) add[k] = add[k].filter((g) => !v.includes(g.slice(0, g.lastIndexOf('|'))));
}
for (const [k, v] of Object.entries(FINAL_ADD)) add[k] = [...(add[k] || []), ...v];
