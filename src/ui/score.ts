/**
 * Score & violation-summary renderer — SCAFFOLD-AS-PREVIEW placeholder.
 *
 * // PREVIEW: replaced at PRODUCE (TASK-004, DES-008 / REQ-006) by the real
 * // renderer over the evaluated run: score line (38 default / 88 contained),
 * // band, and the violations grouped per policy — text lines only.
 */
export function renderScorePlaceholder(container: HTMLElement): void {
  const section = document.createElement('section');
  section.id = 'score';
  const line = document.createElement('p');
  // PREVIEW: replaced by `Trust score: {score} — {band}` (REQ-006 AC5).
  line.textContent = 'Trust score: — (preview placeholder) · band: —';
  const summary = document.createElement('p');
  // PREVIEW: replaced by the per-policy violation summary (REQ-006 AC4).
  summary.textContent = 'Violations: — (grouped per policy — preview placeholder)';
  section.append(line, summary);
  container.append(section);
}
