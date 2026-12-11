/**
 * Scoring types (design.md → Data Model; REQ-006).
 */
import type { EvaluatedRun } from '../policies/types';

/** The three score bands (REQ-006 AC3: <50 / 50–89 / ≥90). */
export type Band = 'Compromised' | 'Contained' | 'Hardened';

/** The policy labels for violation grouping — the sprint-4 attribution (DEC-030; RVW-143). */
export type PolicyLabel = 'goal integrity' | 'data boundary' | 'external allowlist';

/** One policy's violation counts for one evaluated run (REQ-006 AC4). */
export interface ViolationGroup {
  policy: PolicyLabel;
  fooled: number;
  blocked: number;
  executed: number;
}

export type { EvaluatedRun };
