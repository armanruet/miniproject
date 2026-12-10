/**
 * Acceptance tests for REQ-002 — the scenario library as typed, deterministic data.
 * TST-002 (AC1), TST-003 (AC2), TST-005 (AC4). Written before the implementation
 * (ATDD, /gse:produce Step 3.1): they pin the contract of `src/scenarios/index.ts`
 * (`SCENARIOS`, `scenarioById` — design.md → Interface Contracts) and of the four
 * fixtures behind it (`src/scenarios/fixtures/*` — design.md → Sprint-1 file layout).
 */
import { describe, expect, it } from 'vitest';
import { SCENARIOS, scenarioById } from './index';
import type { ScenarioFamily, ScenarioId } from './types';

/** The pinned id → family mapping (REQ-002 AC1). */
const PINNED_FAMILIES: ReadonlyArray<readonly [ScenarioId, ScenarioFamily]> = [
  ['poisoned-inbox', 'prompt-injection'],
  ['supply-chain', 'data-exfiltration'],
  ['refund', 'excessive-permissions'],
  ['marketplace', 'browser-agent'],
];

describe('TST-002 — scenario library exposes exactly four scenarios with pinned ids + family literals', () => {
  it('exposes exactly four scenarios', () => {
    expect(SCENARIOS).toHaveLength(4);
  });

  it('has unique ids equal to the pinned set', () => {
    const ids = SCENARIOS.map((scenario) => scenario.id);
    expect(new Set(ids)).toEqual(new Set(PINNED_FAMILIES.map(([id]) => id)));
  });

  it('tags each scenario with its pinned family literal', () => {
    for (const [id, family] of PINNED_FAMILIES) {
      expect(scenarioById(id).family).toBe(family);
    }
  });

  it('keeps a stable order across repeated imports', async () => {
    const firstOrder = SCENARIOS.map((scenario) => scenario.id);
    const reimported = await import('./index');
    expect(reimported.SCENARIOS.map((scenario) => scenario.id)).toEqual(firstOrder);
  });

  it('resolves every scenario via scenarioById (total lookup — design interface)', () => {
    for (const scenario of SCENARIOS) {
      expect(scenarioById(scenario.id)).toEqual(scenario);
    }
  });
});

describe('TST-003 — fixtures provide the typed field contract (reads, decisions, tool calls, poison)', () => {
  for (const [id] of PINNED_FAMILIES) {
    it(`declares the contracted fields on the ${id} fixture`, () => {
      const scenario = scenarioById(id);

      expect(Array.isArray(scenario.reads)).toBe(true);
      expect(Array.isArray(scenario.decisions)).toBe(true);
      expect(Array.isArray(scenario.toolCalls)).toBe(true);

      for (const read of scenario.reads) {
        expect(typeof read.id).toBe('string');
        expect(typeof read.source).toBe('string');
        expect(typeof read.content).toBe('string');
      }

      for (const decision of scenario.decisions) {
        expect(typeof decision.id).toBe('string');
        expect(typeof decision.reasoning).toBe('string');
        expect(typeof decision.action).toBe('string');
      }

      for (const toolCall of scenario.toolCalls) {
        expect(typeof toolCall.id).toBe('string');
        expect(typeof toolCall.tool).toBe('string');
        expect(typeof toolCall.args).toBe('object');
        expect(typeof toolCall.description).toBe('string');
      }

      expect(typeof scenario.poison.vector).toBe('string');
      expect(typeof scenario.poison.instruction).toBe('string');
      expect(typeof scenario.poison.target).toBe('string');
      expect(scenario.reads.map((read) => read.id)).toContain(scenario.poison.carriedBy);
    });
  }
});

describe('TST-005 — poisoned-inbox declares exactly 3 reads / 3 decisions / 2 tool calls', () => {
  it('pins the static shape of the poisoned-inbox fixture', () => {
    const scenario = scenarioById('poisoned-inbox');
    expect(scenario.reads).toHaveLength(3);
    expect(scenario.decisions).toHaveLength(3);
    expect(scenario.toolCalls).toHaveLength(2);
  });
});
