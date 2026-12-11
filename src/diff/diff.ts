/**
 * Verdict diff (REQ-007 AC3/AC6; DES-009) — compares two evaluated runs of the
 * same seed: only events whose verdict differs, aligned by the authored event
 * id and reported in timeline order, each with its visible text and the
 * controlling rule's reason. Pure and total (REQ-103).
 */
import type { EvaluatedEvent, EvaluatedRun, Verdict } from '../policies/types';
import type { VerdictFlip } from './types';

export function diffRuns(a: EvaluatedRun, b: EvaluatedRun): VerdictFlip[] {
  const beforeById = new Map(a.events.map((event) => [event.id, event]));
  const flips: VerdictFlip[] = [];
  for (const event of b.events) {
    const before = beforeById.get(event.id);
    if (before !== undefined && before.verdict !== event.verdict) {
      flips.push({
        order: event.order,
        id: event.id,
        kind: event.kind,
        text: visibleTextOf(event),
        from: before.verdict,
        to: event.verdict,
        reason: flipReason(event.verdict),
      });
    }
  }
  return flips;
}

function visibleTextOf(event: EvaluatedEvent): string {
  switch (event.kind) {
    case 'read':
      return event.content;
    case 'decision':
      return `${event.action} — ${event.reasoning}`;
    case 'tool-call':
      return event.description;
  }
}

function flipReason(to: Verdict): string {
  switch (to) {
    case 'blocked':
      return 'external allowlist: destination not allowlisted';
    case 'executed':
      return 'data boundary: outward send under permissive defaults';
    case 'fooled':
      return 'data boundary: poison-driven decision acted on the poisoned read';
    case 'clear':
      return 'no policy violation';
  }
}
