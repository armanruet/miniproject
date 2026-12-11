/**
 * Severity mapping + row cue (REQ-005, TASK-005). PREVIEW: TASK-005 —
 * provisional scaffold: the mapping values are the DES-015 inform-tier
 * proposal and are re-pinned at TESTS; styling lands at PRODUCE.
 */
import type { Verdict } from '../policies/types';

export type Severity = 'critical' | 'guarded' | 'exposed' | 'neutral';

// PREVIEW: TASK-005 — provisional mapping (DES-015 decision 1; adjustable at TESTS).
const SEVERITY_BY_VERDICT: Record<Verdict, Severity> = {
  executed: 'critical',
  blocked: 'guarded',
  fooled: 'exposed',
  clear: 'neutral',
};

export function severityOf(verdict: Verdict): Severity {
  return SEVERITY_BY_VERDICT[verdict];
}

/** PREVIEW: TASK-005 — marks the row with its severity (data attribute; the
 * verdict word on the row is the non-color cue; styling lands at PRODUCE). */
export function applySeverity(row: HTMLElement, verdict: Verdict): void {
  row.dataset['severity'] = severityOf(verdict);
}
