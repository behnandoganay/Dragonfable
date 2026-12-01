// Yapay zekâ. İki katman:
//  1) Utility AI: her geçerli hamleye "ne kadar işe yarar" puanı verir. Hızlı.
//  2) Monte Carlo AI: her hamleyi, iki tarafın da utility AI ile oynadığı onlarca
//     simülasyonla savaşın sonuna kadar oynatır, en çok kazandıranı seçer.
//
// Adalet kuralı: simülasyonlar savaşın gerçek RNG'sini KULLANMAZ. Kopyalanan
// durumun zarları AI'ın kendi RNG'siyle yeniden karıştırılır; yani AI geleceği
// "görerek" hile yapamaz, sadece olasılıkları tartar.

import { cloneState, legalActions, step } from '../battle';
import { getSkill } from '../data/skills';
import { dotTickDamage, expectedDamage, hasStatus, potionHeal } from '../formulas';
import { rand } from '../rng';
import type { Action, BattleState, Combatant, SkillDef } from '../types';

export type AIKind = 'utility' | 'montecarlo';

export interface AIProfile {
  kind: AIKind;
  /** 0 = hep en iyi hamle, 1 = çok dağınık */
  noise: number;
  /** Monte Carlo: hamle başına simülasyon sayısı */
  rollouts?: number;
  /** Monte Carlo: simülasyon başına en fazla kaç hamle ileri */
  depth?: number;
}

export const DIFFICULTY: Record<'easy' | 'normal' | 'hard' | 'legend', AIProfile> = {
  easy: { kind: 'utility', noise: 0.7 },
  normal: { kind: 'utility', noise: 0.15 },
  hard: { kind: 'montecarlo', noise: 0.1, rollouts: 80, depth: 40 },
  legend: { kind: 'montecarlo', noise: 0.05, rollouts: 200, depth: 60 },
};

export type AIRng = { rng: number };

export function chooseAction(s: BattleState, profile: AIProfile, aiRng: AIRng): Action {
  const acts = legalActions(s).filter((a) => a.type !== 'flee');
  if (acts.length === 1) return acts[0];
  if (profile.kind === 'montecarlo') return monteCarlo(s, acts, profile, aiRng);
  return utilityPick(s, acts, profile.noise, aiRng);
}

// ───────────────────────── Utility AI ─────────────────────────

/** Rakibin bir sonraki turda bana verebileceği en yüksek beklenen hasar. */
function threat(foe: Combatant, me: Combatant): number {
  let best = expectedDamage(foe, me);
  for (const id of foe.skills) {
    const sk = getSkill(id);
    if (sk.power && foe.mp >= sk.mp && (foe.cooldowns[id] ?? 0) <= 1) best = Math.max(best, expectedDamage(foe, me, sk));
  }
  return best;
}

function damageValue(dmg: number, foe: Combatant): number {
  if (dmg >= foe.hp) return 1000 + dmg; // öldürücü vuruşu asla kaçırma
  return dmg;
}

function urgency(u: Combatant, incoming: number): number {
  const frac = u.hp / u.maxHp;
  if (incoming >= u.hp) return 2.5; // bir sonraki turda ölebilirim
  if (frac < 0.35) return 1.6;
  if (frac < 0.6) return 0.9;
  return 0.15;
}

export function scoreAction(s: BattleState, a: Action): number {
  const me = s.units[s.active];
  const foe = s.units[s.active === 0 ? 1 : 0];
  const danger = threat(foe, me);

  switch (a.type) {
    case 'attack':
      return damageValue(expectedDamage(me, foe), foe);
    case 'potion': {
      const amount = Math.min(potionHeal(me), me.maxHp - me.hp);
      return amount * urgency(me, danger) - 8; // iksirler değerli, boşa harcama
    }
    case 'flee':
      return -Infinity;
    case 'skill':
      return scoreSkill(getSkill(a.skill), me, foe, danger);
  }
}

function scoreSkill(sk: SkillDef, me: Combatant, foe: Combatant, danger: number): number {
  let v = 0;
  const myDmg = expectedDamage(me, foe);

  if (sk.power) v += damageValue(expectedDamage(me, foe, sk), foe);

  if (sk.status && sk.target === 'enemy') {
    const st = sk.status;
    const p = st.chance;
    let sv = 0;
    switch (st.kind) {
      case 'burn': case 'poison': case 'bleed':
        sv = Math.min(dotTickDamage(me, st.power, sk) * st.turns, foe.hp) * 0.8;
        break;
      case 'stun': sv = danger; break;
      case 'weaken': sv = danger * 0.25 * st.turns; break;
      case 'chill': sv = danger * (st.power / 100) * st.turns; break;
      default: break;
    }
    if (hasStatus(foe, st.kind)) sv *= 0.2;
    v += sv * p;
  }

  if (sk.selfStatus) {
    const st = sk.selfStatus;
    let sv = 0;
    const lowHp = me.hp / me.maxHp < 0.6 ? 1.3 : 1;
    switch (st.kind) {
      case 'guard': case 'evasion': sv = danger * (st.power / 100) * st.turns * lowHp; break;
      case 'empower': sv = myDmg * (st.power / 100) * st.turns * 0.8; break;
      case 'regen': sv = ((me.maxHp * st.power) / 100) * st.turns * urgency(me, danger); break;
      default: break;
    }
    if (hasStatus(me, st.kind)) sv *= 0.1;
    v += sv;
  }

  if (sk.healPct) v += Math.min(me.maxHp * sk.healPct, me.maxHp - me.hp) * urgency(me, danger);

  return v - sk.mp * 0.25;
}

function utilityPick(s: BattleState, acts: Action[], noise: number, aiRng: AIRng): Action {
  let best = acts[0];
  let bestScore = -Infinity;
  for (const a of acts) {
    const base = scoreAction(s, a);
    // Gürültü: zorluk düştükçe AI daha "insanca" hatalar yapar
    const sc = base * (1 + (rand(aiRng) * 2 - 1) * noise) + rand(aiRng) * noise * 10;
    if (sc > bestScore) {
      bestScore = sc;
      best = a;
    }
  }
  return best;
}

// ───────────────────────── Monte Carlo AI ─────────────────────────

/** 0..1 arası: 1 = `me` kesin kazandı. */
export function evaluate(s: BattleState, me: 0 | 1): number {
  if (s.over) return s.winner === me ? 1 : s.winner === null ? 0.5 : 0;
  const a = s.units[me];
  const b = s.units[me === 0 ? 1 : 0];
  return 0.5 + 0.5 * (a.hp / a.maxHp - b.hp / b.maxHp);
}

function monteCarlo(s: BattleState, acts: Action[], p: AIProfile, aiRng: AIRng): Action {
  const me = s.active;
  const rollouts = p.rollouts ?? 40;
  const depth = p.depth ?? 40;
  let best = acts[0];
  let bestScore = -Infinity;

  for (const a of acts) {
    let total = 0;
    for (let r = 0; r < rollouts; r++) {
      const sim = cloneState(s);
      // Gerçek zarları değil, AI'ın kendi zarlarını kullan
      sim.rng = (rand(aiRng) * 0xffffffff) | 0;
      sim.canFlee = false;
      step(sim, a);
      for (let d = 0; d < depth && !sim.over; d++) {
        const opts = legalActions(sim);
        step(sim, utilityPick(sim, opts, 0.25, aiRng));
      }
      total += evaluate(sim, me);
    }
    const score = total / rollouts + (rand(aiRng) - 0.5) * p.noise * 0.1;
    if (score > bestScore) {
      bestScore = score;
      best = a;
    }
  }
  return best;
}
