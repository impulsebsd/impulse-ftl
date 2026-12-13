import { describe, expect, it } from 'vitest';
import { createInitialSimState, stepSim } from '../sim';
import { clearRunSave, formatContinueLabel, loadRunSave, parseRunSave, saveRun, type RunSaveStorage } from './runSave';

function memory(): RunSaveStorage & { readonly map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

describe('voyage continue slot', () => {
  it('round-trips a live voyage and ignores the title screen', () => {
    const storage = memory();
    const title = createInitialSimState(4, 'standard', 'vanguard_a', 'title');
    saveRun(storage, title);
    expect(loadRunSave(storage)).toBeNull();

    let voyage = stepSim(title, [{ type: 'open_hangar' }, { type: 'set_difficulty', difficulty: 'veteran' }, { type: 'launch_hangar_ship' }], false).state;
    voyage = stepSim(voyage, [{ type: 'debug_jump_next_battle' }], false).state;
    saveRun(storage, voyage);
    const loaded = loadRunSave(storage);
    expect(loaded).not.toBeNull();
    expect(loaded!.state.mode).toBe('combat');
    expect(loaded!.state.difficulty).toBe('veteran');
    expect(loaded!.state.player.blueprintId).toBe(voyage.player.blueprintId);
    expect(loaded!.state.enemy?.blueprintId).toBe(voyage.enemy?.blueprintId);
    expect(formatContinueLabel(loaded!.summary)).toContain('SEC');
    expect(formatContinueLabel(loaded!.summary)).toContain('VET');
  });

  it('rejects corrupt payloads and clears on request', () => {
    const storage = memory();
    expect(parseRunSave('{')).toBeNull();
    expect(parseRunSave(JSON.stringify({ version: 1, state: { mode: 'title' } }))).toBeNull();
    const voyage = stepSim(createInitialSimState(1, 'standard', 'vanguard_a', 'hangar'), [{ type: 'launch_hangar_ship' }], false).state;
    saveRun(storage, voyage);
    expect(loadRunSave(storage)?.state.sectorIndex).toBe(0);
    clearRunSave(storage);
    expect(loadRunSave(storage)).toBeNull();
  });
});
