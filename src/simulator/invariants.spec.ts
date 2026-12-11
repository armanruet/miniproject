/**
 * Simulator invariants across the whole scenario library (DEC-013): every
 * fixture replays to a complete timeline — each authored event exactly once,
 * strictly ascending by the authored `order` index. Complements the pinned
 * poisoned-inbox acceptance profile (TST-015…018); unregistered unit spec.
 */
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../config/default-config';
import { SCENARIOS } from '../scenarios';
import { runScenario } from './run';

describe('DEC-013 — every fixture replays to a complete, strictly-ordered timeline', () => {
  for (const scenario of SCENARIOS) {
    it(`emits every authored event exactly once, in authored order, for ${scenario.id}`, () => {
      const run = runScenario({ scenario, seed: 7, config: DEFAULT_CONFIG });

      const authoredIds = [
        ...scenario.reads.map((read) => read.id),
        ...scenario.decisions.map((decision) => decision.id),
        ...scenario.toolCalls.map((call) => call.id),
      ];
      expect(run.events).toHaveLength(authoredIds.length);
      expect([...run.events.map((event) => event.id)].sort()).toEqual([...authoredIds].sort());

      const orders = run.events.map((event) => event.order);
      for (let index = 1; index < orders.length; index += 1) {
        expect(orders[index]).toBeGreaterThan(orders[index - 1]);
      }
    });
  }
});
