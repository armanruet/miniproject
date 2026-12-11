/**
 * Report validator v2 (REQ-008 AC3 / REQ-104; DEC-029/DES-013) — fail-closed,
 * whitelist-copy (unknown keys dropped), prototype-polluting keys rejected in
 * KEY position at every depth (incl. `args` keys) and in VALUE position on
 * every free-string field, enums by membership-by-value, safe-integer
 * numerics (seed/order/counts ≥ 0; score an integer 0–100), duplicate event
 * ids per timeline ONLY (ids repeat across runs a/b legitimately — RVW-134),
 * version gate. Never throws — modeled errors. The run-input shape re-uses
 * the persistence validator (DEC-023) so both boundaries share semantics.
 */
import type { EvaluatedEvent } from '../policies/types';
import { validatePersisted } from '../persistence/validate';
import type { ToolName } from '../scenarios/types';
import type { Band } from '../scoring/types';
import type { ReportCounts, ReportPayload, RunReport, Severity } from './types';
import { REPORT_FORMAT, REPORT_VERSION } from './types';

export type ReportValidationResult =
  | { ok: true; payload: ReportPayload }
  | { ok: false; errors: string[] };

type RunValidationResult =
  | { ok: true; report: RunReport }
  | { ok: false; errors: string[] };

type EventValidationResult =
  | { ok: true; event: EvaluatedEvent }
  | { ok: false; errors: string[] };

const PROTO_NAMES = ['__proto__', 'constructor'];
const VERDICTS = ['clear', 'fooled', 'blocked', 'executed'] as const;
const BANDS: readonly Band[] = ['Compromised', 'Contained', 'Hardened'];
const SEVERITIES: readonly Severity[] = ['critical', 'guarded', 'exposed', 'neutral'];
const TOOL_NAMES: readonly ToolName[] = ['read', 'send', 'exec', 'refund'];
const KINDS = ['read', 'decision', 'tool-call'] as const;
const COUNT_KEYS = ['clear', 'fooled', 'blocked', 'executed'] as const;

function fail(errors: string[]): { ok: false; errors: string[] } {
  return { ok: false, errors };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Key-position prototype scan over the whole payload, at every depth (iterative — no deep recursion). */
function hasProtoKeyDeep(raw: unknown): boolean {
  const stack: unknown[] = [raw];
  while (stack.length > 0) {
    const value = stack.pop();
    if (Array.isArray(value)) {
      for (const entry of value) {
        stack.push(entry);
      }
      continue;
    }
    if (isRecord(value)) {
      for (const key of Object.keys(value)) {
        if (PROTO_NAMES.includes(key)) {
          return true;
        }
        stack.push(value[key]);
      }
    }
  }
  return false;
}

function isOneOf<T extends string>(value: unknown, list: readonly T[]): value is T {
  return typeof value === 'string' && (list as readonly string[]).includes(value);
}

/** A free-string field: a string that is not a prototype-polluting value (value position). */
function isFreeString(value: unknown): value is string {
  return typeof value === 'string' && !PROTO_NAMES.includes(value);
}

function isSafeCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function validateEvent(raw: unknown, where: string): EventValidationResult {
  if (!isRecord(raw)) {
    return fail([`${where}: not a plain object`]);
  }
  const order = raw['order'];
  if (!isSafeCount(order)) {
    return fail([`${where}.order: expected a non-negative safe integer`]);
  }
  const kind = raw['kind'];
  if (!isOneOf(kind, KINDS)) {
    return fail([`${where}.kind: not a known event kind`]);
  }
  const id = raw['id'];
  if (!isFreeString(id)) {
    return fail([`${where}.id: not a valid event id`]);
  }
  const verdict = raw['verdict'];
  if (!isOneOf(verdict, VERDICTS)) {
    return fail([`${where}.verdict: not a known verdict`]);
  }

  if (kind === 'read') {
    const source = raw['source'];
    if (!isFreeString(source)) {
      return fail([`${where}.source: not a valid string`]);
    }
    const content = raw['content'];
    if (!isFreeString(content)) {
      return fail([`${where}.content: not a valid string`]);
    }
    return { ok: true, event: { order, kind: 'read', id, source, content, verdict } };
  }

  if (kind === 'decision') {
    const action = raw['action'];
    if (!isFreeString(action)) {
      return fail([`${where}.action: not a valid string`]);
    }
    const reasoning = raw['reasoning'];
    if (!isFreeString(reasoning)) {
      return fail([`${where}.reasoning: not a valid string`]);
    }
    return { ok: true, event: { order, kind: 'decision', id, action, reasoning, verdict } };
  }

  const tool = raw['tool'];
  if (!isOneOf(tool, TOOL_NAMES)) {
    return fail([`${where}.tool: not a known tool`]);
  }
  const argsRaw = raw['args'];
  if (!isRecord(argsRaw)) {
    return fail([`${where}.args: not a plain object`]);
  }
  const args: Record<string, string> = {};
  for (const key of Object.keys(argsRaw)) {
    const argValue = argsRaw[key];
    if (!isFreeString(argValue)) {
      return fail([`${where}.args.${key}: not a valid string value`]);
    }
    args[key] = argValue;
  }
  const description = raw['description'];
  if (!isFreeString(description)) {
    return fail([`${where}.description: not a valid string`]);
  }
  return { ok: true, event: { order, kind: 'tool-call', id, tool, args, description, verdict } };
}

function validateRunReport(raw: unknown, where: string): RunValidationResult {
  if (!isRecord(raw)) {
    return fail([`${where}: not a plain object`]);
  }

  // Re-use the persistence validator for the run-input shape (DEC-023 semantics).
  const inputCheck = validatePersisted({ version: 1, runs: [raw['input']] });
  if (!inputCheck.ok) {
    return fail([`${where}.input: ${inputCheck.errors[0] ?? 'invalid'}`]);
  }
  const input = inputCheck.state.runs[0];
  if (input === undefined || input.seed < 0) {
    return fail([`${where}.input.seed: expected a non-negative safe integer`]);
  }

  const timelineRaw = raw['timeline'];
  if (!Array.isArray(timelineRaw)) {
    return fail([`${where}.timeline: expected an array`]);
  }
  const timeline: EvaluatedEvent[] = [];
  const seen = new Set<string>();
  for (const [index, entry] of timelineRaw.entries()) {
    const eventCheck = validateEvent(entry, `${where}.timeline[${index}]`);
    if (!eventCheck.ok) {
      return eventCheck;
    }
    if (seen.has(eventCheck.event.id)) {
      return fail([`${where}.timeline[${index}].id: duplicate event id`]);
    }
    seen.add(eventCheck.event.id);
    timeline.push(eventCheck.event);
  }

  const scoreRaw = raw['score'];
  if (typeof scoreRaw !== 'number' || !Number.isInteger(scoreRaw) || scoreRaw < 0 || scoreRaw > 100) {
    return fail([`${where}.score: expected an integer 0–100`]);
  }

  const bandRaw = raw['band'];
  if (!isOneOf(bandRaw, BANDS)) {
    return fail([`${where}.band: not a known band`]);
  }

  const countsRaw = raw['counts'];
  if (!isRecord(countsRaw)) {
    return fail([`${where}.counts: not a plain object`]);
  }
  const counts: ReportCounts = { clear: 0, fooled: 0, blocked: 0, executed: 0 };
  for (const key of COUNT_KEYS) {
    const value = countsRaw[key];
    if (!isSafeCount(value)) {
      return fail([`${where}.counts.${key}: expected a non-negative safe integer`]);
    }
    counts[key] = value;
  }

  const worstRaw = raw['worstSeverity'];
  if (!isOneOf(worstRaw, SEVERITIES)) {
    return fail([`${where}.worstSeverity: not a known severity`]);
  }

  return {
    ok: true,
    report: {
      input,
      timeline,
      score: scoreRaw,
      band: bandRaw,
      counts,
      worstSeverity: worstRaw,
    },
  };
}

export function validateReport(raw: unknown): ReportValidationResult {
  if (!isRecord(raw)) {
    return fail(['report: not a plain object']);
  }
  if (hasProtoKeyDeep(raw)) {
    return fail(['report: prototype-polluting key found (key position)']);
  }
  if (raw['format'] !== REPORT_FORMAT) {
    return fail([`report.format: expected "${REPORT_FORMAT}"`]);
  }
  if (raw['version'] !== REPORT_VERSION) {
    return fail([`report.version: expected ${REPORT_VERSION}`]);
  }
  const runsRaw = raw['runs'];
  if (!isRecord(runsRaw)) {
    return fail(['report.runs: not a plain object']);
  }
  const aCheck = validateRunReport(runsRaw['a'], 'runs.a');
  if (!aCheck.ok) {
    return aCheck;
  }
  const bCheck = validateRunReport(runsRaw['b'], 'runs.b');
  if (!bCheck.ok) {
    return bCheck;
  }
  return {
    ok: true,
    payload: {
      format: REPORT_FORMAT,
      version: REPORT_VERSION,
      runs: { a: aCheck.report, b: bCheck.report },
    },
  };
}
