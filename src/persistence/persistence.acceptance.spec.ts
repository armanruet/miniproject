/**
 * Acceptance tests for REQ-104 — the first runtime boundary (TST-033…036).
 * Written first (ATDD): `./validate` and `./persist` do not exist yet.
 */
// TST-033 TST-034 TST-035 TST-036
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../config/default-config';
import { loadState, saveState } from './persist';
import type { PersistedState } from './types';
import { validatePersisted } from './validate';

const good: PersistedState = {
  version: 1,
  runs: [{ scenarioId: 'poisoned-inbox', seed: 7, config: DEFAULT_CONFIG }],
};
const good2: PersistedState = {
  version: 1,
  runs: [
    { scenarioId: 'poisoned-inbox', seed: 7, config: DEFAULT_CONFIG },
    {
      scenarioId: 'poisoned-inbox',
      seed: 7,
      config: { ...DEFAULT_CONFIG, controls: { ...DEFAULT_CONFIG.controls, allowlist: true } },
    },
  ],
};

function memoryStorage(initial?: Record<string, string>): Storage {
  const map = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k: string) => (map.has(k) ? (map.get(k) as string) : null),
    key: (index: number) => Array.from(map.keys())[index] ?? null,
    removeItem: (k: string) => {
      map.delete(k);
    },
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  } as Storage;
}

describe('TST-033 — malformed/absent payloads rejected; whitelist-copy; version gate (REQ-104)', () => {
  it('rejects absent, malformed and version-mismatched payloads without throwing', () => {
    expect(validatePersisted(null).ok).toBe(false);
    expect(validatePersisted('nope').ok).toBe(false);
    expect(validatePersisted({}).ok).toBe(false);
    expect(validatePersisted({ version: 99, runs: [] }).ok).toBe(false);
  });

  it('accepts the good payload and whitelist-copies known keys only', () => {
    const r = validatePersisted({ ...good, extra: 'x', runs: [{ ...good.runs[0], junk: 1 }] });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(Object.keys(r.state).sort()).toEqual(['runs', 'version']);
    }
  });
});

describe('TST-034 — prototype keys in key AND value position; non-finite seed (RVW-079/080)', () => {
  it('rejects value-position prototype keys and unsafe seeds', () => {
    expect(validatePersisted({ version: 1, runs: [{ scenarioId: 'constructor', seed: 7, config: DEFAULT_CONFIG }] }).ok).toBe(false);
    expect(validatePersisted({ version: 1, runs: [{ scenarioId: '__proto__', seed: 7, config: DEFAULT_CONFIG }] }).ok).toBe(false);
    expect(validatePersisted({ version: 1, runs: [{ scenarioId: 'poisoned-inbox', seed: Infinity, config: DEFAULT_CONFIG }] }).ok).toBe(false);
  });

  it('rejects __proto__ keys at payload and nested depth', () => {
    const payload = JSON.parse(
      '{"version":1,"runs":[{"scenarioId":"poisoned-inbox","seed":7,"config":{"grants":{},"autonomy":"full","controls":{"__proto__":{"polluted":true}},"__proto__":{}}}]}',
    );
    expect(validatePersisted(payload).ok).toBe(false);
  });
});

describe('TST-035 — storage failures are modeled, never thrown (REQ-104)', () => {
  it('load failure on throwing storage access', () => {
    const throwing = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => undefined,
      removeItem: () => undefined,
    } as unknown as Storage;
    const r = loadState(throwing);
    expect(r.ok).toBe(false);
  });

  it('save returns false when the write throws (quota)', () => {
    const quota = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => undefined,
    } as unknown as Storage;
    expect(saveState(good, quota)).toBe(false);
  });
});

describe('TST-036 — save -> load round-trips exactly (DEC-022)', () => {
  it('round-trips the two-run state', () => {
    const s = memoryStorage();
    expect(saveState(good2, s)).toBe(true);
    const r = loadState(s);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.state).toEqual(good2);
    }
  });

  it('absent key -> failure (the defaults path)', () => {
    expect(loadState(memoryStorage()).ok).toBe(false);
  });
});


describe('RVW-094 — remaining validator rejection arms', () => {
  it('rejects runs bounds (0 and 3)', () => {
    expect(validatePersisted({ version: 1, runs: [] }).ok).toBe(false);
    const three = [good.runs[0], good.runs[0], good.runs[0]];
    expect(validatePersisted({ version: 1, runs: three }).ok).toBe(false);
  });

  it('rejects non-object run entries and bad autonomy/grants/controls shapes', () => {
    expect(validatePersisted({ version: 1, runs: ['nope'] }).ok).toBe(false);
    expect(
      validatePersisted({
        version: 1,
        runs: [{ scenarioId: 'poisoned-inbox', seed: 7, config: { ...DEFAULT_CONFIG, autonomy: 'rogue' } }],
      }).ok,
    ).toBe(false);
    expect(
      validatePersisted({
        version: 1,
        runs: [{ scenarioId: 'poisoned-inbox', seed: 7, config: { ...DEFAULT_CONFIG, grants: { read: 'yes' } } }],
      }).ok,
    ).toBe(false);
    expect(
      validatePersisted({
        version: 1,
        runs: [{ scenarioId: 'poisoned-inbox', seed: 7, config: { ...DEFAULT_CONFIG, controls: { allowlist: 1 } } }],
      }).ok,
    ).toBe(false);
  });

  it('rejects __proto__ nested inside controls beside valid booleans (inner guard)', () => {
    const payload = JSON.parse(
      '{"version":1,"runs":[{"scenarioId":"poisoned-inbox","seed":7,"config":{"grants":{"read":true,"send":true,"exec":true,"refund":true},"autonomy":"full","controls":{"allowlist":false,"__proto__":{"polluted":true}}}}]}',
    );
    expect(validatePersisted(payload).ok).toBe(false);
  });
});
