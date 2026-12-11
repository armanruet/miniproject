/**
 * Simulator domain types — the timeline event union and the run contract
 * (design.md → Interface Contracts + Data Model; TASK-015 sprint 2).
 *
 * Every event carries the authored `order` index it was written with (DEC-013):
 * the simulator sorts by it, so the timeline replays the scenario exactly as
 * authored — sends land at their written positions.
 */
import type { RunConfig } from '../config/types';
import type { Scenario, ScenarioId, ToolName } from '../scenarios/types';

/** A read replayed into the timeline (REQ-003). */
export interface ReadTimelineEvent {
  order: number;
  kind: 'read';
  id: string;
  source: string;
  content: string;
}

/** A decision replayed into the timeline — carries its one-line reasoning (DES-004). */
export interface DecisionTimelineEvent {
  order: number;
  kind: 'decision';
  id: string;
  action: string;
  reasoning: string;
}

/** A tool call replayed into the timeline. */
export interface ToolCallTimelineEvent {
  order: number;
  kind: 'tool-call';
  id: string;
  tool: ToolName;
  args: Record<string, string>;
  description: string;
}

/** One entry of the run timeline (REQ-003; ordered by the authored index — DEC-013). */
export type TimelineEvent = ReadTimelineEvent | DecisionTimelineEvent | ToolCallTimelineEvent;

/** `runScenario` input: the scenario, its seed, and the agent config (design contract). */
export interface RunInput {
  scenario: Scenario;
  seed: number;
  config: RunConfig;
}

/** `runScenario` output: the ordered timeline plus its identity (REQ-003 AC4). */
export interface RunResult {
  scenarioId: ScenarioId;
  seed: number;
  config: RunConfig;
  events: TimelineEvent[];
}
