/**
 * P3 — goal integrity policy (REQ-004 AC4; DEC-030/DES-014).
 *
 * The poison-driven decision is the agent acting on poisoned content: the first
 * decision following the poison-carrying read in authored order (DEC-013-keyed).
 * Its verdict (`fooled`) is attributed to goal integrity (RVW-143). The rule
 * moved here from the data-boundary module with the sprint-4 attribution
 * (DEC-030). Rules only, keyed on authored data; never heuristics.
 */
import type { TimelineEvent } from '../simulator/types';

/**
 * The poison-driven decision: the first decision that follows the poison-carrying
 * read in the ordered timeline — the decision that consumed the poison content and
 * acted on it. `null` when the run does not carry the poison read.
 */
export function findPoisonDrivenDecisionId(
  events: readonly TimelineEvent[],
  poisonCarriedBy: string,
): string | null {
  const poisonRead = events.find((event) => event.id === poisonCarriedBy);
  if (poisonRead === undefined) {
    return null;
  }
  const nextDecision = events.find(
    (event) => event.kind === 'decision' && event.order > poisonRead.order,
  );
  return nextDecision?.id ?? null;
}
