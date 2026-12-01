import Phaser from 'phaser';
import { BattleScene } from './game/scenes/BattleScene';
import { ClassSelectScene } from './game/scenes/ClassSelectScene';
import { HubScene } from './game/scenes/HubScene';
import { TitleScene } from './game/scenes/TitleScene';
import { DialogueScene } from './game/scenes/DialogueScene';
import { HuntScene } from './game/scenes/HuntScene';
import { StoryScene } from './game/scenes/StoryScene';
import { C, H, W } from './game/theme';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: C.bg,
  scale: {
    mode: Phaser.Scale.EXPAND,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: W,
    height: H,
  },
  input: { activePointers: 2 },
  render: { antialias: true },
  scene: [TitleScene, ClassSelectScene, HubScene, StoryScene, DialogueScene, HuntScene, BattleScene],
});

// Hata ayıklama için konsoldan erişim
(window as unknown as { game: Phaser.Game }).game = game;
