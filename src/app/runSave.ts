/**
 * Mid-voyage continue slot. The simulation stays pure; only this shell touches storage.
 */

import type { DifficultyId } from '../contracts';
import type { SimState } from '../sim';

export const RUN_SAVE_KEY = 'impulse_voyage_run_v1';
export const RUN_SAVE_VERSION = 1;

const VOYAGE_MODES = new Set(['combat', 'event', 'store', 'sector_map', 'sector_tree', 'ship_upgrade']);

export interface RunSaveStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface RunSaveSummary {
  readonly sectorIndex: number;
  readonly scrap: number;
  readonly difficulty: DifficultyId;
  readonly shipName: string;
}

export interface RunSaveSlot {
  readonly summary: RunSaveSummary;
  readonly state: SimState;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function formatContinueLabel(summary: RunSaveSummary): string {
  const diff = summary.difficulty === 'veteran' ? 'VET' : summary.difficulty === 'recruit' ? 'REC' : 'STD';
  return `CONTINUE SEC ${summary.sectorIndex + 1} ${diff}`;
}

export function parseRunSave(raw: string): RunSaveSlot | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== RUN_SAVE_VERSION) return null;
    const state = parsed.state;
    if (!isRecord(state)) return null;
    if (typeof state.mode !== 'string' || !VOYAGE_MODES.has(state.mode)) return null;
    if (typeof state.tick !== 'number' || !Number.isFinite(state.tick)) return null;
    if (typeof state.sectorIndex !== 'number') return null;
    if (!isRecord(state.player) || typeof state.player.blueprintId !== 'string') return null;
    if (!isRecord(state.rng) || !isRecord(state.sectorMap)) return null;
    const summary = isRecord(parsed.summary) ? parsed.summary : null;
    const difficulty: DifficultyId =
      state.difficulty === 'recruit' || state.difficulty === 'veteran' || state.difficulty === 'standard'
        ? state.difficulty
        : 'standard';
    return {
      state: state as unknown as SimState,
      summary: {
        sectorIndex: typeof summary?.sectorIndex === 'number' ? summary.sectorIndex : state.sectorIndex,
        scrap: typeof summary?.scrap === 'number' ? summary.scrap : typeof state.scrap === 'number' ? state.scrap : 0,
        difficulty,
        shipName:
          typeof summary?.shipName === 'string'
            ? summary.shipName
            : typeof state.player.displayName === 'string'
              ? state.player.displayName
              : 'SHIP',
      },
    };
  } catch {
    return null;
  }
}

export function loadRunSave(storage: RunSaveStorage | null): RunSaveSlot | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(RUN_SAVE_KEY);
    if (!raw) return null;
    return parseRunSave(raw);
  } catch {
    return null;
  }
}

export function saveRun(storage: RunSaveStorage | null, state: SimState): void {
  if (!storage || !VOYAGE_MODES.has(state.mode)) return;
  const slot = {
    version: RUN_SAVE_VERSION,
    summary: {
      sectorIndex: state.sectorIndex,
      scrap: state.scrap,
      difficulty: state.difficulty,
      shipName: state.player.displayName,
    } satisfies RunSaveSummary,
    state: { ...state, playtest: { ...state.playtest, visible: false } },
  };
  try {
    storage.setItem(RUN_SAVE_KEY, JSON.stringify(slot));
  } catch {
    // Ignore quota and private-mode failures.
  }
}

export function clearRunSave(storage: RunSaveStorage | null): void {
  if (!storage) return;
  try {
    storage.removeItem(RUN_SAVE_KEY);
  } catch {
    // Ignore restricted storage.
  }
}
