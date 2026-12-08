import { expect, it } from 'vitest';
import { Run } from '../src/game/systems/Run';
import { direction, distance } from '../src/utils/math';
import { COURTYARD } from '../src/game/world/courtyard';

function play(mode: 'demo' | 'standard', seed: number) {
  const run = new Run({ mode, order: 'ash', familiar: 'owl', upgrades: { health: 0, damage: 0, speed: 0, cooldown: 0 }, seed });
  const priorities = ['halo', 'arc', 'pulse', 'frost', 'roots', 'ember'];
  let bossSeen = false;
  for (let frame = 0; frame < run.duration * 60 + 5 && !run.result; frame++) {
    while (run.paused === 'level') {
      const choices = run.choices.map((c, index) => ({ c, index, score: c.kind === 'evolution' ? 100 : c.id === 'vitality' && run.player.health < 45 ? 90 : c.kind === 'spell' ? 50 - (priorities.indexOf(c.id) < 0 ? 15 : priorities.indexOf(c.id) * 2) + (c.level === 1 ? 5 : 0) : c.kind === 'artifact' ? 25 : c.id === 'power' ? 20 : 10 }));
      choices.sort((a, b) => b.score - a.score); run.choose(choices[0].index);
    }
    const p = run.player;
    const safePickups = run.pickups.filter(q => !run.enemies.some(e => e.health > 0 && distance(e, q) < 24));
    safePickups.sort((a, b) => distance(p, a) - distance(p, b));
    const destination = safePickups[0] ?? { x: 640 + Math.cos(run.elapsed * 0.17) * 150, y: 480 + Math.sin(run.elapsed * 0.17) * 150 };
    const input = direction(p, destination);
    for (const e of run.enemies) {
      const d = distance(p, e);
      if (d < 53) { const away = direction(e, p); const force = (53 - d) / 53 * 4; input.x += away.x * force; input.y += away.y * force; }
    }
    for (const h of run.hazards) if (h.delay > 0 && distance(h, p) < h.radius + 18) { const away = direction(h, p); input.x += away.x * 4; input.y += away.y * 4; }
    for (const shot of run.shots) if (shot.hostile) {
      const projected = { x: shot.x + shot.velocity.x * 0.3, y: shot.y + shot.velocity.y * 0.3 };
      if (distance(projected, p) < 32) { const away = direction(projected, p); input.x += away.x * 2; input.y += away.y * 2; }
    }
    for (const o of COURTYARD.obstacles) {
      const close = { x: Math.max(o.x - 1, Math.min(o.x + o.w + 1, p.x)), y: Math.max(o.y - 1, Math.min(o.y + o.h + 1, p.y)) };
      const d = distance(p, close);
      if (d < 22) { const away = direction(close, p); input.x += away.x * (22 - d) / 10; input.y += away.y * (22 - d) / 10; }
    }
    if (p.x < 80) input.x += 3; if (p.x > 1200) input.x -= 3;
    if (p.y < 80) input.y += 3; if (p.y > 880) input.y -= 3;
    if (run.enemies.some(e => distance(e, p) < 20) && !p.dashCooldown) run.dash();
    run.step(1 / 60, input);
    bossSeen ||= !!run.boss;
    expect(Number.isFinite(p.x) && Number.isFinite(p.health)).toBe(true);
  }
  return { run, bossSeen };
}
it.each(['demo', 'standard'] as const)('plays a complete %s run using real movement, offers and rewards', mode => {
  const { run, bossSeen } = play(mode, 322);
  console.log(JSON.stringify({ mode, seconds: run.elapsed, level: run.player.level, kills: run.kills, health: run.player.health, bossSeen, bossHealth: run.boss?.health, reason: run.result?.reason, spells: run.player.slots.map(s => `${s.id}:${s.level}`) }));
  expect(run.result).not.toBeNull();
  expect(run.kills).toBeGreaterThan(20);
  expect(run.player.level).toBeGreaterThan(4);
  expect(run.result!.coins).toBeGreaterThan(0);
  expect(bossSeen).toBe(true);
  expect(run.result!.reason).toBe('victory');
}, 30000);
