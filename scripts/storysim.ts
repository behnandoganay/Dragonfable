// Hikâye dengesi: `npm run storysim`
// Hikâye adım adım yürütülür, TP birikir; her savaş, oyuncunun o anda
// olacağı seviyede (Av Panosu'nda kasmadan) 3 iksirle 200 kez simüle edilir.
import { createBattle, step } from '../src/core/battle';
import { chooseAction, DIFFICULTY } from '../src/core/ai/ai';
import { CLASS_IDS } from '../src/core/data/classes';
import { getEnemy } from '../src/core/data/enemies';
import { CHAPTERS, getQuest } from '../src/core/data/story';
import { enemyXp, makeEnemy, makePlayer, xpToNext } from '../src/core/units';

let level = 1;
let xp = 0;
const gain = (n: number) => {
  xp += n;
  while (xp >= xpToNext(level)) { xp -= xpToNext(level); level++; }
};
const N = 200;
for (const ch of CHAPTERS) for (const id of ch.quests) {
  for (const st of getQuest(id).steps) {
    if (st.type === 'reward') gain(st.reward.xp ?? 0);
    if (st.type === 'choice') gain(st.options[0].reward?.xp ?? 0);
    if (st.type !== 'battle') continue;
    const e = getEnemy(st.enemy);
    const row: string[] = [];
    for (const cls of CLASS_IDS) {
      let w = 0;
      for (let i = 0; i < N; i++) {
        const s = createBattle(makePlayer({ name: 'P', cls, level, potions: 3 }), makeEnemy(e), { seed: i * 17 + 3, canFlee: false });
        const r = { rng: i + 1 };
        while (!s.over) step(s, chooseAction(s, DIFFICULTY.normal, r));
        if (s.winner === 0) w++;
      }
      row.push(`${cls} ${String(Math.round((w / N) * 100)).padStart(3)}%`);
    }
    console.log(`${id.padEnd(10)} ${e.name.padEnd(20)} düşman Sv${e.level}  oyuncu Sv${level}   ${row.join('  ')}`);
    gain(Math.round(enemyXp(e) * 1.5));
  }
}
console.log(`Hikâye sonu: seviye ${level} (${xp}/${xpToNext(level)} TP)`);
