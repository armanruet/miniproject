---
gse:
  type: alignment
  sprint: 3
  branch: gse/sprint-03/integration
  traces:
    decided_by: []                     # no REQ id guard override was needed
  status: reviewed
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Alignment — Sprint 3

> Written by `/gse:compound` Step 4.5 — Sprint Consolidation (Full mode only), after the
> next sprint's starting files were seeded in `docs/sprints/sprint-04/`. It checks that
> requirements and tests still agree across the whole project (all sprints, archive included).
> Read by the next `/gse:plan` Step 0.7 as an Inform display (no question asked).

## Summary

| Measure                          | Count |
|----------------------------------|-------|
| REQs active (end of sprint)      | 11 |
| REQs added this sprint           | 3 — REQ-006 (scoring), REQ-007 (config-diff), REQ-104 (boundary validation) |
| REQs changed this sprint         | 0 |
| REQs retired this sprint         | 0 |
| TSTs added this sprint           | 15 (TST-028…042) + the TST-013 scope amendment (boundary extended to `src/scoring`, `src/diff`, `src/persistence` — accepted 2026-12-11) |

_Feature slugs inferred during carry-over (REQs that had none):_ none — the two new slugs (`scoring`, `config-diff`) were introduced at sprint-3 REQS and are present on every new REQ; all earlier REQs carry their slugs.

## Requirements ↔ Tests

_Findings of the `traceability` check (`python3 .opencode/tools/project-audit.py --check traceability --json`, run 2026-12-11T12:26Z after seeding):_

| Severity | Finding                               | IDs                  |
|----------|---------------------------------------|----------------------|
| MEDIUM   | Must REQ without TST — audit link-vocabulary gap (AUD-001/002): the policy-TST `**Enforces:**` bullet form is not recognised, so TST-012 / TST-014 do not register as links (the REQs are in fact enforced by those tests — a tool-vocabulary gap, not a coverage gap; reported, not "fixed" per the Step 4.5 rule) | REQ-101, REQ-103 |

_No HIGH "REQ id lost" finding — every REQ id carries over into the seeded `sprint-04/reqs.md` (REQ-001…007, REQ-101…104; none retired). No TST→unknown-REQ findings, no TST-of-retired-REQ findings. The two MEDIUMs are the same known spurious pair reported at the sprint-1 and sprint-2 consolidations (routed to Axe-2 there; still open — the audit tool has not yet learned the `Enforces:` form)._

## Design overview changes

_Changes this sprint to the carried-over overview sections of design.md, one line each._

- Architecture Overview — sprint-3 delivered state recorded (scoring, config-diff, validated persistence boundary — v0.3.0); the app-layer claim updated to `src/app/app.ts` (`initApp`), bootstrapped by `src/main.ts`.
- Component Diagram — sprint-3 nodes marked delivered (scoring, diff, persistence); the sprint-3 slice layout moved to "as delivered" with the `src/app/app.ts` wiring; mermaid updated in place.
- Interface Contracts — sprint-3 interfaces carried (Scoring, Verdict diff, Persistence & boundary validation, Config editor); `VerdictFlip.text` added and the timeline renderer's input typed as `RunMeta` (RVW-097 fold); the persistence contract records the guarded storage acquisition (RVW-089) and the membership-by-value / safe-integer pins (RVW-079/080).
- Data Model — sprint-3 entities carried (Band, ViolationGroup, VerdictFlip, PersistedState, PersistedRunInput); `VerdictFlip.text` and a `RunMeta` row (`configLabel?`) folded (RVW-097).
- Shared State — the state owner updated to the `src/app/app.ts` `initApp` closure (moved from `src/main.ts` in sprint 3; RVW-097).
- Technology Choices — the runtime-validation row now describes the shipped hand-rolled validator (DEC-023) with its revisit trigger (second boundary schema); no new technology choices this sprint.

## Carried open questions

_Open questions still `status: pending`, carried into the next sprint's reqs.md / design.md._

| OQ ID  | Question                 | From file   |
|--------|--------------------------|-------------|
| —      | None — OQ-009 (report-import security posture) resolved at DESIGN sprint 3 (DEC-024); OQ-013 (validator approach) resolved at DESIGN sprint 3 (DEC-023) | — |

## REQ id guard

No REQ id lost: OK
