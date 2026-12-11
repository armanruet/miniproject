---
gse:
  type: alignment
  sprint: 2
  branch: gse/sprint-02/integration
  traces:
    decided_by: []                     # no REQ id guard override was needed
  status: reviewed
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Alignment — Sprint 2

> Written by `/gse:compound` Step 4.5 — Sprint Consolidation (Full mode only), after the
> next sprint's starting files were seeded in `docs/sprints/sprint-03/`. It checks that
> requirements and tests still agree across the whole project (all sprints, archive included).
> Read by the next `/gse:plan` Step 0.7 as an Inform display (no question asked).

## Summary

| Measure                          | Count |
|----------------------------------|-------|
| REQs active (end of sprint)      | 8 |
| REQs added this sprint           | 3 — REQ-003 (simulator), REQ-004 (policy-engine), REQ-005 (timeline-ui) |
| REQs changed this sprint         | 0 |
| REQs retired this sprint         | 0 |
| TSTs added this sprint           | 13 (TST-015…027) |

_Feature slugs inferred during carry-over (REQs that had none):_ none — the three new slugs (`simulator`, `policy-engine`, `timeline-ui`) were introduced at sprint-2 REQS and are present on every new REQ.

## Requirements ↔ Tests

_Findings of the `traceability` check (`python3 .opencode/tools/project-audit.py --check traceability --json`, run 2026-12-11T09:06:00Z after seeding):_

| Severity | Finding                               | IDs                  |
|----------|---------------------------------------|----------------------|
| MEDIUM   | Must REQ without TST — audit link-vocabulary gap (AUD-001/002): the policy-TST `**Enforces:**` bullet form is not recognised, so TST-012 / TST-014 do not register as links (the REQs are in fact enforced by those tests — a tool-vocabulary gap, not a coverage gap; reported, not "fixed" per the Step 4.5 rule) | REQ-101, REQ-103 |

_No HIGH "REQ id lost" finding — every REQ id carries over into the seeded `sprint-03/reqs.md` (REQ-001…005, REQ-101…103; none retired). No TST→unknown-REQ findings, no TST-of-retired-REQ findings. The two MEDIUMs are the same known spurious pair reported at sprint-1 consolidation (routed to Axe-2 T5 there; still open — the audit tool has not yet learned the `Enforces:` form)._

## Design overview changes

_Changes this sprint to the carried-over overview sections of design.md, one line each._

- Architecture Overview — sprint-2 delivered-state recorded (simulator + first two policies + plain-list timeline); the app-layer claim corrected to `src/main.ts` wiring (RVW-056, fixed in a082cad).
- Component Diagram — sprint-2 nodes marked delivered; slice layout moved to "as delivered"; mermaid updated in place with sprint-2 markers (Inform-tier #5).
- Interface Contracts — added: Simulator, Policy evaluation, Timeline renderer; the toolchain contract extended (lint DOM-sink ban, RVW-042); open wording carries noted (RVW-059/060/075).
- Data Model — sprint-2 entities added (RunConfig, TimelineEvent, Verdict, EvaluatedRun); authored `order` index on every event (DEC-013).
- Shared State — sprint-2 note: the run pipeline is one-way, no shared state; the first true shared state arrives with the config-editor/re-run slice (TASK-006).
- Technology Choices — static-checks row extended with the DOM-sink ban (RVW-042); jsdom exercised as a per-file, dev-only opt-in (0 bundle occurrences — RVW-046 closed by evidence).

## Carried open questions

_Open questions still `status: pending`, carried into the next sprint's reqs.md / design.md._

| OQ ID  | Question                 | From file   |
|--------|--------------------------|-------------|
| OQ-009 | Report-import security posture (sprint-3 design): validate the parsed payload, cap file size, reject prototype-polluting keys, `textContent` rendering, JSON escaping — which become design requirements vs implementation notes? | `docs/sprints/sprint-03/design.md` (carried from `sprint-02/design.md` ← `sprint-01/design.md`) |

## REQ id guard

No REQ id lost: OK
