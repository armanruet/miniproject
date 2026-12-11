/**
 * Report controls (REQ-008, TASK-007). PREVIEW: TASK-007 — the export/import
 * controls render; both handlers are placeholders until PRODUCE wires the
 * report module (DEC-028/029).
 */
export interface ReportHandlers {
  onExport: () => void;
  onImport: (file: File) => void;
}

export function renderReportControls(container: HTMLElement, handlers: ReportHandlers): void {
  const section = document.createElement('section');
  section.id = 'report-controls';

  const heading = document.createElement('h2');
  heading.textContent = 'Report (preview)';

  const exportButton = document.createElement('button');
  exportButton.type = 'button';
  exportButton.id = 'report-export';
  exportButton.textContent = 'Export report (preview)';
  exportButton.addEventListener('click', handlers.onExport);

  const importLabel = document.createElement('label');
  importLabel.textContent = ' Import report (preview): ';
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

  section.append(heading, exportButton, importLabel);
  container.append(section);
}
