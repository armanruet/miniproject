/**
 * P2 — permission scope policy (REQ-004 AC4/AC5; DEC-030/DES-014).
 *
 * A tool call outside the configured grants cannot act — blocked. The
 * `dbReadOnly` control gates the refund/DB-write path (DEC-025's wiring: the
 * refund tool maps to the database-write path). Rules only, keyed on authored
 * data; never heuristics.
 */
import type { RunConfig } from '../config/types';
import type { ToolCallTimelineEvent } from '../simulator/types';

/** True when the configured grants (or the DB read-only control) block this call's tool. */
export function permissionBlocked(event: ToolCallTimelineEvent, config: RunConfig): boolean {
  if (!config.grants[event.tool]) {
    return true;
  }
  return event.tool === 'refund' && config.controls.dbReadOnly;
}
