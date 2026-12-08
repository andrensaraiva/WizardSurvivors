import { expect, test, type Page } from '@playwright/test';
import type { ArenaScene } from '../../src/game/scenes/ArenaScene';
import type { AcademyUI } from '../../src/ui/AcademyUI';
import type { SaveStore } from '../../src/save/SaveStore';

declare global { interface Window { __spellbound: { scene: ArenaScene; ui: AcademyUI; save: SaveStore } } }
async function start(page: Page) {
  await page.goto('/?dev=1');
  await page.waitForFunction(() => window.__spellbound?.scene.sys.isActive());
  await page.getByRole('button', { name: 'Iniciar expedição' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Selar meu vínculo e jogar' }).click();
  await expect(page.locator('#play-screen')).toBeVisible();
  const canvas = (await page.locator('#game-canvas canvas').boundingBox())!;
  expect(canvas.width).toBeGreaterThan(200);
  expect(canvas.height).toBeGreaterThan(100);
}
test('renders the academy, loads exported sprites and exposes functioning menus', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  const failed: string[] = [];
  page.on('response', r => { if (r.status() >= 400) failed.push(r.url()); });
  await page.goto('/?dev=1');
  await expect(page.getByRole('heading', { name: 'Sua próxima aventura começa aqui.' })).toBeVisible();
  await page.waitForFunction(() => window.__spellbound?.scene.sys.isActive());
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(overflow).toBe(false);
  const visibleImages = await page.locator('#main-content img').evaluateAll(imgs => imgs.every(i => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0));
  expect(visibleImages).toBe(true);
  await page.screenshot({ path: `test-results/academy-${testInfo.project.name}.png`, fullPage: true });
  if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: 'Abrir menu' }).click();
  await page.locator('.nav-item[data-page="grimoire"]').click();
  await expect(page.getByRole('heading', { name: 'Seu grimório arcano.' })).toBeVisible();
  await expect(page.locator('.spell-grid .collection-card')).toHaveCount(8);
  expect(errors).toEqual([]); expect(failed).toEqual([]);
});
test('moves, dashes, pauses, upgrades, records rewards once and restores the save', async ({ page }, testInfo) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await start(page);
  const x = await page.evaluate(() => window.__spellbound.scene.run!.player.x);
  if (testInfo.project.name === 'desktop') {
    await page.keyboard.down('d'); await page.waitForTimeout(500); await page.keyboard.up('d');
  } else {
    const box = (await page.locator('#joystick').boundingBox())!;
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: box.x + box.width, y: box.y + box.height / 2 }] });
    await page.waitForTimeout(500);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  expect(await page.evaluate(() => window.__spellbound.scene.run!.player.x)).toBeGreaterThan(x + 10);
  await page.locator('#dash-button').click();
  expect(await page.evaluate(() => window.__spellbound.scene.run!.player.dashCooldown)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Pausar' }).click();
  const before = await page.evaluate(() => window.__spellbound.scene.run!.elapsed);
  await page.waitForTimeout(250);
  expect(await page.evaluate(() => window.__spellbound.scene.run!.elapsed)).toBe(before);
  await page.getByRole('button', { name: 'Continuar expedição' }).click();
  await page.evaluate(() => window.__spellbound.scene.run!.gainXp(20));
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('.level-choice')).toHaveCount(3);
  await page.locator('.level-choice').first().click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.screenshot({ path: `test-results/gameplay-${testInfo.project.name}.png`, fullPage: true });
  await page.getByRole('button', { name: 'Pausar' }).click();
  await page.getByRole('button', { name: 'Encerrar e receber recompensas' }).click();
  await expect(page.getByRole('heading', { name: 'Sua magia ficou mais forte.' })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar à academia' }).click();
  expect(await page.evaluate(() => window.__spellbound.save.data.games)).toBe(1);
  await page.reload();
  await page.waitForFunction(() => !!window.__spellbound);
  expect(await page.evaluate(() => window.__spellbound.save.data.games)).toBe(1);
  expect(errors).toEqual([]);
});
test('rejects invalid imports without losing progress', async ({ page }, testInfo) => {
  await page.goto('/?dev=1');
  if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: 'Abrir menu' }).click();
  await page.locator('.nav-item[data-page="settings"]').click();
  await page.getByRole('button', { name: 'Importar save', exact: true }).click();
  await page.getByRole('textbox', { name: 'Cole seu save' }).fill('{"version": 999}');
  await page.getByRole('button', { name: 'Validar e importar' }).click();
  await expect(page.getByRole('alert')).toContainText('Arquivo inválido');
  expect(await page.evaluate(() => window.__spellbound.save.data.games)).toBe(0);
});

test('shows boss telegraphs, phase two and a saved victory', async ({ page }) => {
  await start(page);
  // Inject only the clock/health to inspect later UI states. The complete-run
  // simulation tests exercise the full unmodified combat and progression loop.
  await page.evaluate(() => { const run = window.__spellbound.scene.run!; run.elapsed = run.duration * run.bossThreshold; });
  await expect(page.locator('#boss-hud')).toBeVisible();
  await page.evaluate(() => { const run = window.__spellbound.scene.run!; run.boss!.health = run.boss!.maxHealth * 0.4; run.boss!.timer = 0; });
  await expect(page.locator('#boss-phase')).toContainText('FASE II');
  await page.waitForFunction(() => { const r = window.__spellbound.scene.run!; return r.shots.some(s => s.hostile) || r.hazards.length > 0; });
  await page.evaluate(() => { const r = window.__spellbound.scene.run!; r.damage(r.boss!, 99999); });
  await expect(page.getByRole('heading', { name: 'Uma nova lenda começa.' })).toBeVisible();
  expect(await page.evaluate(() => window.__spellbound.save.data.victories)).toBe(1);
});
