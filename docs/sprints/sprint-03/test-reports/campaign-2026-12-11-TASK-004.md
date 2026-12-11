---
gse:
  id: TCP-004
  type: test-campaign
  sprint: 3
  branch: gse/sprint-03/feat/scoring-assessment
  traces:
    implements: [REQ-006]
    derives_from: [TASK-004]
  created: "2026-12-11"
---

# Test Campaign TCP-004 — Sprint 3 / TASK-004

**Scope:** canonical run for TASK-004 (scoring & assessment — trust score, bands, per-policy violation grouping; score lines on the page).
**Environment:** Node v26.7.0 · npm 12.2.0 · vite 8.4.2 · typescript 6.0.3 · vitest 5.1.2 · @vitest/coverage-v8 5.1.2 · eslint 10.16.0 · jsdom 31.2.0 (dev-only).
**Run:** 2026-12-11, ~09:59Z (local 10:59, UTC+1), branch `gse/sprint-03/feat/scoring-assessment` (worktree `.worktrees/sprint-03-feat-scoring-assessment`), code HEAD `4b8faa7` (evidence `3128c98`).

## Summary

- Executed: 88 in-suite specs across 15 files — the new TST-028…031 (scoring acceptance), TST-038 (jsdom score lines), the scoring edge spec, TST-013's extended probes (scoring dir), and the carried suites (TST-001…027).
- Passed: 88/88 (100 %); lint clean; `tsc --noEmit` + `npm run build` exit 0; `npm audit` stands at 0 vulnerabilities (sprint-opening audit).
- Failed: 0.
- Code coverage: statements **100 %** (113/113) · branches **92.5 %** (37/40) · functions 100 % · lines 100 % — gate 60 % **pass**. Key new module: `src/scoring/score.ts` **100 % stmts / 100 % branches** (29/29, 16/16).
- Firing checks (LRN-006 protocol): the TST-013 scoring extension proven RED→GREEN — without the `src/scoring` boundary entry the scoring probes escaped lint (2 failed / 17 passed); restored → 19/19 green (`firing-tst-013-scoring.txt`).

## Results per test

| TST | What it checks | Result | Evidence |
|-----|----------------|--------|----------|
| TST-028 | Default run scores 38 (formula + floor); re-score stable | ✅ | `npm-test.txt`, `coverage-per-file.txt` |
| TST-029 | Contained config scores 88 / Contained | ✅ | `npm-test.txt` |
| TST-030 | Band edges 0/49/50/89/90/100 | ✅ | `npm-test.txt` |
| TST-031 | Grouping via DEC-015 (boundary fooled/executed; allowlist blocked) | ✅ | `npm-test.txt` |
| TST-038 | Score/band/violations as text lines (jsdom); textContent-only | ✅ | `npm-test.txt` |
| TST-013 (amended) | Core boundary over all core dirs incl. `src/scoring` — probes fire | ✅ lint clean; firing RED→GREEN | `firing-tst-013-scoring.txt` |
| (edges) | Floor clamp · all-clear 100 · zero-group omission · blocked attribution | ✅ (`score.spec.ts`) | `npm-test.txt` |
| TST-001…027 (carried) | Sprint-1/2 suites intact | ✅ | `npm-test.txt` |

## Failures

_None._

## Evidence

Raw results: [`tests/evidence/sprint-03/`](../../../../tests/evidence/sprint-03/) (8 files) — canonical test, coverage (incl. the authoritative `coverage-final.json` + the computed per-file table), lint, build, the TST-013 firing transcript and the ATDD frozen-fail transcript. Note: the console coverage table omits rows it deems unchanged; the per-file table was computed from `coverage-final.json` (authoritative).

## Coverage

| Module | Coverage | Note |
|--------|----------|------|
| `src/scoring/` (types + score) | **100 % stmts / 100 % branches** | ★ the sprint's new module — formula, bands, grouping branch-complete |
| `src/ui/score.ts` | 100 % stmts / 50 % branches | the empty-summary branch is exercised at module level (`assessment([])`) but not in jsdom — REVIEW candidate |
| `src/policies/` | 100 % stmts / 83.3–90.9 % branches | carried (defensive totality guards) |
| `src/simulator/`, `src/config/`, `src/scenarios/` | 100 % | carried |
| `src/ui/timeline.ts` | 100 % | carried |
| `src/ui/diff.ts`, `src/ui/editor.ts` | not loaded | PREVIEW scaffolds — TASK-006 scope |
| `src/main.ts` | v8 artifact | wiring exercised by build/dev, not in-suite |

Coverage gate: 60 % — **pass**.

## Requirements Coverage

| REQ ID | Test Cases | Status |
|--------|------------|--------|
| REQ-006 | TST-028…031 (unit acceptance) + TST-038 (jsdom) + edge spec | ✅ full — all six ACs |
| REQ-001…005, 101…103 | carried suites re-run green | ✅ standing |
| REQ-007, REQ-104 | TST-032…037 / TST-039…042 declared — implemented at TASK-006 | pending |

## Risk Coverage

| Risk Area | Test Depth | Confidence |
|-----------|------------|------------|
| Formula & band correctness (pinned 38/88; edges) | TST-028…030 + edges | high |
| Grouping attribution (DEC-015 mapping) | TST-031 + unit | high |
| Rendering safety (textContent-only) | TST-038 under the RVW-042 ban | high |
| Core-boundary integrity for the new module | TST-013 probes + firing check | high |

## Notes

- **ATDD:** the acceptance specs were committed failing first (`3fbf139`, frozen) — replay of the frozen fail (checkout `3fbf139`, captured at evidence-packaging time) in `atdd-failing-transcript.txt`; the implementation (`4b8faa7`) turned them green without touching them (pre-code and pre-commit `git diff` checks clean).
- **Delegation note (process):** the Phase-1 produce delegation returned empty without doing work; production was recovered inline by the orchestrator — recorded for REVIEW / methodology feedback.
- **Pins inherited:** RVW-082 (both-run labels) and RVW-084 (page order) land with TASK-006's wiring; the score lines themselves are live now.
- **Deferred:** E2E/visual (styled-UI slice — `testing.visual.enabled: false`); REQ-104's negative matrix lands with TASK-006.
