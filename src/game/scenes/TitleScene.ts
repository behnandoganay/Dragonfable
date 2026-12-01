import Phaser from 'phaser';
import { generateTextures } from '../art';
import { drawBackdrop } from '../backdrop';
import { deleteSave, loadSave } from '../save';
import { centerCamera, H, PAD, W, txt } from '../theme';
import { Button } from '../ui/widgets';

export function goFullscreen(scene: Phaser.Scene) {
  try {
    if (!scene.scale.isFullscreen) scene.scale.startFullscreen();
    const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    o?.lock?.('landscape').catch(() => {});
  } catch {
    /* desteklenmiyor */
  }
}

export function embers(scene: Phaser.Scene, color = 0xff8a3d) {
  scene.add.particles(0, 0, 'spark', {
    x: { min: -PAD, max: W + PAD },
    y: H + 10,
    speedY: { min: -90, max: -30 },
    speedX: { min: -20, max: 20 },
    lifespan: 6000,
    scale: { start: 0.5, end: 0 },
    alpha: { start: 0.9, end: 0 },
    tint: [color, 0xffd27a, 0xff5a1a],
    frequency: 140,
    blendMode: 'ADD',
  });
}

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    generateTextures(this);
    centerCamera(this);
    drawBackdrop(this, 'title');
    embers(this);

    const dragon = this.add.image(W / 2, 300, 'emberwing').setScale(1.25).setAlpha(0.95);
    this.tweens.add({ targets: dragon, y: 290, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    txt(this, W / 2, 96, 'EMBERWING', 92, '#f3c25b', { fontStyle: 'bold', stroke: '#3a1a0a', strokeThickness: 10 });
    txt(this, W / 2, 168, 'Kor Kanatlı Ejderin Efsanesi', 28, '#e8d3b0', { fontStyle: 'italic' });

    const save = loadSave();
    let y = 520;
    if (save) {
      new Button(this, W / 2, y, 380, 76, 'Devam Et', () => {
        goFullscreen(this);
        this.scene.start('Hub');
      }, { sub: `${save.name} · Seviye ${save.level}` });
      y += 92;
    }
    let confirm = false;
    const newBtn = new Button(this, W / 2, y, 380, 70, 'Yeni Oyun', () => {
      if (save && !confirm) {
        confirm = true;
        newBtn.label.setText('Emin misin? (kayıt silinir)');
        newBtn.label.setFontSize(22);
        return;
      }
      goFullscreen(this);
      if (save) deleteSave();
      this.scene.start('ClassSelect');
    });

    txt(this, W - 20, H - 18, `v${__APP_VERSION__}`, 16, '#6a5a6a').setOrigin(1, 1);
    const fs = new Button(this, 70, H - 50, 100, 60, '⛶', () => goFullscreen(this), { size: 30 });
    fs.setVisible(!window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches);
  }
}
