import { describe, expect, it } from 'vitest';
import { cloneState, createBattle, legalActions, step } from '../src/core/battle';
import { chooseAction, DIFFICULTY } from '../src/core/ai/ai';
import { ENEMIES, getEnemy } from '../src/core/data/enemies';
import { CLASS_IDS } from '../src/core/data/classes';
import { makeEnemy, makePlayer } from '../src/core/units';
import type { Action, BattleState } from '../src/core/types';

const hero = (cls: 'warrior' | 'mage' | 'rogue' = 'warrior', level = 1) => makePlayer({ name: 'Test', cls, level, potions: 3 });

function playOut(s: BattleState, seed = 1): BattleState {
  const aiRng = { rng: seed };
  for (let i = 0; i < 500 && !s.over; i++) step(s, chooseAction(s, DIFFICULTY.normal, aiRng));
  return s;
}

describe('savaş motoru', () => {
  it('aynı seed ve aynı hamleler aynı sonucu verir (determinizm)', () => {
    const run = () => playOut(createBattle(hero(), makeEnemy(getEnemy('bog_ooze')), { seed: 42 }), 7);
    const a = run();
    const b = run();
    expect(a.winner).toBe(b.winner);
    expect(a.turn).toBe(b.turn);
    expect(a.units[0].hp).toBe(b.units[0].hp);
  });

  it('her savaş bir sonuca ulaşır', () => {
    for (const cls of CLASS_IDS)
      for (const e of ENEMIES)
        for (let seed = 1; seed <= 5; seed++) {
          const s = playOut(createBattle(hero(cls, e.level), makeEnemy(e), { seed, canFlee: false }), seed);
          expect(s.over).toBe(true);
        }
  });

  it('MP yetmeyen veya beklemedeki yetenek seçilemez', () => {
    const s = createBattle(hero(), makeEnemy(getEnemy('bog_ooze')), { seed: 1 });
    s.units[0].mp = 0;
    expect(legalActions(s).some((a) => a.type === 'skill')).toBe(false);
    expect(() => step(s, { type: 'skill', skill: 'w_power_strike' })).toThrow();
  });

  it('yetenek kullanılınca bekleme süresine girer', () => {
    const s = createBattle(hero(), makeEnemy(getEnemy('bog_ooze')), { seed: 3 });
    step(s, { type: 'skill', skill: 'w_shield_wall' });
    // düşman oynasın
    if (!s.over) step(s, { type: 'attack' });
    const skills = legalActions(s).filter((a): a is Extract<Action, { type: 'skill' }> => a.type === 'skill').map((a) => a.skill);
    expect(skills).not.toContain('w_shield_wall');
  });

  it('kalkan hasarı azaltır', () => {
    const base = createBattle(hero(), makeEnemy(getEnemy('frost_wolf')), { seed: 9 });
    const guarded = cloneState(base);
    guarded.units[1].statuses.push({ kind: 'guard', turns: 3, power: 50 });
    const dmg = (s: BattleState) => step(s, { type: 'attack' }).find((e) => e.t === 'damage' && e.dst === 1);
    const a = dmg(base);
    const b = dmg(guarded);
    expect(a && b && a.t === 'damage' && b.t === 'damage').toBe(true);
    if (a?.t === 'damage' && b?.t === 'damage') expect(b.amount).toBeLessThan(a.amount);
  });

  it('sersemleyen birim turunu kaçırır', () => {
    const s = createBattle(hero(), makeEnemy(getEnemy('bog_ooze')), { seed: 5 });
    s.units[1].statuses.push({ kind: 'stun', turns: 1, power: 0 });
    const ev = step(s, { type: 'attack' });
    expect(ev.some((e) => e.t === 'stunned' && e.unit === 1)).toBe(true);
    expect(s.active).toBe(0);
  });

  it('element zayıflığı hasarı artırır', () => {
    const mage = hero('mage', 2);
    const fire = { type: 'skill', skill: 'm_fireball' } as const;
    const vsOoze = createBattle(mage, makeEnemy(getEnemy('bog_ooze')), { seed: 11 }); // ateşe -%30
    const vsImp = createBattle(mage, makeEnemy(getEnemy('cinder_imp')), { seed: 11 }); // ateşe +%80
    const d = (s: BattleState) => step(s, fire).find((e) => e.t === 'damage');
    const a = d(vsOoze);
    const b = d(vsImp);
    if (a?.t === 'damage' && b?.t === 'damage') expect(a.amount).toBeGreaterThan(b.amount * 3);
    else throw new Error('ıskaladı: seed değiştir');
  });
});

describe('yapay zekâ', () => {
  it('her zaman geçerli bir hamle seçer', () => {
    for (const p of Object.values(DIFFICULTY)) {
      const s = createBattle(hero('rogue', 3), makePlayer({ name: 'Rakip', cls: 'mage', level: 3, potions: 2, side: 1 }), { seed: 2, canFlee: false });
      s.active = 1;
      const a = chooseAction(s, p, { rng: 4 });
      expect(legalActions(s).some((x) => JSON.stringify(x) === JSON.stringify(a))).toBe(true);
    }
  });

  it('öldürücü vuruşu kaçırmaz', () => {
    const s = createBattle(hero(), makeEnemy(getEnemy('bog_ooze')), { seed: 1 });
    s.units[1].hp = 1;
    const a = chooseAction(s, DIFFICULTY.normal, { rng: 1 });
    expect(a.type === 'attack' || a.type === 'skill').toBe(true);
  });

  it('Monte Carlo AI gerçek zarları değiştirmez (hile yok)', () => {
    const s = createBattle(hero(), makeEnemy(getEnemy('bog_ooze')), { seed: 77 });
    const before = s.rng;
    chooseAction(s, DIFFICULTY.hard, { rng: 3 });
    expect(s.rng).toBe(before);
  });
});

describe('hikâye verisi', async () => {
  const { CHAPTERS, CHARACTERS, QUESTS, getQuest, nextQuest, questUnlocked } = await import('../src/core/data/story');
  it('her görev geçerli düşmanlara ve karakterlere başvurur', () => {
    for (const q of QUESTS) {
      expect(q.steps.length).toBeGreaterThan(0);
      for (const st of q.steps) {
        if (st.type === 'battle') expect(() => getEnemy(st.enemy)).not.toThrow();
        if (st.type === 'scene') for (const l of st.lines) expect(CHARACTERS[l.who], l.who).toBeDefined();
        if (st.type === 'choice') {
          expect(CHARACTERS[st.who]).toBeDefined();
          expect(st.options.length).toBeGreaterThanOrEqual(2);
          for (const o of st.options) for (const l of o.lines) expect(CHARACTERS[l.who], l.who).toBeDefined();
        }
      }
    }
  });
  it('bölümlerdeki her görev tanımlı ve sırayla açılır', () => {
    for (const ch of CHAPTERS) for (const id of ch.quests) expect(() => getQuest(id)).not.toThrow();
    expect(nextQuest([])?.id).toBe('q1_cheese');
    expect(questUnlocked('q1_smoke', [])).toBe(false);
    expect(questUnlocked('q1_smoke', ['q1_cheese'])).toBe(true);
  });
  it('hikâye savaşları kazanılabilir (normal AI ile oyuncu seviyesinde)', () => {
    for (const cls of ['warrior', 'mage', 'rogue'] as const) {
      let wins = 0;
      for (let seed = 1; seed <= 40; seed++) {
        const s = createBattle(makePlayer({ name: 'P', cls, level: 3, potions: 3 }), makeEnemy(getEnemy('mire_king')), { seed, canFlee: false });
        playOut(s, seed);
        if (s.winner === 0) wins++;
      }
      expect(wins / 40, cls).toBeGreaterThan(0.5);
    }
  });
});

describe('hikâye seçimleri', async () => {
  const { QUESTS } = await import('../src/core/data/story');
  it('koşullu diyaloglar sadece var olan seçim bayraklarına bakar', () => {
    const flags = new Set(QUESTS.flatMap((q) => q.steps.flatMap((s) => (s.type === 'choice' ? s.options.map((o) => o.flag) : []))));
    for (const q of QUESTS)
      for (const s of q.steps) {
        const lines = s.type === 'scene' ? s.lines : s.type === 'choice' ? s.options.flatMap((o) => o.lines) : [];
        for (const l of lines) {
          if (l.if) expect(flags.has(l.if), `${q.id}: ${l.if}`).toBe(true);
          if (l.unless) expect(flags.has(l.unless), `${q.id}: ${l.unless}`).toBe(true);
        }
      }
  });
});
