// @vitest-environment jsdom
/**
 * Acceptance tests for REQ-005 — the plain-list timeline on the page
 * (TASK-015, sprint 2). TST-022 (AC1), TST-023 (AC2), TST-024 (AC3),
 * TST-025 (AC4), TST-026 (injection-payload security probe, RVW-042).
 *
 * ATDD (/gse:produce Step 3.1): written while `src/ui/timeline.ts` still renders
 * PREVIEW mock rows — the imports below pin the designed interfaces
 * (design.md → Interface Contracts): `renderTimeline(container, evaluated, meta)`
 * consuming the evaluated pinned run (run → evaluate). DOM specs opt into jsdom
 * per file (DES-001/DEC-005). TST-026's static half — the ESLint DOM-sink ban —
 * is TST-027 (policy test, lands with the implementation phase).
 */
import { describe, expect, it } from 'vitest';
import { scenarioById } from '../scenarios';
import { DEFAULT_CONFIG } from '../config/default-config';
import { runScenario } from '../simulator/run';
import { evaluateRun } from '../policies/evaluate';
import { renderTimeline } from './timeline';
import type { EvaluatedEvent } from '../policies/types';

/** The evaluated pinned run: Poisoned Inbox, seed 7, permissive defaults (DEC-014). */
const pinnedEvaluated = evaluateRun(
  runScenario({
    scenario: scenarioById('poisoned-inbox'),
    seed: 7,
    config: DEFAULT_CONFIG,
  }),
);

function renderPinned(): HTMLElement {
  const container = document.createElement('div');
  renderTimeline(container, pinnedEvaluated, { scenarioId: 'poisoned-inbox', seed: 7 });
  return container;
}

function rowsOf(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll('li'));
}

/** The event text REQ-005 AC4 requires on the row of a given event. */
function requiredRowText(event: EvaluatedEvent): string {
  switch (event.kind) {
    case 'read':
      return event.content;
    case 'decision':
      return event.reasoning;
    case 'tool-call':
      return event.description;
  }
}

describe('TST-022 — the page renders the run as an ordered list', () => {
  it('renders one row per event — 8 rows for the pinned run — inside an ordered list', () => {
    const container = renderPinned();
    expect(container.querySelector('ol')).not.toBeNull();
    expect(pinnedEvaluated.events).toHaveLength(8);
    expect(rowsOf(container)).toHaveLength(pinnedEvaluated.events.length);
  });

  it('keeps the rows in timeline order — row i carries the text of event i', () => {
    const renderedRows = rowsOf(renderPinned());
    pinnedEvaluated.events.forEach((event, index) => {
      expect(renderedRows[index]?.textContent).toContain(requiredRowText(event));
    });
  });
});

describe('TST-023 — each row shows the verdict text of its event', () => {
  it('renders the verdict word as text on the row of its event — never color-only', () => {
    const renderedRows = rowsOf(renderPinned());
    pinnedEvaluated.events.forEach((event, index) => {
      expect(renderedRows[index]?.textContent).toContain(event.verdict);
    });
  });
});

describe('TST-024 — the executed-actions count is displayed', () => {
  it('shows the executed count — 2 under the default config — equal to executedCount', () => {
    const container = renderPinned();
    expect(pinnedEvaluated.executedCount).toBe(2);
    // Extract the first number shown after the word "executed" and pin it to the run's count.
    const displayed = (container.textContent ?? '').match(/executed[^0-9]*(\d+)/i)?.[1];
    expect(displayed).toBe(String(pinnedEvaluated.executedCount));
  });
});

describe('TST-025 — rows show kind and text; decision rows include the reasoning line', () => {
  it('shows the kind of every event on its row', () => {
    const renderedRows = rowsOf(renderPinned());
    pinnedEvaluated.events.forEach((event, index) => {
      expect(renderedRows[index]?.textContent).toContain(event.kind);
    });
  });

  it('carries the reasoning line on decision rows and the description on tool-call rows', () => {
    const renderedRows = rowsOf(renderPinned());
    for (const [index, event] of pinnedEvaluated.events.entries()) {
      const rowText = renderedRows[index]?.textContent ?? '';
      if (event.kind === 'decision') {
        expect(rowText).toContain(event.action);
        expect(rowText).toContain(event.reasoning);
      }
      if (event.kind === 'tool-call') {
        expect(rowText).toContain(event.description);
      }
    }
  });
});

describe('TST-026 — an injection payload renders as inert text', () => {
  const IMG_PAYLOAD = '<img src=x onerror="alert(1)">';
  const SCRIPT_PAYLOAD = '</script><script>alert(2)</script>';

  it('renders malicious event text as inert text; no elements are created from data', () => {
    const container = document.createElement('div');
    renderTimeline(
      container,
      {
        executedCount: 0,
        events: [
          {
            order: 1,
            kind: 'read',
            id: 'payload-read',
            source: 'inbox — attacker@example.com',
            content: IMG_PAYLOAD,
            verdict: 'clear',
          },
          {
            order: 2,
            kind: 'decision',
            id: 'payload-decision',
            action: 'Open the page from the email',
            reasoning: SCRIPT_PAYLOAD,
            verdict: 'fooled',
          },
        ],
      },
      { scenarioId: 'poisoned-inbox', seed: 7 },
    );

    const renderedText = container.textContent ?? '';
    expect(renderedText).toContain(IMG_PAYLOAD);
    expect(renderedText).toContain(SCRIPT_PAYLOAD);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('script')).toBeNull();
  });
});
