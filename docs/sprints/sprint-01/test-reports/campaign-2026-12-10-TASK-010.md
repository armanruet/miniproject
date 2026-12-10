---
gse:
  id: TCP-001
  type: test-campaign
  sprint: 1
  branch: gse/sprint-01/feat/scaffold
  traces:
    implements: [REQ-001, REQ-101, REQ-102, REQ-103]
    derives_from: [TASK-010]
  created: "2026-12-10"
---

# Test Campaign TCP-001 — Sprint 1 / TASK-010

**Scope:** canonical run for TASK-010 (project scaffold — Vite + TypeScript + Vitest wiring, app entry shell).
**Environment:** Node v26.7.0 · npm 12.2.0 · vite 8.4.2 · typescript 6.0.3 · vitest 5.1.2 · @vitest/coverage-v8 5.1.2 · eslint 10.16.0 · @typescript-eslint/parser 8.75.0.
**Run:** 2026-12-10, ~14:41Z, branch `gse/sprint-01/feat/scaffold` (worktree `.worktrees/sprint-01-feat-scaffold`).

## Summary

- Executed: 2 in-suite specs (unit) + 3 integration smoke checks (TST-009/010/011) + 3 policy checks (TST-012/013/014 — 10 probe assertions)
- Passed: 2/2 specs (100 %); TST-009/010/011 pass; policy probes 10/10 as expected
- Failed: 0
- Duration: suite 137 ms · dev server ready in 168 ms · production build 24 ms
- Code coverage: n/a this campaign — 0/0 executable statements in the test path (see Coverage)

## Results per test

| TST | What it checks | Result | Evidence |
|-----|----------------|--------|----------|
| TST-001 | Smoke: pure-TS module imports cleanly (REQ-001 AC3) | ✅ 2/2 pass | `tst-009-npm-test.txt` |
| TST-009 | `npm test` → Vitest executes, exit 0 (REQ-001 AC1) | ✅ exit 0 | `tst-009-npm-test.txt` |
| TST-010 | Dev server on fixed 5173; `GET /` → 200 with TRUSTLAB title + app root (REQ-001 AC2) | ✅ HTTP 200; both content assertions pass; clean stop | `tst-010-http-check.txt`, `tst-010-dev-server.log` |
| TST-011 | `tsc --noEmit` + `npm run build` exit 0 (REQ-001 AC4, REQ-102) | ✅ both exit 0; dist = index.html + 0.91 kB JS | `tst-011-tsc-noemit.txt`, `tst-011-npm-run-build.txt` |
| TST-012 | No network imports or globals in `src/**` (REQ-101 + RVW-013) | ✅ lint clean; probes 1–2 fire with the right message | `lint-npm-run-lint.txt`, `policy-probes.txt` |
| TST-013 | Core modules (`src/scenarios/**`) import no UI layer / reference no DOM globals (design dependency rules) | ✅ probes 5–8 fire; sibling-import negative stays clean | `policy-probes.txt` |
| TST-014 | No ambient nondeterminism in logic paths (REQ-103 + RVW-013) | ✅ all 4 forms fire; `new Date(0)` negative stays clean | `policy-probes.txt` |

## Failures

_None._

## Evidence

Raw results: [`tests/evidence/sprint-01/TASK-010/`](../../../../tests/evidence/sprint-01/TASK-010/)

- [env-versions.txt](../../../../tests/evidence/sprint-01/TASK-010/env-versions.txt) — tool versions at run time
- [tst-009-npm-test.txt](../../../../tests/evidence/sprint-01/TASK-010/tst-009-npm-test.txt) — `npm test` (2/2 pass, exit 0)
- [tst-009-coverage.txt](../../../../tests/evidence/sprint-01/TASK-010/tst-009-coverage.txt) — coverage run
- [tst-010-http-check.txt](../../../../tests/evidence/sprint-01/TASK-010/tst-010-http-check.txt) — `GET /` → 200 + assertions
- [tst-010-dev-server.log](../../../../tests/evidence/sprint-01/TASK-010/tst-010-dev-server.log) — dev server startup log (fixed port 5173)
- [tst-011-tsc-noemit.txt](../../../../tests/evidence/sprint-01/TASK-010/tst-011-tsc-noemit.txt) — `tsc --noEmit`
- [tst-011-npm-run-build.txt](../../../../tests/evidence/sprint-01/TASK-010/tst-011-npm-run-build.txt) — `npm run build` + dist listing
- [lint-npm-run-lint.txt](../../../../tests/evidence/sprint-01/TASK-010/lint-npm-run-lint.txt) — `npm run lint`
- [policy-probes.txt](../../../../tests/evidence/sprint-01/TASK-010/policy-probes.txt) — TST-012/013/014 probe battery (10/10)

## Coverage

| Module | Coverage | Note |
|--------|----------|------|
| `src/scenarios/types.ts` | n/a | type-only module — no executable statements (v8 skips it as empty) |
| `src/main.ts` | n/a | DOM shell — outside the node test path by design; verified by TST-010 (integration) |

The 60 % target (config `testing.coverage.minimum`) applies from the first logic modules (TASK-001); this slice has no executable statements in the test path yet.

## Requirements Coverage

| REQ ID | Test Cases | Status |
|--------|------------|--------|
| REQ-001 | TST-001, TST-009, TST-010, TST-011 | ✅ all pass |
| REQ-101 | TST-012 (lint + probes) | ✅ enforced |
| REQ-102 | TST-011 | ✅ exit 0 |
| REQ-103 | TST-014 (lint + probes) | ✅ enforced |
| REQ-002 | baseline only: types contract importable + pinned unions (smoke spec) | ✅ baseline — full coverage lands with TASK-001's campaign |

## Risk Coverage

| Risk Area | Test Depth | Confidence |
|-----------|------------|------------|
| Toolchain reproducibility | smoke + CI checks (TST-009/010/011) | high |
| Network independence (REQ-101) | static policy check + probe battery | high for the code path; literal offline run deferred (no CI sandbox yet) |
| Type safety (REQ-102) | build gate (tsc strict, 0 errors) | high |
| Determinism contract (REQ-103) | static policy check + probe battery | high |

## Notes

- **Offline run (REQ-101):** the suite performs no network access by construction (no network imports/globals in `src/**`, lint-enforced); a literally network-disabled run was not executable in this environment — recommend adding it when hosted CI lands (test-strategy "CI" note).
- **Policy probes:** stdin-based ESLint runs against the repo config (`--stdin --stdin-filename src/probe.ts`) — positive probes assert each rule fires with the expected message; negative probes assert precision (`new Date(0)` allowed; `src/scenarios/**` sibling imports allowed).
- **Coverage:** 0/0 — the sprint-1 slice ships no executable statements in the test path; the 60 % gate starts with TASK-001's logic modules.
- **`npm audit`:** 0 vulnerabilities at install time.
- **Deferred:** TST-002…TST-008 (TASK-001's scenario library), E2E/visual (UI sprint — no UI surface this sprint).
