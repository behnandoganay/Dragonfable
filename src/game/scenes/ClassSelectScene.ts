import Phaser from 'phaser';
import { CLASS_IDS, CLASSES, type ClassId } from '../../core/data/classes';
import { getSkill } from '../../core/data/skills';
import { ELEMENT_NAMES } from '../../core/types';
import { drawBackdrop } from '../backdrop';
import { newSave, writeSave } from '../save';
import { startQuest } from '../story/runner';
import { C, centerCamera, panel, txt, W } from '../theme';
import { Button } from '../ui/widgets';

const STAT_NAMES = { str: 'GÜÇ', dex: 'ÇEV', int: 'ZEK', end: 'DAY', luk: 'ŞAN' } as const;

function askName(): string {
  try {
    const n = window.prompt('Kahramanının adı ne olsun?', 'Kahraman');
    const clean = (n ?? '').replace(/[{}<>]/g, '').trim().slice(0, 14);
    return clean || 'Kahraman';
  } catch {
    return 'Kahraman';
  }
}

export class ClassSelectScene extends Phaser.Scene {
  constructor() {
    super('ClassSelect');
  }

  create() {
    centerCamera(this);
    drawBackdrop(this, 'camp');
    txt(this, W / 2, 50, 'Yolunu Seç', 48, C.goldText, { fontStyle: 'bold', stroke: '#000', strokeThickness: 6 });

    CLASS_IDS.forEach((id, i) => this.card(id, 230 + i * 410, 400));
  }

  private card(id: ClassId, x: number, y: number) {
    const c = CLASSES[id];
    const w = 380;
    const h = 580;
    panel(this, x - w / 2, y - h / 2 + 10, w, h);
    const img = this.add.image(x, y - 150, c.sprite).setScale(0.8);
    this.tweens.add({ targets: img, y: img.y - 6, duration: 1400 + Math.random() * 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    txt(this, x, y - 20, c.name, 36, C.goldText, { fontStyle: 'bold' });
    txt(this, x, y + 22, c.desc, 18, C.text, { wordWrap: { width: w - 40 }, align: 'center' });

    const stats = (Object.keys(STAT_NAMES) as (keyof typeof STAT_NAMES)[])
      .map((k) => `${STAT_NAMES[k]} ${c.base[k]}`)
      .join('   ');
    txt(this, x, y + 70, stats, 16, '#cbb79a');
    txt(this, x, y + 96, `Silah: ${c.weaponName} (${ELEMENT_NAMES[c.weaponElement]})`, 16, '#cbb79a');
    const skills = c.skills.filter((s) => s.level === 1).map((s) => getSkill(s.id).name).join(' · ');
    txt(this, x, y + 124, skills, 16, '#9fc6ff', { wordWrap: { width: w - 30 }, align: 'center' });

    new Button(this, x, y + 210, 260, 70, 'Seç', () => {
      writeSave(newSave(id, askName()));
      startQuest(this, 'q1_cheese'); // yeni oyun doğrudan hikâyenin girişiyle başlar
    });
  }
}

