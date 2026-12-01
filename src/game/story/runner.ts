// Hikâye akışı: bir görevin adımlarını sırayla ilgili sahneye yönlendirir.
// Diyalog/seçim/ödül adımları Dialogue sahnesinde, savaş adımları Battle sahnesinde oynanır.
// Her adımda ilerleme kaydedilir: oyun kapansa bile kaldığın yerden devam edersin.
import type Phaser from 'phaser';
import { getQuest } from '../../core/data/story';
import { loadSave, writeSave } from '../save';

export function questStep(questId: string): number {
  return loadSave()?.story.progress[questId] ?? 0;
}

export function goToStep(scene: Phaser.Scene, questId: string, step: number): void {
  const save = loadSave();
  if (!save) {
    scene.scene.start('Title');
    return;
  }
  const q = getQuest(questId);
  if (step >= q.steps.length) {
    if (!save.story.done.includes(questId)) save.story.done.push(questId);
    delete save.story.progress[questId];
    writeSave(save);
    scene.scene.start('Story', { completed: questId });
    return;
  }
  save.story.progress[questId] = step;
  writeSave(save);
  const st = q.steps[step];
  if (st.type === 'battle') scene.scene.start('Battle', { mode: 'story', questId, step, enemyId: st.enemy, intro: st.intro });
  else scene.scene.start('Dialogue', { questId, step });
}

export function startQuest(scene: Phaser.Scene, questId: string): void {
  goToStep(scene, questId, questStep(questId));
}

export function heroText(s: string): string {
  return s.replaceAll('{hero}', loadSave()?.name ?? 'Kahraman');
}
