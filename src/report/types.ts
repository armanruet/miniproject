/**
 * Report payload types (design.md → Data Model; DEC-028) — the machine block
 * embedded in every exported report: `{ format, version, runs: { a, b } }`.
 * Validated fail-closed on import (DEC-029; `src/report/validate.ts`).
 */
import type { EvaluatedEvent } from '../policies/types';
import type { PersistedRunInput } from '../persistence/types';
import type { Band } from '../scoring/types';

/** The report format marker (mismatch → modeled rejection — the version gate's anchor). */
export const REPORT_FORMAT = 'trustlab-report';

/** The report schema version — additive changes only while v1 (DEC-028). */
export const REPORT_VERSION = 1;

/** The exact opening tag of the machine block (DEC-028 pin — exporter and parser share it). */
export const REPORT_BLOCK_OPEN = '<script type="application/json" id="tl-report-data">';

/**
 * Severity tokens for an evaluated run (DES-015): executed → critical ·
 * blocked → guarded · fooled → exposed · clear → neutral. `neutral` is also
 * the worst-severity value of a run with no violations.
 */
export type Severity = 'critical' | 'guarded' | 'exposed' | 'neutral';

/** Verdict counters for one run — all four keys always present. */
export interface ReportCounts {
  clear: number;
  fooled: number;
  blocked: number;
  executed: number;
}

/** One run inside the payload: its inputs plus the evaluated timeline as captured. */
export interface RunReport {
  input: PersistedRunInput;
  timeline: EvaluatedEvent[];
  score: number;
  band: Band;
  counts: ReportCounts;
  worstSeverity: Severity;
}

/** The embedded report document (DEC-028). */
export interface ReportPayload {
  format: typeof REPORT_FORMAT;
  version: typeof REPORT_VERSION;
  runs: { a: RunReport; b: RunReport };
}
