import Phaser from 'phaser';
import { ENEMIES, type EnemyDef } from '../../core/data/enemies';
import { ELEMENT_NAMES, type Element } from '../../core/types';
import { drawBackdrop } from '../backdrop';
import { loadSave, type SaveData } from '../save';
import { C, centerCamera, ELEMENT_COLOR, panel, txt, W } from '../theme';
import { Button } from '../ui/widgets';

export const HUNTS = ENEMIES.filter((e) => !e.story);

function weakness(e: EnemyDef): Element | null {
  let worst: Element | null = null;
  let v = 0;
  for (const [k, r] of Object.entries(e.resists) as [Element, number][]) if (r < v) { v = r; worst = k; }
  return worst;
}

/** Av Panosu: hikâyeden bağımsız, tekrar oynanabilir savaşlar (seviye kasmak için). */
export class HuntScene extends Phaser.Scene {
  private save!: SaveData;

  constructor() {
    super('Hunt');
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
    new Button(this, 100, 46, 160, 60, '← Köy', () => this.scene.start('Hub'), { size: 24, color: 0x2a2a34 });
    txt(this, W / 2, 46, '🗡 Av Panosu', 40, C.goldText, { fontStyle: 'bold', stroke: '#000', strokeThickness: 6 });
    txt(this, W / 2, 92, 'Tekrar tekrar dövüşüp TP ve altın kazan. Her zafer bir sonrakinin kilidini açar.', 20, C.dim);

    HUNTS.forEach((e, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 60 + col * 590;
      const y = 124 + row * 190;
      const unlocked = i === 0 || this.save.defeated.includes(HUNTS[i - 1].id);
      this.card(e, x, y, 570, 172, unlocked, this.save.defeated.includes(e.id), unlocked ? null : HUNTS[i - 1].name);
    });
  }

  private card(e: EnemyDef, x: number, y: number, w: number, h: number, unlocked: boolean, beaten: boolean, lockedBy: string | null) {
    const g = panel(this, x, y, w, h, 0.92);
    if (e.boss) {
      g.lineStyle(3, 0xb04aff, 1);
      g.strokeRoundedRect(x, y, w, h, 14);
    }
    const img = this.add.image(x + 96, y + h / 2 + 8, e.sprite).setScale(0.6).setFlipX(true);
    if (!unlocked) img.setTintFill(0x000000).setAlpha(0.6);
    txt(this, x + 370, y + 34, `${unlocked ? e.name : '???'}${e.boss ? ' 👑' : ''}`, 30, unlocked ? C.goldText : C.dim, { fontStyle: 'bold' });
    txt(this, x + 370, y + 72, unlocked ? e.title : `🔒 Önce ${lockedBy}`, 20, C.dim, { fontStyle: 'italic' });
    const diff = e.level - this.save.level;
    const lvColor = diff >= 2 ? '#ff6a5a' : diff >= 1 ? '#ffc45a' : '#9be15d';
    txt(this, x + 260, y + 124, `Seviye ${e.level}`, 24, lvColor, { fontStyle: 'bold' });
    const wk = weakness(e);
    if (unlocked && wk) txt(this, x + 440, y + 124, `Zayıf: ${ELEMENT_NAMES[wk]}`, 22, ELEMENT_COLOR[wk]);
    if (beaten) txt(this, x + w - 26, y + 26, '✔', 30, '#9be15d');
    if (!unlocked) return;
    const zone = this.add.zone(x + w / 2, y + h / 2, w, h).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => this.tweens.add({ targets: img, scale: 0.65, duration: 80, yoyo: true }));
    zone.on('pointerup', () => this.scene.start('Battle', { mode: 'pve', enemyId: e.id }));
  }
}
