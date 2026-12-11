---
gse:
  type: release
  sprint: 2
  branch: gse/sprint-02/integration
  traces:
    implements: [TASK-015]
  status: approved
  version: "0.2.0"
  tag: v0.2.0
  commit: "c55456596f432f33e73f74424b22c78ba6017f84"
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Release Notes — 0.2.0

## Overview

Sprint 2 delivered TRUSTLAB's first visible vertical slice: the **Poisoned Inbox** scenario (seed 7, permissive default config) runs end-to-end through the deterministic simulator and the first two security policies, rendered as a **plain-list timeline on the page** — ending in the demo's failure state, `Executed actions: 2`. One task, 3/3 complexity points, built slice-first per the course advisor's guidance (ticket #1, DEC-009/DEC-011).

## What's New

### Features

- **Vertical slice — Poisoned Inbox end-to-end on the page** — the simulator emits the authored-order timeline (3 reads · 3 decisions with reasoning lines · 2 tool calls; sends at positions 5 and 7); the data boundary + external allowlist policies verdict every event (5 clear · 1 fooled · 2 executed under permissive defaults); the page renders the ordered list with per-row verdicts and the executed count. (TASK-015 · REQ-003 / REQ-004 / REQ-005)

### Improvements

- **Core-boundary static enforcement** extended from `src/scenarios/**` to all core dirs (`src/config`, `src/simulator`, `src/policies`) with firing probes (RVW-057).
- **DOM-sink ban mechanized** — ESLint restricted-syntax + source-scan guard + injection-payload spec (RVW-042), with RED→GREEN firing evidence for every guard class.

### Bug Fixes

- Review-driven corrections (no user-visible bugs): resolution statuses finalized, carried-overview drift corrected, the fooled-decision selection rule recorded in the decision journal (RVW-054/056/058).

## Breaking Changes

_None._

## Quality Summary

| Metric               | Value     |
|----------------------|-----------|
| Test coverage        | 100 % statements · 90.9 % branches (gate: 60 %) |
| Tests passed         | 79/79 (TCP-003 era 76/76 + 3 new boundary probes) |
| Review findings open | 17 LOW — 0 HIGH; 5 MEDIUM fixed (RVW-054/056/057/058/072) |
| Health score         | 7.5 |
| Security findings    | Design pass 0H/1M/5L (MEDIUM mechanized); code pass 0H/2L; both guards firing-verified |

## Known Issues

| Issue                         | Severity | Workaround              |
|-------------------------------|----------|-------------------------|
| 17 LOW findings (RVW-055…075, non-blocking) | LOW | optional `/gse:fix --severity LOW`; RVW-063/067 are the cheapest high-value hardening |
| DA evidence notes RVW-073 (hash capture in the firing protocol) and RVW-074 (`main.ts` coverage row) | LOW | test-quality polish in the next stretch |
| Deliver merge needed the DEC-016 reconciliation (branch topology) and the `protect-main` hook blocked the `--no-commit` deliver merge | process/tooling | both resolved at v0.2.0 (`git merge --continue`); hook-gap logged for the feedback round |

## Dependencies

| Dependency         | Version  | Change                   |
|--------------------|----------|--------------------------|
| jsdom              | ^31.2.0  | dev-only added (DOM specs; 0 occurrences in the production bundle) |
| (runtime deps)     | —        | none — zero runtime dependencies maintained |

## Installation / Upgrade

```bash
npm ci && npm run build   # dist/ static output → Dockerfile (Node build → nginx:alpine, linux/arm64)
```

## Contributors

- Arman (pair) · GSE-One agent — and the course advisor (nicolasguelfi), whose ticket #1 shaped the slice.

## Sprint History

| Sprint | Goal                          | Items Completed |
|--------|-------------------------------|-----------------|
| S1     | Foundation: toolchain + scenario library (v0.1.0) | 2 |
| S2     | First visible slice: Poisoned Inbox end-to-end (v0.2.0) | 1 |

## Notes

- Not yet pushed — `origin/main` will trail by this delivery (push at convenience; carried).
- Advisor ticket #2 (credential-file ignores → TASK-016) remains pooled.
- Next slice per DEC-011: scoring + bands and the config-diff demo (pooled TASK-004/006/007).
