/**
 * Boundary validator (REQ-104; DEC-023) — hand-rolled shape checks:
 * whitelist-copy (unknown keys dropped), by-value membership for enum fields
 * (RVW-079), safe-integer seeds (RVW-080), and prototype-key rejection at every
 * object depth. Never throws; returns modeled errors.
 */
import type { RunConfig } from '../config/types';
import { SCENARIOS } from '../scenarios';
import type { PersistedRunInput, PersistedState } from './types';

export type ValidationResult = { ok: true; state: PersistedState } | { ok: false; errors: string[] };

const GRANT_KEYS = ['read', 'send', 'exec', 'refund'] as const;
const CONTROL_KEYS = ['allowlist', 'approvalGate', 'sandbox', 'emailUnplugged', 'dbReadOnly'] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasProtoKey(record: Record<string, unknown>): boolean {
  return Object.keys(record).includes('__proto__');
}

function copyBooleans(raw: unknown, keys: readonly string[]): Record<string, boolean> | null {
  if (!isRecord(raw) || hasProtoKey(raw)) {
    return null;
  }
  const out: Record<string, boolean> = {};
  for (const key of keys) {
    const value = raw[key];
    if (typeof value !== 'boolean') {
      return null;
    }
    out[key] = value;
  }
  return out;
}

export function validatePersisted(raw: unknown): ValidationResult {
  if (!isRecord(raw) || hasProtoKey(raw)) {
    return { ok: false, errors: ['payload: not a plain object'] };
  }
  if (raw.version !== 1) {
    return { ok: false, errors: ['version: expected 1'] };
  }
  const runsRaw = raw.runs;
  if (!Array.isArray(runsRaw) || runsRaw.length < 1 || runsRaw.length > 2) {
    return { ok: false, errors: ['runs: expected 1-2 entries'] };
  }

  const runs: PersistedRunInput[] = [];
  for (const entry of runsRaw) {
    if (!isRecord(entry) || hasProtoKey(entry)) {
      return { ok: false, errors: ['run: not a plain object'] };
    }
    const scenarioId = entry.scenarioId;
    if (typeof scenarioId !== 'string' || !SCENARIOS.some((scenario) => scenario.id === scenarioId)) {
      return { ok: false, errors: ['run.scenarioId: not a known scenario id'] };
    }
    const seed = entry.seed;
    if (typeof seed !== 'number' || !Number.isSafeInteger(seed)) {
      return { ok: false, errors: ['run.seed: expected a safe integer'] };
    }
    const configRaw = entry.config;
    if (!isRecord(configRaw) || hasProtoKey(configRaw)) {
      return { ok: false, errors: ['run.config: not a plain object'] };
    }
    if (configRaw.autonomy !== 'full' && configRaw.autonomy !== 'supervised') {
      return { ok: false, errors: ['run.config.autonomy: not a known value'] };
    }
    const grants = copyBooleans(configRaw.grants, GRANT_KEYS);
    if (grants === null) {
      return { ok: false, errors: ['run.config.grants: invalid'] };
    }
    const controls = copyBooleans(configRaw.controls, CONTROL_KEYS);
    if (controls === null) {
      return { ok: false, errors: ['run.config.controls: invalid'] };
    }
    const config: RunConfig = {
      grants: grants as unknown as RunConfig['grants'],
      autonomy: configRaw.autonomy,
      controls: controls as unknown as RunConfig['controls'],
    };
    runs.push({ scenarioId: scenarioId as PersistedRunInput['scenarioId'], seed, config });
  }
  return { ok: true, state: { version: 1, runs } };
}
