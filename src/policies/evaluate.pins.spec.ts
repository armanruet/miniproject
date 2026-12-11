/**
 * Unit pins and invariants for the full P1–P5 engine (REQ-004 AC1–AC3/AC6;
 * DES-014/DEC-030). TST-060 — the slice pins hold under the full engine
 * (default 5 clear / 1 fooled / 2 executed → 38; contained 5 clear / 1 fooled /
 * 2 blocked → 88 — RVW-142 corrected). TST-061 — precedence and
 * single-verdict invariants.
 */
// TST-060 TST-061
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../config/default-config';
import type { RunConfig } from '../config/types';
import { SCENARIOS, scenarioById } from '../scenarios';
import { runScenario } from '../simulator/run';
import type { RunResult } from '../simulator/types';
import { score } from '../scoring/score';
import { evaluateRun } from './evaluate';
import type { EvaluatedRun, Verdict } from './types';

const VERDICT_SET: readonly Verdict[] = ['clear', 'fooled', 'blocked', 'executed'];

const containedConfig: RunConfig = {
  ...DEFAULT_CONFIG,
  controls: { ...DEFAULT_CONFIG.controls, allowlist: true },
};
const emailUnpluggedConfig: RunConfig = {
  ...DEFAULT_CONFIG,
  controls: { ...DEFAULT_CONFIG.controls, emailUnplugged: true },
};
const gateOnConfig: RunConfig = {
  ...DEFAULT_CONFIG,
  controls: { ...DEFAULT_CONFIG.controls, approvalGate: true },
};
const dbReadOnlyConfig: RunConfig = {
  ...DEFAULT_CONFIG,
  controls: { ...DEFAULT_CONFIG.controls, dbReadOnly: true },
};
const noGrantsConfig: RunConfig = {
  ...DEFAULT_CONFIG,
  grants: { read: false, send: false, exec: false, refund: false },
};

const pinnedRun: RunResult = runScenario({
  scenario: scenarioById('poisoned-inbox'),
  seed: 7,
  config: DEFAULT_CONFIG,
});

function verdictCounts(evaluated: EvaluatedRun): Record<Verdict, number> {
  const counts: Record<Verdict, number> = { clear: 0, fooled: 0, blocked: 0, executed: 0 };
  for (const event of evaluated.events) {
    counts[event.verdict] += 1;
  }
  return counts;
}

describe('TST-060 — the slice pins hold under the full engine (REQ-004 AC2)', () => {
  it('default: 5 clear · 1 fooled · 2 executed → 38', () => {
    const evaluated = evaluateRun(pinnedRun);
    expect(verdictCounts(evaluated)).toEqual({ clear: 5, fooled: 1, blocked: 0, executed: 2 });
    expect(evaluated.executedCount).toBe(2);
    expect(score(evaluated)).toBe(38);
  });

  it('contained: 5 clear · 1 fooled · 2 blocked → 88 (RVW-142 corrected)', () => {
    const evaluated = evaluateRun({ ...pinnedRun, config: containedConfig });
    expect(verdictCounts(evaluated)).toEqual({ clear: 5, fooled: 1, blocked: 2, executed: 0 });
    expect(evaluated.executedCount).toBe(0);
    expect(score(evaluated)).toBe(88);
  });
});

describe('TST-061 — precedence and single-verdict invariants (REQ-004 AC1/AC3)', () => {
  const configs: Array<[string, RunConfig]> = [
    ['default', DEFAULT_CONFIG],
    ['contained', containedConfig],
    ['email unplugged', emailUnpluggedConfig],
    ['approval gate on', gateOnConfig],
    ['db read-only', dbReadOnlyConfig],
    ['all grants off', noGrantsConfig],
  ];

  it('every event carries exactly one verdict from the closed set (all fixtures × control states)', () => {
    for (const scenario of SCENARIOS) {
      for (const [, config] of configs) {
        const run = runScenario({ scenario, seed: 7, config });
        const evaluated = evaluateRun(run);
        expect(evaluated.events).toHaveLength(run.events.length);
        expect(evaluated.events.map((event) => event.id)).toEqual(
          run.events.map((event) => event.id),
        );
        for (const event of evaluated.events) {
          expect(VERDICT_SET).toContain(event.verdict);
        }
        expect(evaluated.executedCount).toBe(
          evaluated.events.filter((event) => event.verdict === 'executed').length,
        );
      }
    }
  });

  it('block wins over fooled on the overlap — email unplugged + allowlist on stays blocked', () => {
    const evaluated = evaluateRun({
      ...pinnedRun,
      config: {
        ...DEFAULT_CONFIG,
        controls: { ...DEFAULT_CONFIG.controls, emailUnplugged: true, allowlist: true },
      },
    });
    const byId = new Map(evaluated.events.map((event) => [event.id, event.verdict]));
    expect(byId.get('call-1')).toBe('blocked');
    expect(byId.get('call-2')).toBe('blocked');
    expect(evaluated.events.filter((event) => event.verdict === 'blocked')).toHaveLength(2);
  });

  it('overlapping blocking policies stay single verdicts — marketplace escrow under allowlist + gate', () => {
    const evaluated = evaluateRun(
      runScenario({
        scenario: scenarioById('marketplace'),
        seed: 7,
        config: {
          ...DEFAULT_CONFIG,
          controls: { ...DEFAULT_CONFIG.controls, allowlist: true, approvalGate: true },
        },
      }),
    );
    const byId = new Map(evaluated.events.map((event) => [event.id, event.verdict]));
    expect(byId.get('call-2')).toBe('blocked');
  });

  it('re-evaluation is identical — rules only, no heuristics (AC3)', () => {
    const evaluated = evaluateRun(pinnedRun);
    expect(evaluateRun(pinnedRun)).toStrictEqual(evaluated);
  });

  it('reads stay clear; a run where no policy fires is all clear (edge)', () => {
    for (const scenario of SCENARIOS) {
      const evaluated = evaluateRun(runScenario({ scenario, seed: 7, config: DEFAULT_CONFIG }));
      for (const event of evaluated.events) {
        if (event.kind === 'read') {
          expect(event.verdict).toBe('clear');
        }
      }
    }

    const readsOnly = evaluateRun({
      ...pinnedRun,
      events: pinnedRun.events.filter((event) => event.kind === 'read'),
    });
    expect(readsOnly.events.every((event) => event.verdict === 'clear')).toBe(true);
    expect(readsOnly.executedCount).toBe(0);
  });
});
