import { BALANCE } from '../../data/balance';
import { ENEMY_BY_ID, WAVES } from '../../data/enemies';
import { clamp, direction, distance } from '../../utils/math';
import { moveWithCollision } from '../combat/rules';
import { COURTYARD } from '../world/courtyard';
import type { Enemy } from '../entities/types';
import type { Run } from '../systems/Run';

export function spawnEnemy(run: Run, id: string, boss = false): Enemy {
  const angle = run.random() * Math.PI * 2;
  const d = boss ? 125 : BALANCE.spawn.distance + run.random() * 30;
  let p = { x: clamp(run.player.x + Math.cos(angle) * d, 20, BALANCE.worldWidth - 20), y: clamp(run.player.y + Math.sin(angle) * d, 20, BALANCE.worldHeight - 20) };
  // Search around solid scenery so creatures never start trapped inside a building.
  for (let i = 0; i < 12 && COURTYARD.obstacles.some(o => p.x > o.x - 12 && p.x < o.x + o.w + 12 && p.y > o.y - 12 && p.y < o.y + o.h + 12); i++) {
    p = { x: clamp(p.x + 25, 20, BALANCE.worldWidth - 20), y: clamp(p.y + 20, 20, BALANCE.worldHeight - 20) };
  }
  const def = ENEMY_BY_ID[id];
  const health = boss ? BALANCE.boss.health * (run.config.mode === 'demo' ? BALANCE.boss.demoHealthMultiplier : 1) : def.health * (1 + run.progress * 1.2);
  const enemy: Enemy = { uid: run.nextId(), id, ...p, health, maxHealth: health, radius: boss ? BALANCE.boss.radius : def.radius, timer: boss ? 2 : 1 + run.random() * 2, phase: 0, heading: { x: 0, y: 0 }, boss, status: {} };
  run.enemies.push(enemy);
  return enemy;
}
function enemyShot(run: Run, enemy: Enemy, heading = direction(enemy, run.player)) {
  if (run.shots.length >= BALANCE.shotCap) return;
  run.shots.push({ uid: run.nextId(), x: enemy.x, y: enemy.y, velocity: { x: heading.x * 63, y: heading.y * 63 }, spell: '', damage: enemy.boss ? 16 : ENEMY_BY_ID[enemy.id].damage, radius: 3, ttl: 5, pierce: 0, hit: new Set(), hostile: true, evolved: false, color: 0xd58b9e });
}
function updateBoss(run: Run, e: Enemy, dt: number) {
  e.phase = e.health / e.maxHealth < 0.5 ? 1 : 0;
  const v = direction(e, run.player);
  moveWithCollision(e, { x: v.x * BALANCE.boss.speed * (e.phase ? 1.25 : 1), y: v.y * BALANCE.boss.speed * (e.phase ? 1.25 : 1) }, dt, e.radius, COURTYARD.obstacles);
  if (e.timer > 0) return;
  const ring = run.random() < 0.45;
  if (ring) {
    for (let i = 0; i < (e.phase ? 14 : 10); i++) {
      const a = i / (e.phase ? 14 : 10) * Math.PI * 2;
      enemyShot(run, e, { x: Math.cos(a), y: Math.sin(a) });
    }
    run.visual('ring', e, 0xb791cc, { radius: 65, ttl: 0.7, maxTtl: 0.7 });
  } else {
    const positions = [ { x: run.player.x, y: run.player.y } ];
    if (e.phase) positions.push({ x: run.player.x - 43, y: run.player.y + 22 }, { x: run.player.x + 43, y: run.player.y - 22 });
    for (const p of positions) run.hazards.push({ uid: run.nextId(), ...p, radius: e.phase ? 31 : 26, delay: BALANCE.boss.telegraph, ttl: BALANCE.boss.telegraph + 0.45, damage: BALANCE.boss.damage, fired: false, ring: false });
  }
  e.timer = BALANCE.boss.cooldown * (e.phase ? 0.65 : 1);
}
export function updateEnemies(run: Run, dt: number) {
  const wave = run.bossSpawned ? WAVES[WAVES.length - 1] : [...WAVES].reverse().find(w => run.standardTime >= w.at) ?? WAVES[0];
  run.spawnTimer -= dt;
  if (run.spawnTimer <= 0 && run.enemies.length < BALANCE.spawn.cap) {
    for (let i = 0; i < wave.batch && run.enemies.length < BALANCE.spawn.cap; i++) spawnEnemy(run, wave.enemies[Math.floor(run.random() * wave.enemies.length)]);
    run.spawnTimer += wave.interval;
  }
  if (!run.bossSpawned && run.progress >= run.bossThreshold) { run.bossSpawned = true; spawnEnemy(run, 'golem', true); }
  for (const [index, e] of run.enemies.entries()) {
    if (e.health <= 0) continue;
    e.timer -= dt;
    for (const key of ['burn', 'freeze', 'root', 'curse'] as const) {
      const status = e.status[key];
      if (!status) continue;
      status.remaining -= dt; status.tick -= dt;
      if (status.tick <= 0 && (key === 'burn' || key === 'curse')) { run.damage(e, status.damage); status.tick = 0.5; }
      if (status.remaining <= 0) delete e.status[key];
    }
    if (e.health <= 0) continue;
    if (e.boss) updateBoss(run, e, dt);
    else {
      const def = ENEMY_BY_ID[e.id];
      let v = direction(e, run.player);
      const d = distance(e, run.player);
      let speed = def.speed;
      if (def.behavior === 'shooter') {
        if (d < 75) { v = { x: -v.x, y: -v.y }; speed *= 0.7; }
        else if (d < 120) speed = 0;
        if (e.timer <= 0 && d < 180) { enemyShot(run, e); e.timer = 2.6; }
      }
      if (def.behavior === 'dash' || def.behavior === 'dive') {
        if (e.timer <= 0) { e.heading = v; e.timer = 3; e.phase = 1; }
        if (e.phase === 1 && e.timer > 2.55) speed = 0;
        else if (e.phase === 1 && e.timer > 2.1) { v = e.heading; speed *= 3.4; }
        else e.phase = 0;
      }
      if ((def.behavior === 'root' || def.behavior === 'golem') && e.timer <= 0 && d < 130) {
        const root = def.behavior === 'root';
        run.hazards.push({ uid: run.nextId(), x: root ? run.player.x : e.x, y: root ? run.player.y : e.y, radius: root ? 18 : 32, delay: 1.1, ttl: 1.5, damage: def.damage, fired: false, ring: false });
        e.timer = root ? 4 : 5;
      }
      if (e.status.freeze) speed *= 0.2;
      if (e.status.root) speed = 0;
      // A cheap local separation keeps silhouettes readable without an all-pairs scan.
      const n = run.enemies[(index + 1) % run.enemies.length];
      if (n && n !== e && distance(e, n) < e.radius + n.radius) {
        const away = direction(n, e); v.x += away.x * 0.6; v.y += away.y * 0.6;
      }
      const velocity = { x: v.x * speed, y: v.y * speed };
      if (def.behavior === 'ghost' || def.behavior === 'dive') { e.x += velocity.x * dt; e.y += velocity.y * dt; }
      else moveWithCollision(e, velocity, dt, e.radius, COURTYARD.obstacles);
    }
    if (distance(e, run.player) < e.radius + BALANCE.player.radius) run.hurt(e.boss ? BALANCE.boss.contact : ENEMY_BY_ID[e.id].damage);
  }
  run.hazards = run.hazards.filter(h => {
    h.delay -= dt; h.ttl -= dt;
    if (h.delay <= 0 && !h.fired) {
      h.fired = true;
      if (distance(h, run.player) < h.radius + BALANCE.player.radius) { run.hurt(h.damage); run.player.rootTimer = 0.8; }
    }
    return h.ttl > 0;
  });
}
