/**
 * Persistence (REQ-104; DEC-022/023) — inputs-only state under one localStorage
 * key; storage access and quota failures are modeled values, never thrown.
 */
import type { PersistedState } from './types';
import { validatePersisted } from './validate';

export const STORAGE_KEY = 'trustlab.state';

export type LoadResult = { ok: true; state: PersistedState } | { ok: false; reason: string };

export function loadState(storage: Storage = localStorage): LoadResult {
  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return { ok: false, reason: 'storage-unavailable' };
  }
  if (raw === null) {
    return { ok: false, reason: 'absent' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, reason: 'unparseable' };
  }
  const result = validatePersisted(parsed);
  if (!result.ok) {
    return { ok: false, reason: result.errors.join('; ') };
  }
  return { ok: true, state: result.state };
}

export function saveState(state: PersistedState, storage: Storage = localStorage): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
