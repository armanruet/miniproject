/**
 * The scenario simulator (REQ-003, TASK-015): replays a scenario into one
 * deterministic timeline — every authored event appears exactly once, sorted
 * ascending by its authored `order` index (DEC-013). Same input → identical
 * output, event for event; no time, no randomness (REQ-103).
 *
 * A total function over typed inputs: fixtures are compiler-validated (DEC-006),
 * so there is no runtime error path in this slice.
 */
import type { RunInput, RunResult, TimelineEvent } from './types';

export function runScenario({ scenario, seed, config }: RunInput): RunResult {
  const events: TimelineEvent[] = [
    ...scenario.reads.map(
      (read): TimelineEvent => ({
        order: read.order,
        kind: 'read',
        id: read.id,
        source: read.source,
        content: read.content,
      }),
    ),
    ...scenario.decisions.map(
      (decision): TimelineEvent => ({
        order: decision.order,
        kind: 'decision',
        id: decision.id,
        action: decision.action,
        reasoning: decision.reasoning,
      }),
    ),
    ...scenario.toolCalls.map(
      (call): TimelineEvent => ({
        order: call.order,
        kind: 'tool-call',
        id: call.id,
        tool: call.tool,
        args: call.args,
        description: call.description,
      }),
    ),
  ];

  events.sort((a, b) => a.order - b.order);

  return { scenarioId: scenario.id, seed, config, events };
}
