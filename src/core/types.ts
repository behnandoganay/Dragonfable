// Saf veri tipleri. Bu klasördeki (src/core) hiçbir dosya Phaser'a veya
// tarayıcıya bağımlı değildir: testlerde, simülasyonda ve AI'da aynen kullanılır.

export const ELEMENTS = ['fire', 'ice', 'wind', 'water', 'earth', 'energy', 'light', 'darkness'] as const;
export type Element = (typeof ELEMENTS)[number];

export const ELEMENT_NAMES: Record<Element, string> = {
  fire: 'Ateş',
  ice: 'Buz',
  wind: 'Rüzgar',
  water: 'Su',
  earth: 'Toprak',
  energy: 'Enerji',
  light: 'Işık',
  darkness: 'Karanlık',
};

export type StatKey = 'str' | 'dex' | 'int' | 'end' | 'luk';
export type Stats = Record<StatKey, number>;

/** Yüzde azaltma. 0 = normal, 50 = yarı hasar, -50 = %150 hasar. */
export type Resists = Partial<Record<Element, number>>;

export interface Weapon {
  name: string;
  min: number;
  max: number;
  element: Element;
  /** Hasarı hangi stat büyütür. */
  scaling: StatKey;
}

export type StatusKind =
  | 'burn' // her tur ateş hasarı
  | 'poison' // her tur hasar
  | 'bleed' // her tur hasar
  | 'stun' // turunu kaçırır
  | 'guard' // alınan hasar -power%
  | 'regen' // her tur power can
  | 'weaken' // verdiği hasar -25%
  | 'empower' // verdiği hasar +power%
  | 'chill' // isabet -power%
  | 'evasion'; // kaçınma +power%

export interface Status {
  kind: StatusKind;
  turns: number;
  power: number;
}

export interface StatusApply {
  kind: StatusKind;
  turns: number;
  /** DoT'larda: saldırganın ortalama vuruşunun katsayısı. Diğerlerinde: düz değer. */
  power: number;
  /** 0..1 */
  chance: number;
}

export interface SkillDef {
  id: string;
  name: string;
  desc: string;
  mp: number;
  cooldown: number;
  target: 'enemy' | 'self';
  /** Hasar katsayısı (silah hasarı x power). Yoksa hasar vermez. */
  power?: number;
  hits?: number;
  /** Varsayılan: silahın elementi */
  element?: Element;
  /** Varsayılan: silahın stat'ı */
  scaling?: StatKey;
  hitBonus?: number;
  critBonus?: number;
  /** maxHp'nin oranı kadar iyileştirir */
  healPct?: number;
  status?: StatusApply;
  selfStatus?: StatusApply;
}

export interface Combatant {
  id: string;
  name: string;
  /** Görsel anahtarı (oyun katmanı çizer) */
  sprite: string;
  side: 0 | 1;
  level: number;
  stats: Stats;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  weapon: Weapon;
  resists: Resists;
  skills: string[];
  cooldowns: Record<string, number>;
  statuses: Status[];
  potions: number;
}

export type Action =
  | { type: 'attack' }
  | { type: 'skill'; skill: string }
  | { type: 'potion' }
  | { type: 'flee' };

export interface BattleState {
  units: [Combatant, Combatant];
  active: 0 | 1;
  turn: number;
  rng: number;
  canFlee: boolean;
  over: boolean;
  /** null + over => berabere / kaçış */
  winner: 0 | 1 | null;
  fled: boolean;
}

export type BattleEvent =
  | { t: 'turnStart'; unit: 0 | 1; turn: number }
  | { t: 'action'; unit: 0 | 1; label: string; action: Action; target: 0 | 1 }
  | { t: 'mp'; unit: 0 | 1; delta: number; mp: number }
  | { t: 'miss'; src: 0 | 1; dst: 0 | 1 }
  | { t: 'damage'; src: 0 | 1 | null; dst: 0 | 1; amount: number; crit: boolean; element: Element | null; hp: number; source?: StatusKind }
  | { t: 'heal'; dst: 0 | 1; amount: number; hp: number }
  | { t: 'status'; dst: 0 | 1; kind: StatusKind; turns: number }
  | { t: 'statusResisted'; dst: 0 | 1; kind: StatusKind }
  | { t: 'statusEnd'; dst: 0 | 1; kind: StatusKind }
  | { t: 'stunned'; unit: 0 | 1 }
  | { t: 'flee'; unit: 0 | 1; success: boolean }
  | { t: 'defeat'; unit: 0 | 1 }
  | { t: 'end'; winner: 0 | 1 | null; fled: boolean };
