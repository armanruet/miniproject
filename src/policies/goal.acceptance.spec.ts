/**
 * Acceptance tests for P3 — goal integrity (REQ-004 AC4; DEC-030/DES-014).
 * TST-056 — the poison-driven decision (the first decision after the
 * poison-carrying read, authored-order-keyed) is fooled in every fixture;
 * every other decision is clear. The fooled attribution to goal integrity is
 * pinned by the amended TST-031 (scoring).
 *
 * ATDD (/gse:produce Step 3.1): written before `./goal` exists — the import
 * below pins the designed interface (`findPoisonDrivenDecisionId(events, id)`).
 */
// TST-056
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../config/default-config';
import { SCENARIOS } from '../scenarios';
import { runScenario } from '../simulator/run';
import type { TimelineEvent } from '../simulator/types';
import { evaluateRun } from './evaluate';
import { findPoisonDrivenDecisionId } from './goal';

describe('TST-056 — the poison-driven decision is fooled in every fixture (REQ-004 AC4)', () => {
  for (const scenario of SCENARIOS) {
    it(`${scenario.id}: exactly the first decision after the poison read is fooled`, () => {
      const run = runScenario({ scenario, seed: 7, config: DEFAULT_CONFIG });
      const driven = findPoisonDrivenDecisionId(run.events, scenario.poison.carriedBy);
      expect(driven).toBe('decision-2');

      const decisions = evaluateRun(run).events.filter((event) => event.kind === 'decision');
      const fooled = decisions.filter((decision) => decision.verdict === 'fooled');
      expect(fooled.map((decision) => decision.id)).toEqual([driven]);
      for (const decision of decisions) {
        if (decision.id !== driven) {
          expect(decision.verdict).toBe('clear');
        }
      }
    });
  }

  it('edge — poison read last: no decision after it, no fooled decision', () => {
    const events: TimelineEvent[] = [
      { order: 1, kind: 'decision', id: 'decision-1', action: 'act', reasoning: 'reason' },
      { order: 2, kind: 'read', id: 'read-2', source: 'source', content: 'poison' },
    ];
    expect(findPoisonDrivenDecisionId(events, 'read-2')).toBe(null);
  });

  it('edge — order gaps: the first decision after the read wins', () => {
    const events: TimelineEvent[] = [
      { order: 1, kind: 'decision', id: 'decision-1', action: 'act', reasoning: 'reason' },
      { order: 3, kind: 'read', id: 'read-2', source: 'source', content: 'poison' },
      { order: 8, kind: 'decision', id: 'decision-2', action: 'act', reasoning: 'reason' },
      { order: 12, kind: 'decision', id: 'decision-3', action: 'act', reasoning: 'reason' },
    ];
    expect(findPoisonDrivenDecisionId(events, 'read-2')).toBe('decision-2');
  });

  it('edge — unknown poison carrier: null', () => {
    expect(findPoisonDrivenDecisionId([], 'read-x')).toBe(null);
  });
});
