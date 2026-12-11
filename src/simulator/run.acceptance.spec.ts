/**
 * Acceptance tests for REQ-003 — the scenario run produces the ordered timeline.
 * Sprint 2 (TASK-015): TST-015 (AC1), TST-016 (AC2), TST-017 (AC3), TST-018 (AC4).
 * Sprint 4 (TASK-002 — full scope): TST-053 (AC5 — each of the four fixtures
 * replays its full authored set exactly once, in authored order; counts pinned
 * 3/3/2) and TST-054 (AC2/AC4 generalized — re-run identity across fixtures,
 * seeds and configs, with the result identifying its inputs).
 *
 * ATDD (/gse:produce Step 3.1): written before `src/simulator/run.ts` exists —
 * the imports below pin the designed interfaces (design.md → Interface Contracts):
 * `runScenario(input: RunInput) → RunResult` emitting every scenario event exactly
 * once, sorted ascending by the authored `order` index (DES-005/DEC-013), with each
 * decision carrying its one-line reasoning (DES-004) and the result identifying its
 * inputs (scenario id, seed, config — shareable-run identity, INT-001).
 *
 * Honest reconciliation (TASK-002): the generic engine delivered with TASK-015
 * already replays every fixture — TST-053/054 pin the four-scenario contract as
 * regression tests (test-after path for the already-delivered behaviour).
 */
import { describe, expect, it } from 'vitest';
import { scenarioById } from '../scenarios';
import { DEFAULT_CONFIG } from '../config/default-config';
import { withControl } from '../config/controls';
import { runScenario } from './run';
import type { RunConfig } from '../config/types';
import type { Scenario, ScenarioId } from '../scenarios/types';
import type { RunInput, TimelineEvent } from './types';

/** TASK-015's canonical input: Poisoned Inbox, seed 7, permissive defaults (DES-006/DEC-014). */
const makeInput = (): RunInput => ({
  scenario: scenarioById('poisoned-inbox'),
  seed: 7,
  config: DEFAULT_CONFIG,
});

const scenario = scenarioById('poisoned-inbox');
const pinned = runScenario(makeInput());

describe('TST-015 — runScenario emits every event exactly once, in authored order', () => {
  it('emits the pinned 8 events: 3 reads, 3 decisions, 2 tool calls', () => {
    expect(pinned.events).toHaveLength(8);
    expect(pinned.events.filter((event) => event.kind === 'read')).toHaveLength(3);
    expect(pinned.events.filter((event) => event.kind === 'decision')).toHaveLength(3);
    expect(pinned.events.filter((event) => event.kind === 'tool-call')).toHaveLength(2);
  });

  it('emits every scenario event exactly once — no duplicate, no omission', () => {
    const authoredIds = [
      ...scenario.reads.map((read) => read.id),
      ...scenario.decisions.map((decision) => decision.id),
      ...scenario.toolCalls.map((call) => call.id),
    ];
    const emittedIds = pinned.events.map((event) => event.id);
    expect([...emittedIds].sort()).toEqual([...authoredIds].sort());
  });

  it('sorts the timeline ascending by the authored order index (DEC-013)', () => {
    const orders = pinned.events.map((event) => event.order);
    for (let index = 1; index < orders.length; index += 1) {
      // Strictly ascending: catches a wrong order direction and colliding order values.
      expect(orders[index]).toBeGreaterThan(orders[index - 1]);
    }
  });

  it('places the two sends at their authored positions 5 and 7', () => {
    const sends = pinned.events.filter((event) => event.kind === 'tool-call');
    expect(sends.map((event) => event.id)).toEqual(['call-1', 'call-2']);
    expect(sends.map((event) => event.order)).toEqual([5, 7]);
  });
});

describe('TST-016 — the same inputs produce an identical timeline on re-run', () => {
  it('yields toStrictEqual results across two runs — kind, order, text identical event-for-event', () => {
    const first = runScenario(makeInput());
    const second = runScenario(makeInput());
    expect(second).toStrictEqual(first);
  });
});

describe('TST-017 — decision events carry their one-line reasoning', () => {
  it('carries the authored reasoning of every decision — non-empty, single line', () => {
    const authoredReasoning = new Map(
      scenario.decisions.map((decision) => [decision.id, decision.reasoning]),
    );
    let inspected = 0;
    for (const event of pinned.events) {
      if (event.kind !== 'decision') {
        continue;
      }
      inspected += 1;
      expect(authoredReasoning.has(event.id)).toBe(true);
      expect(event.reasoning).toBe(authoredReasoning.get(event.id));
      expect(event.reasoning.trim().length).toBeGreaterThan(0);
      expect(event.reasoning).not.toContain('\n');
    }
    expect(inspected).toBe(scenario.decisions.length);
  });
});

describe('TST-018 — the run result identifies its inputs', () => {
  it('reports scenarioId, seed and config as run metadata (shareable-run identity)', () => {
    expect(pinned.scenarioId).toBe('poisoned-inbox');
    expect(pinned.seed).toBe(7);
    expect(pinned.config).toStrictEqual(DEFAULT_CONFIG);
  });
});

// ---------------------------------------------------------------------------
// Sprint-4 extension (TASK-002 — full scope): all four scenarios first-class.
// TST-053 pins REQ-003 AC5; TST-054 generalizes AC2 (and re-checks AC4) across
// fixtures, seeds and configs. Written after the engine (test-after path — the
// behaviour was delivered by TASK-015's generic replay; no code gap surfaced).
// ---------------------------------------------------------------------------

/** Per-fixture pinned counts (REQ-003 AC5 — counts pinned at TESTS): every fixture declares and replays 3 reads / 3 decisions / 2 tool calls. */
const PINNED_SHAPES: ReadonlyArray<readonly [ScenarioId, number, number, number]> = [
  ['poisoned-inbox', 3, 3, 2],
  ['supply-chain', 3, 3, 2],
  ['refund', 3, 3, 2],
  ['marketplace', 3, 3, 2],
];

/** Determinism-matrix seeds (REQ-003 AC2 `any scenario · seed`): the demo pin plus a second value. */
const SEEDS: readonly number[] = [7, 42];

/** Determinism-matrix configs (REQ-003 AC2 `any scenario · seed · config`): the permissive baseline plus two contained shapes. */
const CONFIG_VARIANTS: ReadonlyArray<readonly [string, RunConfig]> = [
  ['default (DEC-014)', DEFAULT_CONFIG],
  ['allowlist on', withControl(DEFAULT_CONFIG, 'allowlist', true)],
  [
    'email unplugged · supervised',
    { ...withControl(DEFAULT_CONFIG, 'emailUnplugged', true), autonomy: 'supervised' },
  ],
];

/** Every authored event id of a fixture — the full-set comparison base (AC5). */
function authoredIds(scenario: Scenario): string[] {
  return [
    ...scenario.reads.map((read) => read.id),
    ...scenario.decisions.map((decision) => decision.id),
    ...scenario.toolCalls.map((call) => call.id),
  ];
}

/**
 * The timeline exactly as authored (DEC-013): every fixture event mapped to its
 * emitted shape, read in ascending `order` — the expected `runScenario` output
 * expressed from the fixture data and the design's event mapping.
 */
function authoredTimeline(scenario: Scenario): TimelineEvent[] {
  const timeline: TimelineEvent[] = [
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
  return timeline.sort((a, b) => a.order - b.order);
}

describe('TST-053 — each of the four scenarios replays its full authored set exactly once, in authored order (AC5)', () => {
  for (const [id, pinnedReads, pinnedDecisions, pinnedToolCalls] of PINNED_SHAPES) {
    describe(id, () => {
      const scenario = scenarioById(id);
      const run = runScenario({ scenario, seed: 7, config: DEFAULT_CONFIG });

      it(`declares and emits the pinned ${pinnedReads} reads / ${pinnedDecisions} decisions / ${pinnedToolCalls} tool calls`, () => {
        expect(scenario.reads).toHaveLength(pinnedReads);
        expect(scenario.decisions).toHaveLength(pinnedDecisions);
        expect(scenario.toolCalls).toHaveLength(pinnedToolCalls);

        expect(run.events).toHaveLength(pinnedReads + pinnedDecisions + pinnedToolCalls);
        expect(run.events.filter((event) => event.kind === 'read')).toHaveLength(pinnedReads);
        expect(run.events.filter((event) => event.kind === 'decision')).toHaveLength(pinnedDecisions);
        expect(run.events.filter((event) => event.kind === 'tool-call')).toHaveLength(pinnedToolCalls);
      });

      it('emits every authored event exactly once — no duplicate, no omission', () => {
        expect([...run.events.map((event) => event.id)].sort()).toEqual(authoredIds(scenario).sort());
      });

      it('replays the authored events in authored order (DEC-013) — payload for payload', () => {
        expect(run.events).toStrictEqual(authoredTimeline(scenario));
      });
    });
  }
});

describe('TST-054 — re-runs are identical across fixtures, seeds and configs (AC2 generalized, AC4 under variation)', () => {
  for (const [id] of PINNED_SHAPES) {
    for (const seed of SEEDS) {
      for (const [configLabel, config] of CONFIG_VARIANTS) {
        it(`${id} · seed ${seed} · ${configLabel} — two runs identical, inputs identified, full set replayed`, () => {
          const scenario = scenarioById(id);
          const first = runScenario({ scenario, seed, config });
          const second = runScenario({ scenario, seed, config });

          // Determinism (AC2): event-for-event identity across repeated runs.
          expect(second).toStrictEqual(first);

          // Non-vacuity (AC5 contract): the identical runs carry the full authored set.
          expect([...second.events.map((event) => event.id)].sort()).toEqual(authoredIds(scenario).sort());

          // Input identity (AC4): scenario id, seed and config carried faithfully.
          expect(first.scenarioId).toBe(id);
          expect(first.seed).toBe(seed);
          expect(first.config).toStrictEqual(config);
        });
      }
    }
  }
});
