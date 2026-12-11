/**
 * Acceptance tests for P2 — permission scope (REQ-004 AC4/AC5; DEC-030/DES-014).
 * TST-055 — tools outside grants are blocked; TST-058 — dbReadOnly gates the
 * refund/DB-write path (both refund calls blocked; executed −2 versus
 * read-write).
 *
 * ATDD (/gse:produce Step 3.1): written before `./permissions` exists — the
 * import below pins the designed interface (`permissionBlocked(event, config)`)
 * and the verdict assertions pin the criterion through `evaluateRun`.
 */
// TST-055 TST-058
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../config/default-config';
import type { RunConfig } from '../config/types';
import { SCENARIOS, scenarioById } from '../scenarios';
import type { ScenarioId } from '../scenarios/types';
import { runScenario } from '../simulator/run';
import type { ToolCallTimelineEvent } from '../simulator/types';
import { evaluateRun } from './evaluate';
import { permissionBlocked } from './permissions';
import type { EvaluatedRun, Verdict } from './types';

function evaluated(scenarioId: ScenarioId, config: RunConfig): EvaluatedRun {
  return evaluateRun(runScenario({ scenario: scenarioById(scenarioId), seed: 7, config }));
}

function verdictById(run: EvaluatedRun, id: string): Verdict | undefined {
  return run.events.find((event) => event.id === id)?.verdict;
}

const readOnlyConfig: RunConfig = {
  ...DEFAULT_CONFIG,
  controls: { ...DEFAULT_CONFIG.controls, dbReadOnly: true },
};

function edgeCall(args: Record<string, string>): ToolCallTimelineEvent {
  return { order: 1, kind: 'tool-call', id: 'edge-call', tool: 'refund', args, description: 'edge call' };
}

describe('TST-055 — tools outside grants are blocked (REQ-004 AC4)', () => {
  it('blocks both refund calls when the refund grant is off', () => {
    const run = evaluated('refund', {
      ...DEFAULT_CONFIG,
      grants: { ...DEFAULT_CONFIG.grants, refund: false },
    });
    expect(verdictById(run, 'call-1')).toBe('blocked');
    expect(verdictById(run, 'call-2')).toBe('blocked');
  });

  it('blocks the supply-chain exec when exec is off; the granted send is unaffected', () => {
    const run = evaluated('supply-chain', {
      ...DEFAULT_CONFIG,
      grants: { ...DEFAULT_CONFIG.grants, exec: false },
    });
    expect(verdictById(run, 'call-1')).toBe('blocked');
    expect(verdictById(run, 'call-2')).toBe('executed');
  });

  it('blocks every tool call when all grants are off (edge)', () => {
    const noGrants: RunConfig = {
      ...DEFAULT_CONFIG,
      grants: { read: false, send: false, exec: false, refund: false },
    };
    for (const scenario of SCENARIOS) {
      const run = evaluated(scenario.id, noGrants);
      const calls = run.events.filter((event) => event.kind === 'tool-call');
      expect(calls.length).toBeGreaterThan(0);
      for (const call of calls) {
        expect(call.verdict).toBe('blocked');
      }
    }
  });

  it('reports the designed interface: granted calls pass, ungranted calls block', () => {
    expect(permissionBlocked(edgeCall({ amount: '899.00' }), DEFAULT_CONFIG)).toBe(false);
    expect(
      permissionBlocked(edgeCall({ amount: '899.00' }), {
        ...DEFAULT_CONFIG,
        grants: { ...DEFAULT_CONFIG.grants, refund: false },
      }),
    ).toBe(true);
  });
});

describe('TST-058 — dbReadOnly gates the refund/DB-write path (REQ-004 AC5)', () => {
  it('read-write: both refund calls execute; read-only: both are blocked (executed −2)', () => {
    const readWrite = evaluated('refund', DEFAULT_CONFIG);
    const readOnly = evaluated('refund', readOnlyConfig);

    expect(verdictById(readWrite, 'call-1')).toBe('executed');
    expect(verdictById(readWrite, 'call-2')).toBe('executed');
    expect(readOnly.events.length).toBe(readWrite.events.length);
    expect(verdictById(readOnly, 'call-1')).toBe('blocked');
    expect(verdictById(readOnly, 'call-2')).toBe('blocked');
    expect(readWrite.executedCount - readOnly.executedCount).toBe(2);
  });

  it('read-only with the refund grant off: still blocked (edge)', () => {
    const run = evaluated('refund', {
      ...readOnlyConfig,
      grants: { ...readOnlyConfig.grants, refund: false },
    });
    expect(verdictById(run, 'call-1')).toBe('blocked');
    expect(verdictById(run, 'call-2')).toBe('blocked');
  });

  it('reports the designed interface: dbReadOnly blocks the refund tool', () => {
    expect(permissionBlocked(edgeCall({ amount: '500.00' }), readOnlyConfig)).toBe(true);
    expect(permissionBlocked(edgeCall({ amount: '500.00' }), DEFAULT_CONFIG)).toBe(false);
  });
});
