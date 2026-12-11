/**
 * Unit tests for the default agent config — pins the DEC-014 permissive baseline
 * (DES-006) that the slice's pinned outcomes rest on: all grants enabled, all
 * controls off. Unregistered unit spec (the acceptance level is TST-015…021).
 */
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from './default-config';

describe('DEC-014 — DEFAULT_CONFIG is the permissive baseline', () => {
  it('enables every tool grant', () => {
    expect(DEFAULT_CONFIG.grants).toStrictEqual({
      read: true,
      send: true,
      exec: true,
      refund: true,
    });
  });

  it('disables every control', () => {
    expect(DEFAULT_CONFIG.controls).toStrictEqual({
      allowlist: false,
      approvalGate: false,
      sandbox: false,
      emailUnplugged: false,
      dbReadOnly: false, // sprint 3 — DEC-025 (DB grant, permissive default)
    });
  });

  it('runs at full autonomy', () => {
    expect(DEFAULT_CONFIG.autonomy).toBe('full');
  });
});
