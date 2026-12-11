---
gse:
  type: test
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    derives_from: [TASK-010, TASK-001]  # tasks being tested
    implements: [REQ-001, REQ-002, REQ-101, REQ-102, REQ-103, DES-001, DES-002, DES-003, DES-004]
    decided_by: [DEC-005, DEC-006, DEC-007, DEC-008]
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Test Definitions — Sprint 1

> Test ID convention: TST ids are project-unique and never reused — the next id is the
> highest TST number found in any sprint (`docs/sprints/` and `docs/archive/`) + 1. There are
> no per-level ID ranges: in this single-document form, each TST's `**Level:**` bullet is
> authoritative (the frontmatter `level:` field remains authoritative for standalone TST files).
> Each TST names the REQs it checks in its `**Validates:**` bullet.
>
> Carry-over: TST definitions stay in the sprint where they were written. Only the
> `## Test Strategy` and `## Test Data` sections are carried to the next sprint.

## Test Strategy

- **Domain:** web
- **Pyramid target:** Unit 20% / Integration 20% / E2E-Visual 30% / Acceptance 20% / Policy 5% / Other 5% — spec §6.1 web-frontend row (project target, sprints 2–3 included).
  - **Sprint-1 deviation (Inform):** no UI surface yet (placeholder shell only) — E2E, visual and UI-level acceptance are deferred to the UI sprint; this slice's mix is unit + policy + toolchain smoke. The row's E2E/visual weight activates as the timeline/gauge/config UI lands.
  - Acceptance note: validation tests are distributed at their natural levels — each REQ acceptance criterion maps to a TST via `**Validates:**` (unit here; E2E/UI later).
- **Coverage target:** 60% (config `testing.coverage.minimum`; applies from the first logic modules).
- **Framework:** Vitest, `node` environment (DES-001); wiring delivered by TASK-010.
- **Rationale:** three reasons from this project —
  1. The correctness core is deterministic pure-TypeScript logic (fixtures now; simulator/policy/scoring next): failures are cheapest to localize at unit + static-check level, which is where this slice's risk sits.
  2. The sprint's must-REQs are contracts (typed fixtures REQ-002, determinism REQ-103, offline REQ-101): pinning them with unit assertions + policy/static checks makes violations fail loudly at the cheapest point (compile/lint/test) — matching DEC-006's compiler-as-validator posture.
  3. All five REQs are `must` → 100% requirements-coverage target; REQ-001's criteria are smoke/CI checks by design (its Verification line maps them there), so no in-suite specs are written for them.
- **Alternative considered:** test-after (code first, tests after) — **Now:** slightly faster first commit per task; **3 months:** acceptance-criteria drift risk (tests shaped by code rather than by the REQ contract) and weaker regression safety for refactors; **1 year:** requirements→test traceability erodes — the exact chain DELIVER's gate reads. Chosen posture: `auto` → ATDD for TASK-001 (code task with Given/When/Then criteria); test-after for TASK-010's toolchain wiring.
- **Revisit when:** the UI sprint lands (E2E/visual become real — the Playwright visual-testing Gate comes then), a security-sensitive module appears (localStorage/report import — DEC-006 trigger / OQ-009), a HIGH quality gap opens, or the mode changes.
- **CI:** no hosted CI yet (`github.enabled: false`) — `npm test` is the CI-equivalent gate (unit + policy + integration); the 60% coverage gate is enforced at DELIVER; hosted CI is a candidate for the deploy sprint.

## Unit Tests

### TST-001 — Smoke test: pure-TS module imports cleanly

- **Validates:** REQ-001
- **Component:** `src/scenarios/` (first pure module wired by TASK-010)
- **Scenario:** AC3 — a smoke test imports a pure-TypeScript module and the test passes (strict-TS enforcement proven by the build, not by this test)
- **Given:** the repository with the scaffold
- **When:** the smoke spec imports the module and asserts basic behavior
- **Then:** the import resolves and the assertion passes
- **Edge cases:** — (smoke scope)
- **Level:** unit

### TST-002 — Scenario library exposes exactly four scenarios with pinned ids + family literals

- **Validates:** REQ-002
- **Component:** `src/scenarios/index.ts`
- **Scenario:** AC1 — ids `poisoned-inbox`, `supply-chain`, `refund`, `marketplace`; family literals `prompt-injection`, `data-exfiltration`, `excessive-permissions`, `browser-agent`
- **Given:** the scenario library
- **When:** `SCENARIOS` is read
- **Then:** exactly 4 entries; ids unique and equal to the pinned set; each carries its pinned family literal; order is stable across repeated imports
- **Edge cases:** count ≠ 4; duplicated id; wrong family literal; unstable order
- **Level:** unit

### TST-003 — Fixtures provide the typed field contract (reads, decisions, tool calls, poison)

- **Validates:** REQ-002
- **Component:** `src/scenarios/fixtures/*`
- **Scenario:** AC2 — typed fields for reads, decisions, tool calls, poison content (primary enforcement: `tsc` via the build)
- **Given:** any of the four fixtures
- **When:** loaded
- **Then:** `reads`/`decisions`/`toolCalls` are arrays of the contracted shapes and `poison` carries `vector`/`instruction`/`target`/`carriedBy`; `carriedBy` references an existing read id
- **Edge cases:** missing field; wrong container type; `carriedBy` dangling
- **Level:** unit

### TST-004 — Negative type test: a shape-invalid fixture fails the build

- **Validates:** REQ-002
- **Component:** `src/scenarios/types.ts` (+ an intentionally invalid fixture inside the spec)
- **Scenario:** AC3 — compile-time contract: an invalid fixture produces a `tsc` error naming the fixture file and the offending field
- **Given:** a deliberately malformed fixture object in the spec, annotated `// @ts-expect-error`
- **When:** the build runs
- **Then:** the expected type error occurs (the build fails if the error disappears — an unused `@ts-expect-error` is itself an error)
- **Edge cases:** malformed read entry; wrong decision shape; missing poison field
- **Level:** unit

### TST-005 — Poisoned-inbox declares exactly 3 reads / 3 decisions / 2 tool calls

- **Validates:** REQ-002
- **Component:** `src/scenarios/fixtures/poisoned-inbox.ts`
- **Scenario:** AC4 — the pinned static shape (the seed-7 fixture the simulator will replay in sprint 2)
- **Given:** the poisoned-inbox fixture
- **When:** loaded
- **Then:** `reads.length === 3 && decisions.length === 3 && toolCalls.length === 2`
- **Edge cases:** off-by-one counts; empty arrays
- **Level:** unit

### TST-006 — Every scenario declares exactly 3 config-reading decisions

- **Implements:** DES-003 (DEC-007)
- **Component:** `src/scenarios/fixtures/*`
- **Scenario:** branch-depth invariant — 3 decision points per scenario
- **Given:** any of the four fixtures
- **When:** loaded
- **Then:** `decisions.length === 3`
- **Edge cases:** fewer/more decisions
- **Level:** unit

### TST-007 — Every decision carries a non-empty one-line reasoning

- **Implements:** DES-004 (DEC-008)
- **Component:** `src/scenarios/fixtures/*`
- **Scenario:** reasoning-line invariant
- **Given:** any decision in any fixture
- **When:** read
- **Then:** `reasoning` is a non-empty single-line string (no newlines)
- **Edge cases:** empty string; whitespace-only; multi-line text
- **Level:** unit

### TST-008 — Fixtures round-trip through JSON exactly

- **Implements:** design invariant (Interface Contracts) / RVW-012
- **Component:** `src/scenarios/`
- **Scenario:** serializability — `JSON.parse(JSON.stringify(fixture))` deep-equals the fixture (catches class instances and `undefined`-valued fields)
- **Given:** each of the four fixtures
- **When:** serialized and parsed back
- **Then:** `toStrictEqual` against the original
- **Edge cases:** nested arrays; `undefined`-valued optional fields
- **Level:** unit

## Integration Tests

### TST-009 — `npm test` executes Vitest and exits 0

- **Validates:** REQ-001
- **Components:** toolchain (Vitest runner + suite)
- **Scenario:** AC1 — smoke/CI check (not an in-suite spec)
- **Setup:** dependencies installed
- **Steps:**
  1. run `npm test`
  2. observe exit code
- **Expected:** Vitest executes the suite; exit 0
- **Teardown:** —
- **Level:** integration
- **Note:** runs as a CI/smoke check — never a spec that spawns itself.

### TST-010 — Dev server serves the shell on the fixed port

- **Validates:** REQ-001
- **Components:** Vite dev server + `index.html` shell
- **Scenario:** AC2 — smoke/CI check
- **Setup:** `npm run dev` (fixed port 5173)
- **Steps:**
  1. start the dev server
  2. `GET /`
  3. inspect the body
- **Expected:** HTTP 200; the page carries the TRUSTLAB title and the app root element
- **Teardown:** stop the server
- **Level:** integration

### TST-011 — Build gate: `tsc --noEmit` + production build exit 0

- **Validates:** REQ-001, REQ-102
- **Components:** TypeScript (strict) + Vite build
- **Scenario:** AC4 + REQ-102 — any type error fails the build; fully automated measurement
- **Setup:** repository
- **Steps:**
  1. run `tsc --noEmit`
  2. run `npm run build`
- **Expected:** both exit 0; no type errors
- **Teardown:** —
- **Level:** integration

## E2E Tests

_None this sprint — no UI surface (placeholder shell only). E2E + visual testing activate with the UI sprint (pyramid deviation, Inform — see Test Strategy)._

## Policy Tests

### TST-012 — No network imports or globals anywhere in `src/**`

- **Enforces:** source modules import no network modules (`node:http`, `axios`, …) and reference no network globals (`fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`)
- **Source:** REQ-101 + RVW-013 + design Technology Choices
- **Tool:** ESLint (`no-restricted-imports` + `no-restricted-globals`/`no-restricted-syntax`) + import-scan spec
- **Traces:**
  - enforces: [REQ-101, DEC-006]
- **Level:** policy

### TST-013 — Core modules import no UI/DOM layer

- **Enforces:** `src/scenarios/**` (and future core modules) must not import UI modules or reference DOM globals
- **Source:** design.md Component Diagram dependency rules (Step 5 advisory)
- **Tool:** ESLint (`no-restricted-imports` boundary config)
- **Traces:**
  - enforces: [design.md#component-diagram]
- **Level:** policy

### TST-014 — No ambient nondeterminism in logic paths

- **Enforces:** `src/**` logic references no `Date.now()`, `Math.random()`, `new Date()`, `performance.now()` — time/randomness must arrive via parameters
- **Source:** REQ-103 + RVW-013 + design (determinism contract)
- **Tool:** ESLint (`no-restricted-syntax` selectors)
- **Traces:**
  - enforces: [REQ-103]
- **Level:** policy

## Test Data

| Dataset | Purpose | Location |
|---------|---------|----------|
| Four scenario fixtures (poisoned-inbox, supply-chain, refund, marketplace) | The canonical datasets under test — pinned shapes (3/3/2 on poisoned-inbox; 3 decisions everywhere) | `src/scenarios/fixtures/*.ts` (in-repo, typed) |
| Deliberately-invalid fixture (inline) | Negative type test (TST-004) — proves the compile-time contract fires | inline in the spec file |
| No generators this sprint | Static data only; the seeded generator (`seed + scenario + config → timeline`) arrives with the simulator sprint | — |

## Coverage Map

| Requirement | Unit Tests | Integration | Policy | Risk Level |
|-------------|------------|-------------|--------|------------|
| REQ-001 | TST-001 | TST-009, TST-010, TST-011 | — | high |
| REQ-002 | TST-002, TST-003, TST-004, TST-005 | — | — | high |
| REQ-101 | — | — | TST-012 | high |
| REQ-102 | — | TST-011 | — | medium |
| REQ-103 | — | — | TST-014 | high |
| DES-003 / DES-004 / design invariants | TST-006, TST-007, TST-008 | — | TST-013 | medium |

## Notes

- **Environment:** Vitest (node env, DES-001) is wired by TASK-010 (scaffold); the first canonical run happens at PRODUCE. `npm test` is the CI-equivalent gate (no hosted CI yet).
- **ATDD posture:** `testing.strategy: auto` → TASK-001 (code, REQ criteria) starts with its acceptance tests (TST-002…005 expected-fail first); TASK-010's toolchain wiring is test-after (its criteria are smoke/CI checks — TST-009/010/011).
- **Deferred:** visual testing (Playwright, ~200MB) — proposed at the UI sprint, not now (no UI surface; `testing.visual.enabled: false` stands).
- **Carry-over:** `## Test Strategy` + `## Test Data` carry to sprint 2; TST definitions stay in sprint 1.
