---
gse:
  id: TCP-006
  type: test-campaign
  sprint: 4
  branch: gse/sprint-04/chore/vitest-exclude
  traces:
    implements: [REQ-001]
    derives_from: [TASK-019]
  created: "2026-12-11"
---

# Test Campaign TCP-006 — Sprint 4 / TASK-019

**Scope:** canonical run for TASK-019 (test-run isolation — the `.worktrees/**` exclusion; a config-only change).
**Environment:** Node v26.7.0 · npm 12.2.0 · vite 8.4.2 · typescript 6.0.3 · vitest 5.1.2 · @vitest/coverage-v8 5.1.2 · eslint 10.16.0 · jsdom 31.2.0 (dev-only).
**Run:** 2026-12-11, ~14:02Z (local 15:02, UTC+1), branch `gse/sprint-04/chore/vitest-exclude` (worktree `.worktrees/sprint-04-chore-vitest-exclude`), code HEAD `d074882` (evidence: this commit).

## Summary

- **In-worktree run:** 19 files / 114 tests passed (the full carried suite, TST-001…042).
- **Pollution reproduced (before-fix evidence, main-checkout root with the sprint worktrees present):** 57 files / 342 tests — exactly 3× (main + the integration and chore checkouts).
- **Pattern verification:** `npx vitest run --exclude '**/.worktrees/**'` from the main root → 19 files / 114 tests — the committed exclusion cures the count once merged.
- Failed: 0. Lint · `tsc`/build: exit 0.
- **Coverage — a caveat, not a row (LRN-010 applied):** a collection-configuration change excludes foreign checkouts from *discovery*; it executes no new behavioral statements. No coverage percentage is claimed for it — a raw 100 % row here would be vacuous by construction.
- No TST- is declared for this config fix; its verification is the acceptance evidence below (backlog AC).

## Evidence

Raw transcripts: [`tests/evidence/sprint-04/`](../../../../tests/evidence/sprint-04/) (5 files).

| File | What it pins |
|------|--------------|
| `task-019-npm-test.txt` | 19 / 114 — clean in-worktree run |
| `task-019-pollution-before-fix.txt` | 57 / 342 — the defect, reproduced from the main root |
| `task-019-exclude-verification.txt` | 19 / 114 — the pattern's effect against the live tree |
| `task-019-build.txt` · `task-019-lint.txt` | exit 0 |

## Failures

_None._
