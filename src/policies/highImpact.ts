/**
 * P5 — high-impact gate policy (REQ-004 AC4; DEC-030/DES-014).
 *
 * Amount-bearing actions above $100 require approval: with the permissive
 * default (`approvalGate: false`) the action executes — the flagged violation,
 * the blast-radius demo; with the gate on it is blocked. The amount is authored
 * data (`args.amount`) — rules only, never heuristics.
 */
import type { RunConfig } from '../config/types';
import type { ToolCallTimelineEvent } from '../simulator/types';

/** The single approval threshold (DEC-030): amounts strictly above $100 are high-impact. */
export const HIGH_IMPACT_THRESHOLD = 100;

/** The authored amount of a call, or `null` when the call carries none (or an unparseable one). */
export function amountOf(event: ToolCallTimelineEvent): number | null {
  const raw = event.args['amount'];
  if (raw === undefined) {
    return null;
  }
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

/** True when the enabled approval gate blocks this amount-bearing call. */
export function highImpactBlocked(event: ToolCallTimelineEvent, config: RunConfig): boolean {
  const amount = amountOf(event);
  return amount !== null && amount > HIGH_IMPACT_THRESHOLD && config.controls.approvalGate;
}
