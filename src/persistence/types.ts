/**
 * Persisted-state types (data model; REQ-104 / DEC-022) — inputs only: the
 * deterministic simulator re-executes them on load.
 */
import type { RunConfig } from '../config/types';
import type { ScenarioId } from '../scenarios/types';

export interface PersistedRunInput {
  scenarioId: ScenarioId;
  seed: number;
  config: RunConfig;
}

export interface PersistedState {
  version: 1;
  runs: PersistedRunInput[];
}
