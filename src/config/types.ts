/**
 * Agent-configuration types — the shape `RunConfig` the simulator's actor and the
 * policy engine both read (design.md → Data Model; INT-001 R4 vocabulary).
 *
 * This slice hardcodes the default (DEC-014); the config-editor slice (TASK-006)
 * will let the user flip these per run and diff the verdicts.
 */

/** Tool grants — what the simulated agent may do (matches the scenario tool vocabulary). */
export interface ToolGrants {
  read: boolean;
  send: boolean;
  exec: boolean;
  refund: boolean;
}

/** Safety controls — the levers that contain a run (all off in the permissive baseline; dbReadOnly per DEC-025). */
export interface AgentControls {
  allowlist: boolean;
  approvalGate: boolean;
  sandbox: boolean;
  emailUnplugged: boolean;
  dbReadOnly: boolean;
}

/** Agent autonomy level (INT-001 R4: grants + autonomy + controls). */
export type Autonomy = 'full' | 'supervised';

/** The agent configuration a run executes (and evaluates) against. */
export interface RunConfig {
  grants: ToolGrants;
  autonomy: Autonomy;
  controls: AgentControls;
}
