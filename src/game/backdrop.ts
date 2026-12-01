import Phaser from 'phaser';
import { H, PAD, W } from './theme';

export type Zone = 'swamp' | 'volcano' | 'tundra' | 'crypt' | 'forest' | 'abyss' | 'arena' | 'camp' | 'title' | 'village' | 'monastery';

interface ZoneStyle {
  skyTop: number;
  skyBottom: number;
  far: number;
  near: number;
  ground: number;
  groundTop: number;
  deco: 'trees' | 'deadtrees' | 'peaks' | 'tombs' | 'crystals' | 'stands' | 'tents' | 'houses' | 'temple' | 'none';
  stars?: boolean;
  glow?: number;
}

const Z: Record<Zone, ZoneStyle> = {
  swamp: { skyTop: 0x1b2e2a, skyBottom: 0x57704a, far: 0x2f4a3a, near: 0x24382a, ground: 0x26331f, groundTop: 0x3d5230, deco: 'deadtrees' },
  volcano: { skyTop: 0x1e0b10, skyBottom: 0x9a3618, far: 0x3a1a18, near: 0x2a1210, ground: 0x24140f, groundTop: 0x4a2618, deco: 'peaks', glow: 0xff5a1a },
  tundra: { skyTop: 0x1c2a4a, skyBottom: 0x9cc3dd, far: 0x8aa6c4, near: 0xc4d6e6, ground: 0xd6e2ec, groundTop: 0xf2f7fb, deco: 'peaks', stars: true },
  crypt: { skyTop: 0x0e0c16, skyBottom: 0x3a3350, far: 0x22202e, near: 0x1a1824, ground: 0x221f2b, groundTop: 0x36313f, deco: 'tombs', stars: true },
  forest: { skyTop: 0x0f2a1c, skyBottom: 0x5a9a5a, far: 0x1f4a2c, near: 0x163a22, ground: 0x1f3a1f, groundTop: 0x2f5a2a, deco: 'trees' },
  abyss: { skyTop: 0x07040e, skyBottom: 0x3c1752, far: 0x22123a, near: 0x170c26, ground: 0x160c22, groundTop: 0x2a1840, deco: 'crystals', stars: true, glow: 0xb04aff },
  arena: { skyTop: 0x2a1a10, skyBottom: 0xd08a4a, far: 0x5a3a24, near: 0x3a2618, ground: 0x7a5432, groundTop: 0x9a6c40, deco: 'stands' },
  camp: { skyTop: 0x0b0a1a, skyBottom: 0x2a2048, far: 0x1a1830, near: 0x121024, ground: 0x15121e, groundTop: 0x231d30, deco: 'tents', stars: true, glow: 0xff9a3d },
  village: { skyTop: 0x5a8ac8, skyBottom: 0xf0d8a8, far: 0x7a9a6a, near: 0x5a7a4a, ground: 0x6a5a3a, groundTop: 0x8a7a4a, deco: 'houses' },
  monastery: { skyTop: 0x2a1020, skyBottom: 0xe0784a, far: 0x5a2a2a, near: 0x3a1e1e, ground: 0x4a3a34, groundTop: 0x6a5448, deco: 'temple', glow: 0xff7a2a },
  title: { skyTop: 0x07050e, skyBottom: 0x3a1a2a, far: 0x1e1222, near: 0x140c18, ground: 0x100a14, groundTop: 0x1a1020, deco: 'peaks', stars: true, glow: 0xff7a2a },
};

/** Basit, seed'li sahte rastgele: her bölge her açılışta aynı görünür. */
function lcg(seed: number) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export const GROUND_Y = 500;

export function drawBackdrop(scene: Phaser.Scene, zone: Zone): void {
  const z = Z[zone];
  const r = lcg(zone.length * 977 + zone.charCodeAt(0));
  const g = scene.add.graphics().setDepth(-10);

  g.fillGradientStyle(z.skyTop, z.skyTop, z.skyBottom, z.skyBottom, 1);
  g.fillRect(-PAD, -PAD, W + PAD * 2, GROUND_Y + 20 + PAD);

  if (z.stars) {
    for (let i = 0; i < 90; i++) {
      g.fillStyle(0xffffff, 0.25 + r() * 0.6);
      g.fillCircle(-PAD + r() * (W + PAD * 2), -100 + r() * 400, r() * 1.8 + 0.4);
    }
  }
  if (z.glow) {
    for (let i = 5; i >= 1; i--) {
      g.fillStyle(z.glow, 0.05);
      g.fillEllipse(W / 2, GROUND_Y, W * (0.4 + i * 0.25), 200 + i * 60);
    }
  }

  // Uzak tepeler
  const ridge = (color: number, base: number, amp: number, step: number, sharp: boolean) => {
    g.fillStyle(color, 1);
    const p: Phaser.Types.Math.Vector2Like[] = [{ x: -PAD, y: GROUND_Y + 20 }];
    for (let x = -PAD; x <= W + PAD + step; x += step) p.push({ x, y: base - (sharp && (x / step) % 2 ? amp * (0.6 + r()) : amp * r() * 0.6) });
    p.push({ x: W + PAD, y: GROUND_Y + 20 });
    g.fillPoints(p, true);
  };
  ridge(z.far, GROUND_Y - 120, 140, 90, z.deco === 'peaks');
  ridge(z.near, GROUND_Y - 40, 80, 60, false);

  // Dekor
  for (let i = -3; i < 12; i++) {
    const x = 40 + i * 150 + r() * 60;
    if (x > 440 && x < 840 && z.deco !== 'stands' && z.deco !== 'tents') continue; // ortayı boş bırak
    const y = GROUND_Y + 10;
    switch (z.deco) {
      case 'trees': {
        g.fillStyle(0x2a1c10, 1);
        g.fillRect(x - 8, y - 120, 16, 120);
        g.fillStyle(0x1c4a26, 1);
        g.fillTriangle(x - 60, y - 70, x + 60, y - 70, x, y - 230);
        g.fillStyle(0x235a2e, 1);
        g.fillTriangle(x - 48, y - 130, x + 48, y - 130, x, y - 260);
        break;
      }
      case 'deadtrees': {
        g.lineStyle(10, 0x1a2418, 1);
        g.lineBetween(x, y, x + 6, y - 150);
        g.lineStyle(6, 0x1a2418, 1);
        g.lineBetween(x + 4, y - 90, x + 50, y - 140);
        g.lineBetween(x + 6, y - 120, x - 36, y - 170);
        break;
      }
      case 'tombs': {
        g.fillStyle(0x3e3a4a, 1);
        g.fillRoundedRect(x - 22, y - 60, 44, 60, { tl: 20, tr: 20, bl: 0, br: 0 });
        g.fillStyle(0x2a2633, 1);
        g.fillRect(x - 3, y - 48, 6, 26);
        g.fillRect(x - 11, y - 40, 22, 6);
        break;
      }
      case 'crystals': {
        g.fillStyle(0x7a3ad0, 0.8);
        g.fillTriangle(x - 20, y, x + 20, y, x, y - 90 - r() * 40);
        g.fillStyle(0xc58aff, 0.6);
        g.fillTriangle(x + 10, y, x + 34, y, x + 22, y - 50);
        break;
      }
      case 'peaks': {
        if (zone === 'volcano') {
          g.fillStyle(0xff5a1a, 0.7);
          g.fillCircle(x, y - 4, 6 + r() * 6);
        } else if (zone === 'tundra') {
          g.fillStyle(0xffffff, 0.9);
          g.fillTriangle(x - 30, y, x + 30, y, x, y - 40);
        }
        break;
      }
      default:
        break;
    }
  }
  if (z.deco === 'stands') {
    for (let row = 0; row < 3; row++) {
      g.fillStyle([0x4a2e1a, 0x5a3820, 0x6a4428][row], 1);
      g.fillRect(-PAD, GROUND_Y - 200 + row * 50, W + PAD * 2, 50);
      for (let i = -16; i < 56; i++) {
        g.fillStyle([0xd8473f, 0x3f7fd8, 0xe0b040, 0x6fbf5a][(i + row) % 4], 0.8);
        g.fillCircle(i * 33 + 16 + row * 8, GROUND_Y - 186 + row * 50, 9);
      }
    }
    for (let i = -2; i < 8; i++) {
      const x = 100 + i * 216;
      g.fillStyle(0x3a2618, 1);
      g.fillRect(x - 5, GROUND_Y - 300, 10, 140);
      g.fillStyle([0xd8473f, 0xe0b040][i % 2], 1);
      g.fillTriangle(x + 5, GROUND_Y - 300, x + 60, GROUND_Y - 280, x + 5, GROUND_Y - 260);
    }
  }
  if (z.deco === 'houses') {
    // güneş ve bulutlar
    g.fillStyle(0xfff0b0, 0.9);
    g.fillCircle(980, 110, 46);
    for (const [cx, cy] of [[200, 90], [560, 60], [1200, 140], [-200, 120]] as const) {
      g.fillStyle(0xffffff, 0.75);
      g.fillEllipse(cx, cy, 160, 40);
      g.fillEllipse(cx + 40, cy - 16, 100, 40);
    }
    const house = (x: number, w: number, h: number, wall: number, roof: number) => {
      const y = GROUND_Y + 10;
      g.fillStyle(wall, 1);
      g.fillRect(x - w / 2, y - h, w, h);
      g.fillStyle(roof, 1);
      g.fillTriangle(x - w / 2 - 16, y - h, x + w / 2 + 16, y - h, x, y - h - w * 0.55);
      g.fillStyle(0x3a2a1a, 1);
      g.fillRect(x - 14, y - 44, 28, 44);
      g.fillStyle(0xffe39a, 0.9);
      g.fillRect(x - w / 2 + 14, y - h + 18, 22, 20);
      g.fillRect(x + w / 2 - 36, y - h + 18, 22, 20);
      g.fillStyle(0x8a8a8a, 1);
      g.fillRect(x + w / 4, y - h - w * 0.45, 16, 40);
    };
    house(-260, 180, 120, 0xb08a5a, 0x7a3a2a);
    house(60, 200, 130, 0xc8a070, 0x8a4a2a);
    house(330, 150, 100, 0xa07a50, 0x5a3a5a);
    house(1000, 210, 140, 0xc8a070, 0x7a3a2a);
    house(1290, 160, 110, 0xb08a5a, 0x4a5a7a);
    house(1520, 190, 120, 0xa07a50, 0x7a3a2a);
  }
  if (z.deco === 'temple') {
    const y = GROUND_Y + 10;
    // kayaya oyulmuş manastır cephesi (sol ve sağ)
    for (const [x, w] of [[-140, 420], [1180, 380]] as const) {
      g.fillStyle(0x5a4038, 1);
      g.fillRect(x - w / 2, y - 260, w, 260);
      g.fillStyle(0x3a2824, 1);
      for (let i = 0; i < 4; i++) g.fillRect(x - w / 2 + 30 + i * (w - 60) / 3 - 14, y - 220, 28, 220);
      g.fillStyle(0x7a2a1a, 1);
      g.fillTriangle(x - w / 2 - 30, y - 260, x + w / 2 + 30, y - 260, x, y - 360);
      g.fillStyle(0x2a1a14, 1);
      g.fillRoundedRect(x - 40, y - 140, 80, 140, { tl: 40, tr: 40, bl: 0, br: 0 });
    }
    // mangallar
    for (const x of [300, 980]) {
      g.fillStyle(0x3a3030, 1);
      g.fillRect(x - 8, y - 90, 16, 90);
      g.fillRect(x - 26, y - 100, 52, 14);
      for (let i = 3; i >= 1; i--) {
        g.fillStyle(i === 1 ? 0xffe39a : 0xff7a2a, 0.35 * (4 - i));
        g.fillCircle(x, y - 116, 10 + i * 8);
      }
    }
  }
  if (z.deco === 'tents') {
    for (const [x, c] of [[160, 0x7a3a2a], [1110, 0x2a4a6a]] as const) {
      g.fillStyle(c, 1);
      g.fillTriangle(x - 110, GROUND_Y + 10, x + 110, GROUND_Y + 10, x, GROUND_Y - 150);
      g.fillStyle(0x0b0a10, 1);
      g.fillTriangle(x - 30, GROUND_Y + 10, x + 30, GROUND_Y + 10, x, GROUND_Y - 70);
    }
  }

  // Zemin
  g.fillStyle(z.ground, 1);
  g.fillRect(-PAD, GROUND_Y, W + PAD * 2, H - GROUND_Y + PAD);
  g.fillStyle(z.groundTop, 1);
  g.fillRect(-PAD, GROUND_Y, W + PAD * 2, 14);
  for (let i = 0; i < 40; i++) {
    g.fillStyle(z.groundTop, 0.5);
    g.fillEllipse(-PAD + r() * (W + PAD * 2), GROUND_Y + 30 + r() * (H - GROUND_Y - 40), 30 + r() * 60, 6 + r() * 6);
  }
}
