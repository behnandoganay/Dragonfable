// Prosedürel çizimler: tüm karakterler kodla çizilip texture'a dönüştürülür.
// Hepsi SAĞA bakacak şekilde çizilir; düşmanlar sahnede flipX ile çevrilir.
import Phaser from 'phaser';

type G = Phaser.GameObjects.Graphics;
type P = { x: number; y: number }[];

const OUT = 0x1a1220;
export const SPR_W = 240;
export const SPR_H = 280;

const pts = (...xy: number[]): P => {
  const r: P = [];
  for (let i = 0; i < xy.length; i += 2) r.push({ x: xy[i], y: xy[i + 1] });
  return r;
};

function poly(g: G, p: P, fill: number, line = 4, alpha = 1) {
  g.fillStyle(fill, alpha);
  g.fillPoints(p, true);
  if (line) {
    g.lineStyle(line, OUT, 1);
    g.strokePoints(p, true, true);
  }
}
function rr(g: G, x: number, y: number, w: number, h: number, r: number, fill: number, line = 4) {
  g.fillStyle(fill, 1);
  g.fillRoundedRect(x, y, w, h, r);
  if (line) {
    g.lineStyle(line, OUT, 1);
    g.strokeRoundedRect(x, y, w, h, r);
  }
}
function circ(g: G, x: number, y: number, r: number, fill: number, line = 4, alpha = 1) {
  g.fillStyle(fill, alpha);
  g.fillCircle(x, y, r);
  if (line) {
    g.lineStyle(line, OUT, 1);
    g.strokeCircle(x, y, r);
  }
}
function ell(g: G, x: number, y: number, w: number, h: number, fill: number, line = 4, alpha = 1) {
  g.fillStyle(fill, alpha);
  g.fillEllipse(x, y, w, h);
  if (line) {
    g.lineStyle(line, OUT, 1);
    g.strokeEllipse(x, y, w, h);
  }
}
function glow(g: G, x: number, y: number, r: number, color: number) {
  for (let i = 3; i >= 1; i--) {
    g.fillStyle(color, 0.12 * (4 - i));
    g.fillCircle(x, y, r * (1 + i * 0.45));
  }
  g.fillStyle(color, 1);
  g.fillCircle(x, y, r);
}

// ───────────────────────── İnsansılar ─────────────────────────

interface HumanPalette {
  skin: number;
  armor: number;
  armorDark: number;
  pants: number;
  boots: number;
  accent: number;
  cape: number;
  metal: number;
}

const PAL: Record<string, HumanPalette> = {
  warrior: { skin: 0xf0c39a, armor: 0x8d9bab, armorDark: 0x56606e, pants: 0x4a3626, boots: 0x2e2118, accent: 0xd8b04a, cape: 0xa3282e, metal: 0xdfe6ee },
  mage: { skin: 0xf0c39a, armor: 0x4b3a9a, armorDark: 0x2e2366, pants: 0x2e2366, boots: 0x2a1d14, accent: 0x7fe0ff, cape: 0x2e2366, metal: 0xd8b04a },
  rogue: { skin: 0xe0b08a, armor: 0x35513a, armorDark: 0x203325, pants: 0x2b2b30, boots: 0x1d1d22, accent: 0xb6ff8a, cape: 0x203325, metal: 0xcfd6dd },
  skeleton: { skin: 0xe8e2cc, armor: 0x3e3a4a, armorDark: 0x26232e, pants: 0x26232e, boots: 0x1a1820, accent: 0xff4040, cape: 0x4a1d24, metal: 0x9a8f7a },
};

// Rakip (arena) paletleri: aynı sınıf, farklı renkler
const RIVAL: Record<string, Partial<HumanPalette>> = {
  warrior: { armor: 0x5a4a3a, armorDark: 0x3a2e24, cape: 0x2a2a2a, accent: 0xb04040 },
  mage: { armor: 0x8a2a2a, armorDark: 0x5a1a1a, pants: 0x5a1a1a, cape: 0x5a1a1a, accent: 0xff9a3d },
  rogue: { armor: 0x3a3a52, armorDark: 0x24243a, cape: 0x24243a, accent: 0xff6ad5 },
};

function legsAndBody(g: G, p: HumanPalette, robe = false) {
  if (!robe) {
    rr(g, 94, 172, 26, 72, 9, p.pants);
    rr(g, 88, 234, 38, 18, 7, p.boots);
    rr(g, 122, 172, 26, 72, 9, p.pants);
    rr(g, 120, 234, 40, 18, 7, p.boots);
  } else {
    rr(g, 100, 236, 32, 16, 6, p.boots);
    rr(g, 128, 236, 34, 16, 6, p.boots);
    poly(g, pts(92, 108, 150, 108, 168, 246, 76, 246), p.armor);
    g.lineStyle(3, p.accent, 0.8);
    g.lineBetween(122, 112, 124, 244);
    poly(g, pts(76, 238, 168, 238, 168, 246, 76, 246), p.armorDark, 0);
  }
}

function warrior(g: G, p: HumanPalette) {
  poly(g, pts(96, 104, 138, 104, 152, 236, 72, 240), p.cape); // pelerin
  rr(g, 76, 112, 24, 58, 10, p.armorDark); // arka kol
  legsAndBody(g, p);
  rr(g, 84, 100, 74, 82, 18, p.armor); // gövde zırhı
  rr(g, 84, 160, 74, 12, 4, p.armorDark, 3);
  rr(g, 114, 158, 14, 16, 3, p.accent, 3);
  g.lineStyle(3, p.armorDark, 0.8);
  g.lineBetween(121, 106, 121, 156);
  circ(g, 118, 70, 28, p.skin); // kafa
  // miğfer
  g.fillStyle(p.armor, 1);
  g.beginPath();
  g.slice(118, 68, 32, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(360), false);
  g.fillPath();
  g.lineStyle(4, OUT, 1);
  g.beginPath();
  g.arc(118, 68, 32, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(360), false);
  g.strokePath();
  rr(g, 84, 62, 68, 10, 4, p.armorDark, 3);
  rr(g, 128, 74, 22, 6, 2, OUT, 0); // vizör yarığı
  poly(g, pts(110, 38, 124, 38, 104, 6, 96, 14), p.cape, 3); // tüy
  // kalkan (önde, sol el)
  circ(g, 92, 138, 34, p.armorDark);
  circ(g, 92, 138, 24, p.cape, 3);
  circ(g, 92, 138, 9, p.accent, 3);
  // kılıç kolu
  rr(g, 138, 116, 46, 20, 10, p.armor);
  circ(g, 186, 126, 11, p.skin);
  rr(g, 180, 100, 10, 52, 4, p.accent, 3); // kabza siperi
  poly(g, pts(190, 120, 232, 112, 238, 120, 232, 128, 190, 132), p.metal, 3);
}

function mage(g: G, p: HumanPalette) {
  rr(g, 78, 114, 22, 56, 10, p.armorDark);
  legsAndBody(g, p, true);
  rr(g, 96, 152, 52, 10, 4, p.accent, 3); // kuşak
  circ(g, 120, 74, 26, p.skin);
  // sakal
  poly(g, pts(116, 82, 146, 80, 138, 116, 124, 104), 0xd9d4cc, 3);
  circ(g, 134, 70, 4, OUT, 0);
  // şapka
  ell(g, 118, 52, 92, 20, p.armor);
  poly(g, pts(86, 50, 150, 50, 128, 2, 112, 10), p.armor);
  rr(g, 90, 40, 56, 10, 4, p.accent, 3);
  // asa
  rr(g, 170, 40, 10, 214, 4, 0x6a4a2a, 3);
  glow(g, 175, 32, 14, p.accent);
  g.lineStyle(3, OUT, 1);
  g.strokeCircle(175, 32, 14);
  rr(g, 138, 118, 42, 20, 10, p.armor); // kol
  circ(g, 175, 128, 11, p.skin);
}

function rogue(g: G, p: HumanPalette) {
  poly(g, pts(100, 100, 134, 100, 150, 220, 82, 226), p.cape);
  rr(g, 78, 112, 22, 56, 10, p.armorDark);
  circ(g, 84, 172, 10, p.skin);
  poly(g, pts(78, 168, 92, 170, 64, 214, 58, 208), p.metal, 3); // arka hançer
  legsAndBody(g, p);
  rr(g, 88, 102, 66, 78, 16, p.armor);
  g.lineStyle(4, p.armorDark, 1);
  g.lineBetween(92, 108, 150, 170); // kayış
  rr(g, 88, 160, 66, 10, 4, p.armorDark, 3);
  // başlık
  circ(g, 118, 70, 32, p.armor);
  ell(g, 130, 76, 34, 38, p.skin, 3);
  rr(g, 112, 64, 38, 10, 4, OUT, 0); // maske bandı
  circ(g, 138, 69, 3, p.accent, 0);
  poly(g, pts(90, 60, 70, 96, 88, 90), p.armor, 3); // başlık ucu
  rr(g, 108, 90, 40, 14, 6, p.armorDark, 3); // eşarp
  // ön hançer
  rr(g, 138, 120, 40, 18, 9, p.armor);
  circ(g, 180, 128, 10, p.skin);
  poly(g, pts(186, 122, 228, 108, 232, 114, 190, 134), p.metal, 3);
}

function skeleton(g: G, p: HumanPalette) {
  poly(g, pts(96, 104, 138, 104, 156, 230, 70, 236), p.cape);
  rr(g, 78, 112, 18, 58, 8, p.skin);
  rr(g, 98, 172, 18, 70, 8, p.skin);
  rr(g, 126, 172, 18, 70, 8, p.skin);
  rr(g, 88, 234, 36, 16, 6, p.boots);
  rr(g, 120, 234, 38, 16, 6, p.boots);
  rr(g, 86, 100, 72, 82, 16, p.armor);
  g.lineStyle(4, p.skin, 0.9);
  for (let i = 0; i < 4; i++) g.lineBetween(96, 114 + i * 15, 148, 114 + i * 15); // kaburgalar
  rr(g, 86, 160, 72, 12, 4, p.armorDark, 3);
  // kafatası + boynuzlu miğfer
  circ(g, 120, 70, 28, p.skin);
  rr(g, 116, 86, 30, 16, 4, p.skin);
  circ(g, 132, 68, 8, OUT, 0);
  glow(g, 132, 68, 3, p.accent);
  g.lineStyle(3, OUT, 1);
  for (let i = 0; i < 4; i++) g.lineBetween(120 + i * 7, 92, 120 + i * 7, 100);
  g.fillStyle(p.armor, 1);
  g.beginPath();
  g.slice(120, 64, 31, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(360), false);
  g.fillPath();
  poly(g, pts(92, 56, 76, 20, 100, 46), p.metal, 3);
  poly(g, pts(148, 56, 160, 18, 140, 46), p.metal, 3);
  // paslı kılıç
  rr(g, 138, 116, 44, 16, 8, p.skin);
  rr(g, 178, 100, 10, 46, 4, p.metal, 3);
  poly(g, pts(188, 116, 236, 102, 238, 112, 188, 130), 0x8a8170, 3);
  g.fillStyle(0x6a4a2a, 1);
  g.fillCircle(210, 114, 3);
  g.fillCircle(222, 109, 2);
}

// ───────────────────────── Yaratıklar ─────────────────────────

function ooze(g: G) {
  const c = 0x5fb84a;
  ell(g, 120, 226, 200, 86, 0x3f8a34);
  ell(g, 120, 196, 160, 130, c);
  ell(g, 92, 168, 34, 20, 0xffffff, 0, 0.35);
  ell(g, 150, 230, 20, 14, 0xb6f08a, 0, 0.5);
  circ(g, 70, 210, 7, 0xb6f08a, 0, 0.5);
  circ(g, 108, 192, 15, 0xffffff, 3);
  circ(g, 148, 192, 15, 0xffffff, 3);
  circ(g, 113, 194, 7, OUT, 0);
  circ(g, 153, 194, 7, OUT, 0);
  g.lineStyle(4, OUT, 1);
  g.beginPath();
  g.arc(130, 216, 16, Phaser.Math.DegToRad(20), Phaser.Math.DegToRad(160), false);
  g.strokePath();
  for (const [x, r] of [[54, 8], [186, 10], [124, 7]] as const) circ(g, x, 262, r, 0x3f8a34, 3);
}

function imp(g: G, red = 0xd0452e, belly = 0xf08a5a, wing = 0x7a2a3a, eye = 0xffe35d, flame = 0xff8a3d) {
  poly(g, pts(110, 150, 40, 90, 60, 140, 30, 150, 80, 180), wing); // kanat
  poly(g, pts(96, 200, 60, 230, 40, 214, 30, 236, 70, 246, 104, 216), red, 4); // kuyruk
  rr(g, 100, 214, 18, 34, 8, red);
  rr(g, 130, 214, 18, 34, 8, red);
  ell(g, 122, 192, 76, 84, red);
  ell(g, 126, 202, 40, 44, belly, 0);
  circ(g, 128, 136, 32, red);
  poly(g, pts(104, 116, 92, 82, 116, 108), 0x3a1a1a, 3);
  poly(g, pts(140, 110, 158, 80, 150, 116), 0x3a1a1a, 3);
  glow(g, 142, 132, 6, eye);
  glow(g, 122, 132, 5, eye);
  g.lineStyle(4, OUT, 1);
  g.lineBetween(126, 152, 148, 148);
  rr(g, 140, 168, 34, 14, 7, red);
  glow(g, 182, 162, 14, flame);
  glow(g, 184, 158, 7, eye);
}

function wolf(g: G) {
  const fur = 0xcfe3f0;
  const dark = 0x8fb3cc;
  poly(g, pts(50, 172, 10, 140, 18, 168, 46, 192), fur); // kuyruk
  rr(g, 54, 200, 20, 52, 8, dark);
  rr(g, 150, 200, 20, 52, 8, dark);
  ell(g, 112, 186, 160, 74, fur);
  for (let i = 0; i < 5; i++) poly(g, pts(60 + i * 20, 158, 70 + i * 20, 138, 80 + i * 20, 158), 0xffffff, 3);
  rr(g, 74, 206, 20, 50, 8, fur);
  rr(g, 132, 206, 20, 50, 8, fur);
  poly(g, pts(150, 170, 176, 120, 200, 150, 186, 190), fur); // boyun
  ell(g, 188, 134, 66, 52, fur);
  poly(g, pts(204, 124, 236, 138, 232, 152, 204, 154), fur); // burun
  circ(g, 234, 142, 5, OUT, 0);
  poly(g, pts(168, 116, 170, 82, 186, 110), fur, 3);
  poly(g, pts(184, 110, 192, 80, 200, 112), fur, 3);
  glow(g, 198, 128, 5, 0x5fd8ff);
  g.lineStyle(3, OUT, 1);
  g.lineBetween(212, 154, 230, 152);
}

function treant(g: G) {
  const bark = 0x6b4a2e;
  poly(g, pts(70, 258, 96, 230, 96, 258), bark, 3);
  poly(g, pts(170, 258, 146, 230, 146, 258), bark, 3);
  rr(g, 86, 96, 72, 166, 20, bark);
  g.lineStyle(3, 0x3e2a18, 1);
  for (let i = 0; i < 5; i++) g.lineBetween(96 + i * 12, 110 + (i % 2) * 20, 98 + i * 12, 250);
  poly(g, pts(150, 150, 210, 120, 220, 130, 160, 172), bark); // ön kol
  poly(g, pts(92, 150, 34, 128, 28, 140, 90, 172), bark); // arka kol
  for (const [x, y, r] of [[120, 70, 52], [70, 86, 36], [170, 84, 38], [96, 40, 30], [150, 40, 30], [214, 118, 18], [30, 128, 16]] as const)
    circ(g, x, y, r, 0x3f8a3a);
  for (const [x, y, r] of [[110, 56, 16], [160, 74, 12], [76, 80, 12]] as const) circ(g, x, y, r, 0x6fbf5a, 0);
  ell(g, 112, 148, 22, 14, OUT, 0);
  ell(g, 144, 148, 22, 14, OUT, 0);
  glow(g, 114, 148, 5, 0xffe35d);
  glow(g, 146, 148, 5, 0xffe35d);
  ell(g, 130, 184, 34, 14, 0x2a1a10, 0);
}

function dragon(g: G, body: number, belly: number, wing: number, eye: number) {
  poly(g, pts(96, 150, 30, 40, 54, 96, 6, 92, 44, 150, 20, 168, 100, 186), wing); // arka kanat
  poly(g, pts(60, 206, 6, 176, 16, 196, 2, 214, 50, 226), body); // kuyruk
  rr(g, 74, 210, 22, 44, 9, body);
  rr(g, 140, 210, 22, 44, 9, body);
  ell(g, 112, 194, 132, 82, body);
  ell(g, 122, 206, 80, 44, belly, 0);
  poly(g, pts(140, 176, 168, 112, 192, 120, 170, 196), body); // boyun
  ell(g, 194, 110, 62, 44, body);
  poly(g, pts(206, 100, 238, 112, 234, 128, 206, 128), body);
  poly(g, pts(176, 94, 164, 58, 186, 88), belly, 3);
  poly(g, pts(192, 92, 192, 54, 204, 90), belly, 3);
  glow(g, 204, 104, 5, eye);
  for (let i = 0; i < 4; i++) poly(g, pts(84 + i * 18, 156, 92 + i * 18, 140, 100 + i * 18, 156), belly, 3);
  poly(g, pts(118, 160, 150, 70, 166, 110, 196, 98, 170, 170), wing); // ön kanat
  g.lineStyle(3, OUT, 0.6);
  g.lineBetween(150, 70, 140, 160);
  g.lineBetween(166, 110, 156, 164);
  rr(g, 98, 218, 22, 40, 9, body);
  rr(g, 158, 218, 22, 40, 9, body);
}


// ───────────────────────── Hikâye karakterleri ─────────────────────────

function rat(g: G) {
  const fur = 0x7a6a5e;
  const dark = 0x4e4239;
  g.lineStyle(7, 0xc89a8a, 1);
  g.beginPath();
  g.moveTo(70, 236);
  g.lineTo(40, 228);
  g.lineTo(18, 200);
  g.lineTo(26, 176);
  g.strokePath(); // kuyruk
  rr(g, 92, 226, 22, 26, 8, dark);
  ell(g, 112, 214, 110, 70, fur);
  ell(g, 120, 226, 60, 34, 0xa8968a, 0);
  rr(g, 140, 228, 22, 24, 8, fur);
  ell(g, 172, 188, 70, 58, fur);
  poly(g, pts(196, 180, 226, 196, 200, 206), fur, 3); // burun
  circ(g, 226, 196, 6, 0xd87a8a, 3);
  ell(g, 152, 154, 36, 44, fur);
  ell(g, 152, 156, 20, 28, 0xd8a0a0, 0);
  ell(g, 178, 150, 32, 40, fur);
  ell(g, 178, 152, 18, 24, 0xd8a0a0, 0);
  glow(g, 190, 182, 5, 0x9a4aff); // gölge dokunmuş göz
  rr(g, 206, 204, 8, 12, 2, 0xfff6e0, 2); // dişler
  g.lineStyle(2, OUT, 0.8);
  g.lineBetween(214, 196, 236, 188);
  g.lineBetween(214, 200, 238, 202);
}

function toad(g: G) {
  const skin = 0x6a8a3a;
  const belly = 0xc8c070;
  ell(g, 70, 236, 60, 26, skin); // arka ayak
  ell(g, 120, 196, 190, 130, skin);
  ell(g, 132, 214, 120, 80, belly, 0);
  for (const [x, y, r] of [[70, 170, 8], [96, 150, 6], [160, 160, 7], [60, 204, 6]] as const) circ(g, x, y, r, 0x4e6a2a, 0);
  ell(g, 176, 238, 60, 24, skin); // ön ayak
  // gözler
  circ(g, 112, 128, 24, skin);
  circ(g, 168, 126, 24, skin);
  circ(g, 116, 126, 13, 0xfff6c8, 3);
  circ(g, 172, 124, 13, 0xfff6c8, 3);
  glow(g, 120, 126, 5, 0x9a4aff);
  glow(g, 176, 124, 5, 0x9a4aff);
  // ağız
  g.lineStyle(5, OUT, 1);
  g.beginPath();
  g.arc(150, 150, 54, Phaser.Math.DegToRad(20), Phaser.Math.DegToRad(120), false);
  g.strokePath();
  // taç
  poly(g, pts(118, 104, 124, 70, 138, 92, 146, 62, 156, 92, 170, 70, 172, 104), 0xf3c25b, 4);
  circ(g, 146, 92, 5, 0xd8473f, 2);
  // pelerin parçası
  poly(g, pts(40, 170, 70, 150, 64, 240, 30, 236), 0x7a2a5a, 4);
}

function elder(g: G) {
  const robe = 0x7a5a3a;
  const dark = 0x4e3a24;
  rr(g, 100, 236, 32, 16, 6, 0x2a1d14);
  rr(g, 128, 236, 34, 16, 6, 0x2a1d14);
  poly(g, pts(92, 108, 150, 108, 168, 246, 76, 246), robe);
  rr(g, 96, 150, 52, 10, 4, 0xd8b04a, 3);
  circ(g, 120, 74, 26, 0xf0c39a);
  ell(g, 98, 70, 16, 30, 0xeeeeee, 3); // yan saç
  poly(g, pts(110, 84, 148, 82, 138, 140, 122, 120), 0xeeeeee, 3); // uzun sakal
  ell(g, 132, 62, 30, 8, 0xeeeeee, 0); // kaş
  circ(g, 134, 72, 4, OUT, 0);
  // fes benzeri başlık
  rr(g, 100, 34, 40, 26, 6, 0xa3282e, 3);
  rr(g, 170, 50, 10, 204, 4, 0x6a4a2a, 3);
  circ(g, 175, 46, 12, dark, 3);
  rr(g, 138, 118, 42, 20, 10, robe);
  circ(g, 175, 128, 11, 0xf0c39a);
}

function smith(g: G) {
  const skin = 0xd8a07a;
  rr(g, 88, 176, 30, 68, 9, 0x3a2a1e);
  rr(g, 124, 176, 30, 68, 9, 0x3a2a1e);
  rr(g, 82, 234, 40, 18, 7, 0x1d1510);
  rr(g, 122, 234, 42, 18, 7, 0x1d1510);
  rr(g, 62, 106, 30, 66, 14, skin); // arka kol
  rr(g, 74, 96, 96, 92, 24, 0x8a3a2a); // gömlek
  poly(g, pts(92, 120, 152, 120, 160, 214, 84, 214), 0x5a3a24); // deri önlük
  rr(g, 112, 140, 20, 14, 3, 0x8a6a4a, 2);
  circ(g, 122, 66, 30, skin); // kel kafa
  ell(g, 112, 54, 18, 8, 0xffffff, 0, 0.3);
  poly(g, pts(104, 76, 150, 76, 144, 118, 122, 128, 104, 108), 0x2a1a10, 3); // gür sakal
  rr(g, 120, 60, 24, 6, 3, 0x2a1a10, 0); // kaş
  circ(g, 138, 68, 4, OUT, 0);
  ell(g, 134, 82, 18, 8, 0xc07050, 0); // burun
  // çekiç kolu
  rr(g, 150, 112, 44, 24, 12, skin);
  rr(g, 186, 64, 10, 92, 4, 0x6a4a2a, 3);
  rr(g, 170, 46, 44, 28, 6, 0x6a6e76, 4);
}


function salamander(g: G) {
  const body = 0xc2401e;
  const dark = 0x6a1e10;
  poly(g, pts(70, 214, 30, 200, 4, 222, 30, 236, 76, 236), body); // kuyruk
  rr(g, 70, 224, 22, 30, 9, dark);
  rr(g, 150, 224, 22, 30, 9, dark);
  ell(g, 118, 210, 140, 56, body);
  ell(g, 190, 194, 74, 44, body);
  poly(g, pts(214, 184, 238, 196, 214, 208), body, 3);
  // lav çatlakları
  g.lineStyle(4, 0xffd24a, 1);
  g.lineBetween(70, 206, 96, 196);
  g.lineBetween(96, 196, 120, 212);
  g.lineBetween(130, 196, 160, 206);
  g.lineBetween(176, 186, 196, 196);
  for (let i = 0; i < 5; i++) poly(g, pts(76 + i * 24, 186, 86 + i * 24, 168, 96 + i * 24, 186), 0xffa03a, 3);
  rr(g, 92, 228, 22, 28, 9, body);
  rr(g, 170, 228, 22, 28, 9, body);
  glow(g, 202, 186, 6, 0xffe35d);
  g.lineStyle(3, OUT, 1);
  g.lineBetween(206, 204, 232, 200);
}

function ashGiant(g: G) {
  const rock = 0x4a4040;
  const dark = 0x2e2828;
  const lava = 0xff7a2a;
  rr(g, 70, 190, 44, 64, 10, dark); // bacaklar
  rr(g, 132, 190, 44, 64, 10, dark);
  rr(g, 22, 96, 50, 110, 16, rock); // arka kol
  poly(g, pts(64, 70, 184, 64, 196, 200, 54, 204), rock); // gövde
  g.lineStyle(5, lava, 1); // lav damarları
  g.lineBetween(92, 90, 110, 140);
  g.lineBetween(110, 140, 98, 190);
  g.lineBetween(150, 84, 140, 130);
  g.lineBetween(140, 130, 162, 176);
  glow(g, 124, 124, 16, 0xff5a1a); // göğüsteki kor (kararmış)
  circ(g, 124, 124, 9, 0x2a1030, 0);
  rr(g, 96, 22, 60, 56, 14, rock); // kafa
  glow(g, 116, 48, 5, 0xffb347);
  glow(g, 140, 48, 5, 0xffb347);
  rr(g, 112, 62, 34, 6, 2, lava, 0);
  rr(g, 176, 96, 52, 104, 16, rock); // ön kol
  rr(g, 170, 186, 64, 52, 14, dark); // yumruk
  g.lineStyle(4, lava, 1);
  g.lineBetween(186, 200, 218, 222);
  for (const [x, y] of [[80, 76], [176, 70], [104, 18]] as const) circ(g, x, y, 7, 0x6a5a58, 3);
}

function tulin(g: G) {
  const robe = 0xb8461e;
  const dark = 0x6a2410;
  rr(g, 100, 236, 32, 16, 6, 0x2a1d14);
  rr(g, 128, 236, 34, 16, 6, 0x2a1d14);
  rr(g, 78, 114, 22, 56, 10, dark);
  poly(g, pts(92, 108, 150, 108, 166, 246, 78, 246), robe);
  poly(g, pts(110, 108, 134, 108, 140, 246, 104, 246), 0xe8c070, 3); // önlük şeridi
  rr(g, 94, 150, 56, 10, 4, 0x3a1a10, 3);
  // saç ve uzun örgü
  circ(g, 118, 70, 30, 0x2a1a12);
  poly(g, pts(92, 80, 100, 80, 96, 170, 86, 172), 0x2a1a12, 3);
  circ(g, 91, 176, 6, 0xffb347, 2);
  ell(g, 128, 76, 34, 40, 0xe0a882, 3); // yüz
  circ(g, 138, 72, 4, OUT, 0);
  rr(g, 128, 60, 18, 4, 2, 0x2a1a12, 0);
  rr(g, 100, 42, 40, 10, 4, 0xffb347, 3); // alın bandı
  // meşaleli asa
  rr(g, 172, 60, 10, 194, 4, 0x5a3a24, 3);
  glow(g, 177, 50, 14, 0xff7a2a);
  glow(g, 177, 46, 7, 0xffe39a);
  rr(g, 138, 118, 42, 20, 10, robe);
  circ(g, 177, 128, 11, 0xe0a882);
}

function karanis(g: G) {
  const cloak = 0x1e1430;
  const edge = 0x3a2a5a;
  // dağılan gölge etek
  for (let i = 0; i < 6; i++) {
    g.fillStyle(0x7a3ad0, 0.12);
    g.fillEllipse(120 + (i - 3) * 18, 250, 60, 22);
  }
  poly(g, pts(84, 96, 156, 96, 186, 250, 160, 232, 140, 256, 118, 230, 96, 256, 78, 232, 54, 250), cloak);
  poly(g, pts(96, 110, 144, 110, 150, 200, 90, 200), edge, 0);
  // kukuleta
  poly(g, pts(80, 110, 120, 20, 162, 110, 146, 120, 96, 120), cloak);
  ell(g, 124, 82, 46, 56, 0x0a0612, 0);
  // maske
  ell(g, 126, 82, 34, 44, 0xe8e4f0, 3);
  glow(g, 118, 76, 4, 0xc58aff);
  glow(g, 136, 76, 4, 0xc58aff);
  g.lineStyle(2, 0x6a5a8a, 1);
  g.lineBetween(118, 98, 134, 98);
  // uzun parmaklı el, mor alev
  rr(g, 150, 130, 34, 14, 7, cloak);
  glow(g, 192, 136, 10, 0x9a4aff);
}

// ───────────────────────── Kayıt ─────────────────────────

const PAINTERS: Record<string, (g: G) => void> = {
  warrior: (g) => warrior(g, PAL.warrior),
  mage: (g) => mage(g, PAL.mage),
  rogue: (g) => rogue(g, PAL.rogue),
  warrior_rival: (g) => warrior(g, { ...PAL.warrior, ...RIVAL.warrior }),
  mage_rival: (g) => mage(g, { ...PAL.mage, ...RIVAL.mage }),
  rogue_rival: (g) => rogue(g, { ...PAL.rogue, ...RIVAL.rogue }),
  skeleton: (g) => skeleton(g, PAL.skeleton),
  ooze,
  imp: (g) => imp(g),
  wolf,
  treant,
  rat,
  toad,
  salamander,
  ash_giant: ashGiant,
  tulin,
  karanis,
  shadow_imp: (g) => imp(g, 0x4a2a6a, 0x7a5aa0, 0x241838, 0xc58aff, 0x9a4aff),
  elder,
  smith,
  wyrmling: (g) => dragon(g, 0x3b2a55, 0x6a4a8a, 0x241838, 0xff5df0),
  emberwing: (g) => dragon(g, 0xc2502a, 0xf3c25b, 0x7a2a1a, 0xfff6a0),
};

export function generateTextures(scene: Phaser.Scene) {
  for (const [key, paint] of Object.entries(PAINTERS)) {
    if (scene.textures.exists(key)) continue;
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    paint(g);
    g.generateTexture(key, SPR_W, SPR_H);
    g.destroy();
  }
  // Parçacık
  const s = scene.make.graphics({ x: 0, y: 0 }, false);
  s.fillStyle(0xffffff, 1);
  s.fillCircle(8, 8, 8);
  s.generateTexture('spark', 16, 16);
  s.destroy();
}
