/**
 * Policy guards — the in-suite enforcement of REQ-101 / TST-012 (RVW-014/015/016 fixes).
 * Two layers:
 *   1. Source scan — reads src/** via Vite's `import.meta.glob` (raw) and asserts no
 *      banned network import specifiers (REQ-101's "import-scan spec" leg; a
 *      config-independent backstop).
 *   2. Config probes — lints banned forms through the project's own ESLint config
 *      via the ESLint API, asserting each evasion class produces an error
 *      (the regression guard for RVW-015/016: these probes FAILED before the fix).
 *
 * NOTE: this file intentionally contains banned forms as probe strings, so the
 * source scan skips it (see SELF_SUFFIX).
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
