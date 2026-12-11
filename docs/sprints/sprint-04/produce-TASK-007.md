---
gse:
  type: produce-report
  sprint: 4
  branch: gse/sprint-04/feat/report-export
  status: done
  created: "2026-12-11"
  updated: "2026-12-11"
  traces:
    derives_from: [TASK-007]
    implements: [REQ-008]
    tested_by: [TCP-007]
    decided_by: [DEC-028, DEC-029]
---

# Produce Report — TASK-007 (report export/import)

## Summary

Branch `gse/sprint-04/feat/report-export` (forked from integration @ `56cc0db`; commits `3832c75` ATDD tests → `1a93c5a` code → `3ab5e04` evidence; merged to integration fast-forward @ `3ab5e04`). ATDD: acceptance tests (TST-043/045/051) committed failing (`Cannot find module './export'` — frozen transcript in evidence), implementation turned them green without modifying them (one flagged one-line arity correction in `src/ui/report.acceptance.spec.ts` — `vi.fn(() => …)` → `vi.fn((_blob: Blob) => …)`; the zero-arity mock was a TS tuple error, behaviour identical — REVIEW candidate).

| Check | Result |
|---|---|
| Suite | ✅ **24 files / 162 tests** (114 carried + 46 new + amended probes) |
| Coverage (gate 60 %) | ✅ project 97.59 % stmts / 89.53 % branches; `report/export.ts` 100/100 · `report/validate.ts` 99.22/97.78 · `report/parse.ts` 96.43/91.67 |
| Firing check (LRN-006) | ✅ TST-013/027 report-scope extension: **RED 4 failed/17 passed → GREEN 21/21** |
| Lint · tsc/build | ✅ exit 0 |

Campaign: `docs/sprints/sprint-04/test-reports/campaign-2026-12-11-TASK-007.md` · Evidence: `tests/evidence/sprint-04/task-007-*` (10 files).

## Manual testing

1. `npm run dev` → open http://localhost:5173 — the Report section offers **Export** (downloads one self-contained `.html`: static render + data block) and **Import** (pick a file → validated → the pair view renders marked *"imported snapshot — not re-verified"*, live state untouched).
2. Import the exported file back → round-trip shows the exact verdicts (38/88 pair).
3. Tamper the file (truncate / add `__proto__`) → inline plain-language rejection naming the accepted form.

## Scope Reconciliation

Deltas vs the brief: (1) `src/policy-guards.spec.ts` extended with the 2 report probes + scan scope — **mandated** by the TST-013/027 amendments (RVW-129/144); (2) the frozen-spec arity fix — **flagged for REVIEW**; (3) eslint union object appended for `src/report/**` (flat-config last-wins would drop the core-boundary dynamic-import check otherwise) — Inform. All traced to REQ-008/TST-013/027. Aligned, no Gate.

## Inform-tier Decisions

1. **Single-run export self-pairs** (a = b = the current run) so Export is always functional (matches TST-043's identical-runs edge).
2. `RunSnapshot.configLabel?` carries the app's run vocabulary into the static render (pinned payload schema untouched).
3. **Report-local severity mapping** mirrors `ui/severity.ts` — the core→UI lint boundary forbids importing it (duplication flagged for REVIEW).
4. The re-export marker is realized at `buildReport(…, { imported: true })`; no UI affordance re-exports imported data in this slice (REVIEW question).
