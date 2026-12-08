export type Vec = { x: number; y: number };
export type SpellBehavior = 'projectile' | 'chain' | 'orbit' | 'roots' | 'pulse' | 'curse' | 'vortex';
export type StatusKind = 'burn' | 'freeze' | 'root' | 'curse';
export interface SpellDefinition {
  id: string; name: string; description: string; icon: string; color: number;
  behavior: SpellBehavior; damage: number; range: number; cooldown: number;
  speed: number; count: number; pierce: number; status?: StatusKind;
  artifact: string; evolution: string; evolutionDescription: string;
}
export type EnemyBehavior = 'chase' | 'tank' | 'ghost' | 'dash' | 'root' | 'shooter' | 'dive' | 'golem';
export interface EnemyDefinition {
  id: string; name: string; description: string; behavior: EnemyBehavior;
  health: number; speed: number; damage: number; xp: number; radius: number; color: number;
}
export interface FamiliarDefinition {
  id: string; name: string; icon: string; color: number; rarity: string;
  description: string; passive: string; power: number; unlock: number;
}
export interface OrderDefinition {
  id: string; name: string; icon: string; color: string; philosophy: string;
  bonus: string; damage: number; cooldown: number; speed: number; regen: number; control: number;
}
