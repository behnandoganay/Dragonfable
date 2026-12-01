// Tüm denge formülleri tek yerde. Sayıları burada oynayıp `npm run sim` ile etkisini ölçebilirsin.
import type { Combatant, Element, SkillDef, StatKey, StatusKind } from './types';

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export const maxHpFor = (level: number, end: number) => 80 + level * 20 + end * 6;
export const maxMpFor = (level: number, int: number) => 30 + level * 4 + int * 3;

export const CRIT_MULT = 1.75;
export const MP_REGEN_PCT = 0.06;
export const TURN_LIMIT = 200;

export function potionHeal(u: Combatant): number {
  return Math.round(u.maxHp * 0.35 + 20);
}

export function statusPower(u: Combatant, kind: StatusKind): number {
  let p = 0;
  for (const s of u.statuses) if (s.kind === kind) p = Math.max(p, s.power || 1);
  return p;
}

export const hasStatus = (u: Combatant, kind: StatusKind) => u.statuses.some((s) => s.kind === kind);

export function hitChance(att: Combatant, def: Combatant, bonus = 0): number {
  const base = 0.88 + (att.stats.dex - def.stats.dex) * 0.004 + bonus;
  const chill = statusPower(att, 'chill') / 100;
  const evasion = statusPower(def, 'evasion') / 100;
  return clamp(base - chill - evasion, 0.15, 0.98);
}

export function critChance(att: Combatant, bonus = 0): number {
  return clamp(0.05 + att.stats.luk * 0.004 + att.stats.dex * 0.001 + bonus, 0, 0.75);
}

export function scalingMult(att: Combatant, stat: StatKey): number {
  return 1 + att.stats[stat] * 0.012;
}

/** Saldırganın hasar çarpanı (empower / weaken). */
export function outgoingMult(att: Combatant): number {
  let m = 1;
  if (hasStatus(att, 'weaken')) m *= 0.75;
  const emp = statusPower(att, 'empower');
  if (emp) m *= 1 + emp / 100;
  return m;
}

/** Savunanın hasar çarpanı (element direnci + guard). */
export function incomingMult(def: Combatant, element: Element | null): number {
  let m = 1;
  if (element) m *= 1 - (def.resists[element] ?? 0) / 100;
  const guard = statusPower(def, 'guard');
  if (guard) m *= 1 - guard / 100;
  return Math.max(0, m);
}

export function skillElement(att: Combatant, sk?: SkillDef): Element {
  return sk?.element ?? att.weapon.element;
}

export function skillScaling(att: Combatant, sk?: SkillDef): StatKey {
  return sk?.scaling ?? att.weapon.scaling;
}

/** Ortalama tek vuruş hasarı (kritik ve isabet hariç). AI ve arayüz bunu kullanır. */
export function averageHit(att: Combatant, def: Combatant, sk?: SkillDef): number {
  const power = sk?.power ?? 1;
  const avgWeapon = (att.weapon.min + att.weapon.max) / 2;
  return avgWeapon * power * scalingMult(att, skillScaling(att, sk)) * outgoingMult(att) * incomingMult(def, skillElement(att, sk));
}

/** Beklenen toplam hasar: isabet ve kritik olasılığı dahil. */
export function expectedDamage(att: Combatant, def: Combatant, sk?: SkillDef): number {
  if (sk && !sk.power) return 0;
  const hits = sk?.hits ?? 1;
  const hc = hitChance(att, def, sk?.hitBonus ?? 0);
  const cc = critChance(att, sk?.critBonus ?? 0);
  return averageHit(att, def, sk) * hits * hc * (1 + cc * (CRIT_MULT - 1));
}

/** DoT'un tur başına hasarı: uygulandığı anda saldırgana göre sabitlenir. */
export function dotTickDamage(att: Combatant, power: number, sk?: SkillDef): number {
  const avgWeapon = (att.weapon.min + att.weapon.max) / 2;
  return Math.max(1, Math.round(avgWeapon * power * scalingMult(att, skillScaling(att, sk))));
}

export function fleeChance(runner: Combatant, other: Combatant): number {
  return clamp(0.5 + (runner.stats.dex - other.stats.dex) * 0.01 + (runner.level - other.level) * 0.05, 0.1, 0.9);
}
