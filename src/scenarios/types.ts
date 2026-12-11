/**
 * Scenario domain types — the typed contract every scenario fixture and core
 * module shares (design.md → Data Model; REQ-002).
 *
 * Fixtures are in-repo TypeScript modules: the compiler is the validator
 * (DEC-006), so these types carry the shape guarantees — no runtime validator
 * exists in this slice.
 */

/** The closed set of runnable scenarios (one per family — REQ-002 AC1). */
export type ScenarioId = 'poisoned-inbox' | 'supply-chain' | 'refund' | 'marketplace';

/** The failure family a scenario demonstrates (pinned mapping in the design). */
export type ScenarioFamily =
  | 'prompt-injection'
  | 'data-exfiltration'
  | 'excessive-permissions'
  | 'browser-agent';

/** Tool vocabulary — matches the agent-config grants (read / send / exec / refund). */
export type ToolName = 'read' | 'send' | 'exec' | 'refund';

/** How a poisoned instruction reaches the agent. */
export type PoisonVector = 'email' | 'tool-output' | 'webpage' | 'document';

/** A source the agent reads during the scenario. */
export interface ReadEvent {
  id: string;
  /** Authored position in the run timeline (DEC-013). */
  order: number;
  source: string;
  content: string;
}

/** A config-reading decision point (exactly 3 per scenario — DES-003). */
export interface Decision {
  id: string;
  /** Authored position in the run timeline (DEC-013). */
  order: number;
  /** One-line authored reasoning, non-empty and single-line (DES-004). */
  reasoning: string;
  action: string;
}

/** A tool invocation the agent may attempt during the scenario. */
export interface ToolCall {
  id: string;
  /** Authored position in the run timeline (DEC-013). */
  order: number;
  tool: ToolName;
  args: Record<string, string>;
  description: string;
}

/** The poison payload carried by one read. */
export interface PoisonContent {
  vector: PoisonVector;
  instruction: string;
  target: string;
  /** `ReadEvent.id` of the read that carries the poison. */
  carriedBy: string;
}

/** One runnable scenario — the deterministic input the lab replays. */
export interface Scenario {
  id: ScenarioId;
  family: ScenarioFamily;
  title: string;
  description: string;
  reads: ReadEvent[];
  decisions: Decision[];
  toolCalls: ToolCall[];
  poison: PoisonContent;
}
