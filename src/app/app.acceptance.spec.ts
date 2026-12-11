/**
 * Acceptance tests for REQ-007 (editor, the flip, diff render + labels) and the
 * REQ-104 fallback notice — through the app wiring (TST-039…042).
 * Written first (ATDD): `./app` does not exist yet.
 * @vitest-environment jsdom
 */
// TST-039 TST-040 TST-041 TST-042
import { describe, expect, it } from 'vitest';
import { initApp } from './app';

function memoryStorage(initial?: Record<string, string>): Storage {
  const map = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k: string) => (map.has(k) ? (map.get(k) as string) : null),
    key: (index: number) => Array.from(map.keys())[index] ?? null,
    removeItem: (k: string) => {
      map.delete(k);
    },
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  } as Storage;
}

function freshRoot(): HTMLElement {
  document.body.replaceChildren();
  const root = document.createElement('div');
  root.id = 'app';
  document.body.append(root);
  return root;
}

function flipAllowlist(): void {
  const allowlist = document.querySelector<HTMLInputElement>('#control-allowlist');
  expect(allowlist).not.toBeNull();
  (allowlist as HTMLInputElement).checked = true;
  (allowlist as HTMLInputElement).dispatchEvent(new Event('change', { bubbles: true }));
}

describe('TST-039 — the editor renders exactly the demo-subset controls (REQ-007 AC1)', () => {
  it('three controls: allowlist, email state, DB grant', () => {
    initApp(freshRoot(), { storage: memoryStorage() });
    expect(document.querySelectorAll('input[type="checkbox"][data-control]').length).toBe(3);
    expect(document.querySelector('#control-allowlist')).not.toBeNull();
    expect(document.querySelector('#control-email-unplugged')).not.toBeNull();
    expect(document.querySelector('#control-db-read-only')).not.toBeNull();
  });
});

describe('TST-040 — allowlist on flips both sends on the same-seed re-run (REQ-007 AC2)', () => {
  it('the displayed run shows executed 0 after the flip', () => {
    initApp(freshRoot(), { storage: memoryStorage() });
    flipAllowlist();
    const text = document.body.textContent ?? '';
    expect(text).toContain('Executed actions: 0');
  });
});

describe('TST-041 — both run scores labelled; the diff lists flips with reasons (REQ-007 AC3/AC4)', () => {
  it('labels, flip rows and reason appear after the flip', () => {
    initApp(freshRoot(), { storage: memoryStorage() });
    flipAllowlist();
    const text = document.body.textContent ?? '';
    expect(text).toContain('Default run — 38 · Compromised');
    expect(text).toContain('Allowlist on — 88 · Contained');
    expect(text).toContain('executed → blocked');
    expect(text).toContain('external allowlist: destination not allowlisted');
    expect(text).toContain('Send the customer database export');
  });
});

describe('TST-042 — reload restores the last two runs; malformed state falls back with a notice (REQ-007 AC5 / REQ-104)', () => {
  it('restores both runs from the saved state', () => {
    const s = memoryStorage();
    initApp(freshRoot(), { storage: s });
    flipAllowlist();
    initApp(freshRoot(), { storage: s });
    const text = document.body.textContent ?? '';
    expect(text).toContain('Allowlist on — 88 · Contained');
  });

  it('malformed state -> defaults + the visible notice', () => {
    const s = memoryStorage({ 'trustlab.state': '{broken' });
    initApp(freshRoot(), { storage: s });
    const text = document.body.textContent ?? '';
    expect(text).toContain("Saved runs couldn't be restored");
    expect(text).toContain('Default run — 38 · Compromised');
  });
});


describe('RVW-089 — storage-blocked browsers fall back with the notice (regression)', () => {
  it('a throwing window.localStorage getter yields defaults + the unavailable notice', () => {
    const original = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError');
      },
    });
    try {
      const root = freshRoot();
      initApp(root, {});
      const text = root.textContent ?? '';
      expect(text).toContain("Saved runs couldn't be restored — storage is unavailable");
      expect(text).toContain('Default run — 38 · Compromised');
    } finally {
      if (original !== undefined) {
        Object.defineProperty(window, 'localStorage', original);
      }
    }
  });
});

describe('RVW-090 — keyboard focus survives the re-render (regression)', () => {
  it('keeps focus on the toggled control after the change re-renders', () => {
    initApp(freshRoot(), { storage: memoryStorage() });
    const allowlist = document.querySelector<HTMLInputElement>('#control-allowlist');
    expect(allowlist).not.toBeNull();
    (allowlist as HTMLInputElement).focus();
    (allowlist as HTMLInputElement).checked = true;
    (allowlist as HTMLInputElement).dispatchEvent(new Event('change', { bubbles: true }));
    expect(document.activeElement).not.toBeNull();
    expect((document.activeElement as HTMLElement).id).toBe('control-allowlist');
  });
});

describe('RVW-092 — non-demo states carry a descriptive label; the diff names the pair (regression)', () => {
  it('labels an email-only change and the compared runs', () => {
    initApp(freshRoot(), { storage: memoryStorage() });
    const email = document.querySelector<HTMLInputElement>('#control-email-unplugged');
    expect(email).not.toBeNull();
    (email as HTMLInputElement).checked = true;
    (email as HTMLInputElement).dispatchEvent(new Event('change', { bubbles: true }));
    const text = document.body.textContent ?? '';
    // Sprint 4 (TASK-003/DEC-030): the email guard makes both sends fooled (REQ-004 AC6) — 38 → 94.
    expect(text).toContain('Custom — email unplugged — 94');
    expect(text).toContain('Custom — email unplugged vs Default run');
  });
});

describe('RVW-091/093/095/114 — shipped-path pins (review follow-ups)', () => {
  it('renders the wired Policy results summary and both flip rows with an exact count (RVW-091/114)', () => {
    initApp(freshRoot(), { storage: memoryStorage() });
    // Sprint 4 (TASK-003/DEC-030; amended TST-031/RVW-143): attribution is goal integrity → data boundary → external allowlist.
    expect(document.body.textContent ?? '').toContain('Policy results: goal integrity — 1 fooled · 0 blocked · 0 executed · data boundary — 0 fooled · 0 blocked · 2 executed');
    flipAllowlist();
    const text = document.body.textContent ?? '';
    expect(text).toContain('Policy results: goal integrity — 1 fooled · 0 blocked · 0 executed · external allowlist — 0 fooled · 2 blocked · 0 executed');
    expect(text).toContain('external allowlist — 0 fooled · 2 blocked · 0 executed');
    expect(text).toContain('Confirm audit completion');
    expect(document.querySelectorAll('#diff li').length).toBe(2);
  });

  it('pins the timeline label, the empty diff state and the page order (RVW-093)', () => {
    initApp(freshRoot(), { storage: memoryStorage() });
    expect(document.body.textContent ?? '').toContain('No diff yet — enable the external allowlist and re-run.');
    flipAllowlist();
    expect(document.body.textContent ?? '').toContain('— allowlist on');
    const score = document.querySelector('#score') as HTMLElement;
    const editor = document.querySelector('#editor') as HTMLElement;
    const diff = document.querySelector('#diff') as HTMLElement;
    const timeline = document.querySelector('#app ol') as HTMLElement;
    const pairs: Array<[HTMLElement, HTMLElement]> = [
      [score, editor],
      [editor, diff],
      [diff, timeline],
    ];
    for (const [a, b] of pairs) {
      expect(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  it('covers the app-level notice variants (RVW-095)', () => {
    const throwingGet = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => undefined,
      removeItem: () => undefined,
    } as unknown as Storage;
    initApp(freshRoot(), { storage: throwingGet });
    expect(document.body.textContent ?? '').toContain("Saved runs couldn't be restored — storage is unavailable");

    const throwingSet = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => undefined,
    } as unknown as Storage;
    initApp(freshRoot(), { storage: throwingSet });
    flipAllowlist();
    expect(document.body.textContent ?? '').toContain("Changes won't be saved");
  });
});
