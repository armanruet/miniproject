/**
 * Policy guards — the in-suite enforcement of REQ-101 / TST-012 (RVW-014/015/016),
 * TST-013 extended to all core dirs (RVW-057) and TST-027 (the DOM-sink ban over the
 * UI paths — RVW-042). Sprint-4 amendments (RVW-129): the TST-013 core-boundary and
 * the TST-027 DOM-sink scans + probes extend to src/report/** (the module stays
 * DOM-free). Two layers each:
 *   1. Source scan — reads src/** via Vite's `import.meta.glob` (raw) and asserts no
 *      banned network import specifiers (REQ-101's "import-scan spec" leg; a
 *      config-independent backstop) and no HTML-string DOM sinks in src/ui/**,
 *      src/app/**, src/report/** and src/main.ts (TST-027's scan leg).
 *   2. Config probes — lints banned forms through the project's own ESLint config
 *      via the ESLint API, asserting each evasion class produces an error
 *      (the regression guard for RVW-015/016: these probes FAILED before the fix —
 *      and TST-027's firing probe: a guard that never fires is no guard).
 *
 * NOTE: this file intentionally contains banned forms (network imports + DOM
 * sinks) as probe strings, so the source scans skip it (see SELF_SUFFIX; the
 * TST-027 scan additionally covers only the UI/report paths).
 */
import { describe, expect, it } from 'vitest';
import { Linter } from 'eslint';
// @ts-expect-error — eslint.config.js is plain JS (outside the TS project)
import config from '../eslint.config.js';

const SELF_SUFFIX = 'policy-guards.spec.ts';

const BANNED_NETWORK = new Set([
  'node:http', 'node:https', 'node:http2', 'node:net', 'node:dgram', 'node:tls',
  'http', 'https', 'http2', 'net', 'dgram', 'tls',
  'axios', 'node-fetch', 'got', 'superagent', 'undici', 'request',
]);

const IMPORT_SPECIFIER = /(?:from\s+|import\s*\(\s*|require\s*\(\s*)['"]([^'"]+)['"]/g;

const sources = import.meta.glob('./**/*.ts', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

describe('REQ-101 / TST-012 — import-scan spec: no banned network imports in src/**', () => {
  const entries = Object.entries(sources).filter(([path]) => !path.endsWith(SELF_SUFFIX));

  it('scans the src tree (sanity: the scan sees files)', () => {
    expect(entries.length).toBeGreaterThan(0);
  });

  it('finds no banned network import specifiers in any scanned src/** file', () => {
    const violations: string[] = [];
    for (const [path, source] of entries) {
      for (const match of source.matchAll(IMPORT_SPECIFIER)) {
        if (BANNED_NETWORK.has(match[1])) {
          violations.push(`${path} → ${match[1]}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });
});

describe('RVW-015/016 — the ESLint config catches each evasion class', () => {
  const linter = new Linter();
  const lint = (code: string) => linter.verify(code, config, 'src/scenarios/probe.ts');

  it('rejects a dynamic import of a network module', () => {
    expect(lint("void import('node:http');").length).toBeGreaterThan(0);
  });

  it('rejects globalThis.fetch', () => {
    expect(lint("globalThis.fetch('https://example.com');").length).toBeGreaterThan(0);
  });

  it('rejects a bare-directory (barrel) import of the app layer', () => {
    expect(lint("import '../app';").length).toBeGreaterThan(0);
  });

  it('rejects a dynamic import of the UI layer', () => {
    expect(lint("void import('../ui');").length).toBeGreaterThan(0);
  });

  it('still allows clean deterministic code (negative control)', () => {
    expect(lint('export const answer = 42;').length).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// TST-027 — DOM-sink ban (RVW-042): the UI paths never build HTML from strings.
// The ESLint rule is the static guard; below are its firing probes (the ban must
// produce an error for each sink class) plus the in-suite source scan over the
// guarded paths.
// ---------------------------------------------------------------------------

describe('TST-013 / RVW-057 — the core boundary fires across every core dir', () => {
  const linter = new Linter();
  const lintCore = (code: string, dir: string) => linter.verify(code, config, `src/${dir}/probe.ts`);
  // Sprint-4 amendment (RVW-129): report joins the core dirs.
  const CORE_DIRS = ['scenarios', 'config', 'simulator', 'policies', 'scoring', 'diff', 'persistence', 'report'];

  it('rejects UI/app imports from every core dir (barrel + dynamic forms)', () => {
    for (const dir of CORE_DIRS) {
      expect(lintCore("import '../ui';", dir).length).toBeGreaterThan(0);
      expect(lintCore("void import('../app');", dir).length).toBeGreaterThan(0);
    }
  });

  it('rejects DOM-global references from every core dir', () => {
    for (const dir of CORE_DIRS) {
      expect(lintCore('export const probe = document.title;', dir).length).toBeGreaterThan(0);
      expect(lintCore('export const w = window;', dir).length).toBeGreaterThan(0);
    }
  });

  it('still allows clean deterministic core code (negative control)', () => {
    expect(lintCore('export const answer = 42;', 'policies').length).toBe(0);
  });
});

describe('TST-027 — source scan: no HTML-string DOM sinks in the UI paths', () => {
  const DOM_SINK_PATTERN =
    /(?:\.\s*(?:innerHTML|outerHTML|insertAdjacentHTML)\b)|(?:\[\s*['"](?:innerHTML|outerHTML|insertAdjacentHTML)['"]\s*\])|(?:document\s*\.\s*write\b)/;

  // Sprint-4 amendment (RVW-129): src/report/** is a guarded path too.
  const uiEntries = Object.entries(sources).filter(
    ([path]) =>
      /^\.\/(?:ui|app|report)\//.test(path) || path === './main.ts',
  );

  it('scans the guarded paths (sanity: the UI/report files are seen)', () => {
    const paths = uiEntries.map(([path]) => path);
    expect(paths).toContain('./ui/timeline.ts');
    expect(paths).toContain('./report/export.ts');
    expect(paths).toContain('./main.ts');
  });

  it('finds no HTML-string DOM sinks in src/ui/**, src/app/**, src/report/** or src/main.ts', () => {
    const violations = uiEntries
      .filter(([, source]) => DOM_SINK_PATTERN.test(source))
      .map(([path]) => path);
    expect(violations).toEqual([]);
  });
});

describe('TST-027 — the DOM-sink ban fires on each sink class in the guarded paths', () => {
  const linter = new Linter();
  const lintUi = (code: string) => linter.verify(code, config, 'src/ui/probe.ts');
  const lintMain = (code: string) => linter.verify(code, config, 'src/main.ts');
  const lintReport = (code: string) => linter.verify(code, config, 'src/report/probe.ts');
  const lintOutsideUi = (code: string) => linter.verify(code, config, 'src/scenarios/probe.ts');

  it('rejects an innerHTML assignment in src/ui/**', () => {
    expect(
      lintUi("const el = document.createElement('div'); el.innerHTML = '<b>x</b>';").length,
    ).toBeGreaterThan(0);
  });

  it('rejects an outerHTML assignment in src/ui/**', () => {
    expect(
      lintUi("const el = document.createElement('div'); el.outerHTML = '<b>x</b>';").length,
    ).toBeGreaterThan(0);
  });

  it('rejects an insertAdjacentHTML call in src/ui/**', () => {
    expect(
      lintUi("const el = document.createElement('div'); el.insertAdjacentHTML('beforeend', '<b>x</b>');")
        .length,
    ).toBeGreaterThan(0);
  });

  it('rejects a document.write call in src/main.ts', () => {
    expect(lintMain("document.write('<b>x</b>');").length).toBeGreaterThan(0);
  });

  it('rejects the computed-member form of the sinks (evasion class)', () => {
    expect(
      lintUi("const el = document.createElement('div'); el['innerHTML'] = '<b>x</b>';").length,
    ).toBeGreaterThan(0);
  });

  it('still allows textContent (negative control)', () => {
    expect(
      lintUi("const el = document.createElement('div'); el.textContent = '<b>x</b>';").length,
    ).toBe(0);
  });

  it('leaves files outside the guarded paths untouched (scope control)', () => {
    expect(
      lintOutsideUi('function setText(el: { innerHTML: string }): void { el.innerHTML = "x"; }')
        .length,
    ).toBe(0);
  });

  it('rejects a DOM-sink form in src/report/** (sprint-4 scope amendment — RVW-129)', () => {
    expect(
      lintReport('function setText(el: { innerHTML: string }): void { el.innerHTML = "x"; }').length,
    ).toBeGreaterThan(0);
  });

  it('keeps the core-boundary dynamic-import check active in src/report/** (union object)', () => {
    expect(lintReport("void import('../ui');").length).toBeGreaterThan(0);
    expect(lintReport('export const probe = document.title;').length).toBeGreaterThan(0);
  });
});
