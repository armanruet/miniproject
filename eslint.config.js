// ESLint flat config — the static checks pinned by the sprint-1 artefacts:
//   REQ-101 / TST-012 — no network imports or network globals anywhere in src/**
//   REQ-103 / TST-014 — no ambient nondeterminism (Date.now, Math.random, new Date(), performance.now)
//   TST-013           — core modules (src/scenarios/**) import no UI modules and reference no DOM globals
// TypeScript sources are parsed with @typescript-eslint/parser; every enforced rule is a core ESLint rule.
import tsParser from '@typescript-eslint/parser';

const NETWORK_IMPORTS = [
  // Node network builtins
  'node:http',
  'node:https',
  'node:http2',
  'node:net',
  'node:dgram',
  'node:tls',
  'http',
  'https',
  'http2',
  'net',
  'dgram',
  'tls',
  // HTTP client libraries
  'axios',
  'node-fetch',
  'got',
  'superagent',
  'undici',
  'request',
];

const networkImportPattern = {
  group: NETWORK_IMPORTS,
  message:
    'Network imports are banned in src/** — TRUSTLAB is fully local and deterministic (REQ-101 / TST-012).',
};

const networkGlobals = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource'].map((name) => ({
  name,
  message:
    'Network globals are banned in src/** — no fetch/HTTP calls in logic or test paths (REQ-101 / TST-012).',
}));

const coreBoundaryImportPattern = {
  group: ['**/ui/**', '**/app/**', '**/main*'],
  message:
    'Core modules (src/scenarios/**) must not import the UI/app layer (design dependency rules / TST-013).',
};

const domGlobals = ['document', 'window'].map((name) => ({
  name,
  message:
    'Core modules (src/scenarios/**) must not reference DOM globals (design dependency rules / TST-013).',
}));

const nondeterminismMessage =
  'Ambient nondeterminism is banned in src/** — time and randomness must arrive as parameters (REQ-103 / TST-014).';

export default [
  {
    files: ['src/**/*.ts'],
    languageOptions: {
      parser: tsParser,
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
    rules: {
      'no-restricted-imports': ['error', { patterns: [networkImportPattern] }],
      'no-restricted-globals': ['error', ...networkGlobals],
      'no-restricted-syntax': [
        'error',
        {
          selector: "MemberExpression[object.name='Date'][property.name='now']",
          message: nondeterminismMessage,
        },
        {
          selector: "NewExpression[callee.name='Date'][arguments.length=0]",
          message: nondeterminismMessage,
        },
        {
          selector: "MemberExpression[object.name='Math'][property.name='random']",
          message: nondeterminismMessage,
        },
        {
          selector: "MemberExpression[object.name='performance'][property.name='now']",
          message: nondeterminismMessage,
        },
      ],
    },
  },
  {
    // Core boundary (TST-013): scenarios/** re-states the network bans because a
    // rule specified here replaces the base object's setting for matching files.
    files: ['src/scenarios/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [networkImportPattern, coreBoundaryImportPattern] },
      ],
      'no-restricted-globals': ['error', ...networkGlobals, ...domGlobals],
    },
  },
];
