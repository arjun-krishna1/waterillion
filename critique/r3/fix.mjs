// Round-3 content fix: node critique/r3/fix.mjs  (re-runnable; reads critique/r3/*.json, writes data/packs/*.json)
import fs from 'node:fs';
import { save, log } from './lib.mjs';
await import('./ops-city.mjs'); await import('./ops-life.mjs'); await import('./ops-legends.mjs');
await import('./ops-people.mjs'); await import('./ops-campus.mjs'); await import('./ops-food.mjs'); await import('./ops-new.mjs'); await import('./ops-src.mjs');
save();
fs.writeFileSync(new URL('./changes.json', import.meta.url), JSON.stringify(log, null, 1));
console.log(log.length, 'changes');
