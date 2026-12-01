import Phaser from 'phaser';
import { CLASS_IDS, CLASSES } from '../../core/data/classes';
import { CHAPTERS, nextQuest } from '../../core/data/story';
import { maxHpFor, maxMpFor } from '../../core/formulas';
import { ELEMENT_NAMES } from '../../core/types';
import { classStatsAt, xpToNext } from '../../core/units';
import { drawBackdrop } from '../backdrop';
import { loadSave, MAX_POTIONS, POTION_PRICE, writeSave, type Difficulty, type SaveData } from '../save';
import { C, centerCamera, ELEMENT_COLOR, panel, txt } from '../theme';
import { Bar, Button } from '../ui/widgets';
import { startQuest } from '../story/runner';
import { HUNTS } from './HuntScene';
import { emberRow } from './StoryScene';

export const DIFF_NAMES: Record<Difficulty, string> = { easy: 'Kolay', normal: 'Normal', hard: 'Zor', legend: 'Efsane' };

const RIVAL_NAMES = ['Kara Doruk', 'Selvi Ok', 'Demir Yelda', 'Gölgeci Rüzgar', 'Kızıl Mert', 'Ayaz Ece', 'Bozkurt Tolga', 'Yıldız Nehir'];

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
    drawBackdrop(this, 'village');
    this.heroPanel();
    this.storyCard();
    this.huntCard();
    this.arena();
    new Button(this, 392, 56, 64, 54, '☰', () => this.scene.start('Title'), { size: 26, color: 0x2a2a34 });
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

  private storyCard() {
    const x = 456;
    const y = 16;
    const w = 800;
    const h = 290;
    const g = panel(this, x, y, w, h, 0.95);
    g.lineStyle(4, C.gold, 1);
    g.strokeRoundedRect(x, y, w, h, 14);
    const st = this.save.story;
    const q = nextQuest(st.done);
    const ch = q ? CHAPTERS.find((c) => c.id === q.chapter)! : null;
    this.add.image(x + 130, y + 170, 'emberwing').setScale(0.75).setAlpha(st.embers ? 1 : 0.5);
    txt(this, x + 500, y + 40, '📜 Hikâye', 34, C.goldText, { fontStyle: 'bold' });
    emberRow(this, x + 500, y + 84, st.embers, 11);
    if (q && ch) {
      txt(this, x + 500, y + 128, `${ch.title}: ${ch.subtitle}`, 22, C.dim);
      txt(this, x + 500, y + 162, q.title, 30, C.text, { fontStyle: 'bold' });
      const step = st.progress[q.id];
      new Button(this, x + 500, y + 232, 330, 80, step ? 'Devam Et ▶' : 'Başla ▶', () => startQuest(this, q.id), {
        size: 28, color: 0x5a3a1e, sub: step ? `Adım ${step + 1} / ${q.steps.length}` : `${q.steps.length} adım`,
      });
    } else {
      txt(this, x + 500, y + 150, 'Bölüm 2: Kül Dağı\nçok yakında...', 26, C.text, { align: 'center' });
      new Button(this, x + 500, y + 240, 300, 64, 'Bölümler', () => this.scene.start('Story'), { size: 24 });
    }
    const zone = this.add.zone(x + 130, y + h / 2, 240, h).setInteractive({ useHandCursor: true });
    zone.on('pointerup', () => this.scene.start('Story'));
  }

  private huntCard() {
    const x = 456;
    const y = 318;
    panel(this, x, y, 800, 140, 0.95);
    const beaten = HUNTS.filter((e) => this.save.defeated.includes(e.id)).length;
    this.add.image(x + 70, y + 76, 'wolf').setScale(0.42).setFlipX(true);
    txt(this, x + 340, y + 44, '🗡 Av Panosu', 30, C.goldText, { fontStyle: 'bold' });
    txt(this, x + 340, y + 90, `Serbest savaşlar · seviye kas · ${beaten}/${HUNTS.length} canavar yenildi`, 18, C.dim);
    new Button(this, x + 690, y + 70, 170, 76, 'Aç', () => this.scene.start('Hunt'), { size: 28 });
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
