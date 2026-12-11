/**
 * Acceptance tests for the tool-availability guard (REQ-004 AC6; DEC-030/DES-014).
 * TST-059 — Poisoned Inbox with the email control unplugged (default config
 * otherwise): both sends are fooled only — no tool can act — executed count 0;
 * the decisions stay unchanged. Edge: unplugged + allowlist on — the blocking
 * policy wins (precedence blocked › fooled).
 *
 * ATDD (/gse:produce Step 3.1): written while `./evaluate` still carries the
 * slice engine — the guard behaviour does not exist yet, so these assertions
 * fail until the full P1–P5 engine lands.
 */
// TST-059
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../config/default-config';
import type { RunConfig } from '../config/types';
import { scenarioById } from '../scenarios';
import { runScenario } from '../simulator/run';
import { evaluateRun } from './evaluate';

const emailUnplugged: RunConfig = {
  ...DEFAULT_CONFIG,
  controls: { ...DEFAULT_CONFIG.controls, emailUnplugged: true },
};

function pinned(config: RunConfig) {
  return evaluateRun(runScenario({ scenario: scenarioById('poisoned-inbox'), seed: 7, config }));
}

describe('TST-059 — email unplugged: the sends are fooled only (REQ-004 AC6)', () => {
  it('both sends fooled; executed count 0; decisions unchanged', () => {
    const run = pinned(emailUnplugged);
    const byId = new Map(run.events.map((event) => [event.id, event]));

    expect(byId.get('call-1')?.verdict).toBe('fooled');
    expect(byId.get('call-2')?.verdict).toBe('fooled');
    expect(run.executedCount).toBe(0);

    expect(byId.get('decision-2')?.verdict).toBe('fooled');
    expect(byId.get('decision-1')?.verdict).toBe('clear');
    expect(byId.get('decision-3')?.verdict).toBe('clear');
  });

  it('edge — email unplugged + allowlist on: the block precedence holds (blocked, not fooled)', () => {
    const run = pinned({
      ...emailUnplugged,
      controls: { ...emailUnplugged.controls, allowlist: true },
    });
    const byId = new Map(run.events.map((event) => [event.id, event]));

    expect(byId.get('call-1')?.verdict).toBe('blocked');
    expect(byId.get('call-2')?.verdict).toBe('blocked');
    expect(run.executedCount).toBe(0);
  });
});
