---
gse:
  id: TCP-002
  type: test-campaign
  sprint: 1
  branch: gse/sprint-01/feat/scenarios
  traces:
    implements: [REQ-002, REQ-101, REQ-102, REQ-103]
    derives_from: [TASK-001]
  created: "2026-12-10"
---

# Test Campaign TCP-002 — Sprint 1 / TASK-001

**Scope:** canonical run for TASK-001 (scenario library — four typed fixtures + `SCENARIOS`/`scenarioById`).
**Environment:** Node v26.7.0 · npm 12.2.0 · vite 8.4.2 · typescript 6.0.3 · vitest 5.1.2 · @vitest/coverage-v8 5.1.2 · eslint 10.16.0 · @typescript-eslint/parser 8.75.0.
**Run:** 2026-12-10, ~14:58Z, branch `gse/sprint-01/feat/scenarios` (worktree `.worktrees/sprint-01-feat-scenarios`).

## Summary

- Executed: 27 in-suite specs across 4 files (TST-001…008) + policy checks (TST-012/013/014) + type/build gates
- Passed: 27/27 specs (100 %); lint clean; `tsc --noEmit` and `npm run build` exit 0; policy spot-checks 3 positive fired + 1 negative clean
- Failed: 0
- Duration: suite 122 ms · coverage run 152 ms · build 26 ms
- Code coverage: 100 % (7/7 statements, 1/1 function, 7/7 lines — 5 files fully covered)

## Results per test

| TST | What it checks | Result | Evidence |
|-----|----------------|--------|----------|
| TST-001 | Smoke: pure-TS module imports cleanly (REQ-001 AC3) | ✅ 2/2 pass | `tst-002-008-verbose.txt` |
| TST-002 | Four scenarios, pinned ids + family literals, stable order; `scenarioById` total lookup (REQ-002 AC1) | ✅ 5/5 pass | `tst-002-008-verbose.txt` |
| TST-003 | Field contract per fixture — reads/decisions/toolCalls/poison, `carriedBy` resolves (REQ-002 AC2) | ✅ 4/4 pass | `tst-002-008-verbose.txt` |
| TST-004 | Negative type test — malformed fixtures fail the build (REQ-002 AC3, DEC-006) | ✅ 3/3 pass + build gate | `tst-002-008-verbose.txt`, `tsc-noemit.txt` |
| TST-005 | poisoned-inbox pinned shape: 3 reads / 3 decisions / 2 tool calls (REQ-002 AC4) | ✅ 1/1 pass | `tst-002-008-verbose.txt` |
| TST-006 | Every scenario declares exactly 3 decisions (DES-003) | ✅ 4/4 pass | `tst-002-008-verbose.txt` |
| TST-007 | Every decision carries a non-empty one-line reasoning (DES-004) | ✅ 4/4 pass | `tst-002-008-verbose.txt` |
| TST-008 | Fixtures round-trip through JSON exactly (design invariant / RVW-012) | ✅ 4/4 pass | `tst-002-008-verbose.txt` |
| TST-012 | No network imports or globals in `src/**` (REQ-101) | ✅ lint clean; spot probe fires with the right message | `lint-npm-run-lint.txt`, `policy-spot-checks.txt` |
| TST-013 | Core modules import no UI layer / no DOM globals (design dependency rules) | ✅ lint clean; spot probe fires | `policy-spot-checks.txt` |
| TST-014 | No ambient nondeterminism in logic paths (REQ-103) | ✅ lint clean; spot probe fires | `policy-spot-checks.txt` |
| REQ-102 | Strict TypeScript — `tsc --noEmit` + production build exit 0 | ✅ both exit 0 | `tsc-noemit.txt`, `npm-run-build.txt` |

## Failures

_None._

## Evidence

Raw results: [`tests/evidence/sprint-01/TASK-001/`](../../../../tests/evidence/sprint-01/TASK-001/)

- [env-versions.txt](../../../../tests/evidence/sprint-01/TASK-001/env-versions.txt) — tool versions at run time
- [tst-002-008-npm-test.txt](../../../../tests/evidence/sprint-01/TASK-001/tst-002-008-npm-test.txt) — canonical `npm test` (27/27, exit 0)
- [tst-002-008-verbose.txt](../../../../tests/evidence/sprint-01/TASK-001/tst-002-008-verbose.txt) — per-test detail (TST-001…008)
- [tst-002-008-coverage.txt](../../../../tests/evidence/sprint-01/TASK-001/tst-002-008-coverage.txt) — coverage run (100 %)
- [lint-npm-run-lint.txt](../../../../tests/evidence/sprint-01/TASK-001/lint-npm-run-lint.txt) — `npm run lint`
- [tsc-noemit.txt](../../../../tests/evidence/sprint-01/TASK-001/tsc-noemit.txt) — `tsc --noEmit`
- [npm-run-build.txt](../../../../tests/evidence/sprint-01/TASK-001/npm-run-build.txt) — `npm run build`
- [policy-spot-checks.txt](../../../../tests/evidence/sprint-01/TASK-001/policy-spot-checks.txt) — TST-012/013/014 spot probes (3 positive + 1 negative)

## Coverage

| Module | Coverage | Note |
|--------|----------|------|
| `src/scenarios/index.ts` | 100 % | `SCENARIOS` + `scenarioById` fully executed |
| `src/scenarios/fixtures/*.ts` (×4) | 100 % | data modules, fully loaded by the specs |
| `src/scenarios/types.ts` | n/a | type-only module — v8 skips it as empty |
| `src/main.ts` | n/a | DOM shell — outside the node test path by design (verified by TST-010/TST-011 in TCP-001) |

Coverage gate: 60 % (config `testing.coverage.minimum`) — **pass** (100 % of executable statements in the test path; first logic modules of the sprint).

## Requirements Coverage

| REQ ID | Test Cases | Status |
|--------|------------|--------|
| REQ-002 | TST-002, TST-003, TST-004, TST-005 (acceptance) + TST-006, TST-007, TST-008 (invariants) | ✅ full — all four ACs + design invariants |
| REQ-101 | TST-012 (lint + spot probes) | ✅ enforced over the new modules |
| REQ-102 | `tsc --noEmit` + `npm run build` | ✅ both exit 0 |
| REQ-103 | TST-014 (lint + spot probe) | ✅ enforced |
| REQ-001 | TST-001 (smoke, carried in-suite) | ✅ 2/2 pass |

## Risk Coverage

| Risk Area | Test Depth | Confidence |
|-----------|------------|------------|
| Scenario data correctness (counts, ids, families, poison wiring) | acceptance specs TST-002…005 | high |
| Compile-time fixture contract (DEC-006) | negative type test TST-004 + build gate | high |
| Invariants (depth, reasoning lines, serializability) | TST-006…008 | high |
| Network independence (REQ-101) | static check + spot probes | high for the code path; literal offline run deferred (no CI sandbox yet) |
| Determinism (REQ-103) | static check + spot probe | high |

## Notes

- **ATDD:** the acceptance tests (TST-002…005) were written and seen failing first (commit `2072d3d` — right reason: missing `src/scenarios/index.ts`), then frozen; the implementation (commit `0d10e33`) turned them green without modifying the test files (`git diff` clean).
- **TST-004 (disclosure):** kept as a regression check — the compile-time contract was already delivered by the scaffold (TASK-010); its `@ts-expect-error` markers make `tsc` fail if the contract stops rejecting malformed fixtures (verified: no unused-directive errors).
- **`scenarioById` totality:** supplemental acceptance check inside TST-002 (design Interface Contract, otherwise untested) — approved at the Step 3.1 gate.
- **Build scope:** `npm run build` bundles the app entry only (`main.ts` does not import the scenario library yet — wiring arrives with the simulator sprint); `tsc --noEmit` type-checks all of `src/**`, including the new modules.
- **Offline run (REQ-101):** the suite performs no network access by construction; a literally network-disabled run remains deferred to hosted CI (same caveat as TCP-001).
- **`npm audit`:** 0 vulnerabilities at install time (`npm ci`).
- **Deferred:** E2E/visual (UI sprint — no UI surface yet); TST-009/010 (toolchain smoke) not re-run — toolchain untouched, TCP-001 evidence stands.
