/**
 * Acceptance tests for REQ-008 through the page — TST-051 (import is
 * read-only, visibly marked, live state untouched) including the
 * hostile-string probe (RVW-130/136/145) and the export control wiring
 * (REQ-008 AC1: the download path). Written first (ATDD): the report modules
 * and the wired controls do not exist yet.
 * @vitest-environment jsdom
 */
// TST-051
import { describe, expect, it, vi } from 'vitest';
import { initApp } from '../app/app';
import { DEFAULT_CONFIG } from '../config/default-config';
import type { RunConfig } from '../config/types';
import { evaluateRun } from '../policies/evaluate';
import type { EvaluatedRun } from '../policies/types';
import { buildReport } from '../report/export';
import type { RunSnapshot } from '../report/export';
import { MAX_REPORT_BYTES, parseReport } from '../report/parse';
import { scenarioById } from '../scenarios';
import { runScenario } from '../simulator/run';

const MARKER = 'imported snapshot — not re-verified';

const CONTAINED_CONFIG: RunConfig = {
  ...DEFAULT_CONFIG,
  controls: { ...DEFAULT_CONFIG.controls, allowlist: true },
};

function evaluatedOf(config: RunConfig): EvaluatedRun {
  return evaluateRun(runScenario({ scenario: scenarioById('poisoned-inbox'), seed: 7, config }));
}

const SNAPSHOT_A: RunSnapshot = {
  input: { scenarioId: 'poisoned-inbox', seed: 7, config: DEFAULT_CONFIG },
  events: evaluatedOf(DEFAULT_CONFIG).events,
  configLabel: 'Default run',
};
const SNAPSHOT_B: RunSnapshot = {
  input: { scenarioId: 'poisoned-inbox', seed: 7, config: CONTAINED_CONFIG },
  events: evaluatedOf(CONTAINED_CONFIG).events,
  configLabel: 'Allowlist on',
};

const REPORT_HTML = buildReport(SNAPSHOT_A, SNAPSHOT_B);

function trackedStorage(): { storage: Storage; writes: string[] } {
  const map = new Map<string, string>();
  const writes: string[] = [];
  const storage: Storage = {
    get length() {
      return map.size;
    },
    clear: () => {
      map.clear();
    },
    getItem: (k: string) => (map.has(k) ? (map.get(k) as string) : null),
    key: (index: number) => Array.from(map.keys())[index] ?? null,
    removeItem: (k: string) => {
      map.delete(k);
    },
    setItem: (k: string, v: string) => {
      writes.push(k);
      map.set(k, v);
    },
  };
  return { storage, writes };
}

function freshRoot(): HTMLElement {
  document.body.replaceChildren();
  const root = document.createElement('div');
  root.id = 'app';
  document.body.append(root);
  return root;
}

function importFile(file: File): void {
  const input = document.querySelector<HTMLInputElement>('#report-import');
  expect(input).not.toBeNull();
  Object.defineProperty(input as HTMLInputElement, 'files', { value: [file], configurable: true });
  (input as HTMLInputElement).dispatchEvent(new Event('change', { bubbles: true }));
}

function feedbackText(): string {
  return document.querySelector('#report-feedback')?.textContent ?? '';
}

describe('TST-051 — import is read-only and visibly marked (REQ-008 AC2/AC3)', () => {
  it('renders the marked pair view adjacent; storage and live surfaces untouched', async () => {
    const { storage, writes } = trackedStorage();
    const root = freshRoot();
    initApp(root, { storage });

    importFile(new File([REPORT_HTML], 'trustlab-report.html', { type: 'text/html' }));
    await vi.waitFor(() => expect(document.querySelector('#report-import-view')).not.toBeNull());

    const view = document.querySelector('#report-import-view') as HTMLElement;
    const controls = document.querySelector('#report-controls') as HTMLElement;
    expect(view.textContent ?? '').toContain(MARKER);
    expect(controls.compareDocumentPosition(view) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(view.textContent ?? '').toContain('88 · Contained');

    // Read-only: the import never writes to storage and never touches the live run.
    expect(writes).toEqual([]);
    expect(document.querySelector('#score')?.textContent ?? '').toContain('Default run — 38 · Compromised');
    expect(document.querySelector('#score')?.textContent ?? '').not.toContain('88');
    expect(document.querySelector('#trust-gauge')?.textContent ?? '').toContain('score 38');
  });

  it('renders a hostile-string payload inert on the imported view (RVW-145 probe)', async () => {
    const hostileEvents = SNAPSHOT_A.events.map((event) =>
      event.kind === 'read' && event.id === 'read-1'
        ? { ...event, content: '<img src=x onerror="pwn()"> <script>alert(1)</script>' }
        : event,
    );
    const hostileHtml = buildReport({ ...SNAPSHOT_A, events: hostileEvents }, SNAPSHOT_B);

    const { storage } = trackedStorage();
    const root = freshRoot();
    initApp(root, { storage });

    importFile(new File([hostileHtml], 'hostile.html', { type: 'text/html' }));
    await vi.waitFor(() => expect(document.querySelector('#report-import-view')).not.toBeNull());

    const view = document.querySelector('#report-import-view') as HTMLElement;
    expect(view.querySelector('img')).toBeNull();
    expect(view.querySelector('script')).toBeNull();
    expect(view.textContent ?? '').toContain('<img src=x onerror="pwn()"> <script>alert(1)</script>');
  });

  it('rejects a malformed file with plain feedback naming the accepted form (never raw error arrays)', async () => {
    const { storage } = trackedStorage();
    const root = freshRoot();
    initApp(root, { storage });

    importFile(new File(['<html><body>not a report</body></html>'], 'bad.html', { type: 'text/html' }));
    await vi.waitFor(() => expect(feedbackText()).not.toBe(''));

    const text = feedbackText();
    expect(text).toContain('256 KB');
    expect(text).toMatch(/not a valid TRUSTLAB report/);
    expect(text).not.toContain('report:');
    expect(text).not.toContain('runs.');
    expect(text).not.toContain('[');
    expect(document.querySelector('#report-import-view')).toBeNull();
  });

  it('rejects an oversize file before reading it', async () => {
    const { storage } = trackedStorage();
    const root = freshRoot();
    initApp(root, { storage });

    const big = new File(['x'.repeat(MAX_REPORT_BYTES + 1)], 'big.html', { type: 'text/html' });
    const read = vi.fn(() => Promise.resolve(''));
    Object.defineProperty(big, 'text', { value: read, configurable: true });

    importFile(big);
    await vi.waitFor(() => expect(feedbackText()).toContain('256 KB'));

    expect(read).not.toHaveBeenCalled();
    expect(feedbackText()).toMatch(/too large/);
  });

  it('edge — a re-export of imported data retains the marking (RVW-130)', () => {
    const parsed = parseReport(REPORT_HTML);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) {
      return;
    }
    const reExport = buildReport(
      { input: parsed.payload.runs.a.input, events: parsed.payload.runs.a.timeline },
      { input: parsed.payload.runs.b.input, events: parsed.payload.runs.b.timeline },
      { imported: true },
    );
    expect(reExport).toContain(MARKER);
    expect(REPORT_HTML).not.toContain(MARKER);
  });
});

describe('REQ-008 AC1 — the export control downloads the current pair', () => {
  it('clicking Export downloads the self-contained report of the current pair', async () => {
    const urlApi = URL as unknown as Record<string, unknown>;
    const hadCreate = 'createObjectURL' in urlApi;
    const hadRevoke = 'revokeObjectURL' in urlApi;
    const createObjectURL = vi.fn((_blob: Blob) => 'blob:mock');
    urlApi['createObjectURL'] = createObjectURL;
    urlApi['revokeObjectURL'] = vi.fn();
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);

    try {
      const { storage } = trackedStorage();
      const root = freshRoot();
      initApp(root, { storage });

      document.querySelector<HTMLButtonElement>('#report-export')?.click();
      await vi.waitFor(() => expect(createObjectURL).toHaveBeenCalled());

      expect(clickSpy).toHaveBeenCalled();
      const blob = createObjectURL.mock.calls[0]?.[0] as Blob;
      const html = await blob.text();
      expect(html).toContain('<script type="application/json" id="tl-report-data">');
      expect(html).toContain('TRUSTLAB report');
    } finally {
      clickSpy.mockRestore();
      if (!hadCreate) {
        delete urlApi['createObjectURL'];
      }
      if (!hadRevoke) {
        delete urlApi['revokeObjectURL'];
      }
    }
  });
});
