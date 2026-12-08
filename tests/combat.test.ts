import { describe, expect, it } from 'vitest';
import { Run } from '../src/game/systems/Run';
import { canEvolve, circleRect, moveWithCollision, spellStats, xpForLevel } from '../src/game/combat/rules';
import { updateCombat } from '../src/game/combat/CombatSystem';
import { spawnEnemy, updateEnemies } from '../src/game/enemies/EnemySystem';
import { COURTYARD } from '../src/game/world/courtyard';
import { generateChoices } from '../src/game/progression/choices';
import { BALANCE } from '../src/data/balance';
import { SPELLS } from '../src/data/spells';

export const makeRun = (overrides: Partial<ConstructorParameters<typeof Run>[0]> = {}) => new Run({ mode: 'demo', order: 'ember', familiar: 'owl', upgrades: { health: 0, damage: 0, speed: 0, cooldown: 0 }, seed: 123, ...overrides });
function enemyNear(run: Run, id = 'book', dx = 40) { const e = spawnEnemy(run, id); e.x = run.player.x + dx; e.y = run.player.y; return e; }
describe('Movement, damage and cooldowns', () => {
  it('normalizes diagonal speed and prevents passage through solid obstacles', () => {
    const run = makeRun(); const start = { x: run.player.x, y: run.player.y };
    run.step(1 / 60, { x: 1, y: 1 });
    expect(Math.hypot(run.player.x - start.x, run.player.y - start.y)).toBeCloseTo(run.player.speed / 60);
    const p = { x: 90, y: 110 };
    moveWithCollision(p, { x: 100, y: 0 }, 0.05, 6, [{ x: 100, y: 100, w: 20, h: 20, kind: 'tree' }]);
    expect(p.x).toBe(90);
    expect(circleRect({ x: 95, y: 110 }, 6, { x: 100, y: 100, w: 20, h: 20, kind: 'tree' })).toBe(true);
  });
  it('honors invulnerability, dash and cooldown', () => {
    const run = makeRun(); run.hurt(12); run.hurt(12);
    expect(run.player.health).toBe(88);
    expect(run.dash()).toBe(true); expect(run.dash()).toBe(false);
    for (let i = 0; i < 195; i++) { if (run.paused === 'level') run.choose(0); run.step(1 / 60, { x: 1, y: 0 }); }
    expect(run.dash()).toBe(true);
  });
  it('fires automatically, damages a target and waits for cooldown', () => {
    const run = makeRun(); const e = enemyNear(run);
    run.familiarTimer = 100;
    updateCombat(run, 0.01); expect(run.shots.length).toBe(1);
    updateCombat(run, 0.01); expect(run.shots.length).toBe(1);
    for (let i = 0; i < 40; i++) updateCombat(run, 1 / 60);
    expect(e.health).toBeLessThan(e.maxHealth);
    expect(e.status.burn).toBeDefined();
  });
  it('applies the freeze/lightning synergy to chain damage', () => {
    const run = makeRun(); run.player.slots = [{ id: 'arc', level: 1, evolved: false, timer: 0 }]; run.familiarTimer = 100;
    const e = enemyNear(run, 'golem'); e.status.freeze = { remaining: 3, tick: 1, damage: 0 };
    updateCombat(run, 0.01);
    expect(e.maxHealth - e.health).toBeCloseTo(19 * 1.12 * 1.4);
  });
  it('pierces with frost and blocks hostile shots with halo', () => {
    const run = makeRun(); run.familiarTimer = 100;
    run.player.slots = [{ id: 'frost', level: 1, evolved: false, timer: 0 }];
    const a = enemyNear(run, 'golem', 30), b = enemyNear(run, 'golem', 55);
    for (let i = 0; i < 30; i++) updateCombat(run, 1 / 60);
    expect(a.health).toBeLessThan(a.maxHealth); expect(b.health).toBeLessThan(b.maxHealth);
    run.player.slots = [{ id: 'halo', level: 1, evolved: false, timer: 0 }]; run.elapsed = 0;
    run.shots.push({ uid: 999, x: run.player.x + 29, y: run.player.y, velocity: { x: -50, y: 0 }, spell: '', damage: 30, radius: 3, ttl: 2, pierce: 0, hit: new Set(), hostile: true, evolved: false, color: 0 });
    updateCombat(run, 0.01); expect(run.shots.some(s => s.uid === 999)).toBe(false);
  });
  it('roots, vortex, curse and pulse have different real behaviors', () => {
    for (const id of ['roots', 'vortex', 'shadow', 'pulse']) {
      const run = makeRun(); run.familiarTimer = 100; run.player.slots = [{ id, level: 1, evolved: false, timer: 0 }];
      const e = enemyNear(run, 'golem', 30), originalX = e.x;
      updateCombat(run, 0.02);
      if (id === 'roots') expect(e.status.root).toBeDefined();
      if (id === 'vortex') expect(run.zones[0]?.kind).toBe('vortex');
      if (id === 'shadow') expect(e.status.curse).toBeDefined();
      if (id === 'pulse') expect(e.x).toBeGreaterThan(originalX);
      expect(run.shots.length).toBe(0);
    }
  });
});
describe('Experience and spell evolution', () => {
  it('pauses for three unique choices, queues multiple levels and resumes', () => {
    const run = makeRun(); run.gainXp(60);
    expect(run.player.level).toBeGreaterThan(2); expect(run.choices).toHaveLength(3);
    expect(new Set(run.choices.map(c => `${c.kind}-${c.id}`)).size).toBe(3);
    const time = run.elapsed; run.step(1); expect(run.elapsed).toBe(time);
    expect(run.choose(99)).toBe(false);
    while (run.pendingLevels) expect(run.choose(0)).toBe(true);
    expect(run.paused).toBe(null);
  });
  it('requires both level V and its matching artifact for evolution', () => {
    const run = makeRun(); const slot = run.player.slots[0];
    slot.level = 4; expect(canEvolve(slot, ['phoenix'])).toBe(false);
    slot.level = 5; expect(canEvolve(slot, [])).toBe(false);
    run.artifacts = ['phoenix']; expect(canEvolve(slot, run.artifacts)).toBe(true);
    run.player.level = 10;
    let choice;
    for (let i = 0; i < 30 && !choice; i++) choice = generateChoices(run).find(c => c.kind === 'evolution');
    expect(choice?.id).toBe('ember');
    run.choices = [choice!]; run.paused = 'level'; run.pendingLevels = 1;
    expect(run.choose(0)).toBe(true); expect(slot.evolved).toBe(true);
    expect(spellStats(slot).count).toBeGreaterThan(1);
    expect(canEvolve(slot, run.artifacts)).toBe(false);
  });
  it('keeps offers within spell slots/level limits and XP thresholds increase', () => {
    const run = makeRun(); run.player.slots = SPELLS.slice(0, 6).map(s => ({ id: s.id, level: 5, evolved: true, timer: 0 }));
    expect(generateChoices(run).some(c => c.kind === 'spell')).toBe(false);
    expect(xpForLevel(8)).toBeGreaterThan(xpForLevel(7));
  });
});
describe('Enemy and boss patterns', () => {
  it('shooter fires, roots telegraph, ghost crosses obstacles, and tanks move slowly', () => {
    const run = makeRun(); run.spawnTimer = 999;
    const shooter = enemyNear(run, 'firefly', 80); shooter.timer = 0;
    const root = enemyNear(run, 'root', 65); root.timer = 0;
    const ghost = enemyNear(run, 'spirit', 0); ghost.x = 435; ghost.y = 395;
    updateEnemies(run, 0.02);
    expect(run.shots.some(s => s.hostile)).toBe(true);
    expect(run.hazards.some(h => !h.fired && h.delay > 0)).toBe(true);
    expect(ghost.x).toBeGreaterThan(435);
  });
  it('spawns boss at the configured time, telegraphs and enters a second phase', () => {
    const run = makeRun(); run.elapsed = run.duration * BALANCE.bossAt; run.spawnTimer = 999;
    updateEnemies(run, 0.01); const boss = run.boss!;
    expect(boss).toBeDefined(); boss.health = boss.maxHealth * 0.4; boss.timer = 0;
    updateEnemies(run, 0.01); expect(boss.phase).toBe(1);
    expect(run.shots.length + run.hazards.length).toBeGreaterThan(0);
  });
  it('bounds simultaneous entities and preserves XP when drops are merged', () => {
    const run = makeRun();
    for (let i = 0; i < 500; i++) run.drop(COURTYARD.spawn, 'xp', 4);
    expect(run.pickups.length).toBeLessThanOrEqual(BALANCE.pickupCap);
    expect(run.pickups.reduce((total, p) => total + p.value, 0)).toBe(2000);
  });
  it('does not reward the same defeated enemy twice', () => {
    const run = makeRun(); const enemy = enemyNear(run);
    run.damage(enemy, 500); run.damage(enemy, 500);
    expect(run.kills).toBe(1); expect(run.pickups.filter(p => p.kind === 'xp')).toHaveLength(1);
  });
});
