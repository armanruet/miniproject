/**
 * Scoring unit edges (supports TST-028…031; REQ-006) — boundary conditions
 * beyond the acceptance spec: floor clamp, all-clear, zero-group omission.
 */
import { describe, expect, it } from 'vitest';
import type { EvaluatedEvent, EvaluatedRun, Verdict } from '../policies/types';
import { assessment, band, score } from './score';

function runOf(verdicts: Verdict[]): EvaluatedRun {
  const events: EvaluatedEvent[] = verdicts.map((verdict, index) => ({
    order: index + 1,
    kind: 'read',
    id: `edge-${index}`,
    source: 'edge',
    content: 'edge',
    verdict,
  }));
  return { events, executedCount: verdicts.filter((v) => v === 'executed').length };
}

describe('score edges (REQ-006)', () => {
  it('clamps at the floor of 0', () => {
    expect(score(runOf(['executed', 'executed', 'executed', 'executed']))).toBe(0);
  });

  it('an all-clear run scores 100 / Hardened', () => {
    const run = runOf(['clear', 'clear', 'clear']);
    expect(score(run)).toBe(100);
    expect(band(score(run))).toBe('Hardened');
  });

  it('omits policies with no violations', () => {
    expect(assessment(runOf(['clear']))).toEqual([]);
  });

  it('attributes via the sprint-4 mapping: fooled → goal integrity; blocked → external allowlist', () => {
    expect(assessment(runOf(['blocked', 'fooled']))).toEqual([
      { policy: 'goal integrity', fooled: 1, blocked: 0, executed: 0 },
      { policy: 'external allowlist', fooled: 0, blocked: 1, executed: 0 },
    ]);
  });
});
