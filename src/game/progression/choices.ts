import { ARTIFACTS } from '../../data/artifacts';
import { BALANCE } from '../../data/balance';
import { SPELLS, SPELL_BY_ID } from '../../data/spells';
import { canEvolve } from '../combat/rules';
import type { Choice } from '../entities/types';
import type { Run } from '../systems/Run';

export function generateChoices(run: Run): Choice[] {
  const pool: Choice[] = [];
  for (const s of SPELLS) {
    const slot = run.player.slots.find(p => p.id === s.id);
    if (slot && canEvolve(slot, run.artifacts)) {
      pool.push({ id: s.id, kind: 'evolution', name: s.evolution, description: s.evolutionDescription, icon: s.icon, color: s.color });
    } else if ((!slot && run.player.slots.length < BALANCE.maxSpells) || (slot && slot.level < BALANCE.maxSpellLevel)) {
      pool.push({ id: s.id, kind: 'spell', name: s.name, description: slot ? `Mais dano, alcance e frequência. ${s.description}` : s.description, icon: s.icon, color: s.color, level: (slot?.level ?? 0) + 1 });
    }
  }
  if (run.player.level >= 5) {
    for (const a of ARTIFACTS) {
      if (!run.artifacts.includes(a.id) && run.player.slots.some(s => SPELL_BY_ID[s.id].artifact === a.id)) {
        pool.push({ id: a.id, kind: 'artifact', name: a.name, description: 'Relíquia: permite evoluir o feitiço correspondente no nível V.', icon: a.icon, color: 0xe3c281 });
      }
    }
  }
  pool.push(
    { id: 'vitality', kind: 'passive', name: 'Alento Vital', description: '+15 de vida máxima e recupera 30 de vida.', icon: '♥', color: 0xd496a0 },
    { id: 'power', kind: 'passive', name: 'Foco Arcano', description: '+10% de dano em todos os feitiços.', icon: '✦', color: 0xc2a6e0 },
    { id: 'haste', kind: 'passive', name: 'Passos de Brisa', description: '+6% de movimento e +8 de alcance de coleta.', icon: '➶', color: 0xa3cfae },
  );
  // Fisher–Yates is deterministic with the run seed; never duplicate an offer.
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(run.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, 3);
}

export function applyChoice(run: Run, index: number): boolean {
  if (run.paused !== 'level' || !Number.isInteger(index) || !run.choices[index]) return false;
  const choice = run.choices[index];
  const p = run.player;
  if (choice.kind === 'spell') {
    const slot = p.slots.find(s => s.id === choice.id);
    if (slot) slot.level++; else p.slots.push({ id: choice.id, level: 1, evolved: false, timer: 0 });
  } else if (choice.kind === 'evolution') {
    const slot = p.slots.find(s => s.id === choice.id);
    if (slot) slot.evolved = true;
  } else if (choice.kind === 'artifact') run.artifacts.push(choice.id);
  else if (choice.id === 'vitality') { p.maxHealth += 15; p.health = Math.min(p.maxHealth, p.health + 30); }
  else if (choice.id === 'power') p.damageMultiplier += 0.1;
  else if (choice.id === 'haste') { p.speed *= 1.06; p.pickupRadius += 8; }
  run.pendingLevels--;
  run.choices = [];
  run.paused = null;
  run.presentLevel();
  return true;
}
