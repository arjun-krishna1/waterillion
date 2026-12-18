import fs from 'node:fs';
import { matchAnswer } from '../../js/engine.js';
const U = ['laurier','wlu','thank mr goose','mr goose','pink tie','lazeez','sleep','dc','davis centre','geese','goose','tims','tim hortons','plaza','co-op','coop','waterlooworks','blackberry','porcellino','tool','the tool','dp','slc','pac','mc','e7','hack the north','quest','ion','cs','math','engineering','food','friends','money','beer','pizza','shawarma','bomber','toronto','kitchener','waterloo','v1','rev','reddit','mathnews','ezra','uoft','tatham','kik','google','calculator','snow','coffee','stress','pi day','59.5','iron ring','fed hall','columbia lake'];
const packs = ['campus','food','city','life','lore-legends','lore-people'];
for (const pk of packs) { const d = JSON.parse(fs.readFileSync(`data/packs/${pk}.json`,'utf8'));
 for (const p of d) { const hits=[]; for (const g of U) { const a = matchAnswer(p,g); if (a && a.t>=(+process.argv[2]||4)) hits.push(`${g}→${a.a} T${a.t}`); }
  if (hits.length) console.log(p.id+': '+hits.join(' | ')); } }
