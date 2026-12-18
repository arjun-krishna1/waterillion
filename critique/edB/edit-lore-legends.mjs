import { load, save, P, ed, add, rm, nope, rmNope, edNope, prompt, stats } from './lib.mjs';
const F = 'data/packs/lore-legends.json';
const D = load('critique/edB/orig/lore-legends.json');
let p;

// ── lore-mascots
p = P(D, 'lore-mascots');
ed(p, 'Porcellino', { f: "Arts' 700-lb bronze boar, cast in Florence in 1962, was given to Math in 1978. It sat by ML, so Arts adopted it." });
ed(p, 'Geese (unofficial)', { f: "In 2012 Maclean's crowned UW's geese the 'Most Bizarre New Mascot'. Nobody voted; nobody argued." });

// ── lore-pranks
p = P(D, 'lore-pranks');
ed(p, 'The Pink Tie theft', { a: 'The Tie Liberation Organization', t: 2, rm: ['pink tie'], add: ['tie liberation', 'pink tie heist', 'original pink tie stolen'] });
nope(p, ['pink tie', 'the pink tie', 'pinky'], "The tie's been stolen, painted and tie-napped. Name the caper.");
rm(p, 'EngSoc president on a couch');
nope(p, ['chained to a couch', 'couch', 'president on a couch', 'purple president'], "That's EngSoc tradition, not a prank. The president volunteers. Sort of.");
rm(p, 'Dunk tank on Eng Day');
nope(p, ['dunk tank', 'dunk the dean', 'dunk a prof', 'dunk your prof'], "The profs sign up for that one. Sanctioned dunking isn't a prank.");
ed(p, 'The DC–MC bridge funeral', { t: 2, f: "When the DC–MC bridge came down for Math 4, students gave it a funeral in March 2025: flowers, notes, the works." });
ed(p, 'Porcellino kidnapped', { f: "Engineers took the boar in 1991 and disguised it as a dog. In 2022 it 'vanished' to outside E5 for months." });

// ── lore-eng-traditions
p = P(D, 'lore-eng-traditions');
ed(p, 'The Chall-ENG-e', { f: "An inter-department sports competition, its ENG capitalized in case anyone forgot whose it is." });
ed(p, 'Engineering Day', { f: "Every July since 2016: class off, burger lineups, purple face paint and a dunk tank full of professors." });
ed(p, 'The Engineering Hymn', { f: "One of EngSoc's official traditions, listed right beside the TOOL and the Iron Ring. Lyrics not included." });

// ── lore-math-traditions
p = P(D, 'lore-math-traditions');
rm(p, 'Tie Liberation Organization');
rm(p, 'Fuschia the Tie');
rmNope(p, 'calculator');
nope(p, ['tlo', 'tie liberation', 'tie liberation organization', 'tie heist', 'stolen tie', 'pink tie stolen'], "That's a heist, not a tradition — though it's why the Tie Guard exists.");
ed(p, 'Pinky the mascot', { f: "Math's mascot is a dancing pink tie — and, per Imprint, a married one: it wed Fuschia the Tie in 2000." });

// ── lore-myths
p = P(D, 'lore-myths');
rm(p, 'Rub Porcellino for luck');
nope(p, ['porcellino', 'rub porcellino', 'rub the snout', 'rub the boar', 'porcellino luck', 'rubbing porcellino', 'rub porcellinos nose'], "Rubbing the snout is a ritual, not a myth. Whether it works is between you and the boar.");
rm(p, 'The geese never leave');
nope(p, ['geese', 'goose', 'geese dont migrate', 'geese never leave', 'geese never migrate'], "True enough — many never migrate. But the geese get their own question.");
ed(p, 'Peacocks on campus', { f: "True! Early UW imported peacocks to roam the grounds like at an Oxford college. They didn't last." });
ed(p, 'The Laurel Lake legend', { f: "A spooky 'ancient legend' of the lake below Grebel. It was invented for an April Fools' issue." });
ed(p, 'The presidential bedroom', { f: "Needles Hall never got a presidential bedroom — a bathroom and a balcony, where a squirrel named Juliet raised kits." });
ed(p, "The 'clown gown' prank", { f: "Rumour says UW's burgundy-and-green PhD gown was a prank. Unproven, but by 1964 it was the 'clown gown'.", add: ['burgundy and green gown'] });

// ── lore-wat
p = P(D, 'lore-wat');
prompt(p, p.prompt, "Waterloo-anything doesn't count.");
ed(p, 'WatIAM', { f: "Say it out loud: 'what I am'. UW's identity system and the username behind nearly every campus login." });
ed(p, 'WAT.ai', { f: "A student AI design team — proof that the 1960s habit of naming everything WAT never died." });
ed(p, 'WATreat', { t: 4 });
ed(p, 'WATFlow', { t: 4 });
add(p, { a: 'Watopoly', t: 3, alt: ['wat opoly', 'waterloo monopoly', 'watopoly game'], f: "The UW-themed Monopoly some CS 246 classes build as their final C++ group project." });
add(p, { a: 'WATisRain', t: 3, alt: ['wat is rain', 'watisrain app'], f: "A student-built app that routes you through tunnels and bridges for the least time outdoors." });
add(p, { a: 'WATisGrass', t: 5, alt: ['wat is grass'], f: "WATisRain's 2024 sibling. When students find a naming joke that works, they keep it." });
add(p, { a: 'Watfund', t: 5, alt: ['wat fund'], f: "One of the 1960s campus names in the WAT family, alongside Watfiv and Watcom." });
edNope(p, 'waterlooworks', { add: ['waterloo works'] });

// ── lore-inventions
p = P(D, 'lore-inventions');
prompt(p, p.prompt, 'Alumni and profs count.');

// ── lore-namesakes
p = P(D, 'lore-namesakes');
ed(p, 'Mike & Ophelia Lazaridis', { f: "Mike and Ophelia Lazaridis gave the Quantum-Nano Centre its name; Stephen Hawking cut its ribbon in 2012." });
ed(p, 'Lyle Hallman', { f: "A Kitchener home builder and philanthropist; the Lyle S. Hallman Institute for health research bears his name." });
ed(p, 'Minota Hagey', { t: 5 });
ed(p, 'Feridun Hamdullahpur', { f: "President 2010–21 and r/uwaterloo meme royalty ('Praise Feridun'). The CIF field house bears his name." });
rm(p, 'Isaiah Bowman');
rm(p, 'Toby Jenkins');
nope(p, ['stephen hawking', 'hawking'], "The Stephen Hawking Centre is at Perimeter Institute, not UW. Close, though.");

// ── lore-orientation
p = P(D, 'lore-orientation');
rm(p, 'Missing home');
rm(p, 'Not sleeping');
rm(p, 'Meeting the geese');
rm(p, 'Eating at the Plaza');
ed(p, 'Campus tour', { f: "Leaders point out the pedestrian tunnels — 642 m of tunnels and bridges for the winter ahead." });
ed(p, 'Move-in day', { f: "Carts, parents, stairs and minivans: move-in day turns Ring Road into a parking lot." });
ed(p, 'Getting lost', { f: "Leaders get you to MC in week one. Finding a room inside MC is a separate skill." });
ed(p, 'Tie Guard', { f: "Math keeps a 24-hour watch over the pink tie during Orientation, after decades of tie-napping." });

save(F, D);
console.log(JSON.stringify(stats));
// second pass: aliases found by the guess test
{
  const D2 = load(F);
  ed(P(D2, 'lore-myths'), 'The sinking library', { add: ['dp is sinking', 'library sinking myth', 'dana porter is sinking', 'the library is sinking'] });
  edNope(P(D2, 'lore-mascots'), 'golden hawk', { add: ['golden hawks', 'laurier hawk'] });
  save(F, D2);
}
// third pass: overlap trims
{
  const D3 = load(F);
  const q = P(D3, 'lore-inventions');
  rm(q, 'Co-op (the Waterloo Plan)');
  nope(q, ['co op', 'coop', 'co-op', 'co op program', 'cooperative education', 'waterloo plan'], "UW didn't invent co-op — but in 1957 it became Canada's first co-op university.");
  save(F, D3);
}
{
  const D4 = load(F);
  ed(P(D4, 'lore-orientation'), 'Mascot sightings', { rm: ['the tool', 'tool', 'porcellino'], add: ['big banana sighting'] });
  save(F, D4);
}
{
  const D5 = load(F);
  prompt(P(D5, 'lore-mascots'), 'Name a UW mascot, official or not.', null);
  prompt(P(D5, 'lore-firsts'), 'Name a UW first, only or record.', null);
  prompt(P(D5, 'lore-namesakes'), 'Name someone a UW building, res or college is named for.', null);
  save(F, D5);
}
