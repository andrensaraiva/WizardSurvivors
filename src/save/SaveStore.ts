import { BALANCE, type UpgradeId } from '../data/balance';
import type { RunResult } from '../game/entities/types';
import { freshSave, parseSave, type SaveData } from './schema';

export const SAVE_KEY = 'spellbound-academy.save.v1';
export interface StorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void }
export class SaveStore {
  data: SaveData;
  warning = '';
  constructor(private storage?: StorageLike) {
    this.data = freshSave();
    try {
      const raw = storage?.getItem(SAVE_KEY);
      const current = raw ? parseSave(raw) : null;
      if (current) this.data = current;
      else if (raw) {
        const backup = storage?.getItem(`${SAVE_KEY}.backup`);
        this.data = (backup && parseSave(backup)) || freshSave();
        this.warning = 'O save principal está inválido. Tentamos recuperar o backup; exporte seu progresso nas configurações.';
        storage?.setItem(`${SAVE_KEY}.corrupt`, raw);
      }
      if (!storage) this.warning = 'Armazenamento indisponível. Seu progresso dura esta sessão; exporte-o nas configurações.';
    } catch { this.warning = 'Não foi possível ler o armazenamento. Exporte seu progresso nas configurações.'; }
  }
  persist() {
    if (!this.storage) return false;
    try {
      const previous = this.storage.getItem(SAVE_KEY);
      if (previous && parseSave(previous)) this.storage.setItem(`${SAVE_KEY}.backup`, previous);
      this.storage.setItem(SAVE_KEY, JSON.stringify(this.data));
      return true;
    } catch { this.warning = 'O navegador não conseguiu salvar. Exporte seu progresso nas configurações.'; return false; }
  }
  import(text: string) {
    const parsed = parseSave(text);
    if (!parsed) return false;
    this.data = parsed;
    this.persist();
    return true;
  }
  export() { return JSON.stringify(this.data, null, 2); }
  upgradeCost(id: UpgradeId) { return Math.floor(BALANCE.permanent.cost * Math.pow(BALANCE.permanent.costGrowth, this.data.upgrades[id])); }
  buyUpgrade(id: UpgradeId) {
    if (!Object.hasOwn(this.data.upgrades, id)) return false;
    const cost = this.upgradeCost(id);
    if (this.data.upgrades[id] >= BALANCE.permanent.cap || this.data.coins < cost) return false;
    this.data.coins -= cost; this.data.upgrades[id]++; this.persist(); return true;
  }
  record(result: RunResult, discovered: string[]) {
    if (this.data.history.some(r => r.id === result.id)) return false;
    this.data.coins += result.coins; this.data.fragments += result.fragments;
    this.data.accountXp += result.kills + (result.won ? 150 : 0);
    this.data.games++; this.data.victories += Number(result.won); this.data.kills += result.kills;
    this.data.bonds[result.familiar] = (this.data.bonds[result.familiar] ?? 0) + Math.max(1, Math.floor(result.seconds / 30));
    this.data.discovered = [...new Set([...this.data.discovered, ...discovered])];
    this.data.history = [result, ...this.data.history].slice(0, 20);
    this.persist();
    return true;
  }
}
