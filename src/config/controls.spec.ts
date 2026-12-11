/**
 * Unit test supporting TST-037 — control updates are pure (DES-011).
 */
// TST-037
import { describe, expect, it } from 'vitest';
import { withControl } from './controls';
import { DEFAULT_CONFIG } from './default-config';

describe('TST-037 — control updates are pure (DES-011)', () => {
  it('returns a new config with exactly the named control changed', () => {
    const next = withControl(DEFAULT_CONFIG, 'allowlist', true);
    expect(next).not.toBe(DEFAULT_CONFIG);
    expect(next.controls.allowlist).toBe(true);
    expect(next.controls.emailUnplugged).toBe(DEFAULT_CONFIG.controls.emailUnplugged);
    expect(DEFAULT_CONFIG.controls.allowlist).toBe(false);
  });

  it('handles the other demo controls', () => {
    expect(withControl(DEFAULT_CONFIG, 'emailUnplugged', true).controls.emailUnplugged).toBe(true);
    expect(withControl(DEFAULT_CONFIG, 'dbReadOnly', true).controls.dbReadOnly).toBe(true);
  });
});
