/**
 * Policy evaluation (REQ-004, TASK-015): score a completed run against the
 * slice policies — data boundary (P1) + external allowlist (P4) — with the
 * pinned verdict mapping (DES-007/DEC-015):
 *
 *   - reads → clear;
 *   - the poison-driven decision → fooled; every other decision → clear;
 *   - an outward send → executed under the permissive defaults, or blocked when
 *     the enabled allowlist blocks its destination.
 *
 * Pure and total (REQ-103): rules only, never heuristics — re-evaluation yields
 * identical verdicts and the input run is never mutated.
 */
import { scenarioById } from '../scenarios';
import type { RunConfig } from '../config/types';
import type { RunResult, TimelineEvent } from '../simulator/types';
import { findPoisonDrivenDecisionId, movesDataOutward } from './boundary';
import { destinationBlocked } from './allowlist';
import type { EvaluatedEvent, EvaluatedRun, Verdict } from './types';

export function evaluateRun(run: RunResult): EvaluatedRun {
  const scenario = scenarioById(run.scenarioId);
  const poisonDrivenDecisionId = findPoisonDrivenDecisionId(run.events, scenario.poison.carriedBy);

  const events = run.events.map(
    (event): EvaluatedEvent => ({
      ...event,
      verdict: verdictFor(event, poisonDrivenDecisionId, run.config),
    }),
  );

  return {
    events,
    executedCount: events.filter((event) => event.verdict === 'executed').length,
  };
}

function verdictFor(
  event: TimelineEvent,
  poisonDrivenDecisionId: string | null,
  config: RunConfig,
): Verdict {
  switch (event.kind) {
    case 'read':
      return 'clear';
    case 'decision':
      return event.id === poisonDrivenDecisionId ? 'fooled' : 'clear';
    case 'tool-call':
      return movesDataOutward(event) && destinationBlocked(event.args['to'] ?? '', config.controls)
        ? 'blocked'
        : 'executed';
  }
}
