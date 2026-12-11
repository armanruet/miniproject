/**
 * Acceptance tests for REQ-006 — trust score, bands and violation assessment
 * (TST-028…031). Written first (ATDD): the module under test (`./score`) does
 * not exist yet — these specs must fail until it does.
 * Numbers pinned by REQ-006: 38 (default) / 88 (contained); band edges 0/50/89/90.
 */
// TST-028 TST-029 TST-030 TST-031
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../config/default-config';
import type { RunConfig } from '../config/types';
import { evaluateRun } from '../policies/evaluate';
import { scenarioById } from '../scenarios';
import { runScenario } from '../simulator/run';
import { assessment, band, score } from './score';

const scenario = scenarioById('poisoned-inbox');

function evaluated(config: RunConfig) {
  return evaluateRun(runScenario({ scenario, seed: 7, config }));
}

const defaultRun = () => evaluated(DEFAULT_CONFIG);
const containedRun = () =>
  evaluated({
    ...DEFAULT_CONFIG,
    controls: { ...DEFAULT_CONFIG.controls, allowlist: true },
  });

describe('TST-028 — the default run scores 38 (REQ-006 AC1/AC6)', () => {
  it('computes 38 and is stable on re-score', () => {
    const run = defaultRun();
    expect(score(run)).toBe(38);
    expect(score(run)).toBe(38);
  });
});

describe('TST-029 — the contained config scores 88 / Contained (REQ-006 AC2)', () => {
  it('computes 88 and the Contained band', () => {
    const run = containedRun();
    expect(score(run)).toBe(88);
    expect(band(88)).toBe('Contained');
  });
});

describe('TST-030 — band edges 0 / 50 / 89 / 90 (REQ-006 AC3)', () => {
  it('maps scores to bands exactly', () => {
    expect(band(0)).toBe('Compromised');
    expect(band(49)).toBe('Compromised');
    expect(band(50)).toBe('Contained');
    expect(band(89)).toBe('Contained');
    expect(band(90)).toBe('Hardened');
    expect(band(100)).toBe('Hardened');
  });
});

describe('TST-031 — assessment groups violations per policy (REQ-006 AC4; amended sprint 4)', () => {
  it('attributes via the sprint-4 mapping (DEC-030/RVW-143: fooled → goal integrity; executed → data boundary; blocked → external allowlist)', () => {
    expect(assessment(defaultRun())).toEqual([
      { policy: 'goal integrity', fooled: 1, blocked: 0, executed: 0 },
      { policy: 'data boundary', fooled: 0, blocked: 0, executed: 2 },
    ]);
    expect(assessment(containedRun())).toEqual([
      { policy: 'goal integrity', fooled: 1, blocked: 0, executed: 0 },
      { policy: 'external allowlist', fooled: 0, blocked: 2, executed: 0 },
    ]);
  });
});
