---
gse:
  type: produce-report
  sprint: 4
  branch: gse/sprint-04/feat/simulator-full
  status: done
  created: "2026-12-11"
  updated: "2026-12-11"
  traces:
    derives_from: [TASK-002]
    implements: [REQ-003]
    tested_by: [TCP-009]
    decided_by: []
---

# Produce Report — TASK-002 (deterministic simulator — full scope)

## Summary

Branch `gse/sprint-04/feat/simulator-full` (forked @ `56cc0db`; commits `e8ca03d` tests → `6537d16` evidence; merged to integration). **No implementation commit — correctly vacated:** the sprint-2 engine (`runScenario`) already satisfied REQ-003 AC1–AC5 generically (typed map → ascending `order` sort; no ambient nondeterminism — statically enforced; input identity carried). The honesty check held; the task resolved to its stated gap: **per-fixture pins + the determinism matrix**.

| Check | Result |
|---|---|
| Suite | ✅ **19 files / 150 tests** (114 baseline + 36 new, 0 failed) |
| Coverage (gate 60 %) | ✅ `src/simulator/run.ts` 100 % stmts; project 95.4 % stmts / 85.1 % branches |
| Firing probes (LRN-006 — non-vacuity) | ✅ 3 mutants on `run.ts` → 3 RED (descending sort 6 failed/37 · dropped tool call 39/4 · hard-coded seed 12/31) → GREEN 43/43 after each revert |
| Lint · tsc/build | ✅ exit 0 |

New tests: **TST-053** ×12 (each of the four fixtures: full authored set exactly once, authored-order payload-for-payload, counts pinned 3/3/2) · **TST-054** ×24 (4 fixtures × seeds {7, 42} × configs {default, allowlist-on, email-unplugged·supervised} — `toStrictEqual` + input fidelity). ATDD: expected-fail check **passed-first** (43/43) — Step 3.1 applied honestly: not-too-weak (probes above) + behaviour already delivered → kept as regression, resolved test-after (test commit frozen).

Campaign: `docs/sprints/sprint-04/test-reports/campaign-2026-12-11-TASK-002.md` · Evidence: `tests/evidence/sprint-04/task-002-*` (8 files).

## Manual testing

1. `npm test` → 150/150.
2. `git -C .worktrees/sprint-04-feat-simulator-full diff 56cc0db..HEAD -- src/simulator/run.ts` → empty (engine unchanged — the reconciliation, verifiable).

## Scope Reconciliation

All deltas aligned (`M run.acceptance.spec.ts` + docs/evidence) — no non-aligned entries. Note: the run-level `activity_start_sha` was empty at this task's start (single-field limitation under parallel production) — reconciliation done manually per branch, as disclosed here.

## Inform-tier Decisions

1. TST-053/054 appended to the existing REQ-003 acceptance file (one acceptance home per REQ) rather than a new spec file.
2. Config variants use `withControl(DEFAULT_CONFIG, …)` for real flips + one spread for `autonomy` (no helper covers autonomy).
3. Evidence batch includes the authoritative `coverage-final.json` copy (sprint-3 precedent — verifiability).
4. **Lane note (disclosed):** the runner observed the branch's `test-strategy.md` at its seeded state — the sprint-4 TST declarations live on main's reviewed copy (the integration lane forked earlier); DELIVER's record-lineage reconciliation covers it (custom check #2 / DEC-016 lineage).
