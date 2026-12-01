// Savaş motoru. Tamamen deterministik: aynı seed + aynı hamleler => aynı sonuç.
//
// Kullanım:
//   const s = createBattle(player, enemy, { seed, canFlee: true });
//   const events = step(s, { type: 'attack' });   // s yerinde güncellenir
//
// step() aktif birimin hamlesini uygular, sonra sırayı karşıya geçirir ve
// karşının tur başı etkilerini (DoT, sersemleme...) işler. Döndükten sonra
// s.active her zaman hamle yapması gereken birimi gösterir (savaş bitmediyse).

import {
  CRIT_MULT, MP_REGEN_PCT, TURN_LIMIT, critChance, dotTickDamage, fleeChance, hitChance, incomingMult,
  outgoingMult, potionHeal, scalingMult, skillElement, skillScaling,
} from './formulas';
import { getSkill } from './data/skills';
import { chance, rand, randInt } from './rng';
import type { Action, BattleEvent, BattleState, Combatant, SkillDef, StatusApply, StatusKind } from './types';

export interface BattleOptions {
  seed: number;
  canFlee?: boolean;
  /** Kim başlar (varsayılan 0 = oyuncu) */
  first?: 0 | 1;
}

export function createBattle(a: Combatant, b: Combatant, opts: BattleOptions): BattleState {
  const s: BattleState = {
    units: [cloneUnit(a), cloneUnit(b)],
    active: opts.first ?? 0,
    turn: 1,
    rng: opts.seed | 0,
    canFlee: opts.canFlee ?? true,
    over: false,
    winner: null,
    fled: false,
  };
  s.units[0].side = 0;
  s.units[1].side = 1;
  return s;
}

/** Hızlı derin kopya: AI arama ağacı bunu binlerce kez çağırır. */
export function cloneUnit(u: Combatant): Combatant {
  return {
    ...u,
    stats: { ...u.stats },
    weapon: { ...u.weapon },
    resists: { ...u.resists },
    skills: u.skills.slice(),
    cooldowns: { ...u.cooldowns },
    statuses: u.statuses.map((x) => ({ ...x })),
  };
}

export function cloneState(s: BattleState): BattleState {
  return { ...s, units: [cloneUnit(s.units[0]), cloneUnit(s.units[1])] };
}

const other = (i: 0 | 1): 0 | 1 => (i === 0 ? 1 : 0);

export function canUseSkill(u: Combatant, id: string): boolean {
  const sk = getSkill(id);
  return u.skills.includes(id) && u.mp >= sk.mp && (u.cooldowns[id] ?? 0) <= 0;
}

export function legalActions(s: BattleState, unit: 0 | 1 = s.active): Action[] {
  if (s.over) return [];
  const u = s.units[unit];
  const acts: Action[] = [{ type: 'attack' }];
  for (const id of u.skills) if (canUseSkill(u, id)) acts.push({ type: 'skill', skill: id });
  if (u.potions > 0 && u.hp < u.maxHp) acts.push({ type: 'potion' });
  if (s.canFlee && unit === 0) acts.push({ type: 'flee' });
  return acts;
}

export function isLegal(s: BattleState, a: Action): boolean {
  return legalActions(s).some((x) => x.type === a.type && (x.type !== 'skill' || (a.type === 'skill' && x.skill === a.skill)));
}

export function actionLabel(u: Combatant, a: Action): string {
  switch (a.type) {
    case 'attack': return 'Saldırı';
    case 'skill': return getSkill(a.skill).name;
    case 'potion': return 'İksir';
    case 'flee': return 'Kaçış';
  }
  void u;
}

// ───────────────────────── Ana akış ─────────────────────────

export function step(s: BattleState, action: Action): BattleEvent[] {
  const ev: BattleEvent[] = [];
  if (s.over) return ev;
  if (!isLegal(s, action)) throw new Error(`Geçersiz hamle: ${JSON.stringify(action)}`);

  const me = s.active;
  const u = s.units[me];
  const target = action.type === 'skill' && getSkill(action.skill).target === 'self' ? me : other(me);
  const showTarget = action.type === 'potion' || action.type === 'flee' ? me : target;
  ev.push({ t: 'action', unit: me, label: actionLabel(u, action), action, target: showTarget });

  switch (action.type) {
    case 'attack':
      doHits(s, me, other(me), undefined, ev);
      break;
    case 'skill':
      useSkill(s, me, getSkill(action.skill), ev);
      break;
    case 'potion': {
      u.potions--;
      heal(s, me, potionHeal(u), ev);
      break;
    }
    case 'flee': {
      const ok = chance(s, fleeChance(u, s.units[other(me)]));
      ev.push({ t: 'flee', unit: me, success: ok });
      if (ok) {
        s.over = true;
        s.fled = true;
        s.winner = null;
        ev.push({ t: 'end', winner: null, fled: true });
        return ev;
      }
      break;
    }
  }

  if (checkEnd(s, ev)) return ev;
  endTurn(s, me, ev);
  advance(s, ev);
  return ev;
}

/** Sırayı karşıya geçirir; sersem birimlerin turunu otomatik atlar. */
function advance(s: BattleState, ev: BattleEvent[]): void {
  for (let guard = 0; guard < 8; guard++) {
    s.active = other(s.active);
    if (s.active === 0) s.turn++;
    if (s.turn > TURN_LIMIT) {
      s.over = true;
      s.winner = null;
      ev.push({ t: 'end', winner: null, fled: false });
      return;
    }
    ev.push({ t: 'turnStart', unit: s.active, turn: s.turn });
    startTurn(s, s.active, ev);
    if (checkEnd(s, ev)) return;
    const u = s.units[s.active];
    const stun = u.statuses.find((x) => x.kind === 'stun');
    if (!stun) return; // bu birim hamle yapacak
    ev.push({ t: 'stunned', unit: s.active });
    endTurn(s, s.active, ev);
  }
}

function startTurn(s: BattleState, i: 0 | 1, ev: BattleEvent[]): void {
  const u = s.units[i];
  // Mana yenilenmesi
  const regen = Math.min(u.maxMp - u.mp, Math.round(u.maxMp * MP_REGEN_PCT));
  if (regen > 0) {
    u.mp += regen;
    ev.push({ t: 'mp', unit: i, delta: regen, mp: u.mp });
  }
  // Bekleme süreleri
  for (const k of Object.keys(u.cooldowns)) if (u.cooldowns[k] > 0) u.cooldowns[k]--;
  // Tur başı etkiler
  for (const st of u.statuses) {
    if (st.kind === 'burn' || st.kind === 'poison' || st.kind === 'bleed') {
      const mult = st.kind === 'burn' ? incomingMult(u, 'fire') : 1;
      const dmg = Math.max(1, Math.round(st.power * mult));
      u.hp = Math.max(0, u.hp - dmg);
      ev.push({ t: 'damage', src: null, dst: i, amount: dmg, crit: false, element: st.kind === 'burn' ? 'fire' : null, hp: u.hp, source: st.kind });
      if (u.hp <= 0) return;
    } else if (st.kind === 'regen') {
      heal(s, i, Math.round((u.maxHp * st.power) / 100), ev);
    }
  }
}

/** Birimin kendi turu bittiğinde durum süreleri azalır. */
function endTurn(s: BattleState, i: 0 | 1, ev: BattleEvent[]): void {
  const u = s.units[i];
  const keep = [];
  for (const st of u.statuses) {
    st.turns--;
    if (st.turns > 0) keep.push(st);
    else ev.push({ t: 'statusEnd', dst: i, kind: st.kind });
  }
  u.statuses = keep;
}

function checkEnd(s: BattleState, ev: BattleEvent[]): boolean {
  for (const i of [0, 1] as const) {
    if (s.units[i].hp <= 0 && !s.over) {
      s.over = true;
      s.winner = other(i);
      ev.push({ t: 'defeat', unit: i });
      ev.push({ t: 'end', winner: s.winner, fled: false });
    }
  }
  return s.over;
}

// ───────────────────────── Hamle detayları ─────────────────────────

function useSkill(s: BattleState, me: 0 | 1, sk: SkillDef, ev: BattleEvent[]): void {
  const u = s.units[me];
  u.mp -= sk.mp;
  ev.push({ t: 'mp', unit: me, delta: -sk.mp, mp: u.mp });
  // +1: kullanıldığı turun sonunda azalacağı için
  u.cooldowns[sk.id] = sk.cooldown + 1;

  if (sk.selfStatus) applyStatus(s, me, me, sk.selfStatus, sk, ev);
  if (sk.healPct) heal(s, me, Math.round(u.maxHp * sk.healPct), ev);

  if (sk.target === 'enemy') {
    const foe = other(me);
    const landed = sk.power ? doHits(s, me, foe, sk, ev) : 1;
    if (landed > 0 && sk.status && s.units[foe].hp > 0) applyStatus(s, me, foe, sk.status, sk, ev);
  }
}

/** Vuruşları yapar, isabet eden vuruş sayısını döner. */
function doHits(s: BattleState, a: 0 | 1, d: 0 | 1, sk: SkillDef | undefined, ev: BattleEvent[]): number {
  const att = s.units[a];
  const def = s.units[d];
  const hits = sk?.hits ?? 1;
  const element = skillElement(att, sk);
  let landed = 0;
  for (let h = 0; h < hits && def.hp > 0; h++) {
    if (!chance(s, hitChance(att, def, sk?.hitBonus ?? 0))) {
      ev.push({ t: 'miss', src: a, dst: d });
      continue;
    }
    landed++;
    const crit = chance(s, critChance(att, sk?.critBonus ?? 0));
    const roll = randInt(s, att.weapon.min, att.weapon.max);
    let dmg = roll * (sk?.power ?? 1) * scalingMult(att, skillScaling(att, sk)) * outgoingMult(att) * incomingMult(def, element);
    if (crit) dmg *= CRIT_MULT;
    // küçük bir varyans: aynı sayılar tekrar tekrar gelmesin
    dmg *= 0.95 + rand(s) * 0.1;
    const amount = Math.max(1, Math.round(dmg));
    def.hp = Math.max(0, def.hp - amount);
    ev.push({ t: 'damage', src: a, dst: d, amount, crit, element, hp: def.hp });
  }
  return landed;
}

function heal(s: BattleState, i: 0 | 1, amount: number, ev: BattleEvent[]): void {
  const u = s.units[i];
  const real = Math.min(amount, u.maxHp - u.hp);
  u.hp += real;
  ev.push({ t: 'heal', dst: i, amount: real, hp: u.hp });
}

const DOT: StatusKind[] = ['burn', 'poison', 'bleed'];

function applyStatus(s: BattleState, src: 0 | 1, dst: 0 | 1, ap: StatusApply, sk: SkillDef, ev: BattleEvent[]): void {
  if (ap.chance < 1 && !chance(s, ap.chance)) {
    ev.push({ t: 'statusResisted', dst, kind: ap.kind });
    return;
  }
  const target = s.units[dst];
  const power = DOT.includes(ap.kind) ? dotTickDamage(s.units[src], ap.power, sk) : ap.power;
  // Kendine uygulanan etkiler bu turun sonunda bir azalacağı için +1
  const turns = ap.turns + (src === dst ? 1 : 0);
  const existing = target.statuses.find((x) => x.kind === ap.kind);
  if (existing) {
    existing.turns = Math.max(existing.turns, turns);
    existing.power = Math.max(existing.power, power);
  } else {
    target.statuses.push({ kind: ap.kind, turns, power });
  }
  ev.push({ t: 'status', dst, kind: ap.kind, turns: ap.turns });
}
