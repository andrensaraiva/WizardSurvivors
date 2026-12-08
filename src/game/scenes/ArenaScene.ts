import Phaser from 'phaser';
import { BALANCE } from '../../data/balance';
import { ENEMY_BY_ID } from '../../data/enemies';
import { SPELL_BY_ID } from '../../data/spells';
import type { Vec } from '../../data/types';
import { createRng } from '../../utils/math';
import { spellStats } from '../combat/rules';
import type { Run } from '../systems/Run';
import { COURTYARD } from '../world/courtyard';

export class ArenaScene extends Phaser.Scene {
  run: Run | null = null;
  onTick: (run: Run) => void = () => {};
  onPause: () => void = () => {};
  touch: Vec = { x: 0, y: 0 };
  speed = 1;
  reducedMotion = false;
  private actors = new Map<string, Phaser.GameObjects.Sprite>();
  private labels = new Map<number, Phaser.GameObjects.Text>();
  private fx!: Phaser.GameObjects.Graphics;
  private player!: Phaser.GameObjects.Sprite;
  private companion!: Phaser.GameObjects.Sprite;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private uiTimer = 0;
  private initialized = false;
  private padDash = false;
  constructor() { super('arena'); }
  preload() {
    const base = `${import.meta.env.BASE_URL}assets/`;
    for (const d of ['south', 'north', 'east', 'west', 'south-east', 'south-west', 'north-east', 'north-west']) this.load.image(`lia-${d}`, `${base}characters/lia/${d}.png`);
    for (const d of ['south', 'north', 'east', 'west']) for (let i = 0; i < 4; i++) this.load.image(`walk-${d}-${i}`, `${base}characters/lia/walk-${d}-${i}.png`);
    for (const id of ['owl', 'cat', 'toad', 'solar']) this.load.image(id, `${base}familiars/${id}.png`);
    for (const e of ['book', 'armor', 'spirit', 'spider', 'root', 'firefly', 'raven', 'golem']) this.load.image(e, `${base}enemies/${e}.png`);
    this.load.image('curator', `${base}bosses/curator.png`);
    this.load.image('terrain', `${base}tilesets/courtyard.png`);
    this.load.json('terrain-meta', `${base}tilesets/courtyard-metadata.json`);
    for (const prop of ['tree', 'fountain', 'bench', 'building', 'jar']) this.load.image(`prop-${prop}`, `${base}tilesets/props/${prop}.png`);
  }
  create() {
    this.makeFallbackTextures();
    this.drawWorld();
    this.fx = this.add.graphics().setDepth(1000);
    this.player = this.add.sprite(640, 480, 'lia-south').setOrigin(0.5, 0.8).setDepth(480);
    this.companion = this.add.sprite(619, 473, 'owl').setOrigin(0.5, 0.8).setDepth(474);
    for (const d of ['south', 'north', 'east', 'west']) {
      if (this.textures.exists(`walk-${d}-0`)) this.anims.create({ key: `walk-${d}`, frames: Array.from({ length: 4 }, (_, i) => ({ key: `walk-${d}-${i}` })), frameRate: 9, repeat: -1 });
    }
    this.cameras.main.setBounds(0, 0, BALANCE.worldWidth, BALANCE.worldHeight).setRoundPixels(true);
    this.cameras.main.startFollow(this.player, true, 1, 1);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,ESC,P') as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.on('keydown-SPACE', () => this.run?.dash());
    this.input.keyboard!.on('keydown-ESC', () => this.onPause());
    this.input.keyboard!.on('keydown-P', () => this.onPause());
    this.initialized = true;
  }
  setRun(run: Run | null) {
    this.run = run;
    if (!this.initialized) return;
    for (const sprite of this.actors.values()) sprite.destroy(); this.actors.clear();
    for (const label of this.labels.values()) label.destroy(); this.labels.clear();
    this.fx.clear();
    this.player.setPosition(640, 480).setAlpha(1);
    this.companion.setPosition(619, 473).setTexture(run?.familiarDef.id ?? 'owl');
    this.touch = { x: 0, y: 0 }; this.uiTimer = 0;
  }
  private makeFallbackTextures() {
    // Explicit development fallback if an exported asset is unavailable.
    const g = this.make.graphics({ x: 0, y: 0 });
    for (const [key, color] of [['book', 0xb58360], ['armor', 0x94a1ac], ['spirit', 0xa7bbca], ['spider', 0xaa93c6], ['root', 0x96a078], ['firefly', 0xcdb277], ['raven', 0x8d83a9], ['golem', 0x8d8c7e], ['owl', 0xbcaace], ['cat', 0xaaa0c8], ['toad', 0x96b887], ['solar', 0xecb166], ['curator', 0x9a7cab], ['lia-south', 0xa08ac5]] as [string, number][]) {
      if (this.textures.exists(key)) continue;
      g.clear().fillStyle(0x181c24).fillRect(4, 4, 16, 19).fillStyle(color).fillRect(5, 5, 14, 16).fillStyle(0xf5d9a0).fillRect(7, 9, 3, 3).fillRect(14, 9, 3, 3);
      g.generateTexture(key, 24, 24);
    }
    g.destroy();
  }
  private drawWorld() {
    const r = createRng(434);
    const ground = this.add.graphics().setDepth(-100);
    ground.fillStyle(0x273c36).fillRect(0, 0, BALANCE.worldWidth, BALANCE.worldHeight);
    for (let y = 0; y < BALANCE.worldHeight; y += 16) for (let x = 0; x < BALANCE.worldWidth; x += 16) {
      ground.fillStyle(r() > 0.5 ? 0x2b4139 : 0x2a3e37).fillRect(x, y, 16, 16);
      ground.fillStyle(0x3a4e40, 0.65).fillRect(x + Math.floor(r() * 13), y + Math.floor(r() * 13), 2, 1);
    }
    const path = (x: number, y: number, w: number, h: number) => {
      ground.fillStyle(0x293532).fillRect(x - 3, y - 3, w + 6, h + 6);
      for (let yy = y; yy < y + h; yy += 16) for (let xx = x; xx < x + w; xx += 16) {
        ground.fillStyle(r() > 0.45 ? 0x53535a : 0x4c5053).fillRect(xx, yy, 15, 15);
        ground.fillStyle(0x626167, 0.5).fillRect(xx + 2, yy + 2, 11, 1);
        ground.fillStyle(0x333d3a).fillRect(xx + 13, yy + 8, 1, 3);
      }
    };
    path(608, 48, 64, 864); path(64, 448, 1152, 64);
    path(512, 304, 240, 32); path(512, 304, 32, 144); path(720, 304, 32, 144);
    this.drawGeneratedTerrain();
    const scenery = this.add.graphics();
    for (const o of COURTYARD.obstacles) {
      const { x, y, w, h } = o;
      scenery.fillStyle(0x122824, 0.45).fillEllipse(x + w / 2 + 5, y + h / 2 + 8, w + 14, h + 13);
      if (this.textures.exists(`prop-${o.kind}`)) {
        const sprite = this.add.image(x + w / 2, y + h, `prop-${o.kind}`).setOrigin(0.5, 0.85).setDepth(y + h);
        if (o.kind === 'bench') sprite.setScale(0.75);
        if (o.kind === 'building') sprite.setDisplaySize(w + 14, h + 60);
        continue;
      }
      if (o.kind === 'tree') {
        const g = this.add.graphics().setDepth(y + h);
        g.fillStyle(0x5e4840).fillRect(x + 6, y - 8, 6, 22).fillStyle(0x1d302e).fillRect(x - 11, y - 33, 39, 30).fillStyle(0x355046).fillRect(x - 8, y - 38, 33, 26).fillStyle(0x435c4b).fillRect(x - 4, y - 40, 22, 14).fillStyle(0x537259).fillRect(x - 1, y - 37, 12, 3);
      } else if (o.kind === 'fountain') {
        const g = this.add.graphics().setDepth(y + h);
        g.fillStyle(0x333a43).fillRect(x - 3, y - 3, w + 6, h + 6).fillStyle(0x73727a).fillRect(x, y, w, h).fillStyle(0x36585f).fillRect(x + 5, y + 5, w - 10, h - 10).fillStyle(0x69989b).fillRect(x + 8, y + 7, w - 16, 3).fillStyle(0x99939a).fillRect(x + 23, y - 12, 10, 30).fillStyle(0xadc6c0).fillRect(x + 20, y - 15, 16, 5);
      } else if (o.kind === 'bench') {
        const g = this.add.graphics().setDepth(y + h);
        g.fillStyle(0x302c31).fillRect(x + 3, y + 2, 3, 10).fillRect(x + w - 6, y + 2, 3, 10).fillStyle(0x8c7159).fillRect(x, y - 5, w, 5).fillRect(x, y + 2, w, 4);
      } else {
        const g = this.add.graphics().setDepth(y + h);
        g.fillStyle(0x4a4a51).fillRect(x, y - 35, w, h + 35).fillStyle(0x33323d).fillRect(x - 6, y - 55, w + 12, 40).fillStyle(0x514459).fillRect(x + 2, y - 58, w - 4, 9);
        for (let i = 15; i < w - 10; i += 30) g.fillStyle(0x252a32).fillRect(x + i, y - 5, 12, 21).fillStyle(0xc5a579).fillRect(x + i + 3, y, 6, 12);
      }
    }
    scenery.setDepth(-80);
    for (const [x, y] of [[590, 430], [690, 430], [590, 535], [690, 535], [590, 290], [690, 290], [450, 435], [810, 435], [450, 530], [810, 530], [590, 710], [690, 710]]) {
      const light = this.add.graphics().setDepth(y);
      light.fillStyle(0xd5ad64, 0.05).fillCircle(x, y - 12, 26).fillStyle(0xe9bd73, 0.1).fillCircle(x, y - 12, 14).fillStyle(0x34343a).fillRect(x - 1, y - 18, 3, 22).fillStyle(0x99784f).fillRect(x - 4, y - 23, 9, 11).fillStyle(0xffdc8d).fillRect(x - 2, y - 21, 5, 6);
    }
    for (let i = 0; i < 90; i++) {
      const x = r() * BALANCE.worldWidth, y = r() * BALANCE.worldHeight;
      ground.fillStyle(r() > 0.5 ? 0x7d8f76 : 0x8a749b, 0.55).fillRect(x, y, 2, 2);
    }
  }
  private drawGeneratedTerrain() {
    if (!this.textures.exists('terrain') || !this.cache.json.exists('terrain-meta')) return;
    type Tile = { corners: Record<'NW' | 'NE' | 'SW' | 'SE', string>; bounding_box: { x: number; y: number; width: number; height: number } };
    const metadata = this.cache.json.get('terrain-meta') as { tileset_data: { tiles: Tile[] } };
    const source = this.textures.get('terrain').getSourceImage() as HTMLImageElement;
    const texture = this.textures.createCanvas('world-ground', BALANCE.worldWidth, BALANCE.worldHeight);
    if (!texture) return;
    const ctx = texture.context;
    ctx.imageSmoothingEnabled = false;
    const stone = (x: number, y: number) => (
      x >= 608 && x <= 672 && y >= 48 && y <= 912 ||
      y >= 448 && y <= 512 && x >= 64 && x <= 1216 ||
      x >= 512 && x <= 752 && y >= 304 && y <= 336 ||
      x >= 512 && x <= 544 && y >= 304 && y <= 448 ||
      x >= 720 && x <= 752 && y >= 304 && y <= 448
    ) ? 'upper' : 'lower';
    for (let y = 0; y < BALANCE.worldHeight; y += 16) for (let x = 0; x < BALANCE.worldWidth; x += 16) {
      const corners = { NW: stone(x, y), NE: stone(x + 16, y), SW: stone(x, y + 16), SE: stone(x + 16, y + 16) };
      const tile = metadata.tileset_data.tiles.find(t => (['NW', 'NE', 'SW', 'SE'] as const).every(k => t.corners[k] === corners[k]));
      if (!tile) continue;
      const b = tile.bounding_box;
      ctx.drawImage(source, b.x, b.y, b.width, b.height, x, y, 16, 16);
    }
    ctx.fillStyle = 'rgba(17, 27, 31, 0.25)'; ctx.fillRect(0, 0, BALANCE.worldWidth, BALANCE.worldHeight);
    texture.refresh();
    this.add.image(0, 0, 'world-ground').setOrigin(0).setDepth(-99);
  }
  update(_time: number, delta: number) {
    if (!this.initialized || !this.run) return;
    const run = this.run;
    const pad = navigator.getGamepads?.()?.[0];
    const axis = (n = 0) => Math.abs(n) > 0.18 ? n : 0;
    const x = Number(this.keys.D.isDown || this.keys.RIGHT.isDown) - Number(this.keys.A.isDown || this.keys.LEFT.isDown) + this.touch.x + axis(pad?.axes[0]);
    const y = Number(this.keys.S.isDown || this.keys.DOWN.isDown) - Number(this.keys.W.isDown || this.keys.UP.isDown) + this.touch.y + axis(pad?.axes[1]);
    if (pad?.buttons[0]?.pressed && !this.padDash) run.dash();
    this.padDash = !!pad?.buttons[0]?.pressed;
    let remaining = Math.min(delta / 1000, 0.1) * this.speed;
    while (remaining > 0) { const dt = Math.min(1 / 60, remaining); run.step(dt, { x, y }); remaining -= dt; }
    this.renderRun(run);
    this.uiTimer += delta;
    if (this.uiTimer > 80 || run.paused || run.result) { this.onTick(run); this.uiTimer = 0; }
  }
  private renderRun(run: Run) {
    const p = run.player;
    const d = Math.abs(p.facing.x) > Math.abs(p.facing.y) ? p.facing.x > 0 ? 'east' : 'west' : p.facing.y > 0 ? 'south' : 'north';
    const moving = Math.hypot(run.input.x, run.input.y) > 0.1 && !run.paused && !run.result;
    if (moving && this.anims.exists(`walk-${d}`)) this.player.play(`walk-${d}`, true);
    else { this.player.stop(); this.player.setTexture(`lia-${d}`); }
    this.player.setPosition(Math.round(p.x), Math.round(p.y)).setDepth(p.y + 1).setAlpha(p.hurtTimer > 0 ? Math.sin(run.elapsed * 40) > 0 ? 0.5 : 1 : 1);
    this.companion.setPosition(Math.round(run.familiar.x), Math.round(run.familiar.y - Math.sin(run.elapsed * 5) * 2)).setDepth(run.familiar.y + 1);
    const active = new Set<string>();
    const actor = (key: string, texture: string, x: number, y: number, alpha = 1, scale = 1) => {
      active.add(key); let sprite = this.actors.get(key);
      if (!sprite) { sprite = this.add.sprite(x, y, texture).setOrigin(0.5, 0.8); this.actors.set(key, sprite); }
      sprite.setPosition(Math.round(x), Math.round(y)).setDepth(y).setAlpha(alpha).setScale(scale);
      return sprite;
    };
    this.fx.clear();
    for (const e of run.enemies) {
      const def = ENEMY_BY_ID[e.id];
      const s = actor(`e${e.uid}`, e.boss ? 'curator' : e.id, e.x, e.y + (e.id === 'spirit' || e.id === 'book' ? Math.sin(run.elapsed * 5 + e.uid) * 1.5 : 0), e.id === 'spirit' ? 0.8 : 1);
      if (e.status.freeze) s.setTint(0x9cddec); else if (e.status.burn) s.setTint(0xf5b08b); else s.clearTint();
      if (!e.boss && e.health < e.maxHealth) this.fx.fillStyle(0x20252d).fillRect(e.x - 8, e.y - 25, 16, 2).fillStyle(0xa8b57e).fillRect(e.x - 8, e.y - 25, 16 * e.health / e.maxHealth, 2);
      if (e.phase === 1 && (def.behavior === 'dive' || def.behavior === 'dash')) this.fx.lineStyle(1, 0xd8b07c, 0.6).strokeCircle(e.x, e.y, 12);
      if (e.status.curse) this.fx.lineStyle(1, 0xb98cdd, 0.6).strokeCircle(e.x, e.y - 8, 10);
    }
    for (const jar of run.jars) if (jar.health > 0) {
      if (this.textures.exists('prop-jar')) actor(`jar${jar.uid}`, 'prop-jar', jar.x, jar.y, 1, 0.6);
      else this.fx.fillStyle(0x30272f).fillRect(jar.x - 5, jar.y - 9, 10, 12).fillStyle(0x98705e).fillRect(jar.x - 4, jar.y - 8, 8, 9).fillStyle(0xc7a177).fillRect(jar.x - 3, jar.y - 10, 6, 2);
    }
    for (const q of run.pickups) {
      const color = q.kind === 'xp' ? 0xa5c1d6 : q.kind === 'coin' ? 0xebc47a : 0xd58b9b;
      this.fx.fillStyle(color, 0.16).fillCircle(q.x, q.y, 5).fillStyle(color).fillRect(q.x - 1, q.y - 2, 3, 4);
    }
    for (const shot of run.shots) {
      this.fx.fillStyle(shot.color, 0.18).fillCircle(shot.x, shot.y, shot.radius + 3).fillStyle(shot.color).fillCircle(shot.x, shot.y, shot.radius).fillStyle(0xffedcb).fillRect(shot.x - 1, shot.y - 1, 2, 2);
      if (shot.spell === 'frost') this.fx.lineStyle(2, shot.color).lineBetween(shot.x, shot.y, shot.x - shot.velocity.x * 0.04, shot.y - shot.velocity.y * 0.04);
    }
    for (const z of run.zones) {
      this.fx.fillStyle(z.kind === 'roots' ? 0x9abe84 : 0xa9c9bf, 0.13).fillCircle(z.x, z.y, z.radius).lineStyle(1, z.kind === 'roots' ? 0x9abe84 : 0xa9c9bf, 0.6).strokeCircle(z.x, z.y, z.radius * (0.8 + Math.sin(run.elapsed * 4) * 0.1));
      for (let i = 0; i < 5; i++) { const a = run.elapsed * 2 + i * 1.25; this.fx.lineBetween(z.x + Math.cos(a) * 8, z.y + Math.sin(a) * 8, z.x + Math.cos(a + 0.5) * z.radius, z.y + Math.sin(a + 0.5) * z.radius); }
    }
    for (const h of run.hazards) {
      this.fx.fillStyle(h.fired ? 0xd998b6 : 0xb57386, h.fired ? 0.4 : 0.15).fillCircle(h.x, h.y, h.radius).lineStyle(1, 0xf1a0b1, h.fired ? 1 : 0.6).strokeCircle(h.x, h.y, h.radius);
      if (!h.fired) this.fx.lineStyle(1, 0xf1a0b1, 0.5).strokeCircle(h.x, h.y, h.radius * Math.max(0, 1 - h.delay / 1.35));
    }
    for (const slot of p.slots) if (SPELL_BY_ID[slot.id].behavior === 'orbit') {
      const stats = spellStats(slot);
      for (let i = 0; i < stats.count; i++) {
        const a = run.elapsed * stats.speed + i / stats.count * Math.PI * 2;
        const x = p.x + Math.cos(a) * stats.range, y = p.y + Math.sin(a) * stats.range;
        this.fx.fillStyle(stats.color, 0.12).fillCircle(x, y, 8).fillStyle(stats.color).fillCircle(x, y, 3);
      }
    }
    const liveLabels = new Set<number>();
    for (const v of run.visuals) {
      const alpha = v.ttl / v.maxTtl;
      if (v.kind === 'hit' && v.text && !this.reducedMotion) {
        liveLabels.add(v.uid); let label = this.labels.get(v.uid);
        if (!label) { label = this.add.text(v.x, v.y - 22, v.text, { fontFamily: 'monospace', fontSize: '7px', color: '#f3dfb8', stroke: '#20212b', strokeThickness: 2 }).setDepth(1001); this.labels.set(v.uid, label); }
        label.setY(v.y - 20 - (1 - alpha) * 12).setAlpha(alpha);
      } else if (v.kind === 'ring') this.fx.lineStyle(2, v.color, alpha).strokeCircle(v.x, v.y, (v.radius ?? 18) * (1 - alpha * 0.75));
      else if (v.kind === 'line' && v.to) this.fx.lineStyle(1, v.color, alpha).lineBetween(v.x, v.y - 6, v.to.x, v.to.y - 6);
      else if (v.kind === 'death') for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; this.fx.fillStyle(v.color, alpha).fillRect(v.x + Math.cos(a) * (1 - alpha) * 16, v.y + Math.sin(a) * (1 - alpha) * 16, 2, 2); }
    }
    for (const [id, label] of this.labels) if (!liveLabels.has(id)) { label.destroy(); this.labels.delete(id); }
    for (const [key, sprite] of this.actors) if (!active.has(key)) { sprite.destroy(); this.actors.delete(key); }
  }
}
