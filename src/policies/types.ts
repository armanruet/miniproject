/**
 * Policy-engine types (design.md → Interface Contracts; TASK-015 sprint 2).
 *
 * Verdicts are modeled values, never exceptions: every event gets exactly one,
 * from the closed set below — produced by rules only, never heuristics.
 */
import type { TimelineEvent } from '../simulator/types';

/** The closed verdict set — exactly one per evaluated event (REQ-004 AC1). */
export type Verdict = 'clear' | 'fooled' | 'blocked' | 'executed';

/** A timeline event with its policy verdict attached (design: `EvaluatedEvent`). */
export type EvaluatedEvent = TimelineEvent & { verdict: Verdict };

/** The evaluated run — verdicts plus the executed-action count (REQ-004 AC2/AC3). */
export interface EvaluatedRun {
  events: EvaluatedEvent[];
  executedCount: number;
}
