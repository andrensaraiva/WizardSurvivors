import Phaser from 'phaser';
import { BALANCE } from './data/balance';
import { ArenaScene } from './game/scenes/ArenaScene';
import { SaveStore } from './save/SaveStore';
import { AcademyUI } from './ui/AcademyUI';
import './styles/main.css';

let storage: Storage | undefined;
try { storage = window.localStorage; } catch { /* SaveStore reports unavailable persistence. */ }
const save = new SaveStore(storage);
const scene = new ArenaScene();
const ui = new AcademyUI(document.querySelector<HTMLDivElement>('#app')!, save, scene);
const game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'game-canvas', width: BALANCE.width, height: BALANCE.height,
  backgroundColor: '#273c36', pixelArt: true, roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { gamepad: true, activePointers: 3 },
  audio: { noAudio: true }, scene: [scene],
  render: { antialias: false, powerPreference: 'low-power' },
});
ui.game = game;
document.addEventListener('visibilitychange', () => {
  if (document.hidden && scene.run && !scene.run.paused && !scene.run.result) ui.pause();
});
window.addEventListener('blur', () => {
  if (scene.run && !scene.run.paused && !scene.run.result) ui.pause();
});
if (import.meta.env.DEV && new URLSearchParams(location.search).get('dev') === '1') {
  Object.assign(window, { __spellbound: { scene, ui, save } });
}
