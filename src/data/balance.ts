export const BALANCE = {
  width: 384, height: 216, tile: 16,
  worldWidth: 1280, worldHeight: 960,
  player: { health: 100, speed: 75, radius: 6, hurtGrace: 0.75, pickupRadius: 27 },
  dash: { cooldown: 3, duration: 0.19, multiplier: 3.5 },
  duration: { standard: 900, demo: 180 }, bossAt: 840 / 900, demoBossAt: 140 / 180,
  boss: { health: 1500, demoHealthMultiplier: 0.35, speed: 17, radius: 20, contact: 22, telegraph: 1.35, damage: 24, cooldown: 4.8 },
  spawn: { startInterval: 0.85, minInterval: 0.22, cap: 120, distance: 215 },
  maxSpells: 6, maxSpellLevel: 5, pickupCap: 180, shotCap: 260,
  xp: { base: 8, growth: 5, exponent: 1.18 },
  permanent: { cost: 70, costGrowth: 1.7, cap: 5 },
  rewards: { killCoins: 0.55, secondCoins: 0.25, victoryCoins: 100, victoryFragments: 8 },
  recovery: { potionChance: 0.045, potionHealth: 15, levelHealth: 5 },
} as const;

export const UPGRADES = [
  { id: 'health', name: 'Vigor', icon: '♥', description: '+10 de vida máxima por nível', perLevel: 10 },
  { id: 'damage', name: 'Poder arcano', icon: '✦', description: '+5% de dano por nível', perLevel: 0.05 },
  { id: 'speed', name: 'Passos leves', icon: '➶', description: '+3% de movimento por nível', perLevel: 0.03 },
  { id: 'cooldown', name: 'Concentração', icon: '◷', description: '−3% de recarga por nível', perLevel: 0.03 },
] as const;
export type UpgradeId = typeof UPGRADES[number]['id'];
