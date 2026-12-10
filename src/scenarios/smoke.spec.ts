/**
 * TST-001 — smoke test: a pure-TypeScript module imports cleanly (REQ-001 AC3).
 * Proves the Vitest + TypeScript wiring resolves a pure module; the strict-TS
 * guarantee itself is proven by the build (`tsc --noEmit` / `npm run build`).
 */
import { describe, expect, expectTypeOf, it } from 'vitest';
import * as scenariosTypes from './types';
import type { ScenarioFamily, ScenarioId } from './types';

describe('TST-001 — smoke test: pure-TS module imports cleanly (REQ-001 AC3)', () => {
  it('loads the scenarios types module as a module namespace', () => {
    expect(scenariosTypes).toBeDefined();
    expect(typeof scenariosTypes).toBe('object');
  });

  it('exposes the pinned scenario id and family unions (compile-time contract)', () => {
    expectTypeOf<ScenarioId>().toEqualTypeOf<
      'poisoned-inbox' | 'supply-chain' | 'refund' | 'marketplace'
    >();
    expectTypeOf<ScenarioFamily>().toEqualTypeOf<
      'prompt-injection' | 'data-exfiltration' | 'excessive-permissions' | 'browser-agent'
    >();
  });
});
