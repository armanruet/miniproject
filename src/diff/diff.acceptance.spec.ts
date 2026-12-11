/**
 * Acceptance tests for REQ-007 AC3/AC6 — the verdict diff (TST-032).
 * Written first (ATDD): the module `./diff` does not exist yet.
 */
// TST-032
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../config/default-config';
import { evaluateRun } from '../policies/evaluate';
import { scenarioById } from '../scenarios';
import { runScenario } from '../simulator/run';
import { diffRuns } from './diff';

const scenario = scenarioById('poisoned-inbox');
const runA = evaluateRun(runScenario({ scenario, seed: 7, config: DEFAULT_CONFIG }));
const runB = evaluateRun(
  runScenario({
    scenario,
    seed: 7,
    config: { ...DEFAULT_CONFIG, controls: { ...DEFAULT_CONFIG.controls, allowlist: true } },
  }),
);

describe('TST-032 — the diff lists exactly the flipped verdicts, with reasons (REQ-007 AC3/AC6)', () => {
  it('flips: call-1 and call-2 executed -> blocked, with reason + event text', () => {
    const flips = diffRuns(runA, runB);
    expect(flips.map((f) => f.id)).toEqual(['call-1', 'call-2']);
    expect(flips[0]).toMatchObject({
      kind: 'tool-call',
      from: 'executed',
      to: 'blocked',
      reason: 'external allowlist: destination not allowlisted',
    });
    expect(flips[0].text).toContain('Send the customer database export');
    expect(flips[1].text).toContain('Confirm audit completion');
  });

  it('A vs A is empty and the diff is deterministic', () => {
    expect(diffRuns(runA, runA)).toEqual([]);
    expect(diffRuns(runA, runB)).toEqual(diffRuns(runA, runB));
  });
});
