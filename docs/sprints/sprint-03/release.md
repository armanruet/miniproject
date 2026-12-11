---
gse:
  type: release
  sprint: 3
  branch: gse/sprint-03/integration
  traces:
    implements: [TASK-004, TASK-006]
  status: approved
  version: "0.3.0"
  tag: v0.3.0
  commit: "3c53430c7416b895722023767783b90eaf0ef1c6"
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Release Notes — 0.3.0

## Overview

Sprint 3 delivered TRUSTLAB's config-diff demo: the page now shows a **trust score with bands and violation assessment** (TASK-004) and the **config editor + same-seed re-run + verdict diff** (TASK-006) — flipping the pinned Poisoned Inbox run from `Default run — 38 · Compromised` to `Allowlist on — 88 · Contained` across a diffed pair of runs, with the run pair persisted at the first runtime boundary (REQ-104). Two tasks, 5/5 complexity points, ATDD throughout (frozen acceptance tests red → green untouched).

## What's New

### Features

- **Trust score, bands and violation assessment** — every run ends in a score (0–100), a band, and a per-policy assessment line (`policy — fooled · blocked · executed`); the default run pins `38 · Compromised` (TASK-004 · REQ-006, DEC-021).
- **Config editor, same-seed re-run and verdict diff** — toggle the five policy controls in a compact editor; each change re-runs the scenario with the same seed and renders the ordered `score → violations → editor → diff → timeline` page; the diff lists every verdict flip between the last two runs (`Default run — 38 · Compromised` vs `Allowlist on — 88 · Contained`) (TASK-006 · REQ-007, DEC-020).
- **Persisted run pairs at the runtime boundary** — the last two run inputs survive reloads via localStorage, validated by a hand-rolled input validator before use; malformed payloads degrade to the default run with a visible notice (TASK-006 · REQ-104, DEC-022/023/025).

### Improvements

- **Core-boundary static enforcement extended** to the new modules (`src/scoring`, `src/diff`, `src/persistence`) with TST-013 firing RED→GREEN (TST-013 amendment).
- **UX pins implemented** — both-run score labels and the five-section page order approved at preview (RVW-082/084).

### Bug Fixes

- Review-driven corrections (RVW-089…095, 114 — all MEDIUM — fixed in-cycle): guarded storage acquisition at the runtime boundary, focus retention across re-renders, a single score-rendering code path, descriptive run labels + diff pair heading, shipped-path pins for the persistence/validator chain; evidence wording corrections (RVW-115…117).

## Breaking Changes

_None._

## Quality Summary

| Metric               | Value     |
|----------------------|-----------|
| Test coverage        | 96.8 % statements rollup (305/315) · src-only non-spec 96.7 % (290/300) · new modules 70.6–100 % |
| Tests passed         | 114/114 (19 files) — delivery run on clean main |
| Review findings open | 0 HIGH · 0 MEDIUM · 19 LOW carried (RVW-096…113, 118) |
| Health score         | 7.4/10 at delivery (trend 7.5 → 7.0 → 7.4) |
| Security findings    | 0 (design pass: 1 MEDIUM closed by amendment, 2 LOW noted) |

## Known Issues

| Issue                         | Severity | Workaround              |
|-------------------------------|----------|-------------------------|
| 19 carried LOW findings (`docs/sprints/sprint-03/review.md`) — non-blocking hygiene | LOW | Tracked for a future low-sweep; none user-visible |
| `src/diff/diff.ts` at 70.6 % statements — defensive branches uncovered | LOW | Acceptance paths covered; verify before extending the diff module |

## Dependencies

| Dependency         | Version  | Change                   |
|--------------------|----------|--------------------------|
| —                  | —        | None added this sprint (0 runtime dependencies) |

## Installation / Upgrade

```bash
npm ci
npm run dev     # dev server; or `npm run build` for the static bundle in dist/
npm test        # 114 specs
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

## Notes

- **DEC-016 lane-drill outcome (custom_check #2)**: the sprint's lanes shared zero files (`git merge-tree --write-tree` exit 0; `comm -12` of lane deltas empty) — pure union, record lineage preserved trivially; delivered as Gate-approved `merge --no-ff` (`3c53430`); TASK states re-verified post-merge.
- **Test-run isolation note**: running `npm test` from the project root with sprint worktrees under `.worktrees/` globs their spec files too (observed 53 files/307 tests vs 19/114 clean) — found at the delivery verification run, pooled as TASK-019.
- **Delivery-run transcripts**: `docs/sprints/sprint-03/test-reports/delivery-npm-test.txt`, `delivery-coverage.txt`, `delivery-npm-lint.txt`, `delivery-npm-build.txt` (19 files / 114 tests, lint + build exit 0 on clean main).
- origin/main pushed with tags v0.2.0 (carried from sprint 2) and v0.3.0; backup tags remain local per precedent.
- Advisor tickets: none to answer for this sprint (ticket #1 closed at v0.2.0; ticket #2 remains pooled as TASK-016).
