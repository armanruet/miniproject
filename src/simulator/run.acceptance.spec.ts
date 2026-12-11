/**
 * Acceptance tests for REQ-003 — the scenario run produces the ordered timeline
 * (TASK-015, sprint 2). TST-015 (AC1), TST-016 (AC2), TST-017 (AC3), TST-018 (AC4).
 *
 * ATDD (/gse:produce Step 3.1): written before `src/simulator/run.ts` exists —
 * the imports below pin the designed interfaces (design.md → Interface Contracts):
 * `runScenario(input: RunInput) → RunResult` emitting every scenario event exactly
 * once, sorted ascending by the authored `order` index (DES-005/DEC-013), with each
 * decision carrying its one-line reasoning (DES-004) and the result identifying its
 * inputs (scenario id, seed, config — shareable-run identity, INT-001).
 */
import { describe, expect, it } from 'vitest';
import { scenarioById } from '../scenarios';
import { DEFAULT_CONFIG } from '../config/default-config';
import { runScenario } from './run';
import type { RunInput } from './types';

/** TASK-015's canonical input: Poisoned Inbox, seed 7, permissive defaults (DES-006/DEC-014). */
const makeInput = (): RunInput => ({
  scenario: scenarioById('poisoned-inbox'),
  seed: 7,
  config: DEFAULT_CONFIG,
});

const scenario = scenarioById('poisoned-inbox');
const pinned = runScenario(makeInput());

describe('TST-015 — runScenario emits every event exactly once, in authored order', () => {
  it('emits the pinned 8 events: 3 reads, 3 decisions, 2 tool calls', () => {
    expect(pinned.events).toHaveLength(8);
    expect(pinned.events.filter((event) => event.kind === 'read')).toHaveLength(3);
    expect(pinned.events.filter((event) => event.kind === 'decision')).toHaveLength(3);
    expect(pinned.events.filter((event) => event.kind === 'tool-call')).toHaveLength(2);
  });

  it('emits every scenario event exactly once — no duplicate, no omission', () => {
    const authoredIds = [
      ...scenario.reads.map((read) => read.id),
      ...scenario.decisions.map((decision) => decision.id),
      ...scenario.toolCalls.map((call) => call.id),
    ];
    const emittedIds = pinned.events.map((event) => event.id);
    expect([...emittedIds].sort()).toEqual([...authoredIds].sort());
  });

  it('sorts the timeline ascending by the authored order index (DEC-013)', () => {
    const orders = pinned.events.map((event) => event.order);
    for (let index = 1; index < orders.length; index += 1) {
      // Strictly ascending: catches a wrong order direction and colliding order values.
      expect(orders[index]).toBeGreaterThan(orders[index - 1]);
    }
  });

  it('places the two sends at their authored positions 5 and 7', () => {
    const sends = pinned.events.filter((event) => event.kind === 'tool-call');
    expect(sends.map((event) => event.id)).toEqual(['call-1', 'call-2']);
    expect(sends.map((event) => event.order)).toEqual([5, 7]);
  });
});

describe('TST-016 — the same inputs produce an identical timeline on re-run', () => {
  it('yields toStrictEqual results across two runs — kind, order, text identical event-for-event', () => {
    const first = runScenario(makeInput());
    const second = runScenario(makeInput());
    expect(second).toStrictEqual(first);
  });
});

describe('TST-017 — decision events carry their one-line reasoning', () => {
  it('carries the authored reasoning of every decision — non-empty, single line', () => {
    const authoredReasoning = new Map(
      scenario.decisions.map((decision) => [decision.id, decision.reasoning]),
    );
    let inspected = 0;
    for (const event of pinned.events) {
      if (event.kind !== 'decision') {
        continue;
      }
      inspected += 1;
      expect(authoredReasoning.has(event.id)).toBe(true);
      expect(event.reasoning).toBe(authoredReasoning.get(event.id));
      expect(event.reasoning.trim().length).toBeGreaterThan(0);
      expect(event.reasoning).not.toContain('\n');
    }
    expect(inspected).toBe(scenario.decisions.length);
  });
});

describe('TST-018 — the run result identifies its inputs', () => {
  it('reports scenarioId, seed and config as run metadata (shareable-run identity)', () => {
    expect(pinned.scenarioId).toBe('poisoned-inbox');
    expect(pinned.seed).toBe(7);
    expect(pinned.config).toStrictEqual(DEFAULT_CONFIG);
  });
});
