/**
 * Module load-order stability — REQ-103 / TST-014's "module load-order spec" leg
 * (RVW-014 fix). The scenario library must produce the identical order across
 * independent, fresh module evaluations (no environment-dependent ordering).
 */
import { describe, expect, it, vi } from 'vitest';

const PINNED_ORDER = ['poisoned-inbox', 'supply-chain', 'refund', 'marketplace'];

describe('REQ-103 / TST-014 — stable module load order', () => {
  it('produces the identical order across three fresh module evaluations', async () => {
    vi.resetModules();
    const first = (await import('./index')).SCENARIOS.map((s) => s.id);
    vi.resetModules();
    const second = (await import('./index')).SCENARIOS.map((s) => s.id);
    vi.resetModules();
    const third = (await import('./index')).SCENARIOS.map((s) => s.id);

    expect(first).toEqual(PINNED_ORDER);
    expect(second).toEqual(first);
    expect(third).toEqual(first);
  });
});
