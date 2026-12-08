import { BALANCE } from '../../data/balance';
import { SPELL_BY_ID } from '../../data/spells';
import { clamp, distance } from '../../utils/math';
import type { Vec } from '../../data/types';
import type { Obstacle } from '../world/courtyard';

export interface SpellSlot { id: string; level: number; evolved: boolean; timer: number }
export function spellStats(slot: SpellSlot, damageMultiplier = 1, cooldownMultiplier = 1) {
  const s = SPELL_BY_ID[slot.id];
  const bonus = slot.level - 1;
  return { ...s,
    damage: s.damage * (1 + bonus * 0.3) * damageMultiplier * (slot.evolved ? 1.85 : 1),
    cooldown: s.cooldown * Math.max(0.45, 1 - bonus * 0.08) * cooldownMultiplier,
    range: s.range * (1 + bonus * 0.08) * (slot.evolved ? 1.25 : 1),
    count: s.count + Math.floor(bonus / 2) + (slot.evolved ? 2 : 0),
    pierce: s.pierce + (slot.evolved ? 5 : 0),
  };
}
export const xpForLevel = (level: number) => Math.floor(BALANCE.xp.base + BALANCE.xp.growth * Math.pow(Math.max(1, level), BALANCE.xp.exponent));
export const canEvolve = (slot: SpellSlot, artifacts: string[]) => slot.level === BALANCE.maxSpellLevel && !slot.evolved && artifacts.includes(SPELL_BY_ID[slot.id].artifact);
export function circleRect(p: Vec, radius: number, r: Obstacle) {
  return distance(p, { x: clamp(p.x, r.x, r.x + r.w), y: clamp(p.y, r.y, r.y + r.h) }) < radius;
}
export function moveWithCollision(p: Vec, velocity: Vec, dt: number, radius: number, obstacles: Obstacle[]) {
  const next = { x: clamp(p.x + velocity.x * dt, radius, BALANCE.worldWidth - radius), y: p.y };
  if (!obstacles.some(o => circleRect(next, radius, o))) p.x = next.x;
  next.x = p.x;
  next.y = clamp(p.y + velocity.y * dt, radius, BALANCE.worldHeight - radius);
  if (!obstacles.some(o => circleRect(next, radius, o))) p.y = next.y;
}
