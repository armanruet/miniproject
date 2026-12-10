---
gse:
  type: requirement
  sprint: 1
  branch: gse/sprint-01/integration
  elicitation_summary: "Skipped — user provided detailed spec (docs/project.md + INT-001). Step 0 resolutions carried in: OQ-001 → re-run/diff loop in first-product scope (DEC-004); OQ-002 → score weights/bands pinned as proposed (executed −30, blocked −5, fooled −2; bands <50 Compromised · 50–89 Contained · ≥90 Hardened)."
  traces:
    derives_from: [PLN-001]
    decided_by: [DEC-004]
  status: approved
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
- **Status:** approved
- **Since:** sprint 1
- **Changed:** —
- **Type:** functional
- **Actor:** developer
- **Capability:** build, run, and test the app locally with one command each
- **Rationale:** every later code task depends on a working, reproducible toolchain; a failure here blocks the whole sprint
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the repository with dependencies installed, when `npm test` runs, then Vitest executes the suite and exits 0.
  2. Given the repository, when `npm run dev` starts, then the app shell is served on a fixed dev port (5173) and `GET /` returns HTTP 200 with the shell page (TRUSTLAB title and the app root element present).
  3. Given `src/` containing a pure-TypeScript module, when a smoke test imports it, then the module loads and the test passes.
  4. Given the repository, when `npm run build` runs, then the production build completes with no type errors.
- **Verification:** AC1/AC2/AC4 are smoke/CI checks (not in-suite Vitest specs); AC3 is a smoke spec — its strict-TypeScript aspect is proven by the build (AC4), not by the test itself.
- **Traces:** derives_from (TASK-010) | tested_by (—) | supersedes (—) | superseded_by (—)

### REQ-002 — Scenario library as typed, deterministic data

- **Feature:** scenarios
- **Status:** approved
- **Since:** sprint 1
- **Changed:** sprint 1 — AC3 re-scoped to a build-time contract (OQ-008/DEC-006)
- **Type:** functional
- **Actor:** lab user
- **Capability:** load any of the four scenario families as typed data with its reads, decisions, tool calls, and poison content
- **Rationale:** scenarios are the deterministic input the whole lab replays; typed data now prevents silent drift in later policy and scoring work
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the scenario library, when it loads, then it exposes exactly four scenarios with ids `poisoned-inbox`, `supply-chain`, `refund`, `marketplace`, tagged by family literal — `poisoned-inbox` → `prompt-injection`, `supply-chain` → `data-exfiltration`, `refund` → `excessive-permissions`, `marketplace` → `browser-agent`.
  2. Given any scenario fixture, when loaded, then it provides typed fields for reads, decisions, tool calls, and poison content (type-level contract, enforced by the build).
  3. Given an invalid fixture (wrong shape), when the project builds, then `tsc` fails with an error naming the fixture's file and the offending field (compile-time contract — OQ-008 resolved: no runtime validator).
  4. Given the poisoned-inbox fixture, when loaded, then it declares exactly 3 reads, 3 decisions, and 2 tool calls.
- **Traces:** derives_from (TASK-001) | tested_by (—) | supersedes (—) | superseded_by (—)

## Non-Functional Requirements

### REQ-101 — Test suite runs without network access

- **Feature:** toolchain
- **Status:** approved
- **Since:** sprint 1
- **Changed:** —
- **Type:** non-functional
- **Category:** reliability
- **Metric:** external-service independence of the test path
- **Target:** `npm test` passes with networking unavailable; no fetch/HTTP calls in `src/**` (logic and test paths)
- **Measurement:** offline run of the suite; ESLint `no-restricted-imports` over `src/**` (bans network imports) plus an import-scan spec
- **Priority:** Must
- **Traces:** derives_from (TASK-010) | tested_by (—) | supersedes (—) | superseded_by (—)

### REQ-102 — Strict TypeScript, no silent type escapes

- **Feature:** toolchain
- **Status:** approved
- **Since:** sprint 1
- **Changed:** —
- **Type:** non-functional
- **Category:** maintainability
- **Metric:** type-checking strictness of compiled sources
- **Target:** production build fails on any type error (`tsc` strict mode, 0 errors)
- **Measurement:** `tsc --noEmit` and `npm run build` exit 0 (CI + local) — fully automated
- **Priority:** Must
- **Traces:** derives_from (TASK-010) | tested_by (—) | supersedes (—) | superseded_by (—)

### REQ-103 — Deterministic logic: no ambient nondeterminism

- **Feature:** toolchain
- **Status:** approved
- **Since:** sprint 1
- **Changed:** —
- **Type:** non-functional
- **Category:** reliability
- **Metric:** presence of ambient nondeterminism in logic modules
- **Target:** no ambient nondeterminism in `src/**` logic paths (no `Date.now()`, no `Math.random()`); stable, explicit module load order
- **Measurement:** static check (ESLint restricted syntax for `Date.now`/`Math.random` over `src/**`) + a module load-order spec
- **Priority:** Must
- **Traces:** derives_from (TASK-010) | tested_by (—) | supersedes (—) | superseded_by (—)

## Retired Requirements

_None yet._

## Traceability Matrix

| Req ID  | Feature   | Since    | Design | Tests | Status | Superseded by |
|---------|-----------|----------|--------|-------|--------|---------------|
| REQ-001 | toolchain | sprint 1 |        |       | approved | —           |
| REQ-002 | scenarios | sprint 1 |        |       | approved | —           |
| REQ-101 | toolchain | sprint 1 |        |       | approved | —           |
| REQ-102 | toolchain | sprint 1 |        |       | approved | —           |
| REQ-103 | toolchain | sprint 1 |        |       | approved | —           |

## Quality Coverage Matrix

_Results of the ISO 25010-inspired quality assurance checklist (Step 7 of `/gse:reqs`)._

| Quality Dimension | Covered?       | Requirements   | Gaps / Deferred |
|-------------------|----------------|----------------|-----------------|
| Performance       | n/a this slice | —              | No runtime performance surface yet (scoring/timeline sprints) |
| Security          | ✓ by boundary  | REQ-101        | No secrets/network by design (INT-001 boundary) |
| Reliability       | ✓              | REQ-101, REQ-103 | Offline suite + no-ambient-nondeterminism contract covered; broader availability targets not applicable |
| Usability         | deferred       | —              | Shell page only; UI/UX requirements arrive with the timeline sprint |
| Maintainability   | ✓              | REQ-102, REQ-101 | Coverage target from config (60%) applies from the first logic modules |
| Accessibility     | deferred       | —              | No meaningful UI yet; revisit in the UI sprint |
| Compatibility     | acknowledged   | —              | Modern evergreen browsers assumed (per INT-001); arm64 deploy target |

## Open Questions

- **OQ-007** — Vitest environment for the logic modules: pure `node` or `jsdom` default (DOM/Canvas tests arrive with the UI sprint)?
  - resolves_in: DESIGN
  - impact: architectural
  - status: resolved
  - raised_at: REQ-001
  - resolved_at: "2026-12-10"
  - resolved_in: DESIGN
  - answer: "node default; future DOM/Canvas specs opt in per-file via `@vitest-environment jsdom`."
  - answered_by: user
  - confidence: "Verified — explicit user decision at /gse:design"
  - traces: [DEC-005]

- **OQ-008** — Scenario data handling: compile-time TS types only, or a runtime validator at load (REQ-002 criterion 3 expects a clear load-time failure on invalid fixtures)?
  - resolves_in: DESIGN
  - impact: architectural
  - status: resolved
  - raised_at: REQ-002
  - resolved_at: "2026-12-10"
  - resolved_in: DESIGN
  - answer: "Compile-time TS types only — fixtures are typed TS modules; invalid fixtures fail the build. REQ-002 AC3 re-scoped from a load-time to a build-time contract."
  - answered_by: user
  - confidence: "Verified — explicit user decision at /gse:design"
  - traces: [DEC-006]
