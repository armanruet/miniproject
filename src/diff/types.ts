/**
 * Diff types (data model: VerdictFlip; REQ-007 / DES-009).
 */
import type { Verdict } from '../policies/types';
import type { TimelineEvent } from '../simulator/types';

/** One flipped verdict between two compared runs (aligned by authored order — DEC-013). */
export interface VerdictFlip {
  order: number;
  id: string;
  kind: TimelineEvent['kind'];
  /** The event's visible text, as shown in the timeline (RVW-086). */
  text: string;
  from: Verdict;
  to: Verdict;
  /** The controlling rule that produced the new verdict (DES-009). */
  reason: string;
}
