---
gse:
  type: produce-report
  sprint: 4
  branch: gse/sprint-04/chore/vitest-exclude
  status: done
  created: "2026-12-11"
  updated: "2026-12-11"
  traces:
    derives_from: [TASK-019]
    implements: [REQ-001]
    tested_by: [TCP-006]
    decided_by: []
---

# Produce Report — TASK-019 (test-run isolation)

## Summary

Branch `gse/sprint-04/chore/vitest-exclude` (forked from `gse/sprint-04/integration` @ `05dd779`; code `d074882`, evidence commit follows on the branch). Config-only change in `vite.config.ts`: `exclude: [...configDefaults.exclude, '**/.worktrees/**']` — preserves Vitest's built-in excludes and adds the worktree pattern. No ATDD (config task — test-after); no behavioral code.

| Check | Result |
|---|---|
| In-worktree suite (TST-001…042 carried) | ✅ 19 files / 114 tests |
| Pollution reproduced (main root, worktrees present) | ✅ 57 / 342 — defect confirmed |
| Exclusion pattern against the live tree | ✅ 19 / 114 |
| Lint · tsc · build | ✅ exit 0 |

Campaign: `docs/sprints/sprint-04/test-reports/campaign-2026-12-11-TASK-019.md` · Evidence: `tests/evidence/sprint-04/` (5 transcripts).

## Manual testing

1. With sprint worktrees present, run `npm test` from the repo root → expect **19 files / 114 tests** (was 57/342 on branches without the fix).
2. `git -C .worktrees/sprint-04-chore-vitest-exclude log --oneline -1` → `d074882`.

## Scope Reconciliation

Single delta: `M vite.config.ts`, traced `REQ-001` (carried scope — the fix protects AC1's fidelity: `npm test` runs **the project's** suite). Aligned — no Gate required.

## Inform-tier Decisions

1. Exclusion placed in the existing `test` block of `vite.config.ts` (no new config file).
2. Pattern spread over `configDefaults.exclude` (preserves built-in defaults rather than replacing them); the pattern is exactly `**/.worktrees/**` per the acceptance criterion.
3. **Orchestrator disclosure:** TASK-019 (ad-hoc origin) traced no REQ; `traces.implements: [REQ-001]` was back-filled at produce start — the honest anchor for a test-infrastructure correctness fix (REQ-001 AC1). Disclosed for REVIEW.
