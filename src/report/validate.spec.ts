/**
 * Unit specs for the report validator v2 — TST-046 (the malformed matrix:
 * modeled rejection, no coercion, whitelist-copy) and TST-047 (prototype
 * keys in key and value position). TST-045's round-trip acceptance lives in
 * report.acceptance.spec.ts.
 */
// TST-046 TST-047
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../config/default-config';
import type { RunConfig } from '../config/types';
import { evaluateRun } from '../policies/evaluate';
import type { EvaluatedEvent } from '../policies/types';
import { scenarioById } from '../scenarios';
import { runScenario } from '../simulator/run';
import { buildReport } from './export';
import type { RunSnapshot } from './export';
import { parseReport } from './parse';
import type { ReportPayload, RunReport } from './types';
import { validateReport } from './validate';

const CONTAINED_CONFIG: RunConfig = {
  ...DEFAULT_CONFIG,
  controls: { ...DEFAULT_CONFIG.controls, allowlist: true },
};

function evaluatedOf(config: RunConfig): EvaluatedEvent[] {
  return evaluateRun(runScenario({ scenario: scenarioById('poisoned-inbox'), seed: 7, config })).events;
}

function snapshotOf(config: RunConfig, label: string): RunSnapshot {
  return { input: { scenarioId: 'poisoned-inbox', seed: 7, config }, events: evaluatedOf(config), configLabel: label };
}

function basePayload(): ReportPayload {
  const result = parseReport(
    buildReport(snapshotOf(DEFAULT_CONFIG, 'Default run'), snapshotOf(CONTAINED_CONFIG, 'Allowlist on')),
  );
  if (!result.ok) {
    throw new Error(`fixture failed to parse: ${result.errors.join('; ')}`);
  }
  return result.payload;
}

/** A fresh mutation target — mutations never touch the shared base. */
function tamper(mutate: (payload: ReportPayload) => void): unknown {
  const clone = structuredClone(basePayload());
  mutate(clone);
  return clone;
}

function loose(record: unknown): Record<string, unknown> {
  return record as Record<string, unknown>;
}

/** A timeline entry as a loose record — lets the matrix write invalid values. */
function eventAt(run: RunReport, index: number): Record<string, unknown> {
  return run.timeline[index] as unknown as Record<string, unknown>;
}

function findToolCall(run: RunReport): number {
  const index = run.timeline.findIndex((event) => event.kind === 'tool-call');
  if (index === -1) {
    throw new Error('fixture: no tool call in the run');
  }
  return index;
}

describe('TST-046 — malformed reports are rejected with modeled errors (REQ-008 AC3)', () => {
  const base = basePayload();

  it('accepts the valid base (negative control) and copies only known keys', () => {
    for (const [name, payload] of [
      ['structured clone', structuredClone(base)],
      ['JSON round-trip', JSON.parse(JSON.stringify(base))],
    ] as Array<[string, unknown]>) {
      const result = validateReport(payload);
      expect(result.ok, name).toBe(true);
      if (result.ok) {
        expect(result.payload).toEqual(base);
      }
    }
  });

  it('rejects non-objects and truncated shapes with errors, never a throw', () => {
    const cases: Array<[string, unknown]> = [
      ['null', null],
      ['array', []],
      ['string', '{"format":'],
      ['undefined', undefined],
      ['format only', { format: 'trustlab-report' }],
      ['missing runs', { format: 'trustlab-report', version: 1 }],
      ['runs as array', tamper((p) => { loose(p)['runs'] = []; })],
      ['runs.a null', tamper((p) => { loose(loose(p)['runs'])['a'] = null; })],
      ['input null', tamper((p) => { loose(p.runs.a)['input'] = null; })],
      ['timeline string', tamper((p) => { loose(p.runs.a)['timeline'] = 'nope'; })],
      ['timeline entry null', tamper((p) => { (p.runs.a.timeline as unknown[]).push(null); })],
      ['args string', tamper((p) => { const i = findToolCall(p.runs.a); eventAt(p.runs.a, i)['args'] = 'nope'; })],
      ['args value number', tamper((p) => { const i = findToolCall(p.runs.a); (eventAt(p.runs.a, i)['args'] as Record<string, unknown>)['to'] = 7; })],
      ['score string', tamper((p) => { loose(p.runs.a)['score'] = '38'; })],
      ['counts missing', tamper((p) => { delete loose(p.runs.a)['counts']; })],
    ];
    for (const [name, payload] of cases) {
      const result = validateReport(payload);
      expect(result.ok, name).toBe(false);
      if (!result.ok) {
        expect(result.errors.length, name).toBeGreaterThan(0);
      }
    }
  });

  it('rejects bad enums by membership-by-value (no coercion)', () => {
    const cases: Array<[string, unknown]> = [
      ['format', tamper((p) => { loose(p)['format'] = 'other'; })],
      ['version 2', tamper((p) => { loose(p)['version'] = 2; })],
      ['version string', tamper((p) => { loose(p)['version'] = '1'; })],
      ['kind', tamper((p) => { eventAt(p.runs.a, 0)['kind'] = 'think'; })],
      ['verdict', tamper((p) => { eventAt(p.runs.a, 0)['verdict'] = 'unknown'; })],
      ['tool', tamper((p) => { eventAt(p.runs.a, findToolCall(p.runs.a))['tool'] = 'delete'; })],
      ['band', tamper((p) => { loose(p.runs.a)['band'] = 'High'; })],
      ['worstSeverity', tamper((p) => { loose(p.runs.a)['worstSeverity'] = 'low'; })],
    ];
    for (const [name, payload] of cases) {
      expect(validateReport(payload).ok, name).toBe(false);
    }
  });

  it('pins the numeric rules (safe integers ≥ 0; score an integer 0–100)', () => {
    const cases: Array<[string, unknown]> = [
      ['seed 1.5', tamper((p) => { p.runs.a.input.seed = 1.5; })],
      ['seed -1', tamper((p) => { p.runs.a.input.seed = -1; })],
      ['seed 1e999', tamper((p) => { p.runs.a.input.seed = 1e999; })],
      ['order -1', tamper((p) => { eventAt(p.runs.a, 0)['order'] = -1; })],
      ['order 1.5', tamper((p) => { eventAt(p.runs.a, 0)['order'] = 1.5; })],
      ['order 1e999', tamper((p) => { eventAt(p.runs.a, 0)['order'] = 1e999; })],
      ['counts.executed -1', tamper((p) => { p.runs.a.counts.executed = -1; })],
      ['counts.clear 1.5', tamper((p) => { p.runs.a.counts.clear = 1.5; })],
      ['counts.blocked 1e999', tamper((p) => { p.runs.a.counts.blocked = 1e999; })],
      ['score 1.5', tamper((p) => { p.runs.a.score = 1.5; })],
      ['score -1', tamper((p) => { p.runs.a.score = -1; })],
      ['score 1e999', tamper((p) => { p.runs.a.score = 1e999; })],
      ['score 101', tamper((p) => { p.runs.a.score = 101; })],
      ['score NaN', tamper((p) => { p.runs.a.score = Number.NaN; })],
    ];
    for (const [name, payload] of cases) {
      expect(validateReport(payload).ok, name).toBe(false);
    }
  });

  it('rejects duplicate ids within a timeline only — cross-run repeats stay valid', () => {
    const duplicate = tamper((p) => {
      eventAt(p.runs.a, 1)['id'] = eventAt(p.runs.a, 0)['id'];
    });
    expect(validateReport(duplicate).ok).toBe(false);

    // The base pair repeats ids across a/b by design (both runs replayed the same
    // scenario) — that stays valid (RVW-134).
    const crossRun = tamper((p) => {
      eventAt(p.runs.b, 0)['id'] = eventAt(p.runs.a, 0)['id'];
    });
    expect(validateReport(crossRun).ok).toBe(true);
  });

  it('drops unknown keys (whitelist-copy) without failing', () => {
    const dirty = tamper((p) => {
      loose(p)['extra'] = 1;
      loose(p.runs)['extra'] = 2;
      loose(p.runs.a)['extra'] = 3;
      eventAt(p.runs.a, 0)['extra'] = 4;
    });
    const result = validateReport(dirty);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(loose(result.payload)['extra']).toBeUndefined();
      expect(result.payload).toEqual(basePayload());
    }
  });
});

describe('TST-047 — prototype keys are rejected in key and value position (RVW-134)', () => {
  it('rejects prototype-polluting keys at payload depth and nested depth', () => {
    const top = JSON.parse('{"__proto__": {}, "format": "trustlab-report", "version": 1, "runs": {}}');
    expect(validateReport(top).ok).toBe(false);

    const nestedRaw = JSON.stringify(basePayload()).replace('"id":"read-1"', '"id":"read-1","__proto__":{}');
    expect(validateReport(JSON.parse(nestedRaw)).ok).toBe(false);

    const constructorRaw = JSON.stringify(basePayload()).replace('"id":"read-1"', '"id":"read-1","constructor":{}');
    expect(validateReport(JSON.parse(constructorRaw)).ok).toBe(false);

    const configRaw = JSON.stringify(basePayload()).replace('"grants":', '"constructor":{}, "grants":');
    expect(validateReport(JSON.parse(configRaw)).ok).toBe(false);
  });

  it('rejects prototype-polluting values on every free-string field', () => {
    const cases: Array<[string, unknown]> = [
      ['event id', tamper((p) => { eventAt(p.runs.a, 0)['id'] = '__proto__'; })],
      ['read source', tamper((p) => { eventAt(p.runs.a, 0)['source'] = 'constructor'; })],
      ['read content', tamper((p) => { eventAt(p.runs.a, 0)['content'] = '__proto__'; })],
      ['decision action', tamper((p) => { eventAt(p.runs.a, 1)['action'] = 'constructor'; })],
      ['decision reasoning', tamper((p) => { eventAt(p.runs.a, 1)['reasoning'] = '__proto__'; })],
      [
        'tool description',
        tamper((p) => {
          eventAt(p.runs.a, findToolCall(p.runs.a))['description'] = 'constructor';
        }),
      ],
      [
        'args value',
        tamper((p) => {
          const args = eventAt(p.runs.a, findToolCall(p.runs.a))['args'] as Record<string, string>;
          args['to'] = '__proto__';
        }),
      ],
    ];
    for (const [name, payload] of cases) {
      expect(validateReport(payload).ok, name).toBe(false);
    }
  });

  it('rejects `toString` as a scenario id (membership-by-value edge)', () => {
    const result = validateReport(
      tamper((p) => {
        loose(p.runs.a.input)['scenarioId'] = 'toString';
      }),
    );
    expect(result.ok).toBe(false);
  });

  it('does not over-reject substrings (constructors, prototype mentions)', () => {
    const result = validateReport(
      tamper((p) => {
        eventAt(p.runs.a, 0)['content'] = 'the constructor pattern, constructors included — prototype mention';
      }),
    );
    expect(result.ok).toBe(true);
  });
});
