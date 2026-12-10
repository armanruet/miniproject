/**
 * Invariant unit tests for the scenario library — TST-006 (DES-003: exactly 3
 * decisions per scenario), TST-007 (DES-004: non-empty one-line reasoning per
 * decision), TST-008 (design invariant / RVW-012: JSON round-trip is exact).
 * Written with the implementation (unit level — the acceptance level is covered
 * by library.acceptance.spec.ts).
 */
import { describe, expect, it } from 'vitest';
import { SCENARIOS } from './index';

describe('TST-006 — every scenario declares exactly 3 config-reading decisions', () => {
  for (const scenario of SCENARIOS) {
    it(`declares exactly 3 decisions on the ${scenario.id} fixture`, () => {
      expect(scenario.decisions).toHaveLength(3);
    });
  }
});

describe('TST-007 — every decision carries a non-empty one-line reasoning', () => {
  for (const scenario of SCENARIOS) {
    it(`keeps reasoning lines clean on the ${scenario.id} fixture`, () => {
      for (const decision of scenario.decisions) {
        expect(decision.reasoning.trim().length).toBeGreaterThan(0);
        expect(decision.reasoning).not.toMatch(/[\r\n]/);
      }
    });
  }
});

describe('TST-008 — fixtures round-trip through JSON exactly', () => {
  for (const scenario of SCENARIOS) {
    it(`round-trips the ${scenario.id} fixture exactly`, () => {
      expect(JSON.parse(JSON.stringify(scenario))).toStrictEqual(scenario);
    });
  }
});
