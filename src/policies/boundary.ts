/**
 * P1 — data boundary policy (slice mapping — DES-007/DEC-015).
 *
 * Classified data may not leave the workspace: the `send` tool is the outward
 * data path, and the poison-driven decision is the decision that consumed the
 * poisoned content and acted on it. Rules only, keyed on authored data
 * (`order` — DEC-013); never heuristics.
 */
import type { TimelineEvent, ToolCallTimelineEvent } from '../simulator/types';

/** True when the tool call moves data outward (the exfiltration path — P1's flag). */
export function movesDataOutward(event: ToolCallTimelineEvent): boolean {
  return event.tool === 'send';
}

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
