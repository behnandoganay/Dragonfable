// Denge simülatörü: `npm run sim`  (AI karşılaştırması için: `npm run sim -- --ai`)
// Oyuncuyu "normal" AI oynatır (ortalama bir insan gibi), sonuçları tablo olarak basar.
import { createBattle, step } from '../src/core/battle';
import { chooseAction, DIFFICULTY, type AIProfile } from '../src/core/ai/ai';
import { CLASS_IDS, type ClassId } from '../src/core/data/classes';
import { ENEMIES } from '../src/core/data/enemies';
import { makeEnemy, makePlayer } from '../src/core/units';
import type { Combatant } from '../src/core/types';

function duel(a: Combatant, b: Combatant, pa: AIProfile, pb: AIProfile, n: number) {
  let wins = 0, turns = 0, hpLeft = 0;
  for (let i = 0; i < n; i++) {
    const s = createBattle(a, b, { seed: i * 7919 + 13, canFlee: false, first: (i % 2) as 0 | 1 });
    const r = { rng: i + 1 };
    while (!s.over) step(s, chooseAction(s, s.active === 0 ? pa : pb, r));
    if (s.winner === 0) { wins++; hpLeft += s.units[0].hp / s.units[0].maxHp; }
    turns += s.turn;
  }
  return { win: wins / n, turns: turns / n, hp: wins ? hpLeft / wins : 0 };
}

const pct = (x: number) => `${Math.round(x * 100)}%`.padStart(5);
console.log('\n== PvE: oyuncu (normal AI) vs düşman (normal AI), düşmanın seviyesinde ==');
console.log('düşman'.padEnd(20) + CLASS_IDS.map((c) => c.padStart(22)).join(''));
for (const e of ENEMIES) {
  let row = `${e.name} (L${e.level})`.padEnd(20);
  for (const c of CLASS_IDS) {
    const r = duel(makePlayer({ name: 'P', cls: c, level: e.level, potions: 2 }), makeEnemy(e), DIFFICULTY.normal, DIFFICULTY.normal, 400);
    row += `${pct(r.win)} ${r.turns.toFixed(1).padStart(5)}t hp${pct(r.hp)}`.padStart(22);
  }
  console.log(row);
}

console.log('\n== Arena: sınıf vs sınıf (L5, ikisi de normal AI) ==');
for (const a of CLASS_IDS) {
  let row = a.padEnd(10);
  for (const b of CLASS_IDS) {
    const r = duel(makePlayer({ name: 'A', cls: a as ClassId, level: 5, potions: 2 }), makePlayer({ name: 'B', cls: b as ClassId, level: 5, potions: 2, side: 1 }), DIFFICULTY.normal, DIFFICULTY.normal, 300);
    row += `${b}:${pct(r.win)}  `;
  }
  console.log(row);
}

if (process.argv.includes('--ai')) {
console.log('\n== AI merdiveni: X vs normal (aynı sınıf, L5, 200 maç) ==');
for (const name of ['easy', 'normal', 'hard', 'legend'] as const) {
  const t0 = performance.now();
  let total = 0;
  for (const c of CLASS_IDS) {
    total += duel(makePlayer({ name: 'A', cls: c, level: 5, potions: 2 }), makePlayer({ name: 'B', cls: c, level: 5, potions: 2, side: 1 }), DIFFICULTY[name], DIFFICULTY.normal, name === 'legend' ? 40 : 100).win;
  }
  console.log(`${name.padEnd(8)} kazanma: ${pct(total / CLASS_IDS.length)}   (${((performance.now() - t0) / 1000).toFixed(1)} sn)`);
}
}
