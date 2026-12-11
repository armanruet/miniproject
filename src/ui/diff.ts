/**
 * Verdict-diff renderer (REQ-007 AC3; DES-009) — a plain list: each flipped
 * event's visible text, from → to, and the controlling rule's reason (RVW-086).
 * textContent only (RVW-042 contract). The empty state guides the demo flip.
 */
import type { VerdictFlip } from '../diff/types';

export function renderDiff(
  container: HTMLElement,
  flips: VerdictFlip[],
  meta?: { pairLabel?: string },
): void {
  const section = document.createElement('section');
  section.id = 'diff';

  const heading = document.createElement('h2');
  heading.textContent = 'Verdict diff';
  section.append(heading);

  if (meta?.pairLabel !== undefined) {
    const pair = document.createElement('p');
    pair.textContent = meta.pairLabel;
    section.append(pair);
  }

  if (flips.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'No diff yet — enable the external allowlist and re-run.';
    section.append(empty);
  } else {
    const list = document.createElement('ul');
    for (const flip of flips) {
      const item = document.createElement('li');
      item.textContent = `${flip.text}: ${flip.from} → ${flip.to} — ${flip.reason}`;
      list.append(item);
    }
    section.append(list);
  }

  container.append(section);
}
