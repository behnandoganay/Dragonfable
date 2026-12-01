import Phaser from 'phaser';
import { CHAPTERS, getQuest, MAX_EMBERS, questUnlocked } from '../../core/data/story';
import { drawBackdrop } from '../backdrop';
import { loadSave, type SaveData } from '../save';
import { startQuest } from '../story/runner';
import { C, centerCamera, panel, txt, W } from '../theme';
import { Button } from '../ui/widgets';

export function emberRow(scene: Phaser.Scene, x: number, y: number, count: number, size = 14) {
  for (let i = 0; i < MAX_EMBERS; i++) {
    const lit = i < count;
    const cx = x + (i - (MAX_EMBERS - 1) / 2) * size * 2.6;
    const g = scene.add.graphics();
    if (lit) {
      g.fillStyle(0xff7a2a, 0.3);
      g.fillCircle(cx, y, size * 1.5);
    }
    g.fillStyle(lit ? 0xffb347 : 0x3a2a30, 1);
    g.fillCircle(cx, y, size);
    g.lineStyle(3, lit ? 0xfff0a0 : 0x6a4a50, 1);
    g.strokeCircle(cx, y, size);
  }
}

export class StoryScene extends Phaser.Scene {
  private save!: SaveData;

  constructor() {
    super('Story');
  }

  create(data: { completed?: string }) {
    const s = loadSave();
    if (!s) {
      this.scene.start('Title');
      return;
    }
    this.save = s;
    centerCamera(this);
    drawBackdrop(this, 'village');
    this.cameras.main.fadeIn(250);

    new Button(this, 100, 46, 160, 60, '← Köy', () => this.scene.start('Hub'), { size: 24, color: 0x2a2a34 });
    txt(this, W / 2, 46, '📜 Kor Kanatlı Ejderin Efsanesi', 36, C.goldText, { fontStyle: 'bold', stroke: '#000', strokeThickness: 6 });
    emberRow(this, W - 190, 46, s.story.embers, 12);

    // Biten bölümler tek satır, aktif bölüm açık, gelecek bölümler kilitli başlık
    const done = s.story.done;
    let y = 96;
    for (const ch of CHAPTERS) {
      const finished = ch.quests.length > 0 && ch.quests.every((q) => done.includes(q));
      const active = !finished && ch.quests.some((q) => questUnlocked(q, done));
      panel(this, 140, y, W - 280, 52, 0.92);
      const label = `${finished ? '✔  ' : !active && !ch.comingSoon ? '🔒  ' : ''}${ch.title}: ${ch.subtitle}${ch.comingSoon ? '  —  yakında' : ''}`;
      txt(this, W / 2, y + 26, label, 26, finished ? '#9be15d' : active ? C.goldText : C.dim, { fontStyle: 'bold' });
      y += 62;
      if (!active) continue;
      for (const id of ch.quests) {
        this.questCard(id, y);
        y += 104;
      }
    }

    if (data?.completed) {
      const q = getQuest(data.completed);
      const t = txt(this, W / 2, 704, `✔ "${q.title}" tamamlandı!`, 24, '#9be15d', { fontStyle: 'bold', stroke: '#000', strokeThickness: 6 }).setDepth(50);
      this.tweens.add({ targets: t, alpha: 0, delay: 2200, duration: 600, onComplete: () => t.destroy() });
    }
  }

  private questCard(id: string, y: number) {
    const q = getQuest(id);
    const done = this.save.story.done.includes(id);
    const unlocked = questUnlocked(id, this.save.story.done);
    const step = this.save.story.progress[id];
    const x = 140;
    const w = W - 280;
    const h = 96;
    const g = panel(this, x, y, w, h, done ? 0.75 : 0.95);
    if (unlocked && !done) {
      g.lineStyle(4, C.gold, 1);
      g.strokeRoundedRect(x, y, w, h, 14);
    }
    const icon = done ? '✔' : unlocked ? (step ? '▶' : '★') : '🔒';
    txt(this, x + 50, y + h / 2, icon, 36, done ? '#9be15d' : unlocked ? C.goldText : C.dim);
    txt(this, x + 96, y + 28, unlocked ? q.title : '???', 28, unlocked ? C.goldText : C.dim, { fontStyle: 'bold' }).setOrigin(0, 0.5);
    txt(this, x + 96, y + 64, unlocked ? q.summary : 'Önceki görevi tamamla.', 18, C.text, { wordWrap: { width: w - 360 } }).setOrigin(0, 0.5);
    if (!unlocked || done) return;
    const total = q.steps.length;
    new Button(this, x + w - 110, y + h / 2, 180, 66, step ? 'Devam' : 'Başla', () => startQuest(this, id), {
      sub: step ? `Adım ${step + 1}/${total}` : `${total} adım`,
      color: 0x5a3a1e,
    });
  }
}
