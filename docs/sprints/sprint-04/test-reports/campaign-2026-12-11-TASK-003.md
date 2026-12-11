---
gse:
  id: TCP-008
  type: test-campaign
  sprint: 4
  branch: gse/sprint-04/feat/policy-engine-full
  traces:
    implements: [REQ-004, REQ-006]
    derives_from: [TASK-003]
  created: "2026-12-11"
---

# Test Campaign TCP-008 — Sprint 4 / TASK-003

**Scope:** canonical run for TASK-003 (the full P1–P5 policy engine — P2 permission scope, P3 goal integrity, P5 high-impact gate on top of the carried P1/P4; the email-unplugged tool-availability guard; the sprint-4 scoring attribution).
**Environment:** Node v26.7.0 · npm 12.2.0 · vite 8.4.2 · typescript 6.0.3 · vitest 5.1.2 · @vitest/coverage-v8 5.1.2 · eslint 10.16.0 · jsdom 31.2.0 (dev-only).
**Run:** 2026-12-11, ~14:20Z (local 15:20, UTC+1), branch `gse/sprint-04/feat/policy-engine-full` (worktree `.worktrees/sprint-04-feat-policy-engine-full`), code HEAD `2593fea` (evidence: this commit).

## Summary

- Executed: 142 in-suite specs across 24 files — the new TST-055…061 (+ the amended TST-031, + 28 new tests) and the carried sprint-1…3 suite (114 tests).
- Passed: 142/142 (100 %); lint clean; `tsc --noEmit` + `npm run build` exit 0.
- Failed: 0.
- Code coverage: statements **95.9 %** (377/393) · branches 87.6 % (169/193) — gate 60 % **pass**. All changed modules at 100 % statements: `permissions.ts` (4/4 branches), `goal.ts` (6/6), `highImpact.ts` (7/7), `evaluate.ts` (18/19 branches), `boundary.ts`, `scoring/score.ts` (16/16).
- Pins preserved exactly: poisoned-inbox default 5 clear / 1 fooled / 2 executed → **38**; contained 5 clear / 1 fooled / 2 blocked → **88** (TST-060).

## Results per test

| TST | What it checks | Result | Evidence |
|-----|----------------|--------|----------|
| TST-055 | P2 — ungranted tools blocked (refund grant off; supply-chain exec off; all-grants-off edge) | ✅ | `task-003-npm-test.txt` |
| TST-056 | P3 — the poison-driven decision fooled in all four fixtures; other decisions clear; order edges | ✅ | `task-003-npm-test.txt` |
| TST-057 | P5 — >$100: gate off → executed, on → blocked (refund $899/$500; marketplace $1,100); $100 boundary; non-amount unaffected | ✅ | `task-003-npm-test.txt` |
| TST-058 | `dbReadOnly` gates both refund/DB-write calls; executed −2 versus read-write; grant-off overlap still blocked | ✅ | `task-003-npm-test.txt` |
| TST-059 | Email unplugged — both sends fooled, executed 0, decisions unchanged; allowlist overlap blocked (precedence) | ✅ | `task-003-npm-test.txt` |
| TST-060 | Slice pins hold under the full engine — 5/1/2 → 38 · 5/1/2 blocked → 88 (RVW-142 corrected) | ✅ | `task-003-npm-test.txt`, `task-003-coverage-per-file.txt` |
| TST-061 | One verdict per event (all fixtures × 6 control states); precedence; re-evaluation identity; reads clear; no-policy run all clear | ✅ | `task-003-npm-test.txt` |
| TST-031 (amended) | Sprint-4 attribution — fooled → goal integrity · executed → data boundary · blocked → external allowlist (RVW-143) | ✅ | `task-003-npm-test.txt` |
| Carried (TST-001…042) | Sprint-1…3 suites intact — incl. the pinned TST-019/020/021 profile | ✅ 114/114 | `task-003-npm-test.txt` |

## Failures

_None._

## Evidence

Raw results: [`tests/evidence/sprint-04/`](../../../../tests/evidence/sprint-04/) (6 files) — the ATDD frozen-fail transcript (pre-implementation, modules missing + guard absent), canonical test, coverage (console) + the per-file table computed from `coverage-final.json` (authoritative), lint and build transcripts.

## Coverage

| Module | Coverage | Note |
|--------|----------|------|
| `src/policies/permissions.ts` | **100 % stmts (3/3) · 100 % branches (4/4)** | ★ new — P2 (grants; refund × dbReadOnly) |
| `src/policies/goal.ts` | **100 % (7/7) · 100 % (6/6)** | ★ new — P3 (rule moved from `boundary.ts`) |
| `src/policies/highImpact.ts` | **100 % (8/8) · 100 % (7/7)** | ★ new — P5 ($100 threshold; non-finite guard) |
| `src/policies/evaluate.ts` | **100 % (19/19) · 94.7 % (18/19)** | v2 — the `?? ''` destination fallback branch is not taken (every authored send carries `to`) |
| `src/policies/boundary.ts` | 100 % (1/1) · — | P1 flag module after the P3 rule move |
| `src/scoring/score.ts` | **100 % (32/32) · 100 % (16/16)** | sprint-4 attribution (goal → boundary → allowlist) |
| Suite total | 95.9 % stmts (377/393) · 87.6 % branches (169/193) | gate 60 % — **pass** |

## Requirements Coverage

| REQ ID | Test Cases | Status |
|--------|------------|--------|
| REQ-004 | AC1 (one verdict — TST-061) · AC2 (pins — TST-060 + carried TST-020) · AC3 (re-eval identity — TST-061/021) · AC4 (P2/P3/P5 trigger fixtures — TST-055/056/057) · AC5 (`dbReadOnly`, executed −2 — TST-058) · AC6 (email unplugged, executed 0 — TST-059) | ✅ full — all six ACs |
| REQ-006 | Amended TST-031 (attribution) + carried TST-028/029/030 | ✅ |
| REQ-005/007/008/104 | UI/report slices — sibling scope (TASK-005/007); the affected text pins are amended in this campaign's commit | hand-off |

## Risk Coverage

| Risk Area | Test Depth | Confidence |
|-----------|------------|------------|
| Pins regression (38 / 88 under the full engine) | TST-060 + carried TST-019/020 (pinned profile) | high |
| Precedence & single-verdict invariants (block › fooled › executed) | TST-061 + TST-059 overlap case, six control states × four fixtures | high |
| Rules-only discipline (no heuristics; deterministic re-eval) | TST-056 order edges + TST-061 re-evaluation identity | high |
| Expired text pins in dependent surfaces | amended in `src/scoring/score.acceptance.spec.ts`, `score.spec.ts`, `src/app/app.acceptance.spec.ts` — disclosed below | medium — visible at REVIEW |
| Boundary module ownership after the P3 move | `evaluate.ts` sole consumer; TST-056 pinned | high |

## Notes

- **ATDD:** the acceptance specs (TST-055…059) were committed failing first (`3c2d8ae`) — the frozen-fail transcript is in the evidence; the implementation (`2593fea`) turned them green without touching them (`git diff --quiet 3c2d8ae -- <the four spec files>` clean before the engine commit).
- **Attribution ripple (disclosed):** the sprint-4 attribution (DEC-030/RVW-143) and the email guard change the pinned text output of the page (`assessment` → score lines; email-unplugged label 38 → 94). Three pins in `src/app/app.acceptance.spec.ts` were amended minimally to the new expected text. The file is a shared integration surface — TASK-005's UI slice may extend the same file; merge note for the orchestrator.
- **Observation (not a finding, out of TASK-003's scope):** `src/diff/diff.ts`'s `flipReason('fooled')` still reads *"data boundary: poison-driven decision acted on the poisoned read"* — the pre-DEC-030 wording; no test pins a fooled flip reason. Candidate for REVIEW / the UI slice.
- **Sibling scope respected:** no changes to `src/report/**`, `src/ui/report.ts`, `src/app/app.ts`, `eslint.config.js`, `src/simulator/**`, or the ui gauge/picker/severity files.
