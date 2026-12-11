---
gse:
  id: TCP-005
  type: test-campaign
  sprint: 3
  branch: gse/sprint-03/feat/config-diff
  traces:
    implements: [REQ-007, REQ-104]
    derives_from: [TASK-006]
  created: "2026-12-11"
---

# Test Campaign TCP-005 — Sprint 3 / TASK-006

**Scope:** canonical run for TASK-006 (config editor — demo subset, same-seed re-run, verdict diff, both-run labels; the first runtime boundary: localStorage inputs-only + hand-rolled validator).
**Environment:** Node v26.7.0 · npm 12.2.0 · vite 8.4.2 · typescript 6.0.3 · vitest 5.1.2 · @vitest/coverage-v8 5.1.2 · eslint 10.16.0 · jsdom 31.2.0 (dev-only).
**Run:** 2026-12-11, ~10:15Z (local 11:15, UTC+1), branch `gse/sprint-03/feat/config-diff` (worktree `.worktrees/sprint-03-feat-config-diff`), code `f726a84` (baseline amendments `61a5e4c`/`25ffd96`; evidence `aab890d`).

## Summary

- Executed: 105 in-suite specs across 19 files — the new TST-032…037 + TST-039…042 (17 specs), TST-013's extended probes (diff/persistence dirs), the TASK-004 set, and all carried suites.
- Passed: 105/105 (100 %); lint clean; `tsc --noEmit` + `npm run build` exit 0.
- Failed: 0.
- Code coverage (project non-spec incl. `eslint.config.js`; src-only 273/287 = 95.1 %): statements **95.4 %** (288/302) · branches **81.8 %** (121/148) — gate 60 % **pass**. New modules: `src/app/app.ts` 98.0 % · `src/diff/diff.ts` 70.6 % · `src/persistence/persist.ts` 94.1 % · `src/persistence/validate.ts` 84.4 % · `src/config/controls.ts`, `src/ui/diff.ts`, `src/ui/editor.ts`, `src/ui/score.ts`, `src/ui/timeline.ts` 100 % stmts. Remaining uncovered = defensive error-message arms (REVIEW candidates).
- Firing checks (LRN-006): the TST-013 diff/persistence extension proven RED→GREEN — without the two boundary entries the new probes escaped lint (2 failed / 17 passed); restored → 19/19 green (`firing-tst-013-diff-persistence.txt`).

## Results per test

| TST | What it checks | Result | Evidence |
|-----|----------------|--------|----------|
| TST-032 | Diff: exactly `{call-1, call-2}` executed→blocked with reason + event text; A-vs-A empty; deterministic | ✅ | `npm-test-task006.txt` |
| TST-033 | Validator: malformed/absent/version-mismatch rejected; whitelist-copy | ✅ | `npm-test-task006.txt` |
| TST-034 | Prototype keys in key AND value position; non-finite seed; nested `__proto__` (RVW-079/080) | ✅ | `npm-test-task006.txt` |
| TST-035 | Storage access throw / quota write → modeled values, never thrown | ✅ | `npm-test-task006.txt` |
| TST-036 | Save → load round-trips exactly; absent key → defaults path | ✅ | `npm-test-task006.txt` |
| TST-037 | Control updates are pure (DES-011) | ✅ | `npm-test-task006.txt` |
| TST-039 | Editor renders exactly the three demo-subset controls (DEC-020) | ✅ | `npm-test-task006.txt` |
| TST-040 | Allowlist on → same-seed re-run flips both sends; displayed executed 0 | ✅ | `npm-test-task006.txt` |
| TST-041 | Both runs labelled (`Default run — 38 · Compromised` / `Allowlist on — 88 · Contained`); diff rows with event text + reason (RVW-082/086) | ✅ | `npm-test-task006.txt` |
| TST-042 | Reload restores both runs; malformed state → defaults + the visible notice (RVW-088) | ✅ | `npm-test-task006.txt` |
| TST-013 (amended) | Core boundary over all core dirs incl. `src/diff`, `src/persistence` — probes fire | ✅ lint clean; firing RED→GREEN | `firing-tst-013-diff-persistence.txt` |
| TST-001…031 (carried) | Sprint-1/2 + TASK-004 suites intact | ✅ | `npm-test-task006.txt` |

## Failures

_None._

## Evidence

Raw results: [`tests/evidence/sprint-03/`](../../../../tests/evidence/sprint-03/) (TASK-006 set, 8 files — the TASK-004 set remains alongside).

## Coverage

| Module | Coverage | Note |
|--------|----------|------|
| `src/app/app.ts` | 98.0 % stmts / 81.8 % branches | wiring; the uncovered branch is the write-failure notice (RVW-088 variant — REVIEW candidate) |
| `src/diff/diff.ts` | 70.6 % stmts / 54.5 % branches | the flip-path is fully covered; uncovered arms are the `fooled`/`clear` reasons and read/decision visible-text arms (defensive) |
| `src/persistence/validate.ts` | 84.4 % stmts / 81.8 % branches | the full negative matrix covered; uncovered arms are later error messages (first-error short-circuit) |
| `src/persistence/persist.ts` | 94.1 % stmts / 83.3 % branches | failure paths covered via stubs |
| `src/ui/{editor,diff,score,timeline}.ts`, `src/config/controls.ts` | 100 % stmts | DOM text-only paths |
| existing core (`scenarios/`, `simulator/`, `policies/`, `scoring/`, `config/`) | 100 % stmts | carried + TASK-004 |

Coverage gate: 60 % — **pass**.

## Requirements Coverage

| REQ ID | Test Cases | Status |
|--------|------------|--------|
| REQ-007 | TST-032 (diff) + TST-037 (helpers) + TST-039…042 (editor, flip, labels, reload) | ✅ full — all six ACs |
| REQ-104 | TST-033…036 (validator + persistence negative matrix) + TST-042 (visible notice) | ✅ full |
| REQ-006 | TST-028…031 + TST-038 (TASK-004, re-run green) | ✅ standing |
| REQ-001…005, 101…103 | carried suites re-run green | ✅ standing |

## Risk Coverage

| Risk Area | Test Depth | Confidence |
|-----------|------------|------------|
| Boundary validation (proto keys key+value, nested depth, non-finite seed, whitelist) | TST-033/034 | high |
| Storage failures (access throw, quota, malformed, absent) | TST-035/036 + TST-042 | high |
| The demo flip (same seed, flip set exact, executed 0) | TST-040 + TST-032 | high |
| Display pins (both-run labels, diff text + reasons, timeline label) | TST-041 (+ RVW-083 label) | high |
| DOM-sink safety on the new surfaces | TST-027 scan + lint (editor/diff/app in scope) | high |

## Notes

- **ATDD:** the baseline was frozen failing (`c5be37f` + two gate-approved amendments — `61a5e4c` label vocabulary, `25ffd96` innerHTML-free fixture helper) at `25ffd96`; the implementation (`f726a84`) turned it green without touching the frozen expectations (pre-code and pre-commit `git diff` checks clean; replay frozen-fail transcript `atdd-fail-task006.txt` (checkout `25ffd96`, captured at evidence-packaging time)).
- **Gate amendments (2, both user-approved pre-implementation):** (1) TST-042's malformed-case assertion aligned to the RVW-082 label vocabulary; (2) the spec's `freshRoot()` helper rebuilt without `innerHTML` — the original tripped TST-027 (lint + source scan) — identical observable behaviour.
- **Carried spec update:** `default-config.spec.ts` pins `dbReadOnly: false` (DEC-025 contract change).
- **Deferred:** E2E/visual (styled-UI slice); the write-failure notice variant has a REVIEW-candidate uncovered branch.
