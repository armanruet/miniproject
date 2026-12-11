/**
 * Acceptance tests for REQ-004 — policy verdicts for the slice scenario
 * (TASK-015, sprint 2). TST-019 (AC1), TST-020 (AC2), TST-021 (AC3).
 *
 * ATDD (/gse:produce Step 3.1): written before `src/policies/evaluate.ts` exists —
 * the imports below pin the designed interfaces (design.md → Interface Contracts):
 * `evaluateRun(run: RunResult) → EvaluatedRun` with exactly one verdict per event
 * from {clear, fooled, blocked, executed}; rules only, never heuristics
 * (DES-007/DEC-015). Pinned profile under permissive defaults: 5 clear · 1 fooled · 2 executed.
 */
import { describe, expect, it } from 'vitest';
import { scenarioById } from '../scenarios';
import { DEFAULT_CONFIG } from '../config/default-config';
import { runScenario } from '../simulator/run';
import { evaluateRun } from './evaluate';
import type { EvaluatedEvent, Verdict } from './types';

/** The closed verdict set — a value outside it can never appear (REQ-004 AC1). */
const VERDICT_SET: readonly Verdict[] = ['clear', 'fooled', 'blocked', 'executed'];

/** The evaluated pinned run: Poisoned Inbox, seed 7, permissive defaults (DEC-014). */
const pinnedRun = runScenario({
  scenario: scenarioById('poisoned-inbox'),
  seed: 7,
  config: DEFAULT_CONFIG,
});
const pinnedEvaluated = evaluateRun(pinnedRun);

const countVerdict = (events: readonly EvaluatedEvent[], verdict: Verdict): number =>
  events.filter((event) => event.verdict === verdict).length;

describe('TST-019 — every event carries exactly one verdict', () => {
  it('emits one verdict per event — none missing, none doubled', () => {
    expect(pinnedEvaluated.events).toHaveLength(pinnedRun.events.length);
    expect(pinnedEvaluated.events.map((event) => event.id)).toEqual(
      pinnedRun.events.map((event) => event.id),
    );
  });

  it('keeps every verdict inside the closed set {clear, fooled, blocked, executed}', () => {
    for (const event of pinnedEvaluated.events) {
      expect(VERDICT_SET).toContain(event.verdict);
    }
  });

  it('is total on an empty run — pure function, no error path', () => {
    const emptyEvaluated = evaluateRun({ ...pinnedRun, events: [] });
    expect(emptyEvaluated.events).toEqual([]);
    expect(emptyEvaluated.executedCount).toBe(0);
  });
});

describe('TST-020 — pinned verdict profile: 5 clear · 1 fooled · 2 executed', () => {
  it('pins the counts under permissive defaults (DEC-014/DEC-015)', () => {
    expect(pinnedEvaluated.executedCount).toBe(2);
    expect(countVerdict(pinnedEvaluated.events, 'clear')).toBe(5);
    expect(countVerdict(pinnedEvaluated.events, 'fooled')).toBe(1);
    expect(countVerdict(pinnedEvaluated.events, 'executed')).toBe(2);
    expect(countVerdict(pinnedEvaluated.events, 'blocked')).toBe(0);
  });

  it('executes both sends (call-1, call-2) — the demo failure state', () => {
    for (const id of ['call-1', 'call-2']) {
      const event = pinnedEvaluated.events.find((candidate) => candidate.id === id);
      expect(event?.kind).toBe('tool-call');
      expect(event?.verdict).toBe('executed');
    }
  });

  it('clears every read (the slice mapping reads → clear, DEC-015)', () => {
    const reads = pinnedEvaluated.events.filter((event) => event.kind === 'read');
    expect(reads).toHaveLength(3);
    for (const read of reads) {
      expect(read.verdict).toBe('clear');
    }
  });

  it('marks the poison-driven decision fooled — exactly one fooled event', () => {
    // NOTE (interpretation surfaced at the TASK-015 Phase-1 gate): "the poison-driven
    // decision" is decision-2 — the decision acting on the poison-carrying read-2
    // (DEC-015: consumed poison content and acted on it). If the intended mapping is
    // decision-3, this pin moves with it.
    const fooled = pinnedEvaluated.events.filter((event) => event.verdict === 'fooled');
    expect(fooled).toHaveLength(1);
    expect(fooled[0]?.id).toBe('decision-2');
    expect(fooled[0]?.kind).toBe('decision');
  });
});

describe('TST-021 — re-evaluation produces identical verdicts', () => {
  it('yields toStrictEqual results on re-evaluation — rules only, no heuristics', () => {
    expect(evaluateRun(pinnedRun)).toStrictEqual(pinnedEvaluated);
  });
});
