---
gse:
  type: release
  sprint: 4
  branch: gse/sprint-04/integration
  traces:
    implements: [TASK-019, TASK-007, TASK-003, TASK-002, TASK-014, TASK-016, TASK-012]
  status: approved
  version: "0.4.0"
  tag: v0.4.0
  commit: "47e1621"
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Release Notes — 0.4.0

## Overview

Sprint 4 (partial delivery, 12/19 pts — DEC-032) ships TRUSTLAB's two biggest remaining pieces: the **self-contained report** (TASK-007 — export run A vs B as one `.html`, import it back with a fail-closed validated boundary and a read-only snapshot view) and the **full P1–P5 policy engine** (TASK-003 — permission scope, goal integrity and the high-impact gate join the slice's boundary + allowlist, with the demo pins preserved exactly: 38/Compromised and 88/Contained). Four-scenario coverage is pinned (TASK-002), the repo hygiene land (TASK-014/016), the cross-boundary validator closes (TASK-012), and the vitest worktree-isolation fix (TASK-019) makes every future root run clean. TASK-005 (styled UI), TASK-008 (suite close-out), TASK-013 (measurement gaps), TASK-018 (evidence protocol) carry to the successor sprint.

## What's New

### Features

- **Report export/import** — one self-contained `.html` per run pair: a static rendered view (timelines with verdicts, scores/bands, worst severity, the flip list) + an embedded JSON data block; byte-deterministic, offline-openable; import validates fail-closed (prototype keys, shapes, 256 KB pre-parse cap) and renders a read-only pair view marked *"imported snapshot — not re-verified"* (TASK-007 · REQ-008 · DEC-028/029).
- **Full P1–P5 policy engine** — P2 permission scope (grants + `dbReadOnly` gating the refund/DB-write path), P3 goal integrity (the poison-driven decision → fooled, attribution → goal integrity), P5 high-impact gate (> $100: permissive → executed; gate on → blocked); precedence block › fooled › executed; email-unplugged → sends fooled (TASK-003 · REQ-004 · DEC-030). The pinned demo runs are unchanged: default 38/Compromised, contained 88/Contained.
- **Four-scenario coverage pinned** — each fixture replays its full authored set exactly once, in order (3/3/2 each), with a 4×2×3 determinism matrix (TASK-002 · REQ-003).

### Improvements

- **Test-run isolation** — `npm test` from the repo root now counts only the checkout's specs (was 57/342 with worktrees present → 19/114 → merged suite 226/226) (TASK-019).
- **Repo hygiene** — `.DS_Store` untracked, credential file names ignored (`.env.training`, `env-training.txt` — advisor ticket #2), bare `node_modules` ignore (symlink-safe), stale remote sprint-01 branches deleted (TASK-014/016).
- **Validator v2 at the second boundary** — hand-rolled, fail-closed, with the 256 KB cap and numeric pins (TASK-012 reconciliation; DEC-029).
- **Static enforcement extended** to `src/report/**` with the firing check RED→GREEN (TST-013/027 amendments — RVW-129).

## Breaking Changes

_None._

## Quality Summary

| Metric               | Value     |
|----------------------|-----------|
| Test coverage        | report 96.4–100 % · policies 100 % · simulator 100 % · project 95.4–97.6 % stmts (gate 60 %) |
| Tests passed         | **226/226 (29 files)** — delivery run on clean main |
| Review findings open | Review deferred to the successor sprint (DEC-032) — no RVW pass ran on the delivered code |
| Health score         | 7.9/10 (partial-refresh estimate at delivery; full recompute at the successor review) |
| Security findings    | Design pass: 0 HIGH (3 MEDIUM fixed by amendment, 4 LOW noted — design.md §Security Notes); import boundary firing-verified |

## Known Issues

| Issue | Severity | Workaround |
|---|---|---|
| Styled UI layer deferred (TASK-005): the trust gauge/picker render preview-grade; severity colors not yet styled (severity attributes present) | LOW | Functional core complete; styling lands in the successor sprint |
| The 7 delivered TASKs are **unreviewed** (review deferred — DEC-032) | MEDIUM (process) | Successor sprint REVIEW sweeps the delivered surfaces first |
| `src/diff/diff.ts` flip-reason wording predates DEC-030 ("data boundary: …" for fooled flips) — flagged at TASK-003 | LOW | No test pins the wording; fix with the successor review |
| Report-local severity mapping duplicates `ui/severity.ts` (core→UI lint boundary forbids the import) | LOW | Deduplicate when the UI task lands |

## Dependencies

| Dependency | Version | Change |
|---|---|---|
| — | — | None added (0 runtime dependencies) |

## Installation / Upgrade

```bash
npm ci
npm run dev     # dev server; or `npm run build` for the static bundle in dist/
npm test        # 226 specs
```

## Contributors

- armanruet (product owner · gate keeper)
- GSE-One (orchestrator + sub-agents)

## Sprint History

| Sprint | Goal                          | Items Completed |
|--------|-------------------------------|-----------------|
| S1     | Foundation: toolchain + scenario library (v0.1.0) | 2 |
| S2     | First visible slice: Poisoned Inbox end-to-end (v0.2.0) | 1 |
| S3     | Config-diff demo: scoring + config editor → same-seed flip to Contained (v0.3.0) | 2 |
| S4     | Final coverage: report + full P1–P5 + four-scenario pins — **partial delivery** (v0.4.0) | 7 |

## Notes

- **Delivery:** Gate-approved `merge --no-ff` (`47e1621`) over `gse/sprint-04/integration`; backup tag `gse-backup/sprint-04-pre-main-merge`; pushed to origin with tag `v0.4.0`.
- **Delivery-run transcripts:** `docs/sprints/sprint-04/test-reports/delivery-npm-{test,build,lint}.txt` (29 files / 226 tests; lint + build exit 0 on clean main — now with clean counts thanks to TASK-019).
- **Cleanup deferred:** branches + worktrees preserved for the successor sprint — the carried tasks (005/008/013/018) keep theirs, and the three in-flight runners' branches (005/013/018) hold their in-progress work.
- **Advisor ticket #2** — answered and closed at this delivery (TASK-016).
- **Post-delivery:** TASK-018's branch (`bd0bd93`) completed its evidence-protocol amendment after the delivery window — carried **complete** to the successor sprint (LRN-006 amended: pre/post hashes + artifact caveats). TASK-005's branch (`4642c47`) likewise completed post-window — the full styled UI (severity colors · canvas gauge · scenario picker · risk strip; 189/189 tests; all RVW-135…141 pins realized) — carried **complete**. TASK-013's branch (`cb1fef1`) also completed post-window — REQ-101 offline check (prescribed dead-proxy run + a committed `npm run test:offline` + a kernel-enforced layer, all green) and REQ-002 AC3's naming clause pinned as written via an in-process TS-compiler spec (firing RED→GREEN; no wording amendment needed) — carried **complete**. All three branches are ready for the successor sprint to merge + review.
- **Compound/integrate deferred** to the successor sprint opening (DEC-032).
