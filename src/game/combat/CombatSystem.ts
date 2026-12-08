import { BALANCE } from '../../data/balance';
import { SPELL_BY_ID } from '../../data/spells';
import { direction, distance } from '../../utils/math';
import { spellStats } from './rules';
import type { Enemy } from '../entities/types';
import type { Run } from '../systems/Run';

function applyStatus(run: Run, enemy: Enemy, spellId: string, damage: number) {
  const status = SPELL_BY_ID[spellId]?.status;
  if (status) enemy.status[status] = { remaining: (status === 'freeze' ? 1.6 : 3) * run.order.control, tick: 0.5, damage: damage * 0.22 };
}
export function updateCombat(run: Run, dt: number) {
  const p = run.player;
  for (const slot of p.slots) {
    slot.timer -= dt;
    const s = spellStats(slot, p.damageMultiplier, p.cooldownMultiplier);
    if (s.behavior === 'orbit') {
      for (let i = 0; i < s.count; i++) {
        const a = run.elapsed * s.speed + i / s.count * Math.PI * 2;
        const orb = { x: p.x + Math.cos(a) * s.range, y: p.y + Math.sin(a) * s.range };
        if (slot.timer <= 0) {
          for (const e of run.enemies) if (distance(e, orb) < e.radius + 6) run.damage(e, s.damage);
        }
        for (const shot of run.shots) if (shot.hostile && distance(shot, orb) < 9) shot.ttl = 0;
      }
      if (slot.timer <= 0) slot.timer += s.cooldown;
      continue;
    }
    if (slot.timer > 0) continue;
    const target = run.nearest(p, Math.max(150, s.range));
    if (!target) continue;
    slot.timer = s.cooldown;
    if (s.behavior === 'projectile') {
      const heading = direction(p, target);
      const baseAngle = Math.atan2(heading.y, heading.x);
      for (let i = 0; i < s.count && run.shots.length < BALANCE.shotCap; i++) {
        const angle = baseAngle + (i - (s.count - 1) / 2) * 0.16;
        run.shots.push({ uid: run.nextId(), x: p.x, y: p.y - 5, velocity: { x: Math.cos(angle) * s.speed, y: Math.sin(angle) * s.speed }, spell: s.id, damage: s.damage, radius: s.id === 'frost' ? 3 : 4, ttl: s.range / s.speed * 1.8, pierce: s.pierce, hit: new Set(), target: s.id === 'ember' ? target.uid : undefined, hostile: false, evolved: slot.evolved, color: s.color });
      }
    } else if (s.behavior === 'chain') {
      let origin = { x: p.x, y: p.y - 5 };
      const hit = new Set<number>();
      for (let i = 0; i < s.count; i++) {
        const next = run.nearest(origin, i === 0 ? s.range : s.range * 0.7, hit);
        if (!next) break;
        run.visual('line', origin, s.color, { to: { x: next.x, y: next.y }, ttl: 0.22, maxTtl: 0.22 });
        const shocked = next.status.freeze ? 1.4 : 1; // Ice conducts arcane electricity.
        run.damage(next, s.damage * shocked); hit.add(next.uid); origin = { x: next.x, y: next.y };
      }
    } else if (s.behavior === 'pulse') {
      run.visual('ring', p, s.color, { radius: s.range, ttl: 0.5, maxTtl: 0.5 });
      for (const e of run.enemies) if (distance(p, e) < s.range) {
        const v = direction(p, e); e.x += v.x * (e.boss ? 6 : 27); e.y += v.y * (e.boss ? 6 : 27); run.damage(e, s.damage);
      }
      if (slot.evolved) for (const shot of run.shots) if (shot.hostile && distance(p, shot) < s.range) shot.ttl = 0;
    } else if (s.behavior === 'curse') {
      const hit = new Set<number>();
      for (let i = 0; i < s.count; i++) {
        const enemy = run.nearest(p, s.range, hit);
        if (!enemy) break;
        enemy.status.curse = { remaining: 4, tick: 0, damage: s.damage };
        run.visual('ring', enemy, s.color, { radius: 14 }); hit.add(enemy.uid);
      }
    } else {
      run.zones.push({ uid: run.nextId(), x: target.x, y: target.y, kind: s.behavior, radius: s.range, ttl: slot.evolved ? 5 : 3, tick: 0, damage: s.damage, evolved: slot.evolved });
    }
  }
  run.familiarTimer -= dt;
  if (run.familiarTimer <= 0) {
    const enemy = run.nearest(run.familiar, 115);
    if (enemy) {
      run.damage(enemy, run.familiarDef.power * (1 + Math.min(10, run.config.bond ?? 0) * 0.08));
      run.visual('line', run.familiar, run.familiarDef.color, { to: { x: enemy.x, y: enemy.y } });
      if (run.familiarDef.id === 'cat') enemy.status.curse = { remaining: 2, tick: 0.5, damage: 3 };
      if (run.familiarDef.id === 'solar') enemy.status.burn = { remaining: 2, tick: 0.5, damage: 4 };
      run.familiarTimer = 1.6;
    }
  }
  run.zones = run.zones.filter(z => {
    z.ttl -= dt; z.tick -= dt;
    for (const e of run.enemies) {
      if (e.health <= 0 || distance(z, e) > z.radius) continue;
      if (z.kind === 'roots') e.status.root = { remaining: 0.65 * run.order.control, tick: 1, damage: 0 };
      else {
        const v = direction(e, z); const force = e.boss ? 8 : 38;
        e.x += v.x * force * dt; e.y += v.y * force * dt;
        if (z.ttl <= 0) { e.x -= v.x * 42; e.y -= v.y * 42; }
      }
      if (z.tick <= 0) run.damage(e, z.damage);
    }
    if (z.tick <= 0) z.tick += 0.5;
    return z.ttl > 0;
  });
  run.shots = run.shots.filter(shot => {
    shot.ttl -= dt;
    if (shot.ttl <= 0) return false;
    if (shot.target !== undefined) {
      const target = run.enemies.find(e => e.uid === shot.target && e.health > 0) ?? run.nearest(shot, 150);
      if (target) { const d = direction(shot, target); const speed = SPELL_BY_ID[shot.spell].speed; shot.velocity = { x: d.x * speed, y: d.y * speed }; }
    }
    shot.x += shot.velocity.x * dt; shot.y += shot.velocity.y * dt;
    if (shot.hostile) {
      if (distance(shot, p) < shot.radius + BALANCE.player.radius) { run.hurt(shot.damage); return false; }
      return true;
    }
    for (const e of run.enemies) {
      if (e.health <= 0 || shot.hit.has(e.uid) || distance(shot, e) > shot.radius + e.radius) continue;
      const combo = e.status.root && shot.spell === 'ember' ? 1.3 : 1;
      applyStatus(run, e, shot.spell, shot.damage);
      run.damage(e, shot.damage * combo); shot.hit.add(e.uid);
      if (shot.evolved && shot.spell === 'ember') {
        run.visual('ring', e, shot.color, { radius: 25 });
        for (const other of run.enemies) if (other.uid !== e.uid && distance(e, other) < 25) { applyStatus(run, other, shot.spell, shot.damage); run.damage(other, shot.damage * 0.6); }
      }
      if (shot.hit.size > shot.pierce) return false;
    }
    for (const jar of run.jars) {
      if (jar.health > 0 && distance(shot, jar) < 8) {
        jar.health -= shot.damage;
        if (jar.health <= 0) { run.drop(jar, run.random() < 0.35 ? 'potion' : 'coin', run.random() < 0.35 ? 20 : 4); run.visual('death', jar, 0xd9bb84, { radius: 9 }); }
        return false;
      }
    }
    return true;
  });
}
