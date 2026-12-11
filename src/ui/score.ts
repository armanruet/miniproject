/**
 * Score & violation-summary renderer (REQ-006 AC5; DES-008) — replaces the
 * PREVIEW placeholder at TASK-004. Text lines only; every dynamic write goes
 * through `textContent` (RVW-042 DOM-sink contract). The both-run labels
 * (RVW-082 pin) arrive with TASK-006's re-run wiring.
 */
import type { EvaluatedRun } from '../policies/types';
import { assessment, band, score } from '../scoring/score';

/**
 * Single-run convenience wrapper (RVW-091) — the page renders `renderScores`;
 * this wrapper keeps the TASK-004 acceptance spec on the same code path.
 */
export function renderScore(container: HTMLElement, evaluated: EvaluatedRun): void {
  renderScores(container, [{ label: 'Run', evaluated }]);
}

/** One labelled run for the both-run score lines (RVW-082 pin). */
export interface ScoredRun {
  label: string;
  evaluated: EvaluatedRun;
}

/**
 * Both-run score lines (RVW-082) — one labelled line per run; the violations
 * summary shows the latest run's assessment.
 */
export function renderScores(container: HTMLElement, runs: ScoredRun[]): void {
  const section = document.createElement('section');
  section.id = 'score';

  for (const run of runs) {
    const value = score(run.evaluated);
    const line = document.createElement('p');
    line.textContent = `${run.label} — ${value} · ${band(value)}`;
    section.append(line);
  }

  const latest = runs[runs.length - 1];
  const groups = latest !== undefined ? assessment(latest.evaluated) : [];
  const parts = groups.map(
    (group) => `${group.policy} — ${group.fooled} fooled · ${group.blocked} blocked · ${group.executed} executed`,
  );
  const summary = document.createElement('p');
  summary.textContent = parts.length > 0 ? `Policy results: ${parts.join(' · ')}` : 'Policy results: none';
  section.append(summary);

  container.append(section);
}
