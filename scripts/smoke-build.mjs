import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

const root = resolve('dist');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (!path.startsWith('/WizardSurvivors/')) { res.writeHead(404).end(); return; }
    const file = resolve(root, path.slice('/WizardSurvivors/'.length) || 'index.html');
    if (!file.startsWith(root + '/') && !file.startsWith(root + '\\')) { res.writeHead(403).end(); return; }
    const bytes = await readFile(file);
    res.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream' }).end(bytes);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${new URL(r.url()).pathname}`); });
  await page.goto(`http://127.0.0.1:${server.address().port}/WizardSurvivors/?dev=1`);
  await page.getByRole('heading', { name: 'Sua próxima aventura começa aqui.' }).waitFor();
  await page.waitForFunction(() => document.querySelector('#game-canvas canvas')?.width > 0);
  assert.equal(await page.evaluate(() => '__spellbound' in window), false, 'Debug hooks must not ship');
  await page.getByRole('button', { name: 'Iniciar expedição' }).click();
  await page.getByRole('button', { name: 'Selar meu vínculo e jogar' }).click();
  await page.waitForFunction(() => document.querySelector('#game-canvas canvas').getBoundingClientRect().width > 200);
  await page.getByRole('button', { name: 'Pausar' }).click();
  await page.getByRole('button', { name: 'Encerrar e receber recompensas' }).click();
  await page.getByRole('heading', { name: 'Sua magia ficou mais forte.' }).waitFor();
  assert.deepEqual(errors, [], 'Production resources and runtime must load without errors');
  console.log('Production smoke passed: /WizardSurvivors/, assets, game canvas, results and no debug hooks.');
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
