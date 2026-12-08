import type { Vec, StatusKind } from '../../data/types';
import type { SpellSlot } from '../combat/rules';

export interface Enemy extends Vec {
  uid: number; id: string; health: number; maxHealth: number; radius: number;
  timer: number; phase: number; heading: Vec; boss: boolean;
  status: Partial<Record<StatusKind, { remaining: number; tick: number; damage: number }>>;
}
export interface Shot extends Vec {
  uid: number; velocity: Vec; spell: string; damage: number; radius: number;
  ttl: number; pierce: number; hit: Set<number>; target?: number; hostile: boolean;
  evolved: boolean; color: number;
}
export interface Pickup extends Vec { uid: number; kind: 'xp' | 'coin' | 'potion'; value: number }
export interface Zone extends Vec { uid: number; kind: 'roots' | 'vortex'; radius: number; ttl: number; tick: number; damage: number; evolved: boolean }
export interface Hazard extends Vec { uid: number; radius: number; delay: number; ttl: number; damage: number; fired: boolean; ring: boolean }
export interface Visual extends Vec { uid: number; kind: 'hit' | 'ring' | 'line' | 'death'; ttl: number; maxTtl: number; color: number; radius?: number; to?: Vec; text?: string }
export interface Jar extends Vec { uid: number; health: number }
export interface Player extends Vec {
  health: number; maxHealth: number; speed: number; damageMultiplier: number;
  cooldownMultiplier: number; pickupRadius: number; hurtTimer: number;
  dashTimer: number; dashCooldown: number; facing: Vec; rootTimer: number;
  revived: boolean; level: number; xp: number; slots: SpellSlot[];
}
export interface Choice { id: string; kind: 'spell' | 'artifact' | 'evolution' | 'passive'; name: string; description: string; icon: string; color: number; level?: number }
export interface RunResult { id: string; won: boolean; seconds: number; duration: number; kills: number; coins: number; fragments: number; level: number; familiar: string; mode: 'demo' | 'standard'; spells: { id: string; level: number; evolved: boolean }[]; date: string; reason: 'defeat' | 'victory' | 'timeout' | 'abandon' }
