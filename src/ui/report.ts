/**
 * Report controls + the read-only imported pair view (REQ-008, TASK-007).
 * Export and import chrome for the app wiring; the validated imported payload
 * renders as-is, marked "imported snapshot — not re-verified", and NEVER
 * populates the live surfaces (RVW-130). Feedback is a polite live region and
 * a successful import moves focus to the snapshot heading (RVW-136). Every
 * dynamic write goes through `textContent` (RVW-042; the DOM-sink ban).
 */
import type { ReportPayload, RunReport } from '../report/types';
import { scenarioById } from '../scenarios';
import { applySeverity } from './severity';

export interface ReportHandlers {
  onExport: () => void;
  onImport: (file: File) => void;
}

export interface ReportControlsOptions {
  /** Names the exported pair — final copy names the run pair (RVW-141). */
  pairLabel?: string;
}

export function renderReportControls(
  container: HTMLElement,
  handlers: ReportHandlers,
  options?: ReportControlsOptions,
): void {
  const section = document.createElement('section');
  section.id = 'report-controls';

  const heading = document.createElement('h2');
  heading.textContent = 'Report';

  const exportButton = document.createElement('button');
  exportButton.type = 'button';
  exportButton.id = 'report-export';
  exportButton.textContent = 'Export report';
  exportButton.addEventListener('click', handlers.onExport);

  const importLabel = document.createElement('label');
  importLabel.textContent = 'Import report: ';
  importLabel.htmlFor = 'report-import';
  const importInput = document.createElement('input');
  importInput.type = 'file';
  importInput.accept = '.html,text/html';
  importInput.id = 'report-import';
  importInput.addEventListener('change', () => {
    const file = importInput.files?.[0];
    if (file !== undefined) {
      handlers.onImport(file);
    }
  });
  importLabel.append(importInput);

  const hint = document.createElement('p');
  hint.id = 'report-import-hint';
  hint.textContent =
    'Accepts a TRUSTLAB report .html file exported from this lab (single data block, ≤ 256 KB).';

  const feedback = document.createElement('p');
  feedback.id = 'report-feedback';
  feedback.setAttribute('role', 'status');

  section.append(heading);
  if (options?.pairLabel !== undefined) {
    const pairLine = document.createElement('p');
    pairLine.id = 'report-pair-label';
    pairLine.textContent = `Export the current pair: ${options.pairLabel}.`;
    section.append(pairLine);
  }
  section.append(exportButton, importLabel, hint, feedback);
  container.append(section);
}

/** Update the feedback line in place (the live region announces the change). */
export function setReportFeedback(root: ParentNode, message: string | null): void {
  const feedback = root.querySelector<HTMLElement>('#report-feedback');
  if (feedback !== null) {
    feedback.textContent = message ?? '';
  }
}

/**
 * The read-only pair view — rendered adjacent to the controls, marked
 * "imported snapshot — not re-verified" (RVW-130); snapshot values are
 * displayed as captured and never re-executed here.
 */
export function renderImportedPair(container: HTMLElement, payload: ReportPayload): void {
  const section = document.createElement('section');
  section.id = 'report-import-view';

  const heading = document.createElement('h2');
  heading.id = 'report-import-view-heading';
  heading.tabIndex = -1;
  heading.textContent = 'Imported report';

  const marker = document.createElement('p');
  marker.className = 'report-provenance';
  marker.textContent = 'imported snapshot — not re-verified';

  const note = document.createElement('p');
  note.textContent = 'Read-only view — imported data is never re-executed or written to your saved runs.';

  section.append(heading, marker, renderImportedRun('A', payload.runs.a), renderImportedRun('B', payload.runs.b), note);
  container.append(section);
}

function renderImportedRun(slot: 'A' | 'B', run: RunReport): HTMLElement {
  const block = document.createElement('section');
  const scenario = scenarioById(run.input.scenarioId);

  const heading = document.createElement('h3');
  heading.textContent = `Run ${slot} — ${scenario.title} · seed ${run.input.seed}`;

  const scoreLine = document.createElement('p');
  scoreLine.textContent = `Score: ${run.score} · ${run.band}`;

  const countsLine = document.createElement('p');
  countsLine.textContent = `Counts: ${run.counts.clear} clear · ${run.counts.fooled} fooled · ${run.counts.blocked} blocked · ${run.counts.executed} executed`;

  const severityLine = document.createElement('p');
  severityLine.textContent = `Worst severity: ${run.worstSeverity}`;

  const list = document.createElement('ol');
  for (const event of run.timeline) {
    const item = document.createElement('li');
    item.textContent = `${event.kind}: ${importedRowTextOf(event)} — ${event.verdict}`;
    applySeverity(item, event.verdict);
    list.append(item);
  }

  block.append(heading, scoreLine, countsLine, severityLine, list);
  return block;
}

function importedRowTextOf(event: RunReport['timeline'][number]): string {
  switch (event.kind) {
    case 'read':
      return event.content;
    case 'decision':
      return `${event.action} — ${event.reasoning}`;
    case 'tool-call':
      return event.description;
  }
}

/** Download one self-contained report file (browser-only; not a core path). */
export function downloadReport(filename: string, html: string): void {
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
