import { describe, expect, it } from 'vitest';
import { SaveStore, SAVE_KEY, type StorageLike } from '../src/save/SaveStore';
import { freshSave, parseSave } from '../src/save/schema';
import { Run } from '../src/game/systems/Run';

const memory = (): StorageLike => { const data = new Map<string, string>(); return { getItem: k => data.get(k) ?? null, setItem: (k, v) => { data.set(k, v); } }; };
describe('Local saves and rewards', () => {
  it('round-trips progress, preserves a backup, and rejects corrupt or hostile input', () => {
    const storage = memory(); const store = new SaveStore(storage);
    store.persist(); store.data.coins = 120; store.persist();
    expect(new SaveStore(storage).data.coins).toBe(120);
    expect(parseSave(storage.getItem(`${SAVE_KEY}.backup`)!)).toEqual(freshSave());
    for (const text of ['{', '{}', '{"version":99}', JSON.stringify({ ...freshSave(), coins: -1 }), JSON.stringify({ ...freshSave(), upgrades: { ...freshSave().upgrades, damage: 100 } }), JSON.stringify({ ...freshSave(), familiar: 'missing' })]) expect(store.import(text)).toBe(false);
    expect(store.data.coins).toBe(120);
  });
  it('recovers from a damaged main save without deleting the corrupt data', () => {
    const storage = memory(); storage.setItem(SAVE_KEY, '{broken'); storage.setItem(`${SAVE_KEY}.backup`, JSON.stringify({ ...freshSave(), coins: 88 }));
    const store = new SaveStore(storage);
    expect(store.data.coins).toBe(88); expect(store.warning).toContain('inválido');
    expect(storage.getItem(`${SAVE_KEY}.corrupt`)).toBe('{broken');
  });
  it('handles storage failures while retaining an exportable session', () => {
    const store = new SaveStore({ getItem: () => { throw Error('Denied'); }, setItem: () => { throw Error('Full'); } });
    store.data.coins = 50; expect(store.persist()).toBe(false);
    expect(parseSave(store.export())?.coins).toBe(50);
  });
  it('deduplicates a result, awards currency/bond and reloads full run history', () => {
    const store = new SaveStore(memory());
    const run = new Run({ mode: 'demo', order: 'ember', familiar: 'owl', upgrades: store.data.upgrades, seed: 23 });
    run.kills = 50; run.elapsed = 100; const result = run.finish('victory');
    expect(store.record(result, ['book'])).toBe(true); expect(store.record(result, ['book'])).toBe(false);
    expect(store.data.games).toBe(1); expect(store.data.coins).toBe(result.coins);
    expect(store.data.bonds.owl).toBe(3); expect(store.data.discovered).toEqual(['book']);
    expect(parseSave(store.export())?.history).toHaveLength(1);
  });
  it('charges the right upgrade cost and enforces funds and level caps', () => {
    const store = new SaveStore(memory());
    expect(store.buyUpgrade('health')).toBe(false);
    store.data.coins = 10000;
    for (let i = 0; i < 5; i++) { const cost = store.upgradeCost('health'), coins = store.data.coins; expect(store.buyUpgrade('health')).toBe(true); expect(store.data.coins).toBe(coins - cost); }
    expect(store.buyUpgrade('health')).toBe(false); expect(store.data.upgrades.health).toBe(5);
  });
});
