import Phaser from 'phaser';
import { CLASSES } from '../../core/data/classes';
import { CHARACTERS, getQuest, MAX_EMBERS, type ChoiceOption, type Line, type StoryReward, type StoryStep } from '../../core/data/story';
import { drawBackdrop, type Zone } from '../backdrop';
import { applyStoryReward, loadSave, writeSave, type SaveData } from '../save';
import { goToStep, heroText } from '../story/runner';
import { C, centerCamera, H, PAD, panel, txt, W, wait } from '../theme';
import { Button } from '../ui/widgets';
import { embers } from './TitleScene';

interface DialogueData {
  questId: string;
  step: number;
}

const BOX_Y = 480;
const TYPE_MS = 16;

export class DialogueScene extends Phaser.Scene {
  private questId = '';
  private stepIndex = 0;
  private save!: SaveData;
  private left?: Phaser.GameObjects.Image;
  private right?: Phaser.GameObjects.Image;
  private rightWho = '';
  private nameText!: Phaser.GameObjects.Text;
  private namePlate!: Phaser.GameObjects.Graphics;
  private body!: Phaser.GameObjects.Text;
  private hint!: Phaser.GameObjects.Text;
  private typing?: Phaser.Time.TimerEvent;
  private fullText = '';
  private advance: (() => void) | null = null;
  private skipping = false;
  private bg = '';

  constructor() {
    super('Dialogue');
  }

  init(d: DialogueData) {
    this.questId = d.questId;
    this.stepIndex = d.step;
    this.skipping = false;
    this.advance = null;
    this.left = undefined;
    this.right = undefined;
    this.rightWho = '';
  }

  create() {
    const save = loadSave();
    if (!save) {
      this.scene.start('Title');
      return;
    }
    this.save = save;
    centerCamera(this);
    const step = getQuest(this.questId).steps[this.stepIndex];
    const bg = (step.type === 'scene' || step.type === 'choice' ? step.bg : 'village') as Zone;
    this.bg = bg;
    drawBackdrop(this, bg);
    if (bg === 'abyss' || bg === 'title') embers(this, 0xff9a3d);

    // Metin kutusu
    const g = this.add.graphics().setDepth(10);
    g.fillStyle(0x000000, 0.35);
    g.fillRect(-PAD, BOX_Y - 10, W + PAD * 2, H - BOX_Y + 10 + PAD);
    panel(this, 30, BOX_Y, W - 60, H - BOX_Y - 16, 0.95).setDepth(10);
    this.namePlate = this.add.graphics().setDepth(11);
    this.nameText = txt(this, 0, BOX_Y, '', 24, C.goldText, { fontStyle: 'bold' }).setDepth(12).setOrigin(0, 0.5);
    this.body = this.add
      .text(64, BOX_Y + 40, '', { fontFamily: 'Georgia, serif', fontSize: '28px', color: C.text, wordWrap: { width: W - 140 }, lineSpacing: 8, resolution: 3 })
      .setDepth(12);
    this.hint = txt(this, W - 70, H - 46, '▼', 24, C.goldText).setDepth(12);
    this.tweens.add({ targets: this.hint, y: H - 40, alpha: 0.4, duration: 500, yoyo: true, repeat: -1 });

    // Ekrana herhangi bir yere dokununca ilerle
    this.input.on('pointerup', (_p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (over.length) return; // butona dokunulduysa
      this.tap();
    });
    new Button(this, W - 90, 40, 140, 54, 'Atla ⏭', () => this.skip(), { size: 20, color: 0x2a2a34 }).setDepth(20);

    this.cameras.main.fadeIn(250);
    void this.runStep(step);
  }

  // ───────────────────────── Akış ─────────────────────────

  private async runStep(step: StoryStep) {
    if (step.type === 'scene') {
      await this.playLines(step.lines);
      this.next();
    } else if (step.type === 'choice') {
      await this.choice(step.who, step.prompt, step.options);
    } else if (step.type === 'reward') {
      this.setSpeaker('narrator');
      this.body.setText('');
      // Ödül ve ilerleme aynı anda kaydedilir: oyun kapanırsa ödül iki kez verilmez
      const res = this.giveReward(step.reward);
      await this.rewardPanel(step.title, step.reward, res.levelsGained > 0 ? res.newLevel : 0);
      this.next(true);
    } else {
      this.next();
    }
  }

  private giveReward(r: StoryReward) {
    const res = applyStoryReward(this.save, r);
    this.save.story.progress[this.questId] = this.stepIndex + 1;
    writeSave(this.save);
    return res;
  }

  private next(alreadySaved = false) {
    if (!alreadySaved) {
      this.save.story.progress[this.questId] = this.stepIndex + 1;
      writeSave(this.save);
    }
    const steps = getQuest(this.questId).steps;
    const nxt = steps[this.stepIndex + 1];
    // Aynı arka plandaki diyalogları sahneyi yeniden kurmadan sürdür
    if (nxt && (nxt.type === 'reward' || (nxt.type !== 'battle' && this.sameBg(nxt.bg)))) {
      this.stepIndex++;
      void this.runStep(nxt);
      return;
    }
    this.cameras.main.fadeOut(220);
    this.time.delayedCall(230, () => goToStep(this, this.questId, this.stepIndex + 1));
  }

  private sameBg(bg: string): boolean {
    return bg === this.bg;
  }

  private playLines(all: Line[]): Promise<void> {
    const flags = this.save.story.flags;
    const lines = all.filter((l) => (!l.if || flags.includes(l.if)) && (!l.unless || !flags.includes(l.unless)));
    return new Promise((resolve) => {
      let i = 0;
      const show = () => {
        if (i >= lines.length || this.skipping) {
          this.advance = null;
          resolve();
          return;
        }
        this.say(lines[i++]);
        this.advance = show;
      };
      show();
    });
  }

  private tap() {
    if (this.typing) {
      this.finishTyping();
      return;
    }
    this.advance?.();
  }

  private skip() {
    this.skipping = true;
    this.finishTyping();
    this.advance?.();
  }

  // ───────────────────────── Konuşma ─────────────────────────

  private spriteFor(who: string): string | null {
    if (who === 'hero') return CLASSES[this.save.cls].sprite;
    return CHARACTERS[who]?.sprite ?? null;
  }

  private setSpeaker(who: string) {
    const ch = CHARACTERS[who] ?? CHARACTERS.narrator;
    const name = heroText(ch.name);
    this.namePlate.clear();
    if (name) {
      this.nameText.setText(name).setColor(ch.color).setPosition(76, BOX_Y);
      const w = this.nameText.width + 40;
      this.namePlate.fillStyle(0x1a1220, 1);
      this.namePlate.fillRoundedRect(56, BOX_Y - 22, w, 44, 10);
      this.namePlate.lineStyle(3, C.panelEdge, 1);
      this.namePlate.strokeRoundedRect(56, BOX_Y - 22, w, 44, 10);
    } else this.nameText.setText('');
    this.body.setFontStyle(who === 'narrator' || who === 'voice' ? 'italic' : 'normal');
    this.body.setColor(who === 'voice' ? '#ffcf8a' : who === 'narrator' ? '#e8dcc4' : C.text);

    // Portreler: kahraman solda, diğerleri sağda
    const sprite = this.spriteFor(who);
    if (who === 'hero') {
      if (!this.left) this.left = this.portrait(sprite!, 250, false);
      this.focus(this.left, this.right);
    } else if (sprite) {
      if (this.rightWho !== who) {
        this.right?.destroy();
        this.right = this.portrait(sprite, W - 250, true);
        this.rightWho = who;
        if (who === 'ember') {
          this.right.setAlpha(0.85).setBlendMode(Phaser.BlendModes.SCREEN);
          this.tweens.add({ targets: this.right, y: this.right.y - 14, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        }
      }
      this.focus(this.right, this.left);
    } else {
      // anlatıcı / ses: herkes biraz geride
      for (const p of [this.left, this.right]) p?.setTint(0x8a8a9a);
    }
  }

  private portrait(key: string, x: number, flip: boolean): Phaser.GameObjects.Image {
    const img = this.add.image(x + (flip ? 80 : -80), BOX_Y + 14, key).setOrigin(0.5, 0.92).setFlipX(flip).setScale(1.15).setAlpha(0);
    this.tweens.add({ targets: img, x, alpha: 1, duration: 260, ease: 'Quad.easeOut' });
    return img;
  }

  private focus(on?: Phaser.GameObjects.Image, off?: Phaser.GameObjects.Image) {
    on?.clearTint();
    off?.setTint(0x6a6a7a);
    if (on) this.tweens.add({ targets: on, scale: 1.2, duration: 120, yoyo: true });
  }

  private say(line: Line) {
    this.setSpeaker(line.who);
    this.fullText = heroText(line.text);
    this.body.setText('');
    this.hint.setVisible(false);
    let n = 0;
    this.typing?.remove();
    this.typing = this.time.addEvent({
      delay: TYPE_MS,
      loop: true,
      callback: () => {
        n += 1;
        this.body.setText(this.fullText.slice(0, n));
        if (n >= this.fullText.length) this.finishTyping();
      },
    });
  }

  private finishTyping() {
    this.typing?.remove();
    this.typing = undefined;
    this.body.setText(this.fullText);
    this.hint.setVisible(true);
  }

  // ───────────────────────── Seçim ─────────────────────────

  private choice(who: string, prompt: string, options: ChoiceOption[]): Promise<void> {
    return new Promise((resolve) => {
      this.skipping = false;
      this.setSpeaker(who);
      this.fullText = prompt;
      this.finishTyping();
      this.hint.setVisible(false);
      const buttons: Button[] = [];
      const top = 200 - (options.length - 1) * 50;
      options.forEach((o, i) => {
        const b = new Button(this, W / 2, top + i * 100, 820, 84, o.text, async () => {
          buttons.forEach((x) => x.destroy());
          if (!this.save.story.flags.includes(o.flag)) this.save.story.flags.push(o.flag);
          // Ödül + ilerleme birlikte kaydedilir
          const res = o.reward ? this.giveReward(o.reward) : null;
          if (!res) {
            this.save.story.progress[this.questId] = this.stepIndex + 1;
            writeSave(this.save);
          }
          await this.playLines(o.lines);
          if (o.reward && res) await this.rewardPanel('Ödül', o.reward, res.levelsGained > 0 ? res.newLevel : 0);
          resolve();
          this.next(true);
        }, { size: 24 }).setDepth(30);
        b.setAlpha(0);
        this.tweens.add({ targets: b, alpha: 1, duration: 200, delay: i * 80 });
        buttons.push(b);
      });
    });
  }

  // ───────────────────────── Ödül ─────────────────────────

  private async rewardPanel(title: string, r: StoryReward, newLevel: number): Promise<void> {
    const lines: string[] = [];
    if (r.ember) lines.push(`🔥 Emberwing Koru  (${this.save.story.embers} / ${MAX_EMBERS})`);
    if (r.xp) lines.push(`+${r.xp} TP`);
    if (r.gold) lines.push(`+${r.gold} altın`);
    if (r.potions) lines.push(`+${r.potions} iksir`);
    if (newLevel) lines.push(`✨ SEVİYE ATLADIN! → ${newLevel}`);
    const box = this.add.container(W / 2, 230).setDepth(40);
    const h = 130 + lines.length * 40 + (r.note ? 40 : 0);
    const g = this.add.graphics();
    g.fillStyle(C.panel, 0.97);
    g.fillRoundedRect(-320, -h / 2, 640, h, 18);
    g.lineStyle(4, C.gold, 1);
    g.strokeRoundedRect(-320, -h / 2, 640, h, 18);
    box.add(g);
    box.add(txt(this, 0, -h / 2 + 44, title, 36, '#f3c25b', { fontStyle: 'bold', stroke: '#000', strokeThickness: 5 }));
    lines.forEach((l, i) => box.add(txt(this, 0, -h / 2 + 100 + i * 40, l, 26, l.startsWith('🔥') ? '#ffb347' : C.text)));
    if (r.note) box.add(txt(this, 0, -h / 2 + 100 + lines.length * 40, r.note, 20, C.dim, { fontStyle: 'italic' }));
    box.setScale(0.7).setAlpha(0);
    this.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 260, ease: 'Back.easeOut' });
    if (r.ember) {
      const p = this.add.particles(W / 2, 230, 'spark', { speed: { min: 80, max: 300 }, lifespan: 900, scale: { start: 0.8, end: 0 }, tint: [0xffb347, 0xff5a1a, 0xffe39a], blendMode: 'ADD', emitting: false }).setDepth(41);
      p.explode(60);
    }
    this.body.setText('Devam etmek için dokun.');
    this.hint.setVisible(true);
    await wait(this, 400);
    await new Promise<void>((res) => (this.advance = () => res()));
    this.advance = null;
    box.destroy();
  }
}
