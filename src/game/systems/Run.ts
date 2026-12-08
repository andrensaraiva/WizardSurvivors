import { BALANCE } from '../../data/balance';
import type { UpgradeId } from '../../data/balance';
import { FAMILIARS } from '../../data/familiars';
import { ORDERS } from '../../data/orders';
import { STUDENTS } from '../../data/students';
import { ENEMY_BY_ID } from '../../data/enemies';
import type { Vec } from '../../data/types';
import { clamp, createRng, direction, distance } from '../../utils/math';
import { COURTYARD } from '../world/courtyard';
import { moveWithCollision, xpForLevel } from '../combat/rules';
import type { Choice, Enemy, Hazard, Jar, Pickup, Player, RunResult, Shot, Visual, Zone } from '../entities/types';
import { generateChoices, applyChoice } from '../progression/choices';
import { updateCombat } from '../combat/CombatSystem';
import { updateEnemies } from '../enemies/EnemySystem';

export interface RunConfig { mode: 'demo' | 'standard'; order: string; familiar: string; upgrades: Record<UpgradeId, number>; bond?: number; seed?: number }
export class Run {
  readonly config: RunConfig;
  readonly random: () => number;
  readonly order;
  readonly familiarDef;
  readonly duration: number;
  readonly id: string;
  player: Player;
  familiar: Vec;
  enemies: Enemy[] = [];
  shots: Shot[] = [];
  pickups: Pickup[] = [];
  zones: Zone[] = [];
  hazards: Hazard[] = [];
  visuals: Visual[] = [];
  jars: Jar[];
  artifacts: string[] = [];
  choices: Choice[] = [];
  discovered = new Set<string>();
  elapsed = 0;
  kills = 0;
  collectedCoins = 0;
  pendingLevels = 0;
  paused: 'level' | 'manual' | null = null;
  result: RunResult | null = null;
  spawnTimer = 0;
  familiarTimer = 0;
  bossSpawned = false;
  bossDefeated = false;
  input: Vec = { x: 0, y: 0 };
  private uid = 0;

  constructor(config: RunConfig) {
    this.config = config;
    this.random = createRng(config.seed ?? Date.now());
    this.id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.floor(this.random() * 1e9)}`;
    this.order = ORDERS.find(o => o.id === config.order) ?? ORDERS[0];
    this.familiarDef = FAMILIARS.find(f => f.id === config.familiar && f.unlock < 99) ?? FAMILIARS[0];
    this.duration = BALANCE.duration[config.mode];
    const maxHealth = BALANCE.player.health + config.upgrades.health * 10;
    this.player = { ...COURTYARD.spawn, health: maxHealth, maxHealth,
      speed: BALANCE.player.speed * (1 + config.upgrades.speed * 0.03),
      damageMultiplier: this.order.damage * (1 + config.upgrades.damage * 0.05),
      cooldownMultiplier: this.order.cooldown * (1 - config.upgrades.cooldown * 0.03),
      pickupRadius: BALANCE.player.pickupRadius + (this.familiarDef.id === 'owl' ? 22 : 0),
      hurtTimer: 0, dashTimer: 0, dashCooldown: 0, facing: { x: 0, y: 1 }, rootTimer: 0,
      revived: false, level: 1, xp: 0,
      slots: [{ id: STUDENTS[0].startingSpell, level: 1, evolved: false, timer: 0 }],
    };
    this.familiar = { x: this.player.x - 18, y: this.player.y - 5 };
    this.jars = [[600, 440], [740, 525], [500, 500], [680, 590], [860, 330], [390, 660], [760, 190], [940, 560]].map(([x, y]) => ({ uid: this.nextId(), x, y, health: 14 }));
  }
  nextId() { return ++this.uid; }
  get standardTime() { return this.elapsed / this.duration * BALANCE.duration.standard; }
  get boss() { return this.enemies.find(e => e.boss && e.health > 0); }
  get progress() { return clamp(this.elapsed / this.duration, 0, 1); }
  get bossThreshold() { return this.config.mode === 'demo' ? BALANCE.demoBossAt : BALANCE.bossAt; }
  nearest(p: Vec, range: number, excluded = new Set<number>()): Enemy | undefined {
    let nearest: Enemy | undefined;
    let best = range;
    for (const e of this.enemies) {
      if (e.health <= 0 || excluded.has(e.uid)) continue;
      const d = distance(p, e);
      if (d < best) { best = d; nearest = e; }
    }
    return nearest;
  }
  visual(kind: Visual['kind'], p: Vec, color: number, options: Partial<Visual> = {}) {
    if (this.visuals.length > 130) this.visuals.shift();
    this.visuals.push({ uid: this.nextId(), kind, ...p, color, ttl: 0.35, maxTtl: 0.35, ...options });
  }
  damage(e: Enemy, amount: number) {
    if (e.health <= 0) return;
    e.health -= amount;
    this.visual('hit', e, 0xf0dfb6, { text: `${Math.round(amount)}`, ttl: 0.5, maxTtl: 0.5 });
    if (e.health > 0) return;
    this.kills++;
    this.discovered.add(e.id);
    this.visual('death', e, e.boss ? 0xe6bf76 : ENEMY_BY_ID[e.id].color, { radius: e.radius * 1.5 });
    this.drop(e, 'xp', e.boss ? 100 : ENEMY_BY_ID[e.id].xp);
    if (this.random() < 0.32) this.drop({ x: e.x + 4, y: e.y }, 'coin', e.boss ? 30 : 1);
    if (!e.boss && this.random() < BALANCE.recovery.potionChance) this.drop({ x: e.x - 3, y: e.y + 3 }, 'potion', BALANCE.recovery.potionHealth);
    if (e.status.curse) {
      const target = this.nearest(e, 60, new Set([e.uid]));
      if (target) target.status.curse = { remaining: 3, tick: 0, damage: e.status.curse.damage * 0.8 };
    }
    if (e.boss) { this.bossDefeated = true; this.finish('victory'); }
  }
  hurt(amount: number) {
    const p = this.player;
    if (p.hurtTimer > 0 || p.dashTimer > 0 || this.result) return;
    p.health = Math.max(0, p.health - amount);
    p.hurtTimer = BALANCE.player.hurtGrace;
    this.visual('ring', p, 0xdc8b96, { radius: 18 });
    if (p.health <= 0 && this.familiarDef.id === 'solar' && !p.revived) {
      p.revived = true; p.health = p.maxHealth * 0.4; p.hurtTimer = 3;
      this.visual('ring', p, 0xffd58a, { radius: 70, ttl: 1, maxTtl: 1 });
    } else if (p.health <= 0) this.finish('defeat');
  }
  drop(p: Vec, kind: Pickup['kind'], value: number) {
    if (this.pickups.length >= BALANCE.pickupCap) {
      const same = this.pickups.find(q => q.kind === kind);
      if (same) { same.value += value; return; }
    }
    this.pickups.push({ uid: this.nextId(), ...p, kind, value });
  }
  gainXp(amount: number) {
    this.player.xp += amount * STUDENTS[0].xpMultiplier;
    while (this.player.xp >= xpForLevel(this.player.level)) {
      this.player.xp -= xpForLevel(this.player.level);
      this.player.level++; this.pendingLevels++;
      this.player.health = Math.min(this.player.maxHealth, this.player.health + BALANCE.recovery.levelHealth);
    }
    this.presentLevel();
  }
  presentLevel() {
    if (this.pendingLevels > 0 && this.paused === null && !this.result) {
      this.choices = generateChoices(this); this.paused = 'level';
    }
  }
  choose(index: number) { return applyChoice(this, index); }
  dash() {
    if (this.paused || this.result || this.player.dashCooldown > 0) return false;
    this.player.dashTimer = BALANCE.dash.duration;
    this.player.dashCooldown = BALANCE.dash.cooldown;
    this.player.rootTimer = 0;
    return true;
  }
  togglePause() {
    if (this.result || this.paused === 'level') return;
    this.paused = this.paused === 'manual' ? null : 'manual';
  }
  step(dt: number, input: Vec = this.input) {
    if (this.paused || this.result || dt <= 0 || !Number.isFinite(dt)) return;
    dt = Math.min(dt, 0.05);
    this.elapsed += dt;
    this.input = input;
    const p = this.player;
    p.hurtTimer = Math.max(0, p.hurtTimer - dt);
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    p.rootTimer = Math.max(0, p.rootTimer - dt);
    const length = Math.hypot(input.x, input.y);
    let movement = length > 0 ? { x: input.x / Math.max(1, length), y: input.y / Math.max(1, length) } : { x: 0, y: 0 };
    if (length > 0.05) p.facing = direction({ x: 0, y: 0 }, movement);
    if (p.dashTimer > 0) movement = p.facing;
    const speed = p.speed * (p.dashTimer > 0 ? BALANCE.dash.multiplier : p.rootTimer > 0 ? 0.25 : 1);
    moveWithCollision(p, { x: movement.x * speed, y: movement.y * speed }, dt, BALANCE.player.radius, COURTYARD.obstacles);
    const regen = this.order.regen + (this.familiarDef.id === 'toad' ? 0.6 : 0);
    p.health = Math.min(p.maxHealth, p.health + regen * dt);
    const follow = { x: p.x - p.facing.x * 19 - 5, y: p.y - p.facing.y * 19 - 6 };
    this.familiar.x += (follow.x - this.familiar.x) * (1 - Math.exp(-5 * dt));
    this.familiar.y += (follow.y - this.familiar.y) * (1 - Math.exp(-5 * dt));
    updateEnemies(this, dt);
    updateCombat(this, dt);
    this.updatePickups(dt);
    this.visuals = this.visuals.filter(v => (v.ttl -= dt) > 0);
    this.enemies = this.enemies.filter(e => e.health > 0);
    if (this.elapsed >= this.duration && !this.result) this.finish(this.bossDefeated ? 'victory' : 'timeout');
  }
  private updatePickups(dt: number) {
    let xp = 0;
    this.pickups = this.pickups.filter(q => {
      const d = distance(this.player, q);
      if (d < this.player.pickupRadius) {
        const v = direction(q, this.player);
        q.x += v.x * Math.max(100, d * 6) * dt; q.y += v.y * Math.max(100, d * 6) * dt;
      }
      if (d > 8) return true;
      if (q.kind === 'xp') xp += q.value;
      else if (q.kind === 'coin') this.collectedCoins += q.value;
      else this.player.health = Math.min(this.player.maxHealth, this.player.health + q.value * (this.familiarDef.id === 'toad' ? 1.35 : 1));
      return false;
    });
    if (xp) this.gainXp(xp);
  }
  finish(reason: RunResult['reason']) {
    if (this.result) return this.result;
    const won = reason === 'victory';
    const rewards = BALANCE.rewards;
    const coins = Math.floor((this.collectedCoins + this.kills * rewards.killCoins + this.elapsed * rewards.secondCoins + (won ? rewards.victoryCoins : 0)) * (this.familiarDef.id === 'cat' ? 1.2 : 1));
    this.result = { id: this.id, won, seconds: Math.min(this.elapsed, this.duration), duration: this.duration, kills: this.kills, coins, fragments: won ? rewards.victoryFragments : Math.floor(this.kills / 30), level: this.player.level, familiar: this.familiarDef.id, mode: this.config.mode, spells: this.player.slots.map(s => ({ id: s.id, level: s.level, evolved: s.evolved })), date: new Date().toISOString(), reason };
    return this.result;
  }
}
