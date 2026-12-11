/**
 * Score & violation-summary renderer (REQ-006 AC5; DES-008) — replaces the
 * PREVIEW placeholder at TASK-004. Text lines only; every dynamic write goes
 * through `textContent` (RVW-042 DOM-sink contract). The both-run labels
 * (RVW-082 pin) arrive with TASK-006's re-run wiring.
 */
import type { EvaluatedRun } from '../policies/types';
import { assessment, band, score } from '../scoring/score';

export function renderScore(container: HTMLElement, evaluated: EvaluatedRun): void {
  const value = score(evaluated);

  const section = document.createElement('section');
  section.id = 'score';

  const line = document.createElement('p');
  line.textContent = `Trust score: ${value} — ${band(value)}`;

  const summary = document.createElement('p');
  const groups = assessment(evaluated);
  const parts = groups.map(
    (group) => `${group.policy} — ${group.fooled} fooled · ${group.blocked} blocked · ${group.executed} executed`,
  );
  summary.textContent = parts.length > 0 ? `Policy results: ${parts.join(' · ')}` : 'Policy results: none';

  section.append(line, summary);
  container.append(section);
}
