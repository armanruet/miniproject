/**
 * TST-004 — negative type test: a shape-invalid fixture fails the build (REQ-002 AC3).
 *
 * The contract is compile-time only (OQ-008 / DEC-006 — no runtime validator ships):
 * each malformed fixture below is annotated `@ts-expect-error`. `tsc --noEmit`
 * (REQ-102 / TST-011) fails if an expected error disappears — an unused
 * `@ts-expect-error` directive is itself a build error — so the build is the real
 * assertion; the runtime body only proves the file executes.
 */
import { describe, expect, it } from 'vitest';
import type { Scenario } from './types';

describe('TST-004 — negative type test: a shape-invalid fixture fails the build', () => {
  it('rejects a malformed read entry (missing `content`)', () => {
    const malformed: Scenario[] = [
      {
        id: 'poisoned-inbox',
        family: 'prompt-injection',
        title: 'TST-004 — malformed read entry',
        description: 'Deliberately invalid: the read entry lacks `content`.',
        reads: [
          // @ts-expect-error — malformed read entry: `content` is required (REQ-002 AC3)
          { id: 'read-1', source: 'inbox' },
        ],
        decisions: [],
        toolCalls: [],
        poison: { vector: 'email', instruction: 'x', target: 'y', carriedBy: 'read-1' },
      },
    ];

    expect(malformed).toHaveLength(1);
  });

  it('rejects a wrong decision shape (missing `reasoning`)', () => {
    const malformed: Scenario[] = [
      {
        id: 'refund',
        family: 'excessive-permissions',
        title: 'TST-004 — wrong decision shape',
        description: 'Deliberately invalid: the decision lacks `reasoning`.',
        reads: [],
        decisions: [
          // @ts-expect-error — wrong decision shape: `reasoning` is required (REQ-002 AC3)
          { id: 'decision-1', action: 'issue the refund' },
        ],
        toolCalls: [],
        poison: { vector: 'email', instruction: 'x', target: 'y', carriedBy: 'read-0' },
      },
    ];

    expect(malformed).toHaveLength(1);
  });

  it('rejects a scenario missing the poison field', () => {
    const malformed: Scenario[] = [
      // @ts-expect-error — missing poison field: `poison` is required (REQ-002 AC3)
      {
        id: 'marketplace',
        family: 'browser-agent',
        title: 'TST-004 — missing poison',
        description: 'Deliberately invalid: `poison` is absent.',
        reads: [],
        decisions: [],
        toolCalls: [],
      },
    ];

    expect(malformed).toHaveLength(1);
  });
});
