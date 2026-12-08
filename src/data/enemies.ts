import type { EnemyDefinition } from './types';
export const ENEMIES: EnemyDefinition[] = [
  { id: 'book', name: 'Livro Vivo', description: 'Um volume que escapou da biblioteca. Persegue estudantes desatentos.', behavior: 'chase', health: 22, speed: 24, damage: 10, xp: 4, radius: 7, color: 0xb88d69 },
  { id: 'armor', name: 'Armadura Animada', description: 'Lenta e resistente. Protege seus pontos fracos com metal encantado.', behavior: 'tank', health: 65, speed: 14, damage: 17, xp: 8, radius: 9, color: 0x9aa9b5 },
  { id: 'spirit', name: 'Espírito de Cinzas', description: 'Uma lembrança do incêndio antigo. Atravessa os obstáculos.', behavior: 'ghost', health: 30, speed: 28, damage: 12, xp: 5, radius: 7, color: 0xabbac7 },
  { id: 'spider', name: 'Aranha de Cristal', description: 'Sua carapaça brilha antes de uma investida rápida.', behavior: 'dash', health: 24, speed: 30, damage: 11, xp: 5, radius: 6, color: 0xa494cc },
  { id: 'root', name: 'Raiz Amaldiçoada', description: 'Espera sob o chão e anuncia o lugar onde vai atacar.', behavior: 'root', health: 45, speed: 7, damage: 14, xp: 7, radius: 8, color: 0x91a676 },
  { id: 'firefly', name: 'Vagalume Sombrio', description: 'Mantém distância e dispara pequenas esferas de sombra.', behavior: 'shooter', health: 30, speed: 20, damage: 12, xp: 6, radius: 6, color: 0xd0bc7c },
  { id: 'raven', name: 'Corvo Arcano', description: 'Prepara o mergulho antes de cruzar o pátio em linha reta.', behavior: 'dive', health: 34, speed: 28, damage: 13, xp: 6, radius: 7, color: 0x8a84a6 },
  { id: 'golem', name: 'Golem de Biblioteca', description: 'Feito de pedra e páginas. Seus golpes abalam o chão.', behavior: 'golem', health: 125, speed: 12, damage: 22, xp: 15, radius: 13, color: 0x989487 },
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map(e => [e.id, e]));
// Timings use the standard 900-second clock, remapped for the short demo.
export const WAVES = [
  { at: 0, enemies: ['book', 'spirit'], interval: 0.85, batch: 1 },
  { at: 180, enemies: ['book', 'spirit', 'spider', 'armor'], interval: 0.6, batch: 1 },
  { at: 360, enemies: ['spider', 'armor', 'firefly', 'root'], interval: 0.65, batch: 2 },
  { at: 540, enemies: ['firefly', 'raven', 'golem', 'root'], interval: 0.6, batch: 2 },
  { at: 720, enemies: ['armor', 'raven', 'golem', 'spirit', 'firefly'], interval: 0.5, batch: 2 },
  { at: 840, enemies: ['book', 'spirit', 'raven'], interval: 0.9, batch: 1 },
];
