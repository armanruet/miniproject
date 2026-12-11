// ESLint flat config — the static checks pinned by the sprint-1 artefacts:
//   REQ-101 / TST-012 — no network imports or network globals anywhere in src/**
//   REQ-103 / TST-014 — no ambient nondeterminism (Date.now, Math.random, new Date(), performance.now)
//   TST-013 / RVW-057 — core modules (src/scenarios, src/config, src/simulator, src/policies) import no UI modules and reference no DOM globals
//   TST-027 / RVW-042 — no HTML-string DOM sinks (innerHTML/outerHTML/insertAdjacentHTML/document.write)
//                       over src/ui/**, src/app/** and src/main.ts
// TypeScript sources are parsed with @typescript-eslint/parser; every enforced rule is a core ESLint rule.
// RVW-015/016 fix: dynamic imports (ImportExpression) and globalThis member access are now covered;
// the boundary patterns include bare-directory (barrel) specifiers.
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

const networkMessage =
  'Network imports are banned in src/** — TRUSTLAB is fully local and deterministic (REQ-101 / TST-012).';

const networkImportPattern = {
  group: NETWORK_IMPORTS,
  message: networkMessage,
};

const networkGlobals = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource'].map((name) => ({
  name,
  message:
    'Network globals are banned in src/** — no fetch/HTTP calls in logic or test paths (REQ-101 / TST-012).',
}));

const boundaryMessage =
  'Core modules (src/scenarios, src/config, src/simulator, src/policies, src/scoring, src/diff, src/persistence) must not import the UI/app layer (design dependency rules / TST-013).';

const coreBoundaryImportPattern = {
  group: ['**/ui/**', '**/app/**', '**/main*', '**/ui', '**/app'],
  message: boundaryMessage,
};

const domGlobals = ['document', 'window'].map((name) => ({
  name,
  message:
    'Core modules (src/scenarios, src/config, src/simulator, src/policies, src/scoring, src/diff, src/persistence) must not reference DOM globals (design dependency rules / TST-013).',
}));

const nondeterminismMessage =
  'Ambient nondeterminism is banned in src/** — time and randomness must arrive as parameters (REQ-103 / TST-014).';

const nondeterminismSelectors = [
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
];

// RVW-015: no-restricted-imports never visits dynamic imports — cover them via a syntax selector.
const networkDynamicImportSelector = {
  selector:
    'ImportExpression[source.value=/^(node:)?(http|https|http2|net|dgram|tls)$|^(axios|node-fetch|got|superagent|undici|request)$/]',
  message: networkMessage,
};

// RVW-016: dynamic boundary imports (barrel + subpath forms) for core modules.
const boundaryDynamicImportSelector = {
  selector: 'ImportExpression[source.value=/^(.*\\/)?(app|ui|main)(\\/.*)?$/]',
  message: boundaryMessage,
};

// TST-027 / RVW-042: the UI paths must never build HTML from strings — every
// dynamic write goes through textContent (the injection-payload spec TST-026 is
// the runtime half of this contract). Covers the direct and computed-member forms.
const domSinkMessage =
  'HTML-string DOM sinks are banned in src/ui/**, src/app/** and src/main.ts — render data via textContent (RVW-042 / TST-027).';

const domSinkSelectors = [
  { selector: "MemberExpression[property.name='innerHTML']", message: domSinkMessage },
  { selector: "MemberExpression[property.name='outerHTML']", message: domSinkMessage },
  { selector: "MemberExpression[property.name='insertAdjacentHTML']", message: domSinkMessage },
  { selector: "MemberExpression[computed=true][property.value='innerHTML']", message: domSinkMessage },
  { selector: "MemberExpression[computed=true][property.value='outerHTML']", message: domSinkMessage },
  { selector: "MemberExpression[computed=true][property.value='insertAdjacentHTML']", message: domSinkMessage },
  { selector: "MemberExpression[object.name='document'][property.name='write']", message: domSinkMessage },
];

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
      // RVW-015: object form enables globalThis/self/window member-access checks.
      'no-restricted-globals': ['error', { globals: networkGlobals, checkGlobalObject: true }],
      'no-restricted-syntax': [
        'error',
        ...nondeterminismSelectors,
        networkDynamicImportSelector,
      ],
    },
  },
  {
    // Core boundary (TST-013 / RVW-057): every core dir re-states the network bans
    // because a rule specified here replaces the base object's setting for matching files.
    files: ['src/scenarios/**/*.ts', 'src/config/**/*.ts', 'src/simulator/**/*.ts', 'src/policies/**/*.ts', 'src/scoring/**/*.ts', 'src/diff/**/*.ts', 'src/persistence/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [networkImportPattern, coreBoundaryImportPattern] },
      ],
      'no-restricted-globals': [
        'error',
        { globals: [...networkGlobals, ...domGlobals], checkGlobalObject: true },
      ],
      'no-restricted-syntax': [
        'error',
        ...nondeterminismSelectors,
        networkDynamicImportSelector,
        boundaryDynamicImportSelector,
      ],
    },
  },
  {
    // DOM-sink ban (TST-027 / RVW-042): the UI/app paths must never build HTML
    // from strings. Re-states the base restricted-syntax set because a later
    // object's rule setting replaces it for matching files.
    files: ['src/ui/**/*.ts', 'src/app/**/*.ts', 'src/main.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...nondeterminismSelectors,
        networkDynamicImportSelector,
        ...domSinkSelectors,
      ],
    },
  },
];
