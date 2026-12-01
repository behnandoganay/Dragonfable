import type { Element, Resists, StatKey, Stats } from '../types';

export interface EnemyDef {
  id: string;
  name: string;
  title: string;
  sprite: string;
  level: number;
  stats: Stats;
  element: Element;
  scaling: StatKey;
  resists: Resists;
  skills: string[];
  hpMult: number;
  dmgMult: number;
  potions: number;
  xpMult: number;
  boss?: boolean;
  /** Sadece hikâyede çıkar, Av Panosu'nda listelenmez */
  story?: boolean;
  /** Savaş arka planının renk teması */
  zone: 'swamp' | 'volcano' | 'tundra' | 'crypt' | 'forest' | 'abyss' | 'village' | 'monastery';
}

export const ENEMIES: EnemyDef[] = [
  // ───── Hikâye düşmanları ─────
  {
    id: 'cellar_rat', name: 'Kiler Canavarı', title: 'Peynir düşmanı', sprite: 'rat', level: 1, zone: 'village', story: true,
    stats: { str: 5, dex: 8, int: 1, end: 3, luk: 4 }, element: 'earth', scaling: 'str',
    resists: {}, skills: ['e_bite'], hpMult: 0.65, dmgMult: 0.7, potions: 0, xpMult: 0.8,
  },
  {
    id: 'mire_king', name: 'Çamur Kralı Vırak', title: 'Kraliyet su birikintisinin efendisi', sprite: 'toad', level: 2, zone: 'swamp', story: true, boss: true,
    stats: { str: 11, dex: 6, int: 8, end: 12, luk: 6 }, element: 'water', scaling: 'str',
    resists: { water: 50, fire: -25, wind: -20 }, skills: ['e_tongue', 'e_spit', 'e_mud_armor'], hpMult: 1.35, dmgMult: 0.9, potions: 1, xpMult: 2,
  },
  {
    id: 'lava_salamander', name: 'Magma Kertenkelesi', title: 'Erimiş kayadan doğan', sprite: 'salamander', level: 4, zone: 'monastery', story: true,
    stats: { str: 12, dex: 9, int: 6, end: 10, luk: 5 }, element: 'fire', scaling: 'str',
    resists: { fire: 70, ice: -40, water: -30 }, skills: ['e_bite', 'e_ember'], hpMult: 1.2, dmgMult: 1.05, potions: 0, xpMult: 1.1,
  },
  {
    id: 'shadow_imp', name: 'Gölgeli Çıra', title: 'Fitil\'in kuzeni, şu an pek kendinde değil', sprite: 'shadow_imp', level: 4, zone: 'volcano', story: true,
    stats: { str: 5, dex: 13, int: 13, end: 8, luk: 8 }, element: 'darkness', scaling: 'int',
    resists: { darkness: 60, fire: 30, light: -50 }, skills: ['e_shadow', 'e_ember'], hpMult: 1.0, dmgMult: 0.95, potions: 1, xpMult: 1.1,
  },
  {
    id: 'ash_giant', name: 'Kül Devi', title: 'Dağın yorgun koruyucusu', sprite: 'ash_giant', level: 5, zone: 'volcano', story: true, boss: true,
    stats: { str: 17, dex: 5, int: 8, end: 17, luk: 5 }, element: 'fire', scaling: 'str',
    resists: { fire: 60, ice: -40, water: -40 }, skills: ['e_magma_fist', 'e_slam', 'e_stone_skin'], hpMult: 1.25, dmgMult: 0.85, potions: 1, xpMult: 2,
  },
  // ───── Av Panosu ─────
  {
    id: 'bog_ooze', name: 'Bataklık Balçığı', title: 'Yapışkan ve sinsi', sprite: 'ooze', level: 1, zone: 'swamp',
    stats: { str: 6, dex: 3, int: 2, end: 5, luk: 2 }, element: 'water', scaling: 'str',
    resists: { water: 50, earth: 20, fire: -30 }, skills: ['e_spit'], hpMult: 0.85, dmgMult: 0.9, potions: 0, xpMult: 1,
  },
  {
    id: 'cinder_imp', name: 'Kor Cini', title: 'Volkan ağzının şakacısı', sprite: 'imp', level: 2, zone: 'volcano',
    stats: { str: 4, dex: 10, int: 10, end: 5, luk: 6 }, element: 'fire', scaling: 'int',
    resists: { fire: 80, ice: -40, water: -20 }, skills: ['e_ember'], hpMult: 0.85, dmgMult: 1, potions: 0, xpMult: 1,
  },
  {
    id: 'frost_wolf', name: 'Ayaz Kurdu', title: 'Kuzey rüzgarının avcısı', sprite: 'wolf', level: 3, zone: 'tundra',
    stats: { str: 11, dex: 11, int: 3, end: 7, luk: 6 }, element: 'ice', scaling: 'str',
    resists: { ice: 60, fire: -30 }, skills: ['e_bite', 'e_howl', 'e_frost_breath'], hpMult: 0.95, dmgMult: 1, potions: 0, xpMult: 1.1,
  },
  {
    id: 'barrow_knight', name: 'Mezar Şövalyesi', title: 'Yeminini unutmayan ölü', sprite: 'skeleton', level: 5, zone: 'crypt',
    stats: { str: 16, dex: 8, int: 4, end: 14, luk: 5 }, element: 'darkness', scaling: 'str',
    resists: { darkness: 50, earth: 20, light: -50 }, skills: ['e_slam', 'e_bone_guard'], hpMult: 1, dmgMult: 1, potions: 1, xpMult: 1.2,
  },
  {
    id: 'moss_treant', name: 'Yosun Devi', title: 'Ormanın yaşlı bekçisi', sprite: 'treant', level: 6, zone: 'forest',
    stats: { str: 18, dex: 5, int: 8, end: 18, luk: 4 }, element: 'earth', scaling: 'str',
    resists: { earth: 25, water: 40, fire: -50, wind: -20 }, skills: ['e_regrow', 'e_slam'], hpMult: 1.1, dmgMult: 0.95, potions: 0, xpMult: 1.2,
  },
  {
    id: 'shadow_wyrmling', name: 'Gölge Yavrusu', title: 'Karanlıktan doğan ejder', sprite: 'wyrmling', level: 8, zone: 'abyss', boss: true,
    stats: { str: 18, dex: 14, int: 18, end: 18, luk: 10 }, element: 'darkness', scaling: 'str',
    resists: { darkness: 60, fire: 30, light: -40 }, skills: ['e_wyrm_fire', 'e_shadow', 'e_howl'], hpMult: 1.2, dmgMult: 0.8, potions: 1, xpMult: 2,
  },
];

export function getEnemy(id: string): EnemyDef {
  const e = ENEMIES.find((x) => x.id === id);
  if (!e) throw new Error(`Bilinmeyen düşman: ${id}`);
  return e;
}
