// Kayıt sistemi: telefonda localStorage'a yazar. Sunucu yok, tamamen offline.
import type { ClassId } from '../core/data/classes';
import { getEnemy } from '../core/data/enemies';
import type { StoryReward } from '../core/data/story';
import { enemyGold, enemyXp, MAX_LEVEL, xpToNext } from '../core/units';

export type Difficulty = 'easy' | 'normal' | 'hard' | 'legend';

export interface SaveData {
  v: 1;
  name: string;
  cls: ClassId;
  level: number;
  xp: number;
  gold: number;
  potions: number;
  defeated: string[];
  arenaWins: number;
  arenaBest: Partial<Record<Difficulty, number>>;
  story: StoryProgress;
}

export interface StoryProgress {
  /** Tamamlanan görevler */
  done: string[];
  /** Yarım kalan görev -> kaldığı adım */
  progress: Record<string, number>;
  /** Seçimlerin bıraktığı izler */
  flags: string[];
  embers: number;
}

const emptyStory = (): StoryProgress => ({ done: [], progress: {}, flags: [], embers: 0 });

const KEY = 'emberwing.save.v1';
export const POTION_PRICE = 20;
export const MAX_POTIONS = 5;

let memory: SaveData | null = null;

export function newSave(cls: ClassId, name: string): SaveData {
  return { v: 1, name, cls, level: 1, xp: 0, gold: 30, potions: 2, defeated: [], arenaWins: 0, arenaBest: {}, story: emptyStory() };
}

export function loadSave(): SaveData | null {
  if (memory) return memory;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as SaveData;
    if (d.v !== 1) return null;
    // Eski kayıtları yeni alanlarla tamamla
    d.story = { ...emptyStory(), ...(d.story ?? {}) };
    d.arenaBest ??= {};
    memory = d;
    return d;
  } catch {
    return null;
  }
}

export function writeSave(d: SaveData): void {
  memory = d;
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* gizli sekme vb. — oyun bellekte devam eder */
  }
}

export function deleteSave(): void {
  memory = null;
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* yoksay */
  }
}

export interface Reward {
  xp: number;
  gold: number;
  levelsGained: number;
  newLevel: number;
  firstClear: boolean;
}

export function grantReward(d: SaveData, xp: number, gold: number, enemyId?: string): Reward {
  const startLevel = d.level;
  let firstClear = false;
  if (enemyId && !d.defeated.includes(enemyId)) {
    d.defeated.push(enemyId);
    firstClear = true;
  }
  d.gold += gold;
  d.xp += xp;
  while (d.level < MAX_LEVEL && d.xp >= xpToNext(d.level)) {
    d.xp -= xpToNext(d.level);
    d.level++;
  }
  if (d.level >= MAX_LEVEL) d.xp = 0;
  writeSave(d);
  return { xp, gold, levelsGained: d.level - startLevel, newLevel: d.level, firstClear };
}

export function pveReward(d: SaveData, enemyId: string): Reward {
  const e = getEnemy(enemyId);
  const first = !d.defeated.includes(enemyId);
  // İlk zafer bonuslu; tekrar kasarken seviye farkı ödülü düşürür
  const over = Math.max(0, d.level - e.level);
  const mult = (first ? 1.5 : 1) * Math.max(0.25, 1 - over * 0.2);
  return grantReward(d, Math.round(enemyXp(e) * mult), Math.round(enemyGold(e) * (first ? 2 : 1)), enemyId);
}

export interface StoryRewardResult extends Reward {
  potions: number;
  ember: number;
}

export function applyStoryReward(d: SaveData, r: StoryReward): StoryRewardResult {
  const before = d.potions;
  d.potions = Math.min(MAX_POTIONS, d.potions + (r.potions ?? 0));
  d.story.embers += r.ember ?? 0;
  const base = grantReward(d, r.xp ?? 0, r.gold ?? 0);
  return { ...base, potions: d.potions - before, ember: r.ember ?? 0 };
}

/** Hikâye savaşı ödülü: ilk zafer gibi bonuslu ama Av Panosu'nun kilidini açmaz. */
export function storyBattleReward(d: SaveData, enemyId: string): Reward {
  const e = getEnemy(enemyId);
  return grantReward(d, Math.round(enemyXp(e) * 1.5), Math.round(enemyGold(e) * 1.5));
}
