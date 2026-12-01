import Phaser from 'phaser';
import { chooseAction, DIFFICULTY, type AIProfile, type AIRng } from '../../core/ai/ai';
import { canUseSkill, createBattle, step } from '../../core/battle';
import { CLASSES, type ClassId } from '../../core/data/classes';
import { getEnemy } from '../../core/data/enemies';
import { getSkill } from '../../core/data/skills';
import { expectedDamage, potionHeal } from '../../core/formulas';
import { randomSeed } from '../../core/rng';
import { ELEMENT_NAMES, type Action, type BattleEvent, type BattleState, type StatusKind } from '../../core/types';
import { makeEnemy, makePlayer } from '../../core/units';
import { drawBackdrop, GROUND_Y, type Zone } from '../backdrop';
import { grantReward, loadSave, pveReward, storyBattleReward, writeSave, type Difficulty, type Reward, type SaveData } from '../save';
import { goToStep } from '../story/runner';
import { C, centerCamera, ELEMENT_COLOR, H, PAD, panel, STATUS_INFO, tweenP, txt, W, wait } from '../theme';
import { Bar, Button } from '../ui/widgets';
import { DIFF_NAMES } from './HubScene';

type BattleData =
  | { mode: 'pve'; enemyId: string }
  | { mode: 'arena'; difficulty: Difficulty; rivalCls: ClassId; rivalName: string }
  | { mode: 'story'; questId: string; step: number; enemyId: string; intro: string };

interface UnitView {
  sprite: Phaser.GameObjects.Image;
  homeX: number;
  homeY: number;
  hp: Bar;
  mp: Bar;
  chips: Phaser.GameObjects.Text;
  statuses: Map<StatusKind, number>;
  facing: 1 | -1;
}

const MENU_Y = 652;

export class BattleScene extends Phaser.Scene {
  private data0!: BattleData;
  private save!: SaveData;
  private state!: BattleState;
  private ai!: AIProfile;
  private aiRng!: AIRng;
  private views!: [UnitView, UnitView];
  private menu!: Phaser.GameObjects.Container;
  private skillMenu!: Phaser.GameObjects.Container;
  private log!: Phaser.GameObjects.Text;
  private busy = false;

  constructor() {
    super('Battle');
  }

  init(data: BattleData) {
    this.data0 = data;
    this.busy = false;
  }

  create() {
    const save = loadSave();
    if (!save) {
      this.scene.start('Title');
      return;
    }
    this.save = save;
    const d = this.data0;
    const player = makePlayer({ name: save.name, cls: save.cls, level: save.level, potions: save.potions });
    let zone: Zone;
    if (d.mode === 'pve' || d.mode === 'story') {
      const def = getEnemy(d.enemyId);
      const foe = makeEnemy(def);
      this.state = createBattle(player, foe, { seed: randomSeed(), canFlee: d.mode === 'pve' });
      this.ai = DIFFICULTY.normal;
      zone = def.zone;
    } else {
      const rival = makePlayer({ name: d.rivalName, cls: d.rivalCls, level: save.level, potions: 2, side: 1 });
      rival.sprite = `${CLASSES[d.rivalCls].sprite}_rival`;
      this.state = createBattle(player, rival, { seed: randomSeed(), canFlee: false, first: Math.random() < 0.5 ? 0 : 1 });
      this.ai = DIFFICULTY[d.difficulty];
      zone = 'arena';
    }
    this.aiRng = { rng: randomSeed() };

    centerCamera(this);
    drawBackdrop(this, zone);
    this.views = [this.makeView(0), this.makeView(1)];
    this.log = txt(this, W / 2, 150, '', 22, C.text, { stroke: '#000', strokeThickness: 4, align: 'center' });
    if (d.mode === 'arena') txt(this, W / 2, 24, `Arena · ${DIFF_NAMES[d.difficulty]}`, 22, C.goldText, { stroke: '#000', strokeThickness: 4 });

    this.buildMenus();
    this.syncAll();

    this.cameras.main.fadeIn(300);
    if (this.state.active === 1) {
      this.setLog(`${this.state.units[1].name} önce davranıyor!`);
      this.busy = true;
      this.time.delayedCall(700, () => this.enemyLoop());
    } else {
      this.setLog(d.mode === 'story' ? d.intro : d.mode === 'pve' ? `Vahşi bir ${this.state.units[1].name} belirdi!` : `${this.state.units[1].name} meydan okuyor!`);
      this.showMenu();
    }
  }

  // ───────────────────────── Görünüm ─────────────────────────

  private makeView(i: 0 | 1): UnitView {
    const u = this.state.units[i];
    const homeX = i === 0 ? 330 : 950;
    const homeY = GROUND_Y + 84;
    this.add.ellipse(homeX, homeY - 8, 170, 30, 0x000000, 0.35);
    const sprite = this.add.image(homeX, homeY, u.sprite).setOrigin(0.5, 0.92).setFlipX(i === 1);
    this.tweens.add({ targets: sprite, scaleY: 1.025, duration: 900 + i * 130, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const px = i === 0 ? 16 : W - 436;
    panel(this, px, 16, 420, 112);
    txt(this, px + 18, 40, u.name, 24, C.goldText, { fontStyle: 'bold' }).setOrigin(0, 0.5);
    txt(this, px + 402, 40, `Sv ${u.level}`, 20, C.dim).setOrigin(1, 0.5);
    const hp = new Bar(this, px + 18, 58, 384, 24, C.hp, C.hpBack);
    const mp = new Bar(this, px + 18, 88, 384, 16, C.mp, C.mpBack);
    const chips = txt(this, i === 0 ? px + 18 : px + 402, 140, '', 18, C.text, { stroke: '#000', strokeThickness: 4 }).setOrigin(i === 0 ? 0 : 1, 0.5);
    return { sprite, homeX, homeY, hp, mp, chips, statuses: new Map(), facing: i === 0 ? 1 : -1 };
  }

  private syncAll() {
    for (const i of [0, 1] as const) {
      const u = this.state.units[i];
      const v = this.views[i];
      v.hp.set(u.hp, u.maxHp, false);
      v.mp.set(u.mp, u.maxMp, false);
      v.statuses = new Map(u.statuses.map((s) => [s.kind, s.turns]));
      this.renderChips(i);
    }
  }

  private renderChips(i: 0 | 1) {
    const v = this.views[i];
    const parts = [...v.statuses.keys()].map((k) => `${STATUS_INFO[k].icon} ${STATUS_INFO[k].name}`);
    v.chips.setText(parts.join('   '));
  }

  private setLog(s: string) {
    this.log.setText(s);
    this.log.setAlpha(1);
  }

  // ───────────────────────── Menü ─────────────────────────

  private buildMenus() {
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.45);
    g.fillRect(-PAD, MENU_Y - 62, W + PAD * 2, H - MENU_Y + 62 + PAD);

    this.menu = this.add.container(0, 0);
    this.skillMenu = this.add.container(0, 0);
    const me = this.state.units[0];

    const bw = 290;
    const xs = [166, 476, 786, 1106];
    const attack = new Button(this, xs[0], MENU_Y, bw, 100, '⚔ Saldır', () => this.act({ type: 'attack' }), { sub: ELEMENT_NAMES[me.weapon.element], size: 30 });
    const skills = new Button(this, xs[1], MENU_Y, bw, 100, '✦ Yetenekler', () => this.openSkills(), { size: 30, sub: `${me.skills.length} yetenek` });
    const potion = new Button(this, xs[2], MENU_Y, bw, 100, '🧪 İksir', () => this.act({ type: 'potion' }), { size: 30, sub: '' });
    const flee = new Button(this, xs[3], MENU_Y, 250, 100, this.state.canFlee ? '🏃 Kaç' : '🏳 Teslim', () => this.fleeOrForfeit(), { size: 28, color: 0x2a2a34 });
    this.menu.add([attack, skills, potion, flee]);
    this.menu.setData('potion', potion);

    const n = me.skills.length + 1;
    const sw = Math.min(240, (W - 30) / n - 12);
    me.skills.forEach((id, i) => {
      const sk = getSkill(id);
      const b = new Button(this, 20 + sw / 2 + i * (sw + 12), MENU_Y, sw, 100, sk.name, () => this.act({ type: 'skill', skill: id }), { size: 21, sub: '' });
      b.setData('skill', id);
      this.skillMenu.add(b);
    });
    const back = new Button(this, 20 + sw / 2 + me.skills.length * (sw + 12), MENU_Y, sw, 100, '↩ Geri', () => this.showMenu(), { size: 22, color: 0x2a2a34 });
    this.skillMenu.add(back);

    // Yetenek ipucu (basılı tutunca değil; hemen üstte metin)
    this.skillMenu.setVisible(false);
    this.menu.setVisible(false);
  }

  private showMenu() {
    if (this.state.over) return;
    const me = this.state.units[0];
    const potion = this.menu.getData('potion') as Button;
    potion.setSub(`${me.potions} adet · +${potionHeal(me)}`).setEnabled(me.potions > 0 && me.hp < me.maxHp);
    this.skillMenu.setVisible(false);
    this.menu.setVisible(true);
    this.busy = false;
  }

  private openSkills() {
    if (this.busy) return;
    const me = this.state.units[0];
    const foe = this.state.units[1];
    for (const obj of this.skillMenu.list) {
      const b = obj as Button;
      const id = b.getData('skill') as string | undefined;
      if (!id) continue;
      const sk = getSkill(id);
      const cd = me.cooldowns[id] ?? 0;
      let sub = `${sk.mp} MP`;
      if (cd > 0) sub = `⏳ ${cd} tur`;
      else if (sk.power) sub += ` · ~${Math.round(expectedDamage(me, foe, sk))}`;
      b.setSub(sub).setEnabled(canUseSkill(me, id));
    }
    this.menu.setVisible(false);
    this.skillMenu.setVisible(true);
    const ready = me.skills.map(getSkill).filter((s) => canUseSkill(me, s.id));
    this.setLog(ready.length ? ready.map((s) => `${s.name}: ${s.desc}`).slice(0, 3).join('\n') : 'Yeterli mana yok.');
    this.log.setFontSize(18);
  }

  private hideMenus() {
    this.menu.setVisible(false);
    this.skillMenu.setVisible(false);
    this.log.setFontSize(22);
  }

  private fleeOrForfeit() {
    if (this.state.canFlee) {
      this.act({ type: 'flee' });
      return;
    }
    // Arenada teslim ol
    if (this.busy) return;
    this.busy = true;
    this.hideMenus();
    this.state.over = true;
    this.state.winner = 1;
    this.finish();
  }

  // ───────────────────────── Akış ─────────────────────────

  private async act(a: Action) {
    if (this.busy || this.state.over || this.state.active !== 0) return;
    this.busy = true;
    this.hideMenus();
    const ev = step(this.state, a);
    await this.play(ev);
    await this.enemyLoop();
  }

  private async enemyLoop() {
    while (!this.state.over && this.state.active === 1) {
      await wait(this, 380);
      const a = chooseAction(this.state, this.ai, this.aiRng);
      await this.play(step(this.state, a));
    }
    this.syncAll();
    if (this.state.over) await this.finish();
    else this.showMenu();
  }

  private async play(events: BattleEvent[]) {
    for (const e of events) await this.playOne(e);
  }

  private async playOne(e: BattleEvent) {
    const S = this.state.units;
    switch (e.t) {
      case 'turnStart':
        return;
      case 'action': {
        const u = S[e.unit];
        this.setLog(`${u.name}: ${e.label}`);
        const v = this.views[e.unit];
        if (e.target !== e.unit && (e.action.type === 'attack' || e.action.type === 'skill')) {
          await tweenP(this, { targets: v.sprite, x: v.homeX + v.facing * 220, duration: 170, ease: 'Quad.easeIn' });
          this.time.delayedCall(60, () => this.tweens.add({ targets: v.sprite, x: v.homeX, duration: 260, ease: 'Quad.easeOut' }));
        } else if (e.action.type === 'skill' || e.action.type === 'potion') {
          this.burst(v.sprite.x, v.sprite.y - 110, e.action.type === 'potion' ? 0x7dffb0 : 0x9fc6ff);
          await tweenP(this, { targets: v.sprite, scaleX: 1.08, scaleY: 1.08, duration: 140, yoyo: true });
        }
        return;
      }
      case 'damage': {
        const v = this.views[e.dst];
        v.hp.set(e.hp, S[e.dst].maxHp);
        const color = e.element ? ELEMENT_COLOR[e.element] : '#ffffff';
        if (e.source) {
          this.float(e.dst, `-${e.amount} ${STATUS_INFO[e.source].icon}`, STATUS_INFO[e.source].color, 30);
        } else {
          this.float(e.dst, e.crit ? `-${e.amount}!` : `-${e.amount}`, color, e.crit ? 56 : 42, e.crit ? 'KRİTİK' : undefined);
          if (e.crit) this.cameras.main.shake(160, 0.008);
          this.burst(v.sprite.x, v.sprite.y - 110, Phaser.Display.Color.HexStringToColor(color).color);
        }
        v.sprite.setTintFill(0xffffff);
        this.time.delayedCall(90, () => v.sprite.clearTint());
        this.tweens.add({ targets: v.sprite, x: v.homeX - v.facing * 16, duration: 60, yoyo: true });
        await wait(this, e.source ? 380 : 330);
        return;
      }
      case 'miss':
        this.float(e.dst, 'Iska', '#cccccc', 34);
        this.tweens.add({ targets: this.views[e.dst].sprite, x: this.views[e.dst].homeX - this.views[e.dst].facing * 50, duration: 120, yoyo: true });
        await wait(this, 330);
        return;
      case 'heal':
        this.views[e.dst].hp.set(e.hp, S[e.dst].maxHp);
        if (e.amount > 0) this.float(e.dst, `+${e.amount}`, '#7dffb0', 40);
        await wait(this, 300);
        return;
      case 'mp':
        this.views[e.unit].mp.set(e.mp, S[e.unit].maxMp);
        return;
      case 'status': {
        const v = this.views[e.dst];
        v.statuses.set(e.kind, e.turns);
        this.renderChips(e.dst);
        const info = STATUS_INFO[e.kind];
        this.float(e.dst, `${info.icon} ${info.name}`, info.color, 28, undefined, 40);
        await wait(this, 300);
        return;
      }
      case 'statusResisted':
        this.float(e.dst, 'Direndi', '#aaaaaa', 24, undefined, 40);
        await wait(this, 200);
        return;
      case 'statusEnd':
        this.views[e.dst].statuses.delete(e.kind);
        this.renderChips(e.dst);
        return;
      case 'stunned':
        this.setLog(`${S[e.unit].name} sersemledi, turunu kaçırdı!`);
        this.float(e.unit, '💫 Sersem', '#ffe35d', 34);
        await tweenP(this, { targets: this.views[e.unit].sprite, angle: this.views[e.unit].facing * -8, duration: 160, yoyo: true, repeat: 1 });
        return;
      case 'flee': {
        const v = this.views[e.unit];
        if (e.success) {
          this.setLog('Kaçmayı başardın!');
          await tweenP(this, { targets: v.sprite, x: -200, duration: 500, ease: 'Quad.easeIn' });
        } else {
          this.setLog('Kaçamadın!');
          this.float(e.unit, 'Kaçamadın!', '#ffb0b0', 30);
          await wait(this, 400);
        }
        return;
      }
      case 'defeat': {
        const v = this.views[e.unit];
        this.tweens.killTweensOf(v.sprite);
        await tweenP(this, { targets: v.sprite, angle: v.facing * -80, alpha: 0, y: v.homeY + 20, duration: 700, ease: 'Quad.easeIn' });
        return;
      }
      case 'end':
        return;
    }
  }

  // ───────────────────────── Efektler ─────────────────────────

  private float(i: 0 | 1, s: string, color: string, size: number, header?: string, dy = 0) {
    const v = this.views[i];
    const x = v.homeX + Phaser.Math.Between(-30, 30);
    const y = v.homeY - 230 + dy;
    const t = txt(this, x, y, header ? `${header}\n${s}` : s, size, color, { fontStyle: 'bold', stroke: '#000', strokeThickness: 6, align: 'center' });
    t.setScale(0.6);
    this.tweens.add({ targets: t, scale: 1, duration: 140, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, y: y - 70, alpha: 0, delay: 500, duration: 700, onComplete: () => t.destroy() });
  }

  private burst(x: number, y: number, color: number) {
    const p = this.add.particles(x, y, 'spark', {
      speed: { min: 80, max: 260 },
      lifespan: 450,
      scale: { start: 0.7, end: 0 },
      tint: color,
      blendMode: 'ADD',
      emitting: false,
    });
    p.explode(18);
    this.time.delayedCall(600, () => p.destroy());
  }

  // ───────────────────────── Sonuç ─────────────────────────

  private async finish() {
    await wait(this, 400);
    const d = this.data0;
    const s = this.state;
    const won = s.winner === 0;
    // Kullanılan iksirleri kayda işle
    this.save.potions = s.units[0].potions;
    let reward: Reward | null = null;
    if (won && d.mode === 'story') {
      // Ödül ve hikâye ilerlemesi birlikte kaydedilir
      this.save.story.progress[d.questId] = d.step + 1;
      reward = storyBattleReward(this.save, d.enemyId);
    } else if (won && d.mode === 'pve') reward = pveReward(this.save, d.enemyId);
    else if (won && d.mode === 'arena') {
      const mult = { easy: 0.5, normal: 0.8, hard: 1.2, legend: 1.8 }[d.difficulty];
      this.save.arenaWins++;
      this.save.arenaBest[d.difficulty] = (this.save.arenaBest[d.difficulty] ?? 0) + 1;
      reward = grantReward(this.save, Math.round((25 + this.save.level * 12) * mult), Math.round((8 + this.save.level * 4) * mult));
    } else writeSave(this.save);

    const shade = this.add.rectangle(W / 2, H / 2, W + PAD * 2, H + PAD * 2, 0x000000, 0).setDepth(50);
    this.tweens.add({ targets: shade, fillAlpha: 0.6, duration: 300 });
    const box = this.add.container(W / 2, H / 2).setDepth(51);
    const pw = 620;
    const ph = 400;
    const g = this.add.graphics();
    g.fillStyle(C.panel, 0.97);
    g.fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 18);
    g.lineStyle(4, won ? C.gold : 0x7a4a4a, 1);
    g.strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 18);
    box.add(g);

    const title = won ? 'ZAFER!' : s.fled ? 'Kaçtın' : 'Yenildin…';
    box.add(txt(this, 0, -140, title, 60, won ? '#f3c25b' : '#d8a0a0', { fontStyle: 'bold', stroke: '#000', strokeThickness: 6 }));
    const lines: string[] = [];
    if (reward) {
      lines.push(`+${reward.xp} TP    +${reward.gold} altın`);
      if (reward.firstClear && d.mode === 'pve') lines.push('İlk zafer bonusu!');
      if (reward.levelsGained > 0) lines.push(`✨ SEVİYE ATLADIN! → ${reward.newLevel}`);
    } else if (!s.fled) {
      lines.push('Biraz daha güçlenip tekrar dene.', d.mode === 'arena' ? 'İpucu: rakibin sınıfına göre yetenek seç.' : 'İpucu: Av Panosu\'nda seviye atla,\nzayıf olduğu elementi kullan.');
    } else {
      lines.push('Bazen geri çekilmek de bir zaferdir.');
    }
    box.add(txt(this, 0, -30, lines.join('\n'), 26, C.text, { align: 'center', lineSpacing: 10 }));
    box.setScale(0.8).setAlpha(0);
    this.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 260, ease: 'Back.easeOut' });

    if (d.mode === 'story' && won) {
      box.add(new Button(this, 0, 120, 320, 76, 'Devam ▶', () => goToStep(this, d.questId, d.step + 1)));
    } else {
      const again = new Button(this, -150, 120, 260, 76, 'Tekrar', () => this.scene.restart(this.data0));
      const camp = new Button(this, 150, 120, 260, 76, 'Köye Dön', () => this.scene.start(d.mode === 'story' ? 'Story' : 'Hub'));
      box.add([again, camp]);
    }
    if (reward && reward.levelsGained > 0) {
      this.burst(W / 2, H / 2 - 140, 0xf3c25b);
      this.burst(W / 2 - 120, H / 2 - 120, 0xffe35d);
    }
  }
}
