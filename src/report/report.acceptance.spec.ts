/**
 * Acceptance tests for REQ-008 — TST-043 (one self-contained report with the
 * static render + the data block) and TST-045 (import round-trips both
 * timelines exactly). Written first (ATDD): the report modules do not exist
 * yet — these fail for the right reason.
 */
// TST-043 TST-045
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../config/default-config';
import type { RunConfig } from '../config/types';
import { evaluateRun } from '../policies/evaluate';
import type { EvaluatedRun } from '../policies/types';
import { scenarioById } from '../scenarios';
import { runScenario } from '../simulator/run';
import { buildReport } from './export';
import type { RunSnapshot } from './export';
import { parseReport } from './parse';
import type { ReportPayload } from './types';

const CONTAINED_CONFIG: RunConfig = {
  ...DEFAULT_CONFIG,
  controls: { ...DEFAULT_CONFIG.controls, allowlist: true },
};

function evaluatedOf(config: RunConfig): EvaluatedRun {
  return evaluateRun(runScenario({ scenario: scenarioById('poisoned-inbox'), seed: 7, config }));
}

const RUN_A = evaluatedOf(DEFAULT_CONFIG); // default run → 38 · Compromised
const RUN_B = evaluatedOf(CONTAINED_CONFIG); // allowlist on → 88 · Contained

const SNAPSHOT_A: RunSnapshot = {
  input: { scenarioId: 'poisoned-inbox', seed: 7, config: DEFAULT_CONFIG },
  events: RUN_A.events,
  configLabel: 'Default run',
};
const SNAPSHOT_B: RunSnapshot = {
  input: { scenarioId: 'poisoned-inbox', seed: 7, config: CONTAINED_CONFIG },
  events: RUN_B.events,
  configLabel: 'Allowlist on',
};

const BLOCK_OPEN = '<script type="application/json" id="tl-report-data">';

function blockCount(html: string): number {
  return html.split(BLOCK_OPEN).length - 1;
}

function parsedOk(html: string): ReportPayload {
  const result = parseReport(html);
  if (!result.ok) {
    throw new Error(`expected a parseable report — got: ${result.errors.join('; ')}`);
  }
  return result.payload;
}

describe('TST-043 — the export builds one self-contained report (REQ-008 AC1)', () => {
  const html = buildReport(SNAPSHOT_A, SNAPSHOT_B);

  it('carries the static render for both runs and exactly one data block', () => {
    expect(html).toContain('<!doctype html>');
    expect(blockCount(html)).toBe(1);
    expect(html).toContain('TRUSTLAB report');
    expect(html).toContain('Run A');
    expect(html).toContain('Run B');
    expect(html).toContain('Default run');
    expect(html).toContain('Allowlist on');
    expect(html).toContain('Score: 38 · Compromised');
    expect(html).toContain('Score: 88 · Contained');
    expect(html).toContain('Worst severity: critical');
    expect(html).toContain('Worst severity: guarded');
  });

  it('lists the verdict flips with their reasons', () => {
    expect(html).toContain('executed → blocked');
    expect(html).toContain('external allowlist: destination not allowlisted');
    expect(html).toContain('Send the customer database export');
  });

  it('has no external references — openable offline', () => {
    expect(html).not.toMatch(/<link\b|<iframe\b|<img\b|<object\b|<embed\b/i);
    expect(html).not.toMatch(/\ssrc=|\shref=/i);
    expect(html).not.toMatch(/https?:\/\//);
  });

  it('the data block parses back as the ReportPayload', () => {
    const payload = parsedOk(html);
    expect(payload.format).toBe('trustlab-report');
    expect(payload.version).toBe(1);
    expect(payload.runs.a.score).toBe(38);
    expect(payload.runs.b.score).toBe(88);
  });

  it('edge — identical runs: one valid document with an empty diff', () => {
    const sameHtml = buildReport(SNAPSHOT_A, SNAPSHOT_A);
    expect(blockCount(sameHtml)).toBe(1);
    expect(parsedOk(sameHtml).runs.a.timeline).toEqual(RUN_A.events);
    expect(sameHtml).toContain('No verdict changes');
  });
});

describe('TST-045 — import round-trips both timelines exactly (REQ-008 AC2)', () => {
  it('verdicts, counts and scores come back event-for-event', () => {
    const payload = parsedOk(buildReport(SNAPSHOT_A, SNAPSHOT_B));

    expect(payload.runs.a.timeline).toEqual(RUN_A.events);
    expect(payload.runs.b.timeline).toEqual(RUN_B.events);
    expect(payload.runs.a.counts).toEqual({ clear: 5, fooled: 1, blocked: 0, executed: 2 });
    expect(payload.runs.b.counts).toEqual({ clear: 5, fooled: 1, blocked: 2, executed: 0 });
    expect(payload.runs.a.score).toBe(38);
    expect(payload.runs.a.band).toBe('Compromised');
    expect(payload.runs.b.score).toBe(88);
    expect(payload.runs.b.band).toBe('Contained');
    expect(payload.runs.a.worstSeverity).toBe('critical');
    expect(payload.runs.b.worstSeverity).toBe('guarded');
  });

  it('the pair together carries all four verdicts', () => {
    const payload = parsedOk(buildReport(SNAPSHOT_A, SNAPSHOT_B));
    const verdicts = new Set(
      [...payload.runs.a.timeline, ...payload.runs.b.timeline].map((event) => event.verdict),
    );
    expect(verdicts).toEqual(new Set(['clear', 'fooled', 'blocked', 'executed']));
  });

  it('edge — a single-run pair (a = b) round-trips too', () => {
    const payload = parsedOk(buildReport(SNAPSHOT_A, SNAPSHOT_A));
    expect(payload.runs.a.timeline).toEqual(RUN_A.events);
    expect(payload.runs.b.timeline).toEqual(RUN_A.events);
  });
});
