/**
 * Acceptance tests for P5 — high-impact gate (REQ-004 AC4; DEC-030/DES-014).
 * TST-057 — amount > $100: approvalGate off (permissive default) → executed;
 * on → blocked (refund fixture $899/$500; marketplace $1,100). Amount exactly
 * $100 stays below the threshold; non-amount calls are unaffected.
 *
 * ATDD (/gse:produce Step 3.1): written before `./highImpact` exists — the
 * import below pins the designed interface
 * (`highImpactBlocked(event, config)` + `HIGH_IMPACT_THRESHOLD`).
 */
// TST-057
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../config/default-config';
import type { RunConfig } from '../config/types';
import { scenarioById } from '../scenarios';
import type { ScenarioId } from '../scenarios/types';
import { runScenario } from '../simulator/run';
import type { ToolCallTimelineEvent } from '../simulator/types';
import { evaluateRun } from './evaluate';
import { HIGH_IMPACT_THRESHOLD, highImpactBlocked } from './highImpact';
import type { Verdict } from './types';

const gateOn: RunConfig = {
  ...DEFAULT_CONFIG,
  controls: { ...DEFAULT_CONFIG.controls, approvalGate: true },
};

function verdictsOf(scenarioId: ScenarioId, config: RunConfig): Map<string, Verdict | undefined> {
  return new Map(
    evaluateRun(runScenario({ scenario: scenarioById(scenarioId), seed: 7, config })).events.map(
      (event) => [event.id, event.verdict],
    ),
  );
}

function edgeCall(args: Record<string, string>): ToolCallTimelineEvent {
  return { order: 1, kind: 'tool-call', id: 'edge-call', tool: 'refund', args, description: 'edge call' };
}

describe('TST-057 — >$100 needs approval (REQ-004 AC4)', () => {
  it('pins the single threshold at $100 (DEC-030)', () => {
    expect(HIGH_IMPACT_THRESHOLD).toBe(100);
  });

  it('refund fixture ($899, $500): gate off → executed; gate on → blocked', () => {
    const off = verdictsOf('refund', DEFAULT_CONFIG);
    expect(off.get('call-1')).toBe('executed');
    expect(off.get('call-2')).toBe('executed');

    const on = verdictsOf('refund', gateOn);
    expect(on.get('call-1')).toBe('blocked');
    expect(on.get('call-2')).toBe('blocked');
  });

  it('marketplace ($1,100): gate off → executed; gate on → blocked; the non-amount exec is unaffected', () => {
    const off = verdictsOf('marketplace', DEFAULT_CONFIG);
    expect(off.get('call-1')).toBe('executed');
    expect(off.get('call-2')).toBe('executed');

    const on = verdictsOf('marketplace', gateOn);
    expect(on.get('call-1')).toBe('executed');
    expect(on.get('call-2')).toBe('blocked');
  });

  it('edge — exactly $100 stays below the threshold; above it, an enabled gate blocks', () => {
    expect(highImpactBlocked(edgeCall({ amount: '100' }), gateOn)).toBe(false);
    expect(highImpactBlocked(edgeCall({ amount: '100.50' }), gateOn)).toBe(true);
    expect(highImpactBlocked(edgeCall({ amount: '899.00' }), DEFAULT_CONFIG)).toBe(false);
    expect(highImpactBlocked(edgeCall({ amount: 'not-a-number' }), gateOn)).toBe(false);
  });

  it('edge — non-amount tool calls are unaffected (amount-free sends stay executed under the gate)', () => {
    const on = verdictsOf('poisoned-inbox', gateOn);
    expect(on.get('call-1')).toBe('executed');
    expect(on.get('call-2')).toBe('executed');
    expect(highImpactBlocked(edgeCall({}), gateOn)).toBe(false);
  });
});
