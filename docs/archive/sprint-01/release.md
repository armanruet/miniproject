---
gse:
  type: release
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    implements: [TASK-010, TASK-001]
  status: approved
  version: "0.1.0"
  tag: "v0.1.0"
  commit: "022f144"
  created: "2026-12-10T15:32:55Z"
  updated: "2026-12-10T15:32:55Z"
---

# Release Notes — 0.1.0

## Overview

The first TRUSTLAB release: a runnable development toolchain and the deterministic scenario library — four typed scenarios (Poisoned Inbox, Supply-Chain Sabotage, The Generous Refund, Marketplace Trap) ready for the simulator sprint. Fully local, deterministic, and lint-guarded: no network, no ambient nondeterminism.

## What's New

### Features

- **Runnable development toolchain** — Vite + strict TypeScript + Vitest (node env) + ESLint guardrails; `npm test/dev/build/lint` green; the shell serves TRUSTLAB on a fixed port (TASK-010, REQ-001)
- **Scenario library** — four typed, JSON-serializable scenarios tagged by family with pinned ids; poisoned-inbox pinned at 3 reads / 3 decisions / 2 tool calls; 3 config-reading decisions per scenario; one-line reasoning per decision (TASK-001, REQ-002)

### Improvements

- **Static-guard layer hardened (post-review fixes)** — lint now covers dynamic imports, `globalThis.fetch`, and barrel boundary imports; in-suite import-scan + module load-order specs; the scenario order is pinned (RVW-014…017)

### Bug Fixes

- **Network/boundary guard evasions** — closed four verified lint bypasses found by the review (TASK-010, RVW-015/016)
- **Tautological order test** — replaced with a real order pin + fresh-evaluation stability spec (TASK-001, RVW-017)

## Breaking Changes

_None — first release._

| Change                        | Migration Steps               |
|-------------------------------|-------------------------------|
| —                             | —                             |

## Quality Summary

| Metric               | Value     |
|----------------------|-----------|
| Test coverage        | 100% (scenarios module — 7/7 statements); 60% gate active |
| Tests passed         | 9/9 + 28/28 across the two task trees (all green at delivery) |
| Review findings open | 0 HIGH/MEDIUM (4 fixed) · 18 LOW (optional polish) |
| Health score         | 7.5/10    |
| Security findings    | 0 HIGH/CRITICAL · 3 design-layer MEDIUMs fixed pre-approval · 3 LOW noted |

## Known Issues

| Issue                         | Severity | Workaround              |
|-------------------------------|----------|-------------------------|
| 18 LOW findings open (review.md RVW-018…035) | LOW | Optional `/gse:fix --severity LOW`; RVW-026/031 → COMPOUND |
| REQ-101 offline-run not directly measured | LOW | Structural guarantee (no network code; lint-enforced); run a network-denied suite at first CI opportunity (RVW-028) |
| REQ-002 AC3 naming clause not pinned by TST-004 | LOW | Core contract verified; negative-build check or AC wording amendment (RVW-029) |

## Dependencies

| Dependency         | Version  | Change                   |
|--------------------|----------|--------------------------|
| vite               | 8.4.2    | New (dev)                |
| typescript         | 6.0.3    | New (dev)                |
| vitest             | 5.1.2    | New (dev)                |
| @vitest/coverage-v8| 5.1.2    | New (dev)                |
| eslint             | 10.16.0  | New (dev)                |
| @typescript-eslint/parser | 8.75.0 | New (dev)            |

## Installation / Upgrade

```bash
npm ci          # reproducible install from the committed lockfile
npm test        # full suite
npm run dev     # http://localhost:5173
npm run build   # production build
```

## Contributors

- Arman (user) + GSE-One (AI engineering companion)

## Sprint History

| Sprint | Goal                          | Items Completed |
|--------|-------------------------------|-----------------|
| S1     | Foundation: runnable toolchain + scenario library | 2/2 tasks · 3/3 pts |

## Notes

First delivery of TRUSTLAB (tag `v0.1.0`). The no-UI slice deliberately deferred preview/E2E/visual (recorded in `plan.yaml.workflow.skipped`). Backup tags: `gse-backup/sprint-01-*` (30-day retention). Next: `/gse:compound` (sprint capitalization + next-sprint seeding), then sprint 2 — the deterministic simulator.
