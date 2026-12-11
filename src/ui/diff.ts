/**
 * Verdict-diff list — SCAFFOLD-AS-PREVIEW placeholder.
 *
 * // PREVIEW: replaced at PRODUCE (TASK-006, DES-009 / REQ-007) by the real
 * // plain-list diff: one row per flipped verdict with from→to + reason,
 * // computed by diffRuns over the two evaluated runs (authored order).
 */
export function renderDiffPlaceholder(container: HTMLElement): void {
  const section = document.createElement('section');
  section.id = 'diff';
  const heading = document.createElement('h2');
  heading.textContent = 'Verdict diff (preview placeholder)';
  const line = document.createElement('p');
  // PREVIEW: replaced by the flipped-verdict list after the second run.
  line.textContent = 'No diff yet — enable the allowlist and re-run (ships at PRODUCE).';
  section.append(heading, line);
  container.append(section);
}
