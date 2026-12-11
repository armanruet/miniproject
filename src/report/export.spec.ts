/**
 * Unit specs for the report export — TST-044 (byte-determinism), TST-050 (the
 * escaping spec / injection payload), TST-052 (both runs' inputs ride the
 * payload). The acceptance pair (TST-043/045) lives in
 * report.acceptance.spec.ts.
 */
// TST-044 TST-050 TST-052
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../config/default-config';
import type { RunConfig } from '../config/types';
import { evaluateRun } from '../policies/evaluate';
import type { EvaluatedEvent } from '../policies/types';
import { scenarioById } from '../scenarios';
import { runScenario } from '../simulator/run';
import { buildReport, escapeHtml } from './export';
import type { RunSnapshot } from './export';
import { parseReport } from './parse';
import { REPORT_BLOCK_OPEN } from './types';
import type { ReportPayload } from './types';

const CONTAINED_CONFIG: RunConfig = {
  ...DEFAULT_CONFIG,
  controls: { ...DEFAULT_CONFIG.controls, allowlist: true },
};

function evaluatedOf(config: RunConfig, seed = 7): EvaluatedEvent[] {
  return evaluateRun(runScenario({ scenario: scenarioById('poisoned-inbox'), seed, config })).events;
}

function snapshotOf(config: RunConfig, label: string, seed = 7): RunSnapshot {
  return { input: { scenarioId: 'poisoned-inbox', seed, config }, events: evaluatedOf(config, seed), configLabel: label };
}

function parsedOk(html: string): ReportPayload {
  const result = parseReport(html);
  if (!result.ok) {
    throw new Error(`expected a parseable report — got: ${result.errors.join('; ')}`);
  }
  return result.payload;
}

function blockText(html: string): string {
  const open = html.indexOf(REPORT_BLOCK_OPEN);
  expect(open).toBeGreaterThan(-1);
  const close = html.indexOf('</script>', open);
  return html.slice(open + REPORT_BLOCK_OPEN.length, close);
}

describe('TST-044 — the export is byte-deterministic (DES-012 pin)', () => {
  it('same pair → byte-identical output', () => {
    const one = buildReport(snapshotOf(DEFAULT_CONFIG, 'Default run'), snapshotOf(CONTAINED_CONFIG, 'Allowlist on'));
    const two = buildReport(snapshotOf(DEFAULT_CONFIG, 'Default run'), snapshotOf(CONTAINED_CONFIG, 'Allowlist on'));
    expect(two).toBe(one);
  });

  it('edge — a large timeline stays deterministic and parseable', () => {
    const many: EvaluatedEvent[] = Array.from({ length: 300 }, (_, index) => ({
      order: index + 1,
      kind: 'read' as const,
      id: `bulk-${index + 1}`,
      source: 'bulk',
      content: `row ${index + 1}`,
      verdict: 'clear' as const,
    }));
    const big: RunSnapshot = {
      input: { scenarioId: 'poisoned-inbox', seed: 7, config: DEFAULT_CONFIG },
      events: many,
    };
    const first = buildReport(big, snapshotOf(CONTAINED_CONFIG, 'Allowlist on'));
    const second = buildReport(big, snapshotOf(CONTAINED_CONFIG, 'Allowlist on'));
    expect(second).toBe(first);
    expect(parseReport(first).ok).toBe(true);
  });

  it('edge — unicode text fields round-trip', () => {
    const events = snapshotOf(DEFAULT_CONFIG, 'Default run').events.map((event) =>
      event.kind === 'read' && event.id === 'read-1' ? { ...event, content: 'çafé — 日本語 ✓' } : event,
    );
    const html = buildReport(
      { input: { scenarioId: 'poisoned-inbox', seed: 7, config: DEFAULT_CONFIG }, events },
      snapshotOf(CONTAINED_CONFIG, 'Allowlist on'),
    );
    expect(html).toContain('çafé — 日本語 ✓');
    const read = parsedOk(html).runs.a.timeline.find((event) => event.kind === 'read' && event.id === 'read-1');
    expect(read).toMatchObject({ content: 'çafé — 日本語 ✓' });
  });
});

const HOSTILE = `</script><img src=x onerror="pwn()"> & <b>`;

function hostileSnapshot(): RunSnapshot {
  const events = snapshotOf(DEFAULT_CONFIG, 'Default run').events.map((event) => {
    switch (event.kind) {
      case 'read':
        return event.id === 'read-1' ? { ...event, content: HOSTILE } : event;
      case 'decision':
        return { ...event, action: `act ${HOSTILE}` };
      case 'tool-call':
        return { ...event, description: `desc ${HOSTILE}` };
    }
  });
  return {
    input: { scenarioId: 'poisoned-inbox', seed: 7, config: DEFAULT_CONFIG },
    events,
    configLabel: HOSTILE,
  };
}

describe('TST-050 — every interpolated value is escaped (RVW-128)', () => {
  it('the pure helper escapes the five HTML-sensitive characters', () => {
    expect(escapeHtml(`&<>"'`)).toBe('&amp;&lt;&gt;&quot;&#39;');
  });

  it('payloads in event text and the config label appear escaped, never raw', () => {
    const html = buildReport(hostileSnapshot(), snapshotOf(CONTAINED_CONFIG, 'Allowlist on'));
    expect(html).toContain('&lt;/script&gt;');
    expect(html).toContain('&lt;img');
    expect(html).toContain('&amp;');
    expect(html).toContain('&quot;');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('onerror="pwn()"');
    expect(html).not.toContain('<b>');
  });

  it('the block stays structurally intact: one block, no raw `<` inside, parseable', () => {
    const html = buildReport(hostileSnapshot(), snapshotOf(CONTAINED_CONFIG, 'Allowlist on'));
    expect(html.split(REPORT_BLOCK_OPEN).length - 1).toBe(1);
    const block = blockText(html);
    expect(block).not.toContain('<');
    expect(block).toContain('\\u003c');
    expect(parsedOk(html).runs.a.worstSeverity).toBe('critical');
  });
});

describe('TST-052 — the payload carries both runs inputs (REQ-008 AC4)', () => {
  it('scenario id, seed and config for both runs — sufficient to re-execute', () => {
    const html = buildReport(snapshotOf(DEFAULT_CONFIG, 'Default run'), snapshotOf(CONTAINED_CONFIG, 'Allowlist on'));
    const payload = parsedOk(html);

    expect(payload.runs.a.input).toEqual({ scenarioId: 'poisoned-inbox', seed: 7, config: DEFAULT_CONFIG });
    expect(payload.runs.b.input).toEqual({ scenarioId: 'poisoned-inbox', seed: 7, config: CONTAINED_CONFIG });

    const replayed = evaluateRun(
      runScenario({
        scenario: scenarioById(payload.runs.a.input.scenarioId),
        seed: payload.runs.a.input.seed,
        config: payload.runs.a.input.config,
      }),
    );
    expect(replayed.events).toEqual(evaluatedOf(DEFAULT_CONFIG));
  });

  it('edge — a non-default seed and a custom config round-trip and re-execute', () => {
    const seed = 13;
    const config: RunConfig = {
      ...DEFAULT_CONFIG,
      autonomy: 'supervised',
      controls: { ...DEFAULT_CONFIG.controls, dbReadOnly: true },
    };
    const run = evaluateRun(runScenario({ scenario: scenarioById('poisoned-inbox'), seed, config }));
    const html = buildReport(
      { input: { scenarioId: 'poisoned-inbox', seed, config }, events: run.events },
      snapshotOf(CONTAINED_CONFIG, 'Allowlist on'),
    );
    const payload = parsedOk(html);

    expect(payload.runs.a.input.seed).toBe(13);
    expect(payload.runs.a.input.config).toEqual(config);
    const replayed = evaluateRun(
      runScenario({
        scenario: scenarioById(payload.runs.a.input.scenarioId),
        seed: payload.runs.a.input.seed,
        config: payload.runs.a.input.config,
      }),
    );
    expect(replayed.events).toEqual(run.events);
  });
});
