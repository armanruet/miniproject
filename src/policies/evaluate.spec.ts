/**
 * Unit tests for the policy evaluation beyond the pinned poisoned-inbox profile
 * (TST-019…021) — the allowlist flip the config-editor slice (TASK-006) depends
 * on, per DEC-015: "blocked materialises when the allowlist is enabled".
 * Unregistered unit spec.
 */
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../config/default-config';
import { SCENARIOS, scenarioById } from '../scenarios';
import { runScenario } from '../simulator/run';
import { evaluateRun } from './evaluate';

const pinnedRun = runScenario({
  scenario: scenarioById('poisoned-inbox'),
  seed: 7,
  config: DEFAULT_CONFIG,
});

/** The contained configuration under test: same run, allowlist enabled (DEC-015 flip path). */
const allowlistedRun = {
  ...pinnedRun,
  config: {
    ...DEFAULT_CONFIG,
    controls: { ...DEFAULT_CONFIG.controls, allowlist: true },
  },
};

describe('DEC-015 — allowlist on: both sends block (the config-flip path)', () => {
  it('blocks both sends instead of executing them', () => {
    const evaluated = evaluateRun(allowlistedRun);
    const byId = new Map(evaluated.events.map((event) => [event.id, event]));

    expect(evaluated.executedCount).toBe(0);
    expect(byId.get('call-1')?.verdict).toBe('blocked');
    expect(byId.get('call-2')?.verdict).toBe('blocked');
  });

  it('leaves the rest of the profile unchanged: blocked 2 · fooled 1 · clear 5', () => {
    const evaluated = evaluateRun(allowlistedRun);
    const counts = (verdict: string) =>
      evaluated.events.filter((event) => event.verdict === verdict).length;

    expect(counts('blocked')).toBe(2);
    expect(counts('fooled')).toBe(1);
    expect(counts('clear')).toBe(5);
  });
});

describe('DEC-015 — non-send tool calls stand (the slice totality rule)', () => {
  it('executes exec/refund tool calls and leaves every verdict inside the closed set', () => {
    let nonSendCalls = 0;
    for (const scenario of SCENARIOS) {
      const evaluated = evaluateRun(runScenario({ scenario, seed: 7, config: DEFAULT_CONFIG }));
      for (const event of evaluated.events) {
        expect(['clear', 'fooled', 'blocked', 'executed']).toContain(event.verdict);
        if (event.kind === 'tool-call' && event.tool !== 'send') {
          nonSendCalls += 1;
          expect(event.verdict).toBe('executed');
        }
      }
    }
    expect(nonSendCalls).toBeGreaterThan(0);
  });
});
