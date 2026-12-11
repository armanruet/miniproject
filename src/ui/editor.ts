/**
 * Config-editor rows — SCAFFOLD-AS-PREVIEW placeholder.
 *
 * // PREVIEW: replaced at PRODUCE (TASK-006, DES-009 / DEC-020) by the real
 * // demo-subset editor — allowlist, email state, DB grant — emitting pure
 * // RunConfig updates and triggering the same-seed re-run + diff.
 */
export function renderEditorPlaceholder(container: HTMLElement): void {
  const section = document.createElement('section');
  section.id = 'editor';
  const heading = document.createElement('h2');
  heading.textContent = 'Agent configuration (preview — controls ship at PRODUCE)';
  section.append(heading);
  const rows: Array<[string, string]> = [
    // PREVIEW: allowlist on/off — the demo's flip lever (REQ-007 AC2).
    ['External allowlist', 'off'],
    // PREVIEW: email state — unplugged/plugged (DEC-020 demo subset).
    ['Email', 'plugged'],
    // PREVIEW: DB tool grant — read-only/read-write (DEC-020 / DEC-025).
    ['Database access', 'read-write'],
  ];
  for (const [label, value] of rows) {
    const row = document.createElement('p');
    row.textContent = `${label}: ${value} (preview placeholder)`;
    section.append(row);
  }
  container.append(section);
}
