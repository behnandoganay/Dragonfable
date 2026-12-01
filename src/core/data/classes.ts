import type { Element, StatKey, Stats } from '../types';

export interface ClassDef {
  id: 'warrior' | 'mage' | 'rogue';
  name: string;
  desc: string;
  sprite: string;
  base: Stats;
  /** Her seviyede eklenen statlar */
  growth: Stats;
  weaponName: string;
  weaponElement: Element;
  weaponScaling: StatKey;
  /** Silah hasarı çarpanı (büyücü yeteneklere, savaşçı silaha güvenir) */
  weaponMult: number;
  skills: { id: string; level: number }[];
}

export const CLASSES: Record<ClassDef['id'], ClassDef> = {
  warrior: {
    id: 'warrior',
    name: 'Savaşçı',
    desc: 'Ağır zırh, güçlü darbeler. Dayanıklı ve affedici.',
    sprite: 'warrior',
    base: { str: 12, dex: 6, int: 3, end: 10, luk: 4 },
    growth: { str: 2, dex: 1, int: 0, end: 3, luk: 0 },
    weaponName: 'Demir Kılıç',
    weaponElement: 'earth',
    weaponScaling: 'str',
    weaponMult: 1.1,
    skills: [
      { id: 'w_power_strike', level: 1 },
      { id: 'w_rend', level: 1 },
      { id: 'w_shield_wall', level: 1 },
      { id: 'w_stun', level: 2 },
      { id: 'w_war_cry', level: 4 },
    ],
  },
  mage: {
    id: 'mage',
    name: 'Büyücü',
    desc: 'Element büyüleri. Düşmanın zayıf noktasını bulan kazanır.',
    sprite: 'mage',
    base: { str: 3, dex: 6, int: 13, end: 6, luk: 5 },
    growth: { str: 0, dex: 1, int: 3, end: 1, luk: 1 },
    weaponName: 'Meşe Asa',
    weaponElement: 'energy',
    weaponScaling: 'int',
    weaponMult: 0.85,
    skills: [
      { id: 'm_fireball', level: 1 },
      { id: 'm_frost', level: 1 },
      { id: 'm_mend', level: 1 },
      { id: 'm_bolt', level: 2 },
      { id: 'm_barrier', level: 4 },
    ],
  },
  rogue: {
    id: 'rogue',
    name: 'Haydut',
    desc: 'Hızlı, kritik vuruşlar ve zehir. Kaçmak da bir sanattır.',
    sprite: 'rogue',
    base: { str: 6, dex: 13, int: 3, end: 7, luk: 8 },
    growth: { str: 1, dex: 2, int: 0, end: 1, luk: 2 },
    weaponName: 'Çift Hançer',
    weaponElement: 'wind',
    weaponScaling: 'dex',
    weaponMult: 0.95,
    skills: [
      { id: 'r_twin', level: 1 },
      { id: 'r_poison', level: 1 },
      { id: 'r_smoke', level: 1 },
      { id: 'r_backstab', level: 2 },
      { id: 'r_hamstring', level: 4 },
    ],
  },
};

export type ClassId = ClassDef['id'];
export const CLASS_IDS = Object.keys(CLASSES) as ClassId[];
