import Phaser from 'phaser';
import type { Element, StatusKind } from '../core/types';

export const W = 1280;
export const H = 720;
/** Geniş ekranlarda (20:9 vb.) taşan alan için arka planlar bu kadar dışarı çizilir. */
export const PAD = 520;

/**
 * Scale.EXPAND modunda oyun alanı ekrana göre genişler. Tasarım alanı (1280x720)
 * her zaman ortada kalsın diye kamerayı kaydırırız; arka planlar kenarlara taşar.
 */
export function centerCamera(scene: Phaser.Scene) {
  const apply = () => {
    scene.cameras.main.setScroll(-(scene.scale.width - W) / 2, -(scene.scale.height - H) / 2);
  };
  apply();
  scene.scale.on('resize', apply);
  scene.events.once('shutdown', () => scene.scale.off('resize', apply));
}

export const C = {
  bg: 0x1a1220,
  panel: 0x241a2e,
  panelEdge: 0x6b4f2a,
  gold: 0xf3c25b,
  goldText: '#f3d9a4',
  text: '#efe6d8',
  dim: '#a89a8a',
  hp: 0xd8473f,
  hpBack: 0x3a1a1c,
  mp: 0x3f7fd8,
  mpBack: 0x18243a,
  xp: 0xe0b040,
  btn: 0x3b2a1e,
  btnEdge: 0xc89a4a,
  btnDisabled: 0x2a2520,
};

export const FONT = 'Georgia, "Times New Roman", serif';
const RES = Math.min(window.devicePixelRatio || 1, 2) * 1.5;

export function txt(
  scene: Phaser.Scene,
  x: number,
  y: number,
  s: string,
  size = 24,
  color: string = C.text,
  opts: Partial<Phaser.Types.GameObjects.Text.TextStyle> = {},
): Phaser.GameObjects.Text {
  return scene.add
    .text(x, y, s, { fontFamily: FONT, fontSize: `${size}px`, color, resolution: RES, ...opts })
    .setOrigin(0.5);
}

export const ELEMENT_COLOR: Record<Element, string> = {
  fire: '#ff8a3d',
  ice: '#9fe3ff',
  wind: '#b8f0a0',
  water: '#5fa8ff',
  earth: '#d2a86a',
  energy: '#f6f06a',
  light: '#fff6c8',
  darkness: '#c58aff',
};

export const STATUS_INFO: Record<StatusKind, { name: string; color: string; icon: string }> = {
  burn: { name: 'Yanık', color: '#ff8a3d', icon: '🔥' },
  poison: { name: 'Zehir', color: '#9be15d', icon: '☠' },
  bleed: { name: 'Kanama', color: '#ff5d5d', icon: '🩸' },
  stun: { name: 'Sersem', color: '#ffe35d', icon: '💫' },
  guard: { name: 'Kalkan', color: '#9fc6ff', icon: '🛡' },
  regen: { name: 'Yenilenme', color: '#7dffb0', icon: '✚' },
  weaken: { name: 'Zayıf', color: '#c9a0ff', icon: '⬇' },
  empower: { name: 'Güçlü', color: '#ffb347', icon: '⬆' },
  chill: { name: 'Üşüme', color: '#9fe3ff', icon: '❄' },
  evasion: { name: 'Çeviklik', color: '#d0ffd0', icon: '💨' },
};

export function panel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, alpha = 0.92) {
  const g = scene.add.graphics();
  g.fillStyle(C.panel, alpha);
  g.fillRoundedRect(x, y, w, h, 14);
  g.lineStyle(3, C.panelEdge, 1);
  g.strokeRoundedRect(x, y, w, h, 14);
  return g;
}

export const wait = (scene: Phaser.Scene, ms: number) =>
  new Promise<void>((res) => scene.time.delayedCall(ms, () => res()));

export function tweenP(scene: Phaser.Scene, cfg: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
  return new Promise((res) => scene.tweens.add({ ...cfg, onComplete: () => res() }));
}
