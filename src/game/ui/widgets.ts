import Phaser from 'phaser';
import { C, FONT, txt } from '../theme';

export interface ButtonOpts {
  sub?: string;
  size?: number;
  color?: number;
  edge?: number;
}

/** Dokunmatik dostu buton: basınca küçülür, bırakınca tetiklenir. */
export class Button extends Phaser.GameObjects.Container {
  private g: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  subText?: Phaser.GameObjects.Text;
  enabled = true;
  private bw: number;
  private bh: number;
  private opts: ButtonOpts;

  constructor(scene: Phaser.Scene, x: number, y: number, w: number, h: number, label: string, onClick: () => void, opts: ButtonOpts = {}) {
    super(scene, x, y);
    this.bw = w;
    this.bh = h;
    this.opts = opts;
    this.g = scene.add.graphics();
    this.add(this.g);
    const size = opts.size ?? 26;
    this.label = txt(scene, 0, opts.sub !== undefined ? -11 : 0, label, size, '#fbe9c8', { fontStyle: 'bold' });
    this.add(this.label);
    if (opts.sub !== undefined) {
      this.subText = txt(scene, 0, 17, opts.sub, Math.round(size * 0.66), '#cbb79a');
      this.add(this.subText);
    }
    this.draw(false);
    this.setSize(w, h);
    this.setInteractive({ useHandCursor: true });
    let pressed = false;
    this.on('pointerdown', () => {
      if (!this.enabled) return;
      pressed = true;
      this.setScale(0.95);
      this.draw(true);
    });
    const release = (fire: boolean) => {
      if (!pressed) return;
      pressed = false;
      this.setScale(1);
      this.draw(false);
      if (fire && this.enabled) onClick();
    };
    this.on('pointerup', () => release(true));
    this.on('pointerout', () => release(false));
    scene.add.existing(this);
  }

  private draw(down: boolean) {
    const { bw: w, bh: h } = this;
    const g = this.g;
    g.clear();
    const base = this.enabled ? (this.opts.color ?? C.btn) : C.btnDisabled;
    g.fillStyle(0x000000, 0.35);
    g.fillRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, 14);
    g.fillStyle(base, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    g.fillStyle(0xffffff, down ? 0.02 : 0.08);
    g.fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h / 2 - 4, 10);
    g.lineStyle(3, this.enabled ? (this.opts.edge ?? C.btnEdge) : 0x4a4038, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
  }

  setEnabled(on: boolean): this {
    this.enabled = on;
    this.setAlpha(on ? 1 : 0.55);
    this.draw(false);
    return this;
  }

  setSub(s: string): this {
    this.subText?.setText(s);
    return this;
  }
}

/** Animasyonlu can/mana/xp barı. */
export class Bar extends Phaser.GameObjects.Container {
  private fill: Phaser.GameObjects.Graphics;
  private ghost: Phaser.GameObjects.Graphics;
  private label: Phaser.GameObjects.Text;
  private bw: number;
  private bh: number;
  private color: number;
  private value = 1;
  private shownGhost = 1;

  constructor(scene: Phaser.Scene, x: number, y: number, w: number, h: number, color: number, back: number) {
    super(scene, x, y);
    this.bw = w;
    this.bh = h;
    this.color = color;
    const bg = scene.add.graphics();
    bg.fillStyle(back, 1);
    bg.fillRoundedRect(0, 0, w, h, h / 2);
    bg.lineStyle(2, 0x000000, 0.6);
    bg.strokeRoundedRect(0, 0, w, h, h / 2);
    this.ghost = scene.add.graphics();
    this.fill = scene.add.graphics();
    this.label = scene.add
      .text(w / 2, h / 2, '', { fontFamily: FONT, fontSize: `${Math.round(h * 0.78)}px`, color: '#ffffff', stroke: '#000000', strokeThickness: 3, resolution: 3 })
      .setOrigin(0.5);
    this.add([bg, this.ghost, this.fill, this.label]);
    scene.add.existing(this);
  }

  private paint(g: Phaser.GameObjects.Graphics, frac: number, color: number, alpha: number) {
    g.clear();
    const w = Math.max(0, Math.min(1, frac)) * this.bw;
    if (w < 1) return;
    g.fillStyle(color, alpha);
    g.fillRoundedRect(0, 0, Math.max(w, this.bh), this.bh, this.bh / 2);
    g.fillStyle(0xffffff, 0.18 * alpha);
    g.fillRoundedRect(2, 2, Math.max(w - 4, 1), this.bh / 2 - 2, this.bh / 4);
  }

  set(cur: number, max: number, animate = true, text?: string): this {
    const frac = max > 0 ? cur / max : 0;
    this.label.setText(text ?? `${Math.max(0, Math.round(cur))} / ${max}`);
    const from = this.value;
    this.value = frac;
    this.paint(this.fill, frac, this.color, 1);
    if (!animate || frac >= from) {
      this.shownGhost = frac;
      this.paint(this.ghost, frac, 0xffffff, 0);
      return this;
    }
    // Hasar alınca beyaz "hayalet" bar yavaşça erir
    const obj = { v: Math.max(this.shownGhost, from) };
    this.scene.tweens.add({
      targets: obj, v: frac, duration: 500, delay: 150, ease: 'Quad.easeOut',
      onUpdate: () => { this.shownGhost = obj.v; this.paint(this.ghost, obj.v, 0xfff0c0, 0.75); },
    });
    return this;
  }
}
