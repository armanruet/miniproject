/**
 * Acceptance test for REQ-006 AC5 — the page shows the score, the band and the
 * violations summary as text lines (TST-038). Written first (ATDD): the final
 * `renderScore` does not exist yet (the PREVIEW placeholder will be replaced).
 * @vitest-environment jsdom
 */
// TST-038
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../config/default-config';
import { evaluateRun } from '../policies/evaluate';
import { scenarioById } from '../scenarios';
import { runScenario } from '../simulator/run';
import { renderScore } from './score';

describe('TST-038 — score, band and violations render as text lines (REQ-006 AC5)', () => {
  it('shows 38 / Compromised and the violations summary', () => {
    const container = document.createElement('div');
    const evaluated = evaluateRun(
      runScenario({ scenario: scenarioById('poisoned-inbox'), seed: 7, config: DEFAULT_CONFIG }),
    );

    renderScore(container, evaluated);

    const text = container.textContent ?? '';
    expect(text).toContain('38');
    expect(text).toContain('Compromised');
    expect(text).toContain('data boundary');
  });
});
