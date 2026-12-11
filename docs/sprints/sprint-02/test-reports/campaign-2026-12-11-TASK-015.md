---
gse:
  id: TCP-003
  type: test-campaign
  sprint: 2
  branch: gse/sprint-02/feat/vertical-slice
  traces:
    implements: [REQ-003, REQ-004, REQ-005]
    derives_from: [TASK-015]
  created: "2026-12-11"
---

# Test Campaign TCP-003 — Sprint 2 / TASK-015

**Scope:** canonical run for TASK-015 (vertical slice — config → simulator → policies → plain-list timeline).
**Environment:** Node v26.7.0 · npm 12.2.0 · vite 8.4.2 · typescript 6.0.3 · vitest 5.1.2 · @vitest/coverage-v8 5.1.2 · eslint 10.16.0 · jsdom 31.2.0 (dev-only).
**Run:** 2026-12-11, ~08:35Z, branch `gse/sprint-02/feat/vertical-slice` (worktree `.worktrees/sprint-02-feat-vertical-slice`), HEAD `0778d49`.

## Summary

- Executed: 76 in-suite specs across 12 files — the slice's TST-015…026 (acceptance + unit + jsdom integration), TST-027 (policy: ESLint DOM-sink ban + source-scan guard), the carried sprint-1 suites (TST-001…014), and the toolchain/build gates
- Passed: 76/76 specs (100 %); lint clean; `tsc --noEmit` and `npm run build` exit 0; `npm audit` 0 vulnerabilities
- Failed: 0
- Code coverage: statements **100 %** (72/72) · branches **90.9 %** (20/22) · functions 100 % · lines 100 % (68/68)
- Firing checks (LRN-006 protocol): both new guards proven RED→GREEN with byte-identical restoration — TST-027 (ban removed → probes red; real sink → source-scan + lint red) and TST-026 (temporary `innerHTML` → payload became elements → assertion red)

## Results per test

| TST | What it checks | Result | Evidence |
|-----|----------------|--------|----------|
| TST-015…018 | Simulator — every event exactly once in authored order (sends at 5/7); determinism; reasoning lines; run identity | ✅ all pass | `npm-test.txt`, `coverage.txt` |
| TST-019…021 | Policies — exactly one verdict per event; pinned profile 5 clear · 1 fooled · 2 executed (`executedCount` = 2); identical re-evaluation | ✅ all pass | `npm-test.txt`, `coverage.txt` |
| TST-022…026 | Timeline UI (jsdom) — ordered list; verdict text per row; executed count; row content incl. reasoning; **injection payload renders as inert text** | ✅ all pass | `npm-test.txt`, firing transcripts |
| TST-027 | DOM-sink ban — ESLint restricted-syntax over UI/app paths + policy-guards source scan | ✅ lint clean; firing RED→GREEN | `firing-tst-027-*.txt` (×6) |
| TST-001…014 | Carried sprint-1 suites (scenario library, toolchain, policy guards) — intact | ✅ 35/35 pass | `npm-test.txt` |
| REQ-102 | Strict TypeScript — `tsc --noEmit` + production build exit 0 | ✅ both exit 0 | `npm-build.txt` |

## Failures

_None._

## Evidence

Raw results: [`tests/evidence/sprint-02/`](../../../../tests/evidence/sprint-02/) (13 files) — canonical test, coverage, lint, build, audit, and the six firing-check transcripts (each guard's RED and GREEN run).

## Coverage

| Module | Coverage | Note |
|--------|----------|------|
| `src/config/` (types + default-config) | 100 % stmts/lines | permissive DEFAULT_CONFIG exercised by every run |
| `src/simulator/` (types + run) | 100 % stmts/lines | ordering + determinism + identity specs |
| `src/policies/` (types + boundary + allowlist + evaluate) | 100 % stmts/lines | the two uncovered branches are defensive totality guards (`boundary.ts` no-later-decision, `evaluate.ts` missing-destination fallback) |
| `src/ui/timeline.ts` | 100 % stmts/lines | jsdom suite incl. the injection probe |
| `src/main.ts` | v8 artifact | raw-text glob import; exercised by build + the dev-server wiring, not by in-suite specs |

Coverage gate: 60 % (config `testing.coverage.minimum`) — **pass** (100 % of executable statements in the test path).

## Requirements Coverage

| REQ ID | Test Cases | Status |
|--------|------------|--------|
| REQ-003 | TST-015…018 (acceptance) + invariants spec | ✅ full — all four ACs |
| REQ-004 | TST-019…021 (acceptance) + cross-fixture unit | ✅ full — verdict vocabulary, pinned profile, re-evaluation identity |
| REQ-005 | TST-022…026 (jsdom, incl. the injection probe) | ✅ full — all four ACs |
| REQ-001/002/101…103 | carried suites (TCP-001/002 evidence stands; suites re-run green) | ✅ standing |

## Risk Coverage

| Risk Area | Test Depth | Confidence |
|-----------|------------|------------|
| Determinism (same inputs → identical timeline/verdicts) | TST-016, TST-021 + REQ-103 static check | high |
| Policy rule correctness (verdict mapping DEC-015) | TST-019, TST-020 (+ the allowlist-flip unit) | high |
| Rendering safety (XSS posture) | TST-026 + TST-027 with firing checks | high |
| Ordering contract (authored order DEC-013) | TST-015 (+ TST-022 row order) | high |

## Notes

- **ATDD:** the acceptance specs (`e030cc4`) were committed failing first (right reason: the designed modules did not exist) and frozen — the implementation commit (`e0b8235`) turned them green without touching them (`git diff` clean; verified).
- **Firing protocol:** per LRN-006 — both guards were shown to go RED without their protection and GREEN with it; restoration byte-identical (sha256 verified by the producer).
- **jsdom:** dev-only; 0 occurrences in the production bundle (checked explicitly); deduped with vitest's own requirement.
- **Flagged for REVIEW/UX:** the executed-count line sits above the list (frozen TST-024 extracts the first number after "executed"; a trailing `read-3` count would otherwise win) — position not pinned by REQ-005 (RVW-050 context); the authored-order map for the four fixtures; four unregistered unit specs (candidates for TST registration).
- **Deferred:** E2E/visual (styled-UI slice — `testing.visual.enabled: false`); the offline literal network-denied run remains a hosted-CI candidate (TASK-013 tracks the REQ-101 measurement).
