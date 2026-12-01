import type { SkillDef } from '../types';

const list: SkillDef[] = [
  // ───── Savaşçı ─────
  { id: 'w_power_strike', name: 'Güçlü Darbe', desc: 'Ağır, %180 hasarlı bir vuruş.', mp: 10, cooldown: 1, target: 'enemy', power: 1.8, hitBonus: -0.05 },
  { id: 'w_rend', name: 'Yarık', desc: 'Hasar verir ve 3 tur kanatır.', mp: 10, cooldown: 2, target: 'enemy', power: 0.9, status: { kind: 'bleed', turns: 3, power: 0.35, chance: 1 } },
  { id: 'w_shield_wall', name: 'Kalkan Duvarı', desc: '2 tur boyunca alınan hasar -%50.', mp: 12, cooldown: 4, target: 'self', selfStatus: { kind: 'guard', turns: 2, power: 50, chance: 1 } },
  { id: 'w_stun', name: 'Sersemletici Vuruş', desc: '%60 ihtimalle düşmanı 1 tur sersemletir.', mp: 15, cooldown: 4, target: 'enemy', power: 0.8, status: { kind: 'stun', turns: 1, power: 0, chance: 0.6 } },
  { id: 'w_war_cry', name: 'Savaş Narası', desc: '3 tur boyunca hasarın +%40.', mp: 12, cooldown: 5, target: 'self', selfStatus: { kind: 'empower', turns: 3, power: 40, chance: 1 } },

  // ───── Büyücü ─────
  { id: 'm_fireball', name: 'Ateş Topu', desc: 'Ateş hasarı, %40 ihtimalle yakar.', mp: 14, cooldown: 1, target: 'enemy', power: 1.7, element: 'fire', scaling: 'int', status: { kind: 'burn', turns: 3, power: 0.3, chance: 0.4 } },
  { id: 'm_frost', name: 'Buz Mızrağı', desc: 'Buz hasarı, düşmanın isabetini 2 tur -%25 düşürür.', mp: 12, cooldown: 2, target: 'enemy', power: 1.4, element: 'ice', scaling: 'int', status: { kind: 'chill', turns: 2, power: 25, chance: 1 } },
  { id: 'm_mend', name: 'Şifa', desc: 'Canının %30\'unu yeniler.', mp: 20, cooldown: 4, target: 'self', healPct: 0.3 },
  { id: 'm_bolt', name: 'Yıldırım', desc: 'Yüksek enerji hasarı, kritik şansı yüksek.', mp: 18, cooldown: 3, target: 'enemy', power: 2.2, element: 'energy', scaling: 'int', critBonus: 0.15 },
  { id: 'm_barrier', name: 'Büyü Kalkanı', desc: '3 tur boyunca alınan hasar -%35.', mp: 14, cooldown: 5, target: 'self', selfStatus: { kind: 'guard', turns: 3, power: 35, chance: 1 } },

  // ───── Haydut ─────
  { id: 'r_twin', name: 'İkiz Bıçak', desc: 'İki hızlı vuruş (%85 x2).', mp: 8, cooldown: 1, target: 'enemy', power: 0.85, hits: 2 },
  { id: 'r_poison', name: 'Zehirli Hançer', desc: 'Hasar verir ve 4 tur zehirler.', mp: 10, cooldown: 2, target: 'enemy', power: 0.7, status: { kind: 'poison', turns: 4, power: 0.4, chance: 1 } },
  { id: 'r_smoke', name: 'Duman Bombası', desc: '2 tur boyunca kaçınma +%40.', mp: 12, cooldown: 4, target: 'self', selfStatus: { kind: 'evasion', turns: 2, power: 40, chance: 1 } },
  { id: 'r_backstab', name: 'Sırttan Vuruş', desc: 'Büyük kritik şansıyla %160 hasar.', mp: 16, cooldown: 3, target: 'enemy', power: 1.6, critBonus: 0.4 },
  { id: 'r_hamstring', name: 'Topal Bırak', desc: 'Düşmanın hasarını 2 tur -%25 düşürür.', mp: 10, cooldown: 4, target: 'enemy', power: 0.6, status: { kind: 'weaken', turns: 2, power: 25, chance: 1 } },

  // ───── Düşmanlar ─────
  { id: 'e_tongue', name: 'Dil Kamçısı', desc: '', mp: 6, cooldown: 1, target: 'enemy', power: 1.3, hitBonus: 0.1 },
  { id: 'e_mud_armor', name: 'Çamur Zırhı', desc: '', mp: 10, cooldown: 4, target: 'self', selfStatus: { kind: 'guard', turns: 2, power: 40, chance: 1 } },
  { id: 'e_magma_fist', name: 'Magma Yumruğu', desc: '', mp: 14, cooldown: 2, target: 'enemy', power: 1.8, element: 'fire', status: { kind: 'burn', turns: 3, power: 0.3, chance: 0.5 } },
  { id: 'e_stone_skin', name: 'Taş Deri', desc: '', mp: 10, cooldown: 4, target: 'self', selfStatus: { kind: 'guard', turns: 2, power: 40, chance: 1 } },
  { id: 'e_bite', name: 'Isırık', desc: '', mp: 6, cooldown: 1, target: 'enemy', power: 1.4 },
  { id: 'e_spit', name: 'Asit Tükürüğü', desc: '', mp: 8, cooldown: 2, target: 'enemy', power: 0.6, element: 'earth', status: { kind: 'poison', turns: 3, power: 0.35, chance: 1 } },
  { id: 'e_ember', name: 'Kor Patlaması', desc: '', mp: 10, cooldown: 2, target: 'enemy', power: 1.5, element: 'fire', status: { kind: 'burn', turns: 3, power: 0.3, chance: 0.5 } },
  { id: 'e_howl', name: 'Uluma', desc: '', mp: 8, cooldown: 4, target: 'self', selfStatus: { kind: 'empower', turns: 3, power: 30, chance: 1 } },
  { id: 'e_frost_breath', name: 'Buz Nefesi', desc: '', mp: 12, cooldown: 3, target: 'enemy', power: 1.6, element: 'ice', status: { kind: 'chill', turns: 2, power: 20, chance: 1 } },
  { id: 'e_bone_guard', name: 'Kemik Kalkan', desc: '', mp: 10, cooldown: 4, target: 'self', selfStatus: { kind: 'guard', turns: 2, power: 45, chance: 1 } },
  { id: 'e_slam', name: 'Ezici Darbe', desc: '', mp: 12, cooldown: 3, target: 'enemy', power: 1.2, status: { kind: 'stun', turns: 1, power: 0, chance: 0.4 } },
  { id: 'e_regrow', name: 'Filizlen', desc: '', mp: 10, cooldown: 4, target: 'self', selfStatus: { kind: 'regen', turns: 3, power: 8, chance: 1 } },
  { id: 'e_shadow', name: 'Gölge Alevi', desc: '', mp: 14, cooldown: 3, target: 'enemy', power: 1.8, element: 'darkness', status: { kind: 'weaken', turns: 2, power: 25, chance: 0.5 } },
  { id: 'e_wyrm_fire', name: 'Ejder Alevi', desc: '', mp: 20, cooldown: 3, target: 'enemy', power: 2.2, element: 'fire', status: { kind: 'burn', turns: 3, power: 0.4, chance: 0.7 } },
];

export const SKILLS: Record<string, SkillDef> = Object.fromEntries(list.map((s) => [s.id, s]));

export function getSkill(id: string): SkillDef {
  const s = SKILLS[id];
  if (!s) throw new Error(`Bilinmeyen yetenek: ${id}`);
  return s;
}
