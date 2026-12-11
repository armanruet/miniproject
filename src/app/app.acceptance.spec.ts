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
