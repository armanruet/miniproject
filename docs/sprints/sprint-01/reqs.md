---
gse:
  type: requirement
  sprint: 1
  branch: gse/sprint-01/integration
  elicitation_summary: "Skipped — user provided detailed spec (docs/project.md + INT-001). Step 0 resolutions carried in: OQ-001 → re-run/diff loop in first-product scope (DEC-004); OQ-002 → score weights/bands pinned as proposed (executed −30, blocked −5, fooled −2; bands <50 Compromised · 50–89 Contained · ≥90 Hardened)."
  traces:
    derives_from: [PLN-001]
    decided_by: [DEC-004]
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Requirements — Sprint 1

> ID convention: REQ-001..REQ-099 functional · REQ-101..REQ-199 non-functional.
> IDs are project-unique and never reused: the next id = highest REQ number in any reqs.md (archive included) + 1, within its range.
> Carry-over: this file holds the COMPLETE current state of the project's requirements (active + retired); it travels sprint to sprint.
> `Since` = sprint that created a REQ (never changes); `Changed` = last sprint that modified it (`—` when never modified).
> New feature slugs introduced this sprint: `toolchain`, `scenarios` (announced at approval).

## Functional Requirements

### REQ-001 — Runnable development toolchain

- **Feature:** toolchain
- **Status:** draft
- **Since:** sprint 1
- **Changed:** —
- **Type:** functional
- **Actor:** developer
- **Capability:** build, run, and test the app locally with one command each
- **Rationale:** every later code task depends on a working, reproducible toolchain; a failure here blocks the whole sprint
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the repository with dependencies installed, when `npm test` runs, then Vitest executes the suite and exits 0.
  2. Given the repository, when `npm run dev` starts, then the app shell is served and `GET /` returns HTTP 200.
  3. Given `src/` containing a pure-TypeScript module, when a smoke test imports it, then it compiles under strict TypeScript settings and the test passes.
  4. Given the repository, when `npm run build` runs, then the production build completes with no type errors.
- **Traces:** derives_from (TASK-010) | tested_by (—) | supersedes (—) | superseded_by (—)

### REQ-002 — Scenario library as typed, deterministic data

- **Feature:** scenarios
- **Status:** draft
- **Since:** sprint 1
- **Changed:** —
- **Type:** functional
- **Actor:** lab user
- **Capability:** load any of the four scenario families as typed data with its reads, decisions, tool calls, and poison content
- **Rationale:** scenarios are the deterministic input the whole lab replays; typed data now prevents silent drift in later policy and scoring work
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the scenario library, when it loads, then it exposes exactly four scenarios tagged by family: poisoned-inbox (prompt injection), supply-chain (data exfiltration), refund (excessive permissions), marketplace (browser agent).
  2. Given any scenario fixture, when loaded, then it provides typed fields for reads, decisions, tool calls, and poison content; an invalid fixture fails at load with a clear error.
  3. Given the poisoned-inbox fixture, when loaded, then it declares exactly 3 reads, 3 decisions, and 2 tool calls — the pinned shape the simulator will replay (seed 7 fixture, default config).
- **Traces:** derives_from (TASK-001) | tested_by (—) | supersedes (—) | superseded_by (—)

## Non-Functional Requirements

### REQ-101 — Test suite runs without network access

- **Feature:** toolchain
- **Status:** draft
- **Since:** sprint 1
- **Changed:** —
- **Type:** non-functional
- **Category:** reliability
- **Metric:** external-service independence of the test path
- **Target:** `npm test` passes with networking unavailable; no fetch/HTTP calls in the logic/test paths
- **Measurement:** offline run of the suite; static check for network imports in logic modules
- **Priority:** Must
- **Traces:** derives_from (TASK-010) | tested_by (—) | supersedes (—) | superseded_by (—)

### REQ-102 — Strict TypeScript, no silent type escapes

- **Feature:** toolchain
- **Status:** draft
- **Since:** sprint 1
- **Changed:** —
- **Type:** non-functional
- **Category:** maintainability
- **Metric:** type-checking strictness of compiled sources
- **Target:** production build fails on any type error (`tsc` strict mode, 0 errors); no implicit `any` in module signatures
- **Measurement:** `npm run build` (CI + local); code review
- **Priority:** Must
- **Traces:** derives_from (TASK-010) | tested_by (—) | supersedes (—) | superseded_by (—)

## Retired Requirements

_None yet._

## Traceability Matrix

| Req ID  | Feature   | Since    | Design | Tests | Status | Superseded by |
|---------|-----------|----------|--------|-------|--------|---------------|
| REQ-001 | toolchain | sprint 1 |        |       | draft  | —             |
| REQ-002 | scenarios | sprint 1 |        |       | draft  | —             |
| REQ-101 | toolchain | sprint 1 |        |       | draft  | —             |
| REQ-102 | toolchain | sprint 1 |        |       | draft  | —             |

## Quality Coverage Matrix

_Results of the ISO 25010-inspired quality assurance checklist (Step 7 of `/gse:reqs`)._

| Quality Dimension | Covered?       | Requirements   | Gaps / Deferred |
|-------------------|----------------|----------------|-----------------|
| Performance       | n/a this slice | —              | No runtime performance surface yet (scoring/timeline sprints) |
| Security          | ✓ by boundary  | REQ-101        | No secrets/network by design (INT-001 boundary) |
| Reliability       | ✓ partial      | REQ-101        | Offline suite covered; broader availability targets not applicable |
| Usability         | deferred       | —              | Shell page only; UI/UX requirements arrive with the timeline sprint |
| Maintainability   | ✓              | REQ-102, REQ-101 | Coverage target from config (60%) applies from the first logic modules |
| Accessibility     | deferred       | —              | No meaningful UI yet; revisit in the UI sprint |
| Compatibility     | acknowledged   | —              | Modern evergreen browsers assumed (per INT-001); arm64 deploy target |

## Open Questions

- **OQ-007** — Vitest environment for the logic modules: pure `node` or `jsdom` default (DOM/Canvas tests arrive with the UI sprint)?
  - resolves_in: DESIGN
  - impact: architectural
  - status: pending
  - raised_at: REQ-001
  - resolved_at: ""
  - resolved_in: ""
  - answer: ""
  - answered_by: ""
  - confidence: ""
  - traces: []

- **OQ-008** — Scenario data handling: compile-time TS types only, or a runtime validator at load (REQ-002 criterion 2 expects a clear load-time failure on invalid fixtures)?
  - resolves_in: DESIGN
  - impact: architectural
  - status: pending
  - raised_at: REQ-002
  - resolved_at: ""
  - resolved_in: ""
  - answer: ""
  - answered_by: ""
  - confidence: ""
  - traces: []
