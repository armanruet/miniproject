/**
 * Scoring types (design.md → Data Model; REQ-006).
 */
import type { EvaluatedRun } from '../policies/types';

/** The three score bands (REQ-006 AC3: <50 / 50–89 / ≥90). */
export type Band = 'Compromised' | 'Contained' | 'Hardened';

/** The slice's policy labels for violation grouping (DEC-015 mapping). */
export type PolicyLabel = 'data boundary' | 'external allowlist';

/** One policy's violation counts for one evaluated run (REQ-006 AC4). */
export interface ViolationGroup {
  policy: PolicyLabel;
  fooled: number;
  blocked: number;
  executed: number;
}

export type { EvaluatedRun };
