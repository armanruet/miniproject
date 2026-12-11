/**
 * Report import — extraction + guarded file read (REQ-008 AC2/AC3; DEC-028;
 * RVW-131/133). The imported file is handled as TEXT only: exactly one
 * `#tl-report-data` block (0 or ≥2 occurrences → modeled error), extracted
 * with bounded index scanning (no backtracking; the size cap is the DoS
 * backstop), JSON-parsed, then validated fail-closed. Size order: `File.size`
 * (bytes) rejected BEFORE the read; the decoded length (UTF-16 code units)
 * re-checked before extraction and parse. Read failures are modeled values —
 * never thrown, never rendered into a document.
 */
import type { ReportPayload } from './types';
import { REPORT_BLOCK_OPEN } from './types';
import { validateReport } from './validate';

/** Pre-read byte cap on `File.size` (RVW-131; pinned at DEC-029). */
export const MAX_REPORT_BYTES = 256 * 1024;

/** Decoded-text cap in UTF-16 code units (RVW-131). */
export const MAX_REPORT_TEXT_LENGTH = 256 * 1024;

const BLOCK_CLOSE = '</script>';

export type ReportParseResult =
  | { ok: true; payload: ReportPayload }
  | { ok: false; errors: string[] };

export function parseReport(rawText: string): ReportParseResult {
  if (rawText.length > MAX_REPORT_TEXT_LENGTH) {
    return { ok: false, errors: ['size: report text exceeds 256 KB (UTF-16 code units) before parse'] };
  }

  const first = rawText.indexOf(REPORT_BLOCK_OPEN);
  if (first === -1) {
    return { ok: false, errors: ['block: report data block not found (expected exactly one)'] };
  }
  if (rawText.indexOf(REPORT_BLOCK_OPEN, first + REPORT_BLOCK_OPEN.length) !== -1) {
    return { ok: false, errors: ['block: multiple report data blocks found (expected exactly one)'] };
  }

  const afterOpen = rawText.slice(first + REPORT_BLOCK_OPEN.length);
  const closeAt = afterOpen.indexOf(BLOCK_CLOSE);
  if (closeAt === -1) {
    return { ok: false, errors: ['block: report data block is not terminated'] };
  }
  const jsonText = afterOpen.slice(0, closeAt);

  let raw: unknown;
  try {
    raw = JSON.parse(jsonText);
  } catch {
    return { ok: false, errors: ['json: report data block is not valid JSON'] };
  }

  const validated = validateReport(raw);
  if (!validated.ok) {
    return { ok: false, errors: validated.errors };
  }
  return { ok: true, payload: validated.payload };
}

export async function readReportFile(file: File): Promise<ReportParseResult> {
  if (file.size > MAX_REPORT_BYTES) {
    return { ok: false, errors: ['size: file exceeds 256 KB before read'] };
  }
  let text: string;
  try {
    text = await file.text();
  } catch {
    return { ok: false, errors: ['read: report file could not be read'] };
  }
  return parseReport(text);
}
