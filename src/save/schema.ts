import { BALANCE, type UpgradeId } from '../data/balance';
import { FAMILIARS } from '../data/familiars';
import { ORDERS } from '../data/orders';
import { SPELL_BY_ID } from '../data/spells';
import { ENEMY_BY_ID } from '../data/enemies';
import type { RunResult } from '../game/entities/types';

export interface SaveData {
  version: 1; coins: number; fragments: number; accountXp: number;
  order: string; familiar: string; admitted: boolean;
  upgrades: Record<UpgradeId, number>; bonds: Record<string, number>;
  games: number; victories: number; kills: number; discovered: string[];
  history: RunResult[]; settings: { sound: boolean; reducedMotion: boolean };
}
export const freshSave = (): SaveData => ({
  version: 1, coins: 0, fragments: 0, accountXp: 0, order: 'zenith', familiar: 'owl', admitted: false,
  upgrades: { health: 0, damage: 0, speed: 0, cooldown: 0 }, bonds: {}, games: 0, victories: 0, kills: 0,
  discovered: [], history: [], settings: { sound: true, reducedMotion: false },
});
const int = (n: unknown, max = 1e9): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= max;
const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
function validResult(v: unknown): v is RunResult {
  if (!obj(v)) return false;
  return typeof v.id === 'string' && v.id.length <= 100 && typeof v.won === 'boolean' &&
    typeof v.seconds === 'number' && Number.isFinite(v.seconds) && v.seconds >= 0 && v.seconds <= 900.1 &&
    (v.duration === 180 || v.duration === 900) && int(v.kills) && int(v.coins) && int(v.fragments) && int(v.level, 1000) &&
    typeof v.familiar === 'string' && FAMILIARS.some(f => f.id === v.familiar) &&
    (v.mode === 'demo' || v.mode === 'standard') && typeof v.date === 'string' && Number.isFinite(Date.parse(v.date)) &&
    ['defeat', 'victory', 'timeout', 'abandon'].includes(String(v.reason)) && Array.isArray(v.spells) && v.spells.length <= BALANCE.maxSpells &&
    v.spells.every(s => obj(s) && typeof s.id === 'string' && !!SPELL_BY_ID[s.id] && int(s.level, 5) && s.level >= 1 && typeof s.evolved === 'boolean');
}
export function parseSave(input: string): SaveData | null {
  try {
    if (input.length > 1_000_000) return null;
    const d: unknown = JSON.parse(input);
    if (!obj(d) || d.version !== 1) return null;
    if (!['coins', 'fragments', 'accountXp', 'games', 'victories', 'kills'].every(k => int(d[k]))) return null;
    if (!ORDERS.some(o => o.id === d.order) || !FAMILIARS.some(f => f.id === d.familiar && f.unlock < 99) || typeof d.admitted !== 'boolean') return null;
    if (!obj(d.upgrades) || !Object.keys(freshSave().upgrades).every(k => int((d.upgrades as Record<string, unknown>)[k], BALANCE.permanent.cap))) return null;
    if (!obj(d.bonds) || !Object.entries(d.bonds).every(([k, v]) => FAMILIARS.some(f => f.id === k) && int(v, 100000))) return null;
    if (!Array.isArray(d.discovered) || !d.discovered.every(k => typeof k === 'string' && !!ENEMY_BY_ID[k])) return null;
    if (!Array.isArray(d.history) || d.history.length > 20 || !d.history.every(validResult)) return null;
    if (!obj(d.settings) || typeof d.settings.sound !== 'boolean' || typeof d.settings.reducedMotion !== 'boolean') return null;
    // Reconstruct known fields. Imported object prototypes and unknown fields are discarded.
    const defaults = freshSave();
    return { ...defaults, coins: d.coins as number, fragments: d.fragments as number, accountXp: d.accountXp as number,
      order: d.order as string, familiar: d.familiar as string, admitted: d.admitted,
      upgrades: Object.fromEntries(Object.keys(defaults.upgrades).map(k => [k, (d.upgrades as Record<string, number>)[k]])) as SaveData['upgrades'],
      bonds: { ...d.bonds } as Record<string, number>, games: d.games as number, victories: d.victories as number, kills: d.kills as number,
      discovered: [...new Set(d.discovered)] as string[], history: d.history as RunResult[],
      settings: { sound: d.settings.sound, reducedMotion: d.settings.reducedMotion },
    };
  } catch { return null; }
}
