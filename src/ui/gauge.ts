/**
 * Trust gauge (REQ-005, TASK-005). PREVIEW: TASK-005 — placeholder readout;
 * PRODUCE replaces this with the Canvas arc (score + band, band-colored).
 */
import type { Band } from '../scoring/types';

export function renderGauge(container: HTMLElement, score: number, band: Band): void {
  // PREVIEW: TASK-005 — placeholder box; the Canvas gauge replaces it at PRODUCE.
  const box = document.createElement('div');
  box.id = 'trust-gauge';
  const label = document.createElement('p');
  label.textContent = `Trust gauge (preview) — score ${score} · ${band}`;
  box.append(label);
  container.append(box);
}
