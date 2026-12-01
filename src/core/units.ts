import { CLASSES, type ClassId } from './data/classes';
import type { EnemyDef } from './data/enemies';
import { maxHpFor, maxMpFor } from './formulas';
import type { Combatant, Stats } from './types';

export const MAX_LEVEL = 20;
/** Düşmanların genel hasar çarpanı: oyunun zorluğunu tek yerden ayarlar. */
export const ENEMY_DMG = 1.55;

export function xpToNext(level: number): number {
  return 30 + level * level * 15;
}

export function enemyXp(def: EnemyDef): number {
  return Math.round((20 + def.level * 12) * def.xpMult);
}

export function enemyGold(def: EnemyDef): number {
  return Math.round((6 + def.level * 5) * (def.boss ? 3 : 1));
}

export function classStatsAt(cls: ClassId, level: number): Stats {
  const c = CLASSES[cls];
  const n = level - 1;
  return {
    str: c.base.str + c.growth.str * n,
    dex: c.base.dex + c.growth.dex * n,
    int: c.base.int + c.growth.int * n,
    end: c.base.end + c.growth.end * n,
    luk: c.base.luk + c.growth.luk * n,
  };
}

export function unlockedSkills(cls: ClassId, level: number): string[] {
  return CLASSES[cls].skills.filter((s) => s.level <= level).map((s) => s.id);
}

export interface PlayerSpec {
  name: string;
  cls: ClassId;
  level: number;
  potions: number;
  side?: 0 | 1;
}

export function makePlayer(spec: PlayerSpec): Combatant {
  const c = CLASSES[spec.cls];
  const stats = classStatsAt(spec.cls, spec.level);
  const maxHp = maxHpFor(spec.level, stats.end);
  const maxMp = maxMpFor(spec.level, stats.int);
  const L = spec.level;
  return {
    id: spec.side === 1 ? 'rival' : 'player',
    name: spec.name,
    sprite: c.sprite,
    side: spec.side ?? 0,
    level: L,
    stats,
    hp: maxHp,
    maxHp,
    mp: maxMp,
    maxMp,
    weapon: {
      name: c.weaponName,
      min: Math.round((12 + L * 2) * c.weaponMult),
      max: Math.round((18 + L * 3) * c.weaponMult),
      element: c.weaponElement,
      scaling: c.weaponScaling,
    },
    resists: {},
    skills: unlockedSkills(spec.cls, spec.level),
    cooldowns: {},
    statuses: [],
    potions: spec.potions,
  };
}

export function makeEnemy(def: EnemyDef, side: 0 | 1 = 1): Combatant {
  const L = def.level;
  const maxHp = Math.round(maxHpFor(L, def.stats.end) * def.hpMult);
  const maxMp = maxMpFor(L, def.stats.int);
  return {
    id: def.id,
    name: def.name,
    sprite: def.sprite,
    side,
    level: L,
    stats: { ...def.stats },
    hp: maxHp,
    maxHp,
    mp: maxMp,
    maxMp,
    weapon: {
      name: '',
      min: Math.round((9 + L * 2) * ENEMY_DMG * def.dmgMult),
      max: Math.round((14 + L * 3) * ENEMY_DMG * def.dmgMult),
      element: def.element,
      scaling: def.scaling,
    },
    resists: { ...def.resists },
    skills: [...def.skills],
    cooldowns: {},
    statuses: [],
    potions: def.potions,
  };
}
