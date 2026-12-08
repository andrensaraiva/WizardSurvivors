import { BALANCE } from '../../data/balance';
export interface Obstacle { x: number; y: number; w: number; h: number; kind: 'tree' | 'fountain' | 'bench' | 'building' }
export const COURTYARD = {
  id: 'courtyard', name: 'Pátio das Lanternas', subtitle: 'Onde toda jornada começa',
  width: BALANCE.worldWidth, height: BALANCE.worldHeight,
  spawn: { x: 640, y: 480 },
  obstacles: [
    { x: 552, y: 342, w: 56, h: 35, kind: 'fountain' },
    { x: 210, y: 180, w: 150, h: 90, kind: 'building' },
    { x: 900, y: 690, w: 130, h: 80, kind: 'building' },
    ...[[430, 390], [810, 410], [490, 620], [810, 650], [320, 510], [950, 280], [210, 730], [1100, 480], [650, 160], [700, 800], [360, 780], [1000, 150]].map(([x, y]) => ({ x, y, w: 18, h: 13, kind: 'tree' as const })),
    { x: 525, y: 420, w: 27, h: 9, kind: 'bench' },
    { x: 705, y: 380, w: 27, h: 9, kind: 'bench' },
  ] satisfies Obstacle[],
};
