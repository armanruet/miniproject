---
gse:
  id: TCP-009
  type: test-campaign
  sprint: 4
  branch: gse/sprint-04/feat/simulator-full
  traces:
    implements: [REQ-003]
    derives_from: [TASK-002]
  created: "2026-12-11"
---

# Test Campaign TCP-009 — Sprint 4 / TASK-002

**Scope:** canonical run for TASK-002 (deterministic simulator — full scope: all four scenarios first-class under REQ-003 AC5, determinism generalized across fixtures · seeds · configs; test-only delivery — honest reconciliation, no code gap found).
**Environment:** Node v26.7.0 · npm 12.2.0 · vite 8.4.2 · typescript 6.0.3 · vitest 5.1.2 · @vitest/coverage-v8 5.1.2 · eslint 10.16.0 · jsdom 31.2.0 (dev-only).
**Run:** 2026-12-11, ~14:20Z (local 15:20, UTC+1), branch `gse/sprint-04/feat/simulator-full` (worktree `.worktrees/sprint-04-feat-simulator-full`), code HEAD `e8ca03d` (the acceptance-test commit — no implementation commit exists: see Honest reconciliation).

## Summary

- Executed: 150 in-suite specs across 19 files — the REQ-003 file grew from 7 specs (TST-015…018) to 43 (TST-015…018 carried + TST-053 ×12 + TST-054 ×24), plus all carried suites.
- Passed: 150/150 (100 %); lint clean; `tsc --noEmit` + `npm run build` exit 0.
- Failed: 0.
- Code coverage (project, spec files excluded): statements **95.4 %** (353/370) · branches **85.1 %** (148/174) — gate 60 % **pass**. TASK-002 modules: `src/simulator/run.ts` **100 %** stmts (7/7; branchless by design — no runtime error path, DEC-006) · `src/simulator/types.ts` types-only (0/0).
- Firing checks (LRN-006): three targeted mutants on `src/simulator/run.ts` each went RED on the new pins, then GREEN after revert — descending sort (6 failed / 37), dropped tool call (39 / 4), hard-coded seed (12 / 31) (`task-002-firing-probes.txt`). The new acceptance specs are non-vacuous pins, not tautologies.
- **ATDD verdict (Step 3.1):** the expected-fail check passed-first (43/43) — the generic engine delivered with TASK-015 already replays all four fixtures. Distinction rule applied: tests not too weak (probes above), behaviour already exists → **kept as regression tests; both TST pieces resolved test-after**. No code gap surfaced → no implementation commit (the delegation's step-4 feat commit correctly vacated; `git diff` on `src/simulator/run.ts` is empty).

## Results per test

| TST | What it checks | Result | Evidence |
|-----|----------------|--------|----------|
| TST-053 | Each of the four fixtures replays its full authored set exactly once, in authored order — counts pinned 3 reads / 3 decisions / 2 tool calls per fixture (AC5) | ✅ new | `task-002-acceptance-first-run.txt`, `task-002-npm-test.txt` |
| TST-054 | Re-runs identical event-for-event across the matrix 4 fixtures × seeds {7, 42} × configs {default, allowlist on, email unplugged · supervised}; inputs identified (AC2 generalized + AC4 under variation) | ✅ new | `task-002-npm-test.txt` |
| TST-015…018 | Poisoned Inbox slice pins (AC1–AC4) — carried, untouched, still green | ✅ carried | `task-002-npm-test.txt` |
| TST-001…042 (carried) | Sprint-1/2/3 + TASK-019 suites intact | ✅ | `task-002-npm-test.txt` |

## Failures

_None._

## Evidence

Raw results: [`tests/evidence/sprint-04/`](../../../../tests/evidence/sprint-04/) (TASK-002 set, 8 files — the TASK-019 set remains alongside).

| File | What it pins |
|------|--------------|
| `task-002-acceptance-first-run.txt` | 43/43 on the REQ-003 file — the Step 3.1 expected-fail check (pass-first) |
| `task-002-firing-probes.txt` | 3 mutants → 3 RED (6 / 39 / 12 failures) → GREEN 43/43 after each revert |
| `task-002-npm-test.txt` | 19 files / 150 tests — canonical in-worktree run |
| `task-002-coverage.txt` · `task-002-coverage-per-file.txt` · `task-002-coverage-final.json` | the coverage run + the authoritative per-file table (computed from the committed JSON — the console reporter omits unchanged rows) |
| `task-002-lint.txt` · `task-002-build.txt` | exit 0 |

## Coverage

| Module | Coverage | Note |
|--------|----------|------|
| `src/simulator/run.ts` | 100 % stmts (7/7) | the engine under this task; branchless by design (DEC-006) |
| `src/simulator/types.ts` | types-only (0/0) | erased at compile time |
| project (spec files excluded) | 95.4 % stmts · 85.1 % branches | carried modules; lowest: `src/diff/diff.ts` 70.6 % stmts / 54.5 % branches (standing note — defensive reasons/text branches) |

Coverage gate: 60 % — **pass**.

## Requirements Coverage

| REQ ID | Test Cases | Status |
|--------|------------|--------|
| REQ-003 | AC1 TST-015 · AC2 TST-016 + **TST-054** (generalized) · AC3 TST-017 · AC4 TST-018 + **TST-054** (under variation) · AC5 **TST-053** | ✅ full — all five ACs |
| REQ-001, 002, 004–007, 101–104 | carried suites re-run green | ✅ standing |

## Risk Coverage

| Risk Area | Test Depth | Confidence |
|-----------|------------|------------|
| Authored-order direction (DEC-013) | TST-053 payload-for-payload + TST-015 order check + probe 1 RED | high |
| Per-fixture completeness (duplicate / omission) | TST-053 counts + set + payload; TST-054 non-vacuity guard; probe 2 RED | high |
| Input identity under variation (AC4) | TST-054 (`scenarioId` · `seed` · `config` per combo); probe 3 RED | high |
| Determinism across configs / seeds (AC2) | TST-054 matrix (24 combos × 2 runs, whole-result `toStrictEqual`) | high |

## Notes

- **Honest reconciliation (delivery shape):** REQ-003 AC5 was already satisfied by the generic engine delivered in sprint 2 (TASK-015) — `run.ts` replays any scenario by construction (typed fixtures → mapped events → ascending `order` sort); the investigation surfaced no scenario-specific handling gap and no metadata-fidelity gap. The sprint-4 contribution is therefore the registered acceptance coverage: per-fixture pins (counts included — the AC5 "pinned at TESTS" clause) and the generalized determinism / identity matrix (AC2/AC4). The delegation's step-4 `feat` commit was correctly vacated rather than filled with busywork.
- **TST allocation:** TST-053/054 were assigned by the PRODUCE delegation; the sprint-4 `test-strategy.md` carries only its seeded Test Strategy / Test Data sections — the sprint-4 TST-definition section (including these two) remains with the TESTS activity. This report and the spec header carry the definitions meanwhile.
- **Test-set commit:** `e8ca03d` — `gse(sprint-04/test): acceptance tests for REQ-003` (Sprint 4 · Task TASK-002 · Traces REQ-003); the carried TST-015…018 block (frozen sprint-2 ATDD) was left untouched — only appended to, file header extended.
- **Coverage provenance:** the per-file table was computed from the committed `task-002-coverage-final.json` (the console v8 text reporter may omit unchanged rows — sprint-3 precedent).
- **Deferred:** E2E/visual (styled-UI slice — unchanged posture).

## Inform-tier Decisions

- **Spec placement:** TST-053/054 were appended to the existing `src/simulator/run.acceptance.spec.ts` (the REQ-003 acceptance home) rather than a new file — one acceptance file per REQ, matching the repo convention.
- **Variant-config representatives:** the determinism matrix uses `withControl(DEFAULT_CONFIG, …)` for real control flips plus one hand-built spread for `autonomy: 'supervised'` (no helper covers autonomy).
- **TST definitions:** kept in the spec header/names (per Step 3.1: "ID in the test name or a comment") instead of editing the `seeded` sprint-4 test-strategy — that file stays with the TESTS activity.
- **Evidence batch:** 8 files incl. the authoritative `task-002-coverage-final.json` copy (sprint-3 precedent — the console table alone cannot verify coverage claims).
