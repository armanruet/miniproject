/**
 * Unit specs for report extraction and the guarded read — TST-048 (fail-closed
 * extraction; imported files stay text-only) and TST-049 (the 256 KB cap
 * order). TST-051's page-level import acceptance lives in
 * src/ui/report.acceptance.spec.ts.
 */
// TST-048 TST-049
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_CONFIG } from '../config/default-config';
import type { RunConfig } from '../config/types';
import { evaluateRun } from '../policies/evaluate';
import type { EvaluatedEvent } from '../policies/types';
import { scenarioById } from '../scenarios';
import { runScenario } from '../simulator/run';
import { buildReport } from './export';
import type { RunSnapshot } from './export';
import { MAX_REPORT_BYTES, MAX_REPORT_TEXT_LENGTH, parseReport, readReportFile } from './parse';
import { REPORT_BLOCK_OPEN } from './types';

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

const VALID_HTML = buildReport(snapshotOf(DEFAULT_CONFIG, 'Default run'), snapshotOf(CONTAINED_CONFIG, 'Allowlist on'));

describe('TST-048 — extraction is fail-closed; files stay text-only (RVW-133)', () => {
  it('zero blocks → modeled error', () => {
    const result = parseReport('<html><body>no report block here</body></html>');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0]).toMatch(/^block:/);
    }
  });

  it('exactly one block → extracted and validated', () => {
    expect(parseReport(VALID_HTML).ok).toBe(true);
  });

  it('two blocks → modeled error', () => {
    const result = parseReport(`${VALID_HTML}\n${VALID_HTML}`);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0]).toMatch(/^block:/);
    }
  });

  it('blocks count by raw occurrence — a commented block counts (text-only handling)', () => {
    const commentedOnly = `<!-- ${VALID_HTML} -->`;
    expect(parseReport(commentedOnly).ok).toBe(true);

    const commentedPlusReal = `<!-- ${VALID_HTML} -->\n${VALID_HTML}`;
    const result = parseReport(commentedPlusReal);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0]).toMatch(/^block:/);
    }
  });

  it('an unterminated block → modeled error', () => {
    const open = VALID_HTML.indexOf(REPORT_BLOCK_OPEN);
    const result = parseReport(`${VALID_HTML.slice(0, open + REPORT_BLOCK_OPEN.length)}{"format":"x"`);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0]).toMatch(/^block:/);
    }
  });

  it('a raw closer inside the block is cut at the first one → JSON error, never a crash', () => {
    const payload = parseReport(VALID_HTML);
    expect(payload.ok).toBe(true);
    if (!payload.ok) {
      return;
    }
    const inner = JSON.stringify(payload.payload).replace('trustlab-report', 'trustlab-report</script>');
    const result = parseReport(`<html><body>${REPORT_BLOCK_OPEN}${inner}</script></body></html>`);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0]).toMatch(/^json:/);
    }
  });

  it('the exporter never emits a raw closer for nested sequences (round-trip)', () => {
    const events = snapshotOf(DEFAULT_CONFIG, 'Default run').events.map((event) =>
      event.kind === 'read' && event.id === 'read-1' ? { ...event, content: 'close </script> here' } : event,
    );
    const html = buildReport(
      { input: { scenarioId: 'poisoned-inbox', seed: 7, config: DEFAULT_CONFIG }, events },
      snapshotOf(CONTAINED_CONFIG, 'Allowlist on'),
    );
    // The only closer in the document is the data block's own.
    expect(html.indexOf('</script>')).toBe(html.lastIndexOf('</script>'));
    const round = parseReport(html);
    expect(round.ok).toBe(true);
    if (round.ok) {
      expect(round.payload.runs.a.timeline).toEqual(events);
    }
  });
});

describe('TST-048 — imported files stay text-only (no browsing-context surfaces in src/report/**)', () => {
  const sources = import.meta.glob('./*.ts', {
    eager: true,
    query: '?raw',
    import: 'default',
  }) as Record<string, string>;
  const FORBIDDEN = /<iframe|srcdoc|createObjectURL|document\.open|DOMParser/;

  it('scans the report modules (sanity: they are seen)', () => {
    const paths = Object.keys(sources).filter((path) => !path.endsWith('.spec.ts'));
    expect(paths).toContain('./parse.ts');
    expect(paths).toContain('./export.ts');
    expect(paths).toContain('./validate.ts');
  });

  it('no browsing-context surface appears in the report modules', () => {
    const violations = Object.entries(sources)
      .filter(([path]) => !path.endsWith('.spec.ts'))
      .filter(([, source]) => FORBIDDEN.test(source))
      .map(([path]) => path);
    expect(violations).toEqual([]);
  });
});

describe('TST-049 — the size cap rejects before parse (RVW-131)', () => {
  it('File.size (bytes) is rejected BEFORE the read', async () => {
    const big = new File(['x'.repeat(MAX_REPORT_BYTES + 1)], 'big.html', { type: 'text/html' });
    const read = vi.fn(() => Promise.resolve(''));
    Object.defineProperty(big, 'text', { value: read, configurable: true });

    const result = await readReportFile(big);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0]).toMatch(/^size:/);
    }
    expect(read).not.toHaveBeenCalled();
  });

  it('the byte cap is inclusive — a file exactly at the cap passes the size gate', async () => {
    const file = new File([' '.repeat(MAX_REPORT_BYTES)], 'cap.html', { type: 'text/html' });
    expect(file.size).toBe(MAX_REPORT_BYTES);
    const result = await readReportFile(file);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0]).toMatch(/^block:/);
    }
  });

  it('edge — multi-byte content is gated on bytes, before decode', async () => {
    const units = Math.floor(MAX_REPORT_BYTES / 2) + 1; // 'é' encodes as 2 UTF-8 bytes
    const file = new File(['é'.repeat(units)], 'multi.html', { type: 'text/html' });
    expect(file.size).toBeGreaterThan(MAX_REPORT_BYTES);
    const read = vi.fn(() => Promise.resolve(''));
    Object.defineProperty(file, 'text', { value: read, configurable: true });

    const result = await readReportFile(file);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0]).toMatch(/^size:/);
    }
    expect(read).not.toHaveBeenCalled();
  });

  it('the decoded length is re-checked before extraction and parse', () => {
    const oversize = parseReport(' '.repeat(MAX_REPORT_TEXT_LENGTH + 1));
    expect(oversize.ok).toBe(false);
    if (!oversize.ok) {
      expect(oversize.errors[0]).toMatch(/^size:/);
    }

    const atCap = parseReport(' '.repeat(MAX_REPORT_TEXT_LENGTH));
    expect(atCap.ok).toBe(false);
    if (!atCap.ok) {
      expect(atCap.errors[0]).toMatch(/^block:/);
    }
  });

  it('a read failure is a modeled value, never thrown', async () => {
    const file = new File(['x'], 'fail.html', { type: 'text/html' });
    Object.defineProperty(file, 'text', {
      value: () => Promise.reject(new Error('io')),
      configurable: true,
    });
    const result = await readReportFile(file);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0]).toMatch(/^read:/);
    }
  });
});
