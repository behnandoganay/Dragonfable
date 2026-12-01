import Phaser from 'phaser';
import { CLASS_IDS, CLASSES } from '../../core/data/classes';
import { ENEMIES, type EnemyDef } from '../../core/data/enemies';
import { maxHpFor, maxMpFor } from '../../core/formulas';
import { ELEMENT_NAMES, type Element } from '../../core/types';
import { classStatsAt, xpToNext } from '../../core/units';
import { drawBackdrop } from '../backdrop';
import { loadSave, MAX_POTIONS, POTION_PRICE, writeSave, type Difficulty, type SaveData } from '../save';
import { C, centerCamera, ELEMENT_COLOR, panel, txt, W } from '../theme';
import { Bar, Button } from '../ui/widgets';
import { embers } from './TitleScene';

export const DIFF_NAMES: Record<Difficulty, string> = { easy: 'Kolay', normal: 'Normal', hard: 'Zor', legend: 'Efsane' };

const RIVAL_NAMES = ['Kara Doruk', 'Selvi Ok', 'Demir Yelda', 'Gölgeci Rüzgar', 'Kızıl Mert', 'Ayaz Ece', 'Bozkurt Tolga', 'Yıldız Nehir'];

function weakness(e: EnemyDef): Element | null {
  let worst: Element | null = null;
  let v = 0;
  for (const [k, r] of Object.entries(e.resists) as [Element, number][]) if (r < v) { v = r; worst = k; }
  return worst;
}

export class HubScene extends Phaser.Scene {
  private save!: SaveData;

  constructor() {
    super('Hub');
  }

  create() {
    const s = loadSave();
    if (!s) {
      this.scene.start('Title');
      return;
    }
    this.save = s;
    centerCamera(this);
    drawBackdrop(this, 'camp');
    embers(this, 0xff9a3d);
    this.heroPanel();
    this.adventures();
    this.arena();
    new Button(this, W - 60, 40, 90, 54, '☰', () => this.scene.start('Title'), { size: 28 });
  }

  private heroPanel() {
    const d = this.save;
    const c = CLASSES[d.cls];
    panel(this, 16, 16, 420, 688);
    const img = this.add.image(226, 160, c.sprite).setScale(0.85);
    this.tweens.add({ targets: img, y: 154, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    txt(this, 226, 292, d.name, 34, C.goldText, { fontStyle: 'bold' });
    txt(this, 226, 330, `Seviye ${d.level} ${c.name}`, 22);

    const need = xpToNext(d.level);
    new Bar(this, 56, 356, 340, 22, C.xp, 0x3a3018).set(d.xp, need, false, `TP ${d.xp} / ${need}`);

    const st = classStatsAt(d.cls, d.level);
    txt(this, 226, 410, `Can ${maxHpFor(d.level, st.end)}   ·   Mana ${maxMpFor(d.level, st.int)}`, 20, '#e8d3b0');
    txt(this, 226, 444, `GÜÇ ${st.str}  ÇEV ${st.dex}  ZEK ${st.int}  DAY ${st.end}  ŞAN ${st.luk}`, 18, '#cbb79a');
    txt(this, 226, 472, `${c.weaponName} · ${ELEMENT_NAMES[c.weaponElement]}`, 18, ELEMENT_COLOR[c.weaponElement]);

    const gold = txt(this, 226, 530, '', 26, C.goldText, { fontStyle: 'bold' });
    const pots = txt(this, 226, 566, '', 22);
    const refresh = () => {
      gold.setText(`🪙 ${d.gold} altın`);
      pots.setText(`🧪 İksir: ${d.potions} / ${MAX_POTIONS}`);
      buy.setEnabled(d.gold >= POTION_PRICE && d.potions < MAX_POTIONS);
    };
    const buy = new Button(this, 226, 634, 300, 70, 'İksir Al', () => {
      if (d.gold < POTION_PRICE || d.potions >= MAX_POTIONS) return;
      d.gold -= POTION_PRICE;
      d.potions++;
      writeSave(d);
      refresh();
    }, { sub: `${POTION_PRICE} altın` });
    refresh();
  }

  private adventures() {
    txt(this, 850, 44, 'Maceralar', 36, C.goldText, { fontStyle: 'bold', stroke: '#000', strokeThickness: 5 });
    ENEMIES.forEach((e, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 456 + col * 404;
      const y = 82 + row * 128;
      const unlocked = i === 0 || this.save.defeated.includes(ENEMIES[i - 1].id);
      const beaten = this.save.defeated.includes(e.id);
      this.enemyCard(e, x, y, 392, 116, unlocked, beaten, unlocked ? null : ENEMIES[i - 1].name);
    });
  }

  private enemyCard(e: EnemyDef, x: number, y: number, w: number, h: number, unlocked: boolean, beaten: boolean, lockedBy: string | null) {
    const g = panel(this, x, y, w, h, 0.9);
    if (e.boss) {
      g.lineStyle(3, 0xb04aff, 1);
      g.strokeRoundedRect(x, y, w, h, 14);
    }
    const img = this.add.image(x + 62, y + h / 2 + 4, e.sprite).setScale(0.42).setFlipX(true);
    if (!unlocked) img.setTintFill(0x000000).setAlpha(0.6);
    txt(this, x + 250, y + 24, `${unlocked ? e.name : '???'}${e.boss ? ' 👑' : ''}`, 24, unlocked ? C.goldText : C.dim, { fontStyle: 'bold' });
    txt(this, x + 250, y + 54, unlocked ? e.title : `🔒 Önce ${lockedBy}`, 17, C.dim, { fontStyle: 'italic' });
    const levelDiff = e.level - this.save.level;
    const lvColor = levelDiff >= 2 ? '#ff6a5a' : levelDiff >= 1 ? '#ffc45a' : '#9be15d';
    txt(this, x + 160, y + 88, `Sv ${e.level}`, 20, lvColor, { fontStyle: 'bold' });
    const wk = weakness(e);
    if (unlocked && wk) txt(this, x + 290, y + 88, `Zayıf: ${ELEMENT_NAMES[wk]}`, 18, ELEMENT_COLOR[wk]);
    if (beaten) txt(this, x + w - 22, y + 22, '✔', 24, '#9be15d');
    if (!unlocked) return;
    const zone = this.add.zone(x + w / 2, y + h / 2, w, h).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => this.tweens.add({ targets: img, scale: 0.46, duration: 80, yoyo: true }));
    zone.on('pointerup', () => this.scene.start('Battle', { mode: 'pve', enemyId: e.id }));
  }

  private arena() {
    const x = 456;
    const y = 470;
    panel(this, x, y, 800, 234);
    txt(this, x + 400, y + 30, '⚔ Arena — Yapay Zekâ Rakipler', 28, C.goldText, { fontStyle: 'bold' });
    txt(this, x + 400, y + 64, `Senin seviyende rastgele bir rakip. Toplam arena zaferi: ${this.save.arenaWins}`, 18, C.dim);
    (['easy', 'normal', 'hard', 'legend'] as Difficulty[]).forEach((d, i) => {
      const best = this.save.arenaBest[d] ?? 0;
      new Button(this, x + 104 + i * 197, y + 150, 180, 100, DIFF_NAMES[d], () => {
        const cls = CLASS_IDS[Math.floor(Math.random() * CLASS_IDS.length)];
        const name = RIVAL_NAMES[Math.floor(Math.random() * RIVAL_NAMES.length)];
        this.scene.start('Battle', { mode: 'arena', difficulty: d, rivalCls: cls, rivalName: name });
      }, { sub: best ? `Zafer: ${best}` : 'Henüz yok', color: [0x2e3a24, 0x3b2a1e, 0x4a1e1e, 0x3a1e4a][i] });
    });
  }
}
